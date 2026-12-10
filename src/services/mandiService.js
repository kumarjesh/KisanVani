import { MANDIS, CROPS, MANDI_PRICES } from '../data/mockDatabase.js';

const STORAGE_KEY = 'kisanvani_preferred_mandi';
const LIVE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const RETRY_TTL_MS = 3 * 60 * 1000; // 3 minutes on offline/sample fallback
const liveCache = {};
const inflightFetches = {};

// Normalized Agmarknet Commodity name matchers mapped to internal CROPS keys
// Ordered carefully so specific pulses (Green Gram, Urd/Black Gram) match before generic 'beans'
const CROP_AGMARKNET_MATCHERS = {
  moong: ['green gram', 'moong'],
  urad: ['black gram', 'urd'],
  chana: ['bengal gram', 'kabuli chana', 'chana'],
  tur: ['red gram', 'arhar', 'tur'],
  jowar: ['jowar', 'sorghum'],
  bajra: ['bajra', 'pearl millet', 'cumbu'],
  tomato: ['tomato'],
  onion: ['onion'],
  potato: ['potato'],
  chilli: ['green chilli', 'chilli red', 'dry chillies', 'chillies'],
  capsicum: ['capsicum'],
  beans: ['french beans', 'cluster beans', 'cowpea(veg)', 'beans (whole)'],
  cabbage: ['cabbage'],
  carrot: ['carrot'],
  brinjal: ['brinjal'],
  cauliflower: ['cauliflower'],
  ginger: ['ginger'],
  garlic: ['garlic'],
  okra: ['bhindi', 'ladies finger'],
  cucumber: ['cucumbar', 'cucumber'],
  lemon: ['lemon', 'lime'],
  coriander: ['coriander'],
  wheat: ['wheat'],
  rice: ['paddy', 'rice'],
  maize: ['maize'],
  cotton: ['cotton'],
  groundnut: ['groundnut', 'ground nut'],
  soybean: ['soyabean', 'soybean'],
};

const BASELINE_PRICES = {
  tomato: { modal: 1750, max: 2100, min: 1400, change: 80, monthlyAvg: 1650 },
  onion: { modal: 2150, max: 2450, min: 1800, change: 120, monthlyAvg: 1920 },
  potato: { modal: 1600, max: 1850, min: 1350, change: -40, monthlyAvg: 1580 },
  chilli: { modal: 17500, max: 19800, min: 15200, change: 350, monthlyAvg: 16400 },
  capsicum: { modal: 3200, max: 3700, min: 2800, change: 150, monthlyAvg: 2950 },
  beans: { modal: 4500, max: 5200, min: 3800, change: -200, monthlyAvg: 4100 },
  cabbage: { modal: 1200, max: 1500, min: 950, change: 50, monthlyAvg: 1100 },
  carrot: { modal: 2800, max: 3300, min: 2400, change: 100, monthlyAvg: 2600 },
  brinjal: { modal: 1900, max: 2300, min: 1500, change: -50, monthlyAvg: 1850 },
  cauliflower: { modal: 1850, max: 2200, min: 1500, change: 70, monthlyAvg: 1750 },
  ginger: { modal: 7800, max: 9200, min: 6500, change: 250, monthlyAvg: 7200 },
  garlic: { modal: 14500, max: 16800, min: 12000, change: 400, monthlyAvg: 13800 },
  okra: { modal: 3400, max: 3900, min: 2900, change: 110, monthlyAvg: 3150 },
  cucumber: { modal: 1400, max: 1750, min: 1100, change: 30, monthlyAvg: 1300 },
  lemon: { modal: 4200, max: 4800, min: 3600, change: 180, monthlyAvg: 3900 },
  coriander: { modal: 2600, max: 3100, min: 2100, change: -80, monthlyAvg: 2500 },
  wheat: { modal: 2450, max: 2650, min: 2250, change: 30, monthlyAvg: 2380 },
  rice: { modal: 3100, max: 3500, min: 2800, change: 60, monthlyAvg: 2980 },
  maize: { modal: 2100, max: 2350, min: 1850, change: 45, monthlyAvg: 2020 },
  cotton: { modal: 7200, max: 7800, min: 6600, change: 150, monthlyAvg: 6900 },
  groundnut: { modal: 6400, max: 7100, min: 5800, change: 120, monthlyAvg: 6150 },
  soybean: { modal: 4450, max: 4750, min: 4150, change: 85, monthlyAvg: 4320 },
  moong: { modal: 8100, max: 8600, min: 7500, change: 110, monthlyAvg: 7850 },
  urad: { modal: 8400, max: 9000, min: 7800, change: 95, monthlyAvg: 8150 },
  chana: { modal: 5800, max: 6200, min: 5400, change: 40, monthlyAvg: 5650 },
  tur: { modal: 9400, max: 9900, min: 8800, change: 150, monthlyAvg: 9100 },
  jowar: { modal: 3100, max: 3500, min: 2700, change: 50, monthlyAvg: 2980 },
  bajra: { modal: 3300, max: 3600, min: 2900, change: 35, monthlyAvg: 3180 },
};

function mapAgmarknetCommodityToCropId(commodityName = '') {
  const lower = commodityName.toLowerCase();
  // Check more specific names before broader substrings (e.g., capsicum before chilli)
  for (const [cropId, terms] of Object.entries(CROP_AGMARKNET_MATCHERS)) {
    if (terms.some((term) => lower.includes(term))) {
      // Avoid mapping "Sweet Potato" to "Potato" or "Onion Green" wrongly if exact Potato exists separately
      if (cropId === 'potato' && lower.includes('sweet potato')) continue;
      return cropId;
    }
  }
  return null;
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
  const terms = CROP_AGMARKNET_MATCHERS[cropId];
  if (!terms || !records.length) return null;

  const mandiInfo = MANDIS[marketKey] || MANDIS.kolar;
  const candidates = records.filter((rec) => {
    const modal = Number(rec.modal_price);
    if (!modal || modal <= 0) return false;
    const mappedId = mapAgmarknetCommodityToCropId(rec.commodity);
    return mappedId === cropId;
  });

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => {
    const dateDiff = parseArrivalDateTimestamp(b.arrival_date) - parseArrivalDateTimestamp(a.arrival_date);
    if (dateDiff !== 0) return dateDiff;
    const scoreDiff = marketPreferenceScore(b.market, mandiInfo) - marketPreferenceScore(a.market, mandiInfo);
    if (scoreDiff !== 0) return scoreDiff;
    return Number(b.modal_price) - Number(a.modal_price);
  });

  return candidates[0];
}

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
          return marketPreferenceScore(b.market, mandiInfo) - marketPreferenceScore(a.market, mandiInfo);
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
