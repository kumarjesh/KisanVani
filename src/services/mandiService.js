import { MANDIS, CROPS, MANDI_PRICES } from '../data/mockDatabase.js';

const STORAGE_KEY = 'kisanvani_preferred_mandi';
const LIVE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const RETRY_TTL_MS = 3 * 60 * 1000; // 3 minutes on offline/sample fallback
const liveCache = {};
const inflightFetches = {};

// Ordered priority list so everyday staples & localized vegetables appear at top of Mandi Lists
const CATALOG_PRIORITY_ORDER = [
  'tomato', 'onion', 'potato', 'chilli', 'brinjal', 'beans', 'carrot',
  'cabbage', 'cauliflower', 'okra', 'capsicum', 'bottle_gourd', 'bitter_gourd',
  'ridge_gourd', 'cucumber', 'beetroot', 'radish', 'drumstick', 'peas',
  'garlic', 'ginger', 'lemon', 'coriander', 'sweet_potato',
  'wheat', 'rice', 'maize', 'jowar', 'bajra',
  'groundnut', 'soybean', 'mustard', 'moong', 'urad', 'chana', 'tur', 'cotton',
  'dry_chilli', 'sapota',
];

function mapAgmarknetCommodityToCropId(commodityName = '') {
  const lower = String(commodityName).toLowerCase().trim();
  if (!lower) return null;

  // Pulses (word boundaries prevent 'urd' matching inside 'bottle gourd' / 'bitter gourd')
  if (lower.includes('green gram') || /\bmoong\b/.test(lower)) return 'moong';
  if (lower.includes('black gram') || /\burd\b/.test(lower)) return 'urad';
  if (lower.includes('bengal gram') || lower.includes('kabuli chana') || /\bchana\b/.test(lower)) return 'chana';
  if (lower.includes('red gram') || lower.includes('arhar') || /\btur\b/.test(lower)) return 'tur';
  if (lower.includes('jowar') || lower.includes('sorghum')) return 'jowar';
  if (lower.includes('bajra') || lower.includes('pearl millet') || lower.includes('cumbu')) return 'bajra';

  // Vegetables & Gourds (matched before generic terms)
  if (lower.includes('bottle gourd')) return 'bottle_gourd';
  if (lower.includes('bitter gourd')) return 'bitter_gourd';
  if (lower.includes('ridgeguard') || lower.includes('ridge gourd')) return 'ridge_gourd';
  if (lower.includes('sweet potato')) return 'sweet_potato';
  if (lower.includes('beetroot')) return 'beetroot';
  if (lower.includes('raddish') || lower.includes('radish')) return 'radish';
  if (lower.includes('drumstick')) return 'drumstick';
  if (lower.includes('peas')) return 'peas';
  if (lower.includes('chikoos') || lower.includes('sapota')) return 'sapota';
  if (lower.includes('mustard')) return 'mustard';

  // Chillies (separate Green Chilli from Dry Red Chillies)
  if (lower.includes('green chilli') || lower.includes('green chily') || lower.includes('green chilly')) return 'chilli';
  if (lower.includes('dry chillies') || lower.includes('chilli red')) return 'dry_chilli';
  if (lower.includes('capsicum')) return 'capsicum';
  if (lower.includes('chillies')) return 'dry_chilli';

  // Core produce & grains
  if (lower.includes('tomato')) return 'tomato';
  if (lower.includes('onion')) return 'onion';
  if (lower.includes('potato')) return 'potato';
  if (lower.includes('french beans') || lower.includes('cluster beans') || lower.includes('bunch beans') || lower.includes('beans (whole)') || /^beans\b/.test(lower)) return 'beans';
  if (lower.includes('cabbage')) return 'cabbage';
  if (lower.includes('carrot')) return 'carrot';
  if (lower.includes('brinjal')) return 'brinjal';
  if (lower.includes('cauliflower')) return 'cauliflower';
  if (lower.includes('ginger')) return 'ginger';
  if (lower.includes('garlic')) return 'garlic';
  if (lower.includes('bhindi') || lower.includes('ladies finger')) return 'okra';
  if (lower.includes('cucumbar') || lower.includes('cucumber')) return 'cucumber';
  if (lower.includes('lemon') || (/\blime\b/.test(lower) && !lower.includes('sweet lime') && !lower.includes('mousambi'))) return 'lemon';
  if (lower.includes('coriander') && !lower.includes('seed')) return 'coriander';
  if (/\bwheat\b/.test(lower)) return 'wheat';
  if (lower.includes('paddy') || /\brice\b/.test(lower)) return 'rice';
  if (lower.includes('maize')) return 'maize';
  if (lower.includes('cotton')) return 'cotton';
  if (lower.includes('groundnut') || (lower.includes('ground nut') && !lower.includes('seed'))) return 'groundnut';
  if (lower.includes('soyabean') || lower.includes('soybean')) return 'soybean';

  return null;
}

function isWholeRawProduce(commodityName = '') {
  const lower = commodityName.toLowerCase();
  return !lower.includes('dal') && !lower.includes('split') && !lower.includes('powder') && !lower.includes('seed');
}

function getCatalogPriorityIndex(cropId) {
  if (!cropId) return 9999;
  const idx = CATALOG_PRIORITY_ORDER.indexOf(cropId);
  return idx === -1 ? 500 : idx;
}

function marketPreferenceScore(recordMarket = '', mandiInfo) {
  const mLower = recordMarket.toLowerCase();
  const preferredTerms = mandiInfo?.agmarknetMarkets || [mandiInfo?.district || mandiInfo?.name || ''];
  for (let i = 0; i < preferredTerms.length; i++) {
    if (mLower.includes(preferredTerms[i].toLowerCase())) {
      return 100 - i;
    }
  }
  return 0;
}

function parseArrivalDateTimestamp(ddMmYyyy = '') {
  const parts = String(ddMmYyyy).split(/[\/-]/);
  if (parts.length !== 3) return 0;
  const [dd, mm, yyyy] = parts.map(Number);
  if (!dd || !mm || !yyyy) return 0;
  return Date.UTC(yyyy, mm - 1, dd);
}

function findMatchingLiveRecord(cropId, marketKey, records = []) {
  if (!cropId || !records.length) return null;

  const mandiInfo = MANDIS[marketKey] || MANDIS.kolar;
  const candidates = records.filter((rec) => {
    const modal = Number(rec.modal_price);
    if (!modal || modal <= 0) return false;
    const mappedId = mapAgmarknetCommodityToCropId(rec.commodity);
    if (mappedId === cropId) return true;
    // Allow dry_chilli to satisfy generic 'chilli' only if mandi is famous for dry chillies (no green chilli present)
    if (cropId === 'chilli' && mappedId === 'dry_chilli') return true;
    return false;
  });

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => {
    const exactA = mapAgmarknetCommodityToCropId(a.commodity) === cropId ? 1 : 0;
    const exactB = mapAgmarknetCommodityToCropId(b.commodity) === cropId ? 1 : 0;
    if (exactB !== exactA) return exactB - exactA;
    const rawA = isWholeRawProduce(a.commodity) ? 1 : 0;
    const rawB = isWholeRawProduce(b.commodity) ? 1 : 0;
    if (rawB !== rawA) return rawB - rawA;
    const dateDiff = parseArrivalDateTimestamp(b.arrival_date) - parseArrivalDateTimestamp(a.arrival_date);
    if (dateDiff !== 0) return dateDiff;
    const scoreDiff = marketPreferenceScore(b.market, mandiInfo) - marketPreferenceScore(a.market, mandiInfo);
    if (scoreDiff !== 0) return scoreDiff;
    return Number(b.modal_price) - Number(a.modal_price);
  });

  return candidates[0];
}

const BASELINE_PRICES = {
  tomato: { modal: 1750, max: 2100, min: 1400, change: 80, monthlyAvg: 1650 },
  onion: { modal: 2150, max: 2450, min: 1800, change: 120, monthlyAvg: 1920 },
  potato: { modal: 1600, max: 1850, min: 1350, change: -40, monthlyAvg: 1580 },
  chilli: { modal: 3600, max: 4200, min: 3100, change: 150, monthlyAvg: 3400 },
  dry_chilli: { modal: 17500, max: 19800, min: 15200, change: 350, monthlyAvg: 16400 },
  capsicum: { modal: 3200, max: 3700, min: 2800, change: 150, monthlyAvg: 2950 },
  beans: { modal: 3800, max: 4500, min: 3200, change: -120, monthlyAvg: 3650 },
  cabbage: { modal: 1200, max: 1500, min: 950, change: 50, monthlyAvg: 1100 },
  carrot: { modal: 2800, max: 3300, min: 2400, change: 100, monthlyAvg: 2600 },
  brinjal: { modal: 2200, max: 2600, min: 1800, change: -50, monthlyAvg: 2100 },
  cauliflower: { modal: 2200, max: 2600, min: 1700, change: 70, monthlyAvg: 2050 },
  ginger: { modal: 7800, max: 9200, min: 6500, change: 250, monthlyAvg: 7200 },
  garlic: { modal: 13500, max: 15500, min: 11500, change: 300, monthlyAvg: 12900 },
  okra: { modal: 3200, max: 3800, min: 2700, change: 110, monthlyAvg: 3050 },
  cucumber: { modal: 1800, max: 2300, min: 1400, change: 40, monthlyAvg: 1700 },
  lemon: { modal: 5200, max: 6200, min: 4400, change: 180, monthlyAvg: 4900 },
  coriander: { modal: 2600, max: 3100, min: 2100, change: -80, monthlyAvg: 2500 },
  bottle_gourd: { modal: 2100, max: 2500, min: 1700, change: 45, monthlyAvg: 1980 },
  bitter_gourd: { modal: 2800, max: 3300, min: 2300, change: 60, monthlyAvg: 2650 },
  ridge_gourd: { modal: 2600, max: 3000, min: 2200, change: 40, monthlyAvg: 2480 },
  beetroot: { modal: 2200, max: 2600, min: 1800, change: 30, monthlyAvg: 2100 },
  peas: { modal: 4800, max: 5800, min: 4000, change: 120, monthlyAvg: 4550 },
  radish: { modal: 1600, max: 1900, min: 1300, change: 20, monthlyAvg: 1520 },
  drumstick: { modal: 6800, max: 7800, min: 5800, change: 200, monthlyAvg: 6400 },
  sweet_potato: { modal: 3100, max: 3600, min: 2600, change: 50, monthlyAvg: 2950 },
  mustard: { modal: 7200, max: 8200, min: 6400, change: 90, monthlyAvg: 6950 },
  sapota: { modal: 2900, max: 3400, min: 2400, change: 50, monthlyAvg: 2780 },
  wheat: { modal: 2585, max: 2900, min: 2300, change: 30, monthlyAvg: 2500 },
  rice: { modal: 3400, max: 4200, min: 2900, change: 60, monthlyAvg: 3250 },
  maize: { modal: 2400, max: 2800, min: 2100, change: 45, monthlyAvg: 2300 },
  cotton: { modal: 7400, max: 7900, min: 6800, change: 150, monthlyAvg: 7150 },
  groundnut: { modal: 6200, max: 7000, min: 5400, change: 110, monthlyAvg: 5980 },
  soybean: { modal: 4550, max: 4850, min: 4200, change: 85, monthlyAvg: 4400 },
  moong: { modal: 8400, max: 9200, min: 7600, change: 110, monthlyAvg: 8100 },
  urad: { modal: 8800, max: 9600, min: 7900, change: 95, monthlyAvg: 8450 },
  chana: { modal: 6200, max: 6900, min: 5600, change: 40, monthlyAvg: 5950 },
  tur: { modal: 9500, max: 10500, min: 8800, change: 150, monthlyAvg: 9200 },
  jowar: { modal: 3200, max: 3800, min: 2800, change: 50, monthlyAvg: 3050 },
  bajra: { modal: 3350, max: 3800, min: 2900, change: 35, monthlyAvg: 3200 },
};

function formatLivePriceRecord(rec, cropId, marketKey, benchmarkRecord) {
  const modalPrice = Number(rec.modal_price);
  const minPrice = Number(rec.min_price) || modalPrice;
  const maxPrice = Number(rec.max_price) || modalPrice;
  const monthlyAverage = benchmarkRecord?.monthlyAverage || BASELINE_PRICES[cropId]?.monthlyAvg || Math.round(modalPrice * 0.94);

  return {
    cropId,
    mandiId: marketKey,
    varietyName: rec.variety && rec.variety !== 'Other' ? `${rec.variety} • ${rec.market}` : rec.market,
    modalPrice,
    minPrice,
    maxPrice,
    changeFromYesterday: null, // Official live feed provides single-day auction corridor
    unit: 'Quintal',
    arrivalQuantity: rec.grade && rec.grade !== 'FAQ' ? `Grade: ${rec.grade}` : 'Agmarknet Verified',
    lastUpdated: `Agmarknet (${rec.arrival_date || 'Live'})`,
    monthlyAverage,
    monthlyHigh: Math.max(maxPrice, benchmarkRecord?.monthlyHigh || maxPrice),
    monthlyLow: Math.min(minPrice, benchmarkRecord?.monthlyLow || minPrice),
    monthlyTrend: modalPrice > monthlyAverage ? 'rising' : modalPrice < monthlyAverage ? 'falling' : 'stable',
    priceVsMonthlyAvg: modalPrice - monthlyAverage,
    isLive: true,
    source: 'live_data_gov_in',
    liveMarketName: rec.market,
    arrivalDate: rec.arrival_date,
  };
}

/**
 * mandiService - Central data service for city-specific APMC data.
 * Connects to /api/mandi (data.gov.in Agmarknet) with automatic 30-min cache
 * and seamless offline/no-key reference fallback.
 */
export const mandiService = {
  getPreferredMandi() {
    if (typeof window === 'undefined') return 'kolar';
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved && MANDIS[saved] ? saved : 'kolar';
  },

  setPreferredMandi(mandiId) {
    if (typeof window !== 'undefined' && MANDIS[mandiId]) {
      localStorage.setItem(STORAGE_KEY, mandiId);
    }
  },

  /**
   * Fetch live daily APMC records from /api/mandi with deduplication & caching
   */
  async fetchLiveMandiFeed(marketId = null) {
    const marketKey = marketId && MANDIS[marketId] ? marketId : this.getPreferredMandi();
    const mandiInfo = MANDIS[marketKey] || MANDIS.kolar;

    const cached = liveCache[marketKey];
    if (cached) {
      const ttl = cached.isLive ? LIVE_TTL_MS : RETRY_TTL_MS;
      if (Date.now() - cached.fetchedAt < ttl) {
        return cached;
      }
    }

    if (inflightFetches[marketKey]) {
      return inflightFetches[marketKey];
    }

    const reqPromise = (async () => {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), 5000) : null;

      try {
        const stateParam = mandiInfo.agmarknetState || mandiInfo.state;
        const districtParam = mandiInfo.agmarknetDistrict || mandiInfo.district;
        const url =
          `/api/mandi?market=${encodeURIComponent(mandiInfo.name)}` +
          `&state=${encodeURIComponent(stateParam)}` +
          `&district=${encodeURIComponent(districtParam)}` +
          `&limit=100`;

        const res = await fetch(url, {
          signal: controller ? controller.signal : undefined,
          headers: { Accept: 'application/json' },
        });
        if (timeoutId) clearTimeout(timeoutId);

        const contentType = res.headers?.get?.('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          const json = await res.json();
          if (json.source === 'live_data_gov_in' && Array.isArray(json.records) && json.records.length > 0) {
            const payload = {
              isLive: true,
              source: 'live_data_gov_in',
              dataset: json.dataset || 'agmarknet',
              arrivalDate: json.arrivalDate || json.records[0]?.arrival_date || '',
              records: json.records,
              fetchedAt: Date.now(),
              timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
            };
            liveCache[marketKey] = payload;
            return payload;
          }
        }
      } catch (e) {
        if (timeoutId) clearTimeout(timeoutId);
        console.warn('[mandiService] Live API unavailable, using APMC reference:', e.message);
      } finally {
        delete inflightFetches[marketKey];
      }

      const fallback = {
        isLive: false,
        source: 'apmc_benchmark',
        records: [],
        fetchedAt: Date.now(),
      };
      liveCache[marketKey] = fallback;
      return fallback;
    })();

    inflightFetches[marketKey] = reqPromise;
    return reqPromise;
  },

  /**
   * Synchronous reference lookup for immediate/offline reads
   */
  getCropPrice(cropId, mandiId = null) {
    const market = mandiId || this.getPreferredMandi();
    const cached = liveCache[market];

    let benchmarkRecord = MANDI_PRICES[`${market}-${cropId}`];
    if (!benchmarkRecord) {
      for (const price of Object.values(MANDI_PRICES)) {
        if (price.cropId === cropId) {
          benchmarkRecord = {
            ...price,
            mandiId: market,
          };
          break;
        }
      }
    }

    // Prefer live Agmarknet match if already cached
    if (cached?.isLive && cached.records?.length > 0) {
      const liveMatch = findMatchingLiveRecord(cropId, market, cached.records);
      if (liveMatch) {
        return formatLivePriceRecord(liveMatch, cropId, market, benchmarkRecord);
      }
    }

    if (benchmarkRecord) {
      return {
        ...benchmarkRecord,
        isLive: false,
        source: 'apmc_benchmark',
        lastUpdated: 'Reference APMC Rate',
      };
    }

    const b = BASELINE_PRICES[cropId] || BASELINE_PRICES.tomato;
    const cropInfo = CROPS[cropId] || CROPS.tomato;

    return {
      cropId,
      mandiId: market,
      varietyName: cropInfo.defaultVariety || 'Standard APMC Grade',
      modalPrice: b.modal,
      maxPrice: b.max,
      minPrice: b.min,
      changeFromYesterday: b.change,
      unit: 'Quintal',
      arrivalQuantity: 'Benchmark Lot',
      lastUpdated: 'Reference APMC Rate',
      monthlyAverage: b.monthlyAvg,
      monthlyHigh: b.max,
      monthlyLow: b.min,
      monthlyTrend: b.change > 0 ? 'rising' : b.change < 0 ? 'falling' : 'stable',
      priceVsMonthlyAvg: b.modal - b.monthlyAvg,
      isLive: false,
      source: 'apmc_benchmark',
    };
  },

  /**
   * Async live crop price lookup (hits /api/mandi first, falls back to reference)
   */
  async getCropPriceLive(cropId, mandiId = null) {
    const market = mandiId || this.getPreferredMandi();
    await this.fetchLiveMandiFeed(market);
    return this.getCropPrice(cropId, market);
  },

  /**
   * Synchronous city catalog builder (reads cached live data or benchmark fallback)
   */
  getCityCatalog(mandiId = null) {
    const market = mandiId || this.getPreferredMandi();
    const mandiInfo = MANDIS[market] || MANDIS.kolar;
    const liveInfo = liveCache[market];

    // Use live Agmarknet records when populated
    if (liveInfo?.isLive && liveInfo.records?.length > 0) {
      const sortedRecords = [...liveInfo.records]
        .filter((r) => Number(r.modal_price) > 0)
        .sort((a, b) => {
          const dateDiff = parseArrivalDateTimestamp(b.arrival_date) - parseArrivalDateTimestamp(a.arrival_date);
          if (dateDiff !== 0) return dateDiff;
          const rawDiff = (isWholeRawProduce(b.commodity) ? 1 : 0) - (isWholeRawProduce(a.commodity) ? 1 : 0);
          if (rawDiff !== 0) return rawDiff;
          const mktDiff = marketPreferenceScore(b.market, mandiInfo) - marketPreferenceScore(a.market, mandiInfo);
          if (mktDiff !== 0) return mktDiff;
          const idA = mapAgmarknetCommodityToCropId(a.commodity);
          const idB = mapAgmarknetCommodityToCropId(b.commodity);
          const prioDiff = getCatalogPriorityIndex(idA) - getCatalogPriorityIndex(idB);
          if (prioDiff !== 0) return prioDiff;
          return (a.commodity || '').localeCompare(b.commodity || '');
        });

      const seenCommodities = new Set();
      const liveItems = [];

      for (const rec of sortedRecords) {
        const mappedId = mapAgmarknetCommodityToCropId(rec.commodity);
        const dedupKey = mappedId || rec.commodity.toLowerCase();
        if (seenCommodities.has(dedupKey)) continue;
        seenCommodities.add(dedupKey);

        const cropObj = mappedId ? CROPS[mappedId] : null;
        const modal = Number(rec.modal_price);
        liveItems.push({
          cropId: mappedId || dedupKey,
          mandiId: market,
          cropName: cropObj?.name || rec.commodity,
          cropInfo: cropObj || {
            id: dedupKey,
            name: rec.commodity,
            hindiName: rec.commodity,
            kannadaName: rec.commodity,
            teluguName: rec.commodity,
          },
          varietyName: `${rec.variety && rec.variety !== 'Other' ? rec.variety : rec.grade} • ${rec.market}`,
          modalPrice: modal,
          minPrice: Number(rec.min_price) || modal,
          maxPrice: Number(rec.max_price) || modal,
          changeFromYesterday: null,
          isLive: true,
          arrivalDate: rec.arrival_date,
        });
      }

      if (liveItems.length > 0) {
        return {
          mandi: mandiInfo,
          items: liveItems,
          total: liveItems.length,
          isLiveAgmarknet: true,
          arrivalDate: liveInfo.arrivalDate,
          lastUpdated: `Agmarknet (${liveInfo.arrivalDate || liveInfo.timestamp})`,
        };
      }
    }

    const prefix = `${market}-`;
    const catalogItems = [];
    for (const [key, record] of Object.entries(MANDI_PRICES)) {
      if (key.startsWith(prefix)) {
        const crop = CROPS[record.cropId] || {};
        catalogItems.push({
          ...record,
          cropName: crop.name || record.cropId,
          cropInfo: crop,
          isLive: false,
        });
      }
    }

    if (catalogItems.length === 0) {
      const fallbackCrops = ['tomato', 'onion', 'potato', 'chilli', 'capsicum', 'beans'];
      fallbackCrops.forEach((c) => {
        const template = MANDI_PRICES[`kolar-${c}`] || MANDI_PRICES[`nashik-${c}`] || MANDI_PRICES['nashik-onion'];
        if (template) {
          catalogItems.push({
            ...template,
            mandiId: market,
            cropId: c,
            cropName: CROPS[c]?.name || c,
            cropInfo: CROPS[c] || {},
            isLive: false,
          });
        }
      });
    }

    return {
      mandi: mandiInfo,
      items: catalogItems,
      total: catalogItems.length,
      isLiveAgmarknet: false,
      lastUpdated: 'Reference APMC List',
    };
  },

  /**
   * Async live city catalog lookup
   */
  async getCityCatalogLive(mandiId = null) {
    const market = mandiId || this.getPreferredMandi();
    await this.fetchLiveMandiFeed(market);
    return this.getCityCatalog(market);
  },

  /**
   * Build 30-day monthly price comparison using live modal rate if available
   */
  buildMonthlyTrendFromPrice(priceData, cropId, market) {
    const cropInfo = CROPS[cropId] || CROPS.tomato;
    const mandiInfo = MANDIS[market] || MANDIS.kolar;

    const currentPrice = priceData.modalPrice || 1800;
    const monthlyAverage = priceData.monthlyAverage || Math.round(currentPrice * 0.92);
    const monthlyHigh = priceData.monthlyHigh || Math.round(currentPrice * 1.18);
    const monthlyLow = priceData.monthlyLow || Math.round(currentPrice * 0.78);
    const diff = currentPrice - monthlyAverage;
    const trend = diff > 50 ? 'rising' : diff < -50 ? 'falling' : 'stable';

    return {
      cropId,
      cropInfo,
      mandiInfo,
      currentPrice,
      monthlyAverage,
      monthlyHigh,
      monthlyLow,
      diff,
      trend,
      isLive: Boolean(priceData.isLive),
      lastUpdated: priceData.lastUpdated,
      recommendationHi: `आज का भाव 30 दिनों के औसत (₹${monthlyAverage}) से ₹${Math.abs(diff)} ${diff >= 0 ? 'अधिक' : 'कम'} है।`,
      recommendationKn: `ಇಂದಿನ ದರ 30 ದಿನಗಳ ಸರಾಸರಿಗಿಂತ (₹${monthlyAverage}) ₹${Math.abs(diff)} ${diff >= 0 ? 'ಹೆಚ್ಚಾಗಿದೆ' : 'ಕಡಿಮೆಯಾಗಿದೆ'}.`,
      recommendationTe: `ఈరోజు ధర సగటు కంటే ₹${Math.abs(diff)} ${diff >= 0 ? 'ఎక్కువ' : 'తక్కువ'}గా ఉంది.`,
      recommendationEn: `Current price is ₹${Math.abs(diff)} ${diff >= 0 ? 'above' : 'below'} 30-day average (₹${monthlyAverage}).`,
    };
  },

  getMonthlyTrend(cropId, mandiId = null) {
    const market = mandiId || this.getPreferredMandi();
    const priceData = this.getCropPrice(cropId, market);
    return this.buildMonthlyTrendFromPrice(priceData, cropId, market);
  },

  async getMonthlyTrendLive(cropId, mandiId = null) {
    const market = mandiId || this.getPreferredMandi();
    const priceData = await this.getCropPriceLive(cropId, market);
    return this.buildMonthlyTrendFromPrice(priceData, cropId, market);
  },

  getAllMandis() {
    return Object.values(MANDIS);
  },
};
