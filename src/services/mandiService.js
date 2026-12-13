import { MANDIS, CROPS, MANDI_PRICES, GOVT_MSP_RATES } from '../data/mockDatabase.js';

const STORAGE_KEY = 'kisanvani_preferred_mandi';
const CUSTOM_MANDIS_KEY = 'kisanvani_custom_mandis';
const SAVED_CROPS_KEY = 'kisanvani_saved_crops';
const PRICE_HISTORY_KEY = 'kisanvani_price_history';
const LIVE_SNAPSHOT_KEY = 'kisanvani_live_mandi_snapshot';
const LIVE_SNAPSHOT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days offline retention
const LIVE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const RETRY_TTL_MS = 3 * 60 * 1000; // 3 minutes on offline/sample fallback
const liveCache = {};
const historyCache = {};
const inflightFetches = {};

function isDeviceOffline() {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

function saveLiveSnapshot(marketKey, payload) {
  if (!payload?.isLive || !Array.isArray(payload.records) || payload.records.length === 0) return;
  const store = readJsonStorage(LIVE_SNAPSHOT_KEY, {});
  store[marketKey] = {
    dataset: payload.dataset || 'agmarknet',
    arrivalDate: payload.arrivalDate || '',
    prevArrivalDate: payload.prevArrivalDate || '',
    records: payload.records.slice(0, 120),
    previousDayRecords: (payload.previousDayRecords || []).slice(0, 120),
    fetchedAt: payload.fetchedAt || Date.now(),
    timestamp: payload.timestamp || '',
  };
  const entries = Object.entries(store);
  if (entries.length > 8) {
    entries.sort((a, b) => (b[1]?.fetchedAt || 0) - (a[1]?.fetchedAt || 0));
    writeJsonStorage(LIVE_SNAPSHOT_KEY, Object.fromEntries(entries.slice(0, 8)));
  } else {
    writeJsonStorage(LIVE_SNAPSHOT_KEY, store);
  }
}

function loadOfflineSnapshot(marketKey) {
  const store = readJsonStorage(LIVE_SNAPSHOT_KEY, {});
  const entry = store?.[marketKey];
  if (!entry || !Array.isArray(entry.records) || entry.records.length === 0) {
    return null;
  }
  if (Date.now() - (entry.fetchedAt || 0) > LIVE_SNAPSHOT_MAX_AGE_MS) {
    return null;
  }
  return {
    isLive: false,
    isCachedOffline: true,
    source: 'cached_offline',
    dataset: entry.dataset || 'agmarknet',
    arrivalDate: entry.arrivalDate || entry.records[0]?.arrival_date || '',
    prevArrivalDate: entry.prevArrivalDate || '',
    records: entry.records,
    previousDayRecords: entry.previousDayRecords || [],
    fetchedAt: Date.now(),
    savedAt: entry.fetchedAt || Date.now(),
    timestamp: entry.timestamp || '',
  };
}

export const UNIT_DEFS = {
  quintal: {
    id: 'quintal',
    factor: 1,
    shortEn: 'Quintal',
    shortHi: 'क्विंटल',
    shortKn: 'ಕ್ವಿಂಟಾಲ್',
    shortTe: 'క్వింటాల్',
    pillEn: '100kg (Qtl)',
  },
  kg: {
    id: 'kg',
    factor: 0.01,
    shortEn: 'kg',
    shortHi: 'किलो',
    shortKn: 'ಕೆ.ಜಿ',
    shortTe: 'కిలో',
    pillEn: '1 kg',
  },
  bag50: {
    id: 'bag50',
    factor: 0.5,
    shortEn: '50kg Bag',
    shortHi: '50kg बोरी',
    shortKn: '50kg ಚೀಲ',
    shortTe: '50kg బస్తా',
    pillEn: '50kg Bag',
  },
  crate25: {
    id: 'crate25',
    factor: 0.25,
    shortEn: '25kg Crate',
    shortHi: '25kg क्रेट',
    shortKn: '25kg ಕ್ರೇಟ್',
    shortTe: '25kg క్రేట్',
    pillEn: '25kg Crate',
  },
};

export function convertPriceByUnit(quintalPrice, unitType = 'quintal') {
  const num = Number(quintalPrice) || 0;
  const def = UNIT_DEFS[unitType] || UNIT_DEFS.quintal;
  const raw = num * def.factor;
  if (unitType === 'kg') {
    return raw < 10 ? Number(raw.toFixed(1)) : Math.round(raw);
  }
  return Math.round(raw);
}

export function getMspComparison(cropId, modalPriceQuintal) {
  const entry = GOVT_MSP_RATES[cropId];
  const modal = Number(modalPriceQuintal) || 0;
  if (!entry || modal <= 0) {
    return { hasMsp: false };
  }
  const diff = modal - entry.msp;
  return {
    hasMsp: true,
    msp: entry.msp,
    season: entry.season,
    commodityLabel: entry.commodityLabel,
    diff,
    isAboveMsp: diff >= 0,
    pctDiff: Math.round((diff / entry.msp) * 100),
  };
}

function readJsonStorage(key, fallback) {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    }
  } catch {
    // ignore storage errors in restricted environments
  }
  return fallback;
}

function writeJsonStorage(key, value) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // ignore quota errors
  }
}

export function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  if ([lat1, lon1, lat2, lon2].some((v) => v == null || Number.isNaN(Number(v)))) {
    return 9999;
  }
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

const CROP_AGMARKNET_QUERY = {
  tomato: 'Tomato',
  onion: 'Onion',
  potato: 'Potato',
  chilli: 'Green Chilli',
  dry_chilli: 'Dry Chillies',
  capsicum: 'Capsicum',
  beans: 'Beans',
  cabbage: 'Cabbage',
  carrot: 'Carrot',
  brinjal: 'Brinjal',
  cauliflower: 'Cauliflower',
  ginger: 'Ginger(Green)',
  garlic: 'Garlic',
  okra: 'Bhindi(Ladies Finger)',
  cucumber: 'Cucumbar(Kheera)',
  lemon: 'Lemon',
  wheat: 'Wheat',
  rice: 'Paddy(Dhan)(Common)',
  maize: 'Maize',
  cotton: 'Cotton',
  groundnut: 'Groundnut',
  soybean: 'Soyabean',
  moong: 'Green Gram (Moong)(Whole)',
  urad: 'Black Gram (Urd Beans)(Whole)',
  chana: 'Bengal Gram(Gram)(Whole)',
  tur: 'Arhar (Tur/Red Gram)(Whole)',
  jowar: 'Jowar(Sorghum)',
  bajra: 'Bajra(Pearl Millet/Cumbu)',
  mustard: 'Mustard',
  bottle_gourd: 'Bottle gourd',
  bitter_gourd: 'Bitter gourd',
  ridge_gourd: 'Ridgeguard(Tori)',
  beetroot: 'Beetroot',
  peas: 'Peas Wet',
  radish: 'Raddish',
  drumstick: 'Drumstick',
  sweet_potato: 'Sweet Potato',
  sapota: 'Chikoos(Sapota)',
};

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

function resolveMandiInfo(marketKey) {
  if (MANDIS[marketKey]) return MANDIS[marketKey];
  const custom = readJsonStorage(CUSTOM_MANDIS_KEY, {});
  if (custom[marketKey]) return custom[marketKey];
  return MANDIS.kolar;
}

function findMatchingLiveRecord(cropId, marketKey, records = [], preferredMarketName = '') {
  if (!cropId || !records.length) return null;

  const mandiInfo = resolveMandiInfo(marketKey);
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
    if (preferredMarketName) {
      const mMatchA = (a.market || '').toLowerCase() === preferredMarketName.toLowerCase() ? 1 : 0;
      const mMatchB = (b.market || '').toLowerCase() === preferredMarketName.toLowerCase() ? 1 : 0;
      if (mMatchB !== mMatchA) return mMatchB - mMatchA;
    }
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

function recordLiveHistorySnapshots(marketKey, records = []) {
  if (!records || records.length === 0 || typeof localStorage === 'undefined') return;
  const store = readJsonStorage(PRICE_HISTORY_KEY, {});
  let dirty = false;

  for (const rec of records) {
    const cropId = mapAgmarknetCommodityToCropId(rec.commodity);
    const modal = Number(rec.modal_price);
    const dateStr = rec.arrival_date;
    if (!cropId || modal <= 0 || !dateStr) continue;

    const k = `${marketKey}|${cropId}`;
    const existing = Array.isArray(store[k]) ? store[k] : [];
    const idx = existing.findIndex((p) => p.date === dateStr);
    const entry = {
      date: dateStr,
      modal_price: modal,
      min_price: Number(rec.min_price) || modal,
      max_price: Number(rec.max_price) || modal,
      market: rec.market,
      variety: rec.variety || 'FAQ',
      grade: rec.grade || 'FAQ',
    };
    if (idx === -1) {
      existing.push(entry);
      existing.sort((a, b) => parseArrivalDateTimestamp(a.date) - parseArrivalDateTimestamp(b.date));
      store[k] = existing.slice(-30);
      dirty = true;
    } else if (existing[idx].modal_price !== modal) {
      existing[idx] = entry;
      dirty = true;
    }
  }

  if (dirty) {
    writeJsonStorage(PRICE_HISTORY_KEY, store);
  }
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

function formatLivePriceRecord(
  rec,
  cropId,
  marketKey,
  benchmarkRecord,
  previousDayRecords = [],
  dataset = 'agmarknet',
  options = {}
) {
  const mandiInfo = resolveMandiInfo(marketKey);
  const isCachedOffline = Boolean(options.isCachedOffline);
  const isLive = !isCachedOffline;
  const modalPrice = Number(rec.modal_price);
  const minPrice = Number(rec.min_price) || modalPrice;
  const maxPrice = Number(rec.max_price) || modalPrice;
  const monthlyAverage = benchmarkRecord?.monthlyAverage || BASELINE_PRICES[cropId]?.monthlyAvg || Math.round(modalPrice * 0.94);

  // Match prior auction day record cleanly for authentic day-over-day delta
  let changeFromYesterday = null;
  let prevArrivalDate = null;
  if (Array.isArray(previousDayRecords) && previousDayRecords.length > 0) {
    const prevRec = findMatchingLiveRecord(cropId, marketKey, previousDayRecords, rec.market);
    if (prevRec && Number(prevRec.modal_price) > 0 && prevRec.arrival_date !== rec.arrival_date) {
      changeFromYesterday = modalPrice - Number(prevRec.modal_price);
      prevArrivalDate = prevRec.arrival_date;
    }
  }

  return {
    cropId,
    mandiId: marketKey,
    varietyName: rec.variety && rec.variety !== 'Other' ? `${rec.variety} • ${rec.market}` : rec.market,
    modalPrice,
    minPrice,
    maxPrice,
    changeFromYesterday,
    prevArrivalDate,
    unit: 'Quintal',
    arrivalQuantity: rec.grade && rec.grade !== 'FAQ' ? `Grade: ${rec.grade}` : 'Agmarknet Verified',
    lastUpdated: isCachedOffline ? `Saved (${rec.arrival_date || 'Offline'})` : `Agmarknet (${rec.arrival_date || 'Live'})`,
    monthlyAverage,
    monthlyHigh: Math.max(maxPrice, benchmarkRecord?.monthlyHigh || maxPrice),
    monthlyLow: Math.min(minPrice, benchmarkRecord?.monthlyLow || minPrice),
    monthlyTrend: modalPrice > monthlyAverage ? 'rising' : modalPrice < monthlyAverage ? 'falling' : 'stable',
    priceVsMonthlyAvg: modalPrice - monthlyAverage,
    isLive,
    isCachedOffline,
    source: isCachedOffline ? 'cached_offline' : 'live_data_gov_in',
    liveMarketName: rec.market,
    rawCommodityName: rec.commodity,
    arrivalDate: rec.arrival_date,
    mspComparison: getMspComparison(cropId, modalPrice),
    provenance: {
      isLive,
      isCachedOffline,
      yardName: rec.market || mandiInfo.name,
      district: rec.district || mandiInfo.district,
      state: rec.state || mandiInfo.state,
      commodity: rec.commodity,
      variety: rec.variety || 'FAQ',
      grade: rec.grade || 'FAQ',
      arrivalDate: rec.arrival_date || 'Today',
      dataset: isCachedOffline
        ? 'Saved Offline Agmarknet Snapshot'
        : dataset === 'current_plus_recent_daily'
        ? 'Agmarknet Current + Daily Feed'
        : 'Agmarknet Variety-Wise Daily',
      sourceAgency: 'Ministry of Agriculture & Farmers Welfare (DMI / data.gov.in)',
    },
  };
}

/**
 * mandiService - Central data service for Pan-India APMC data.
 * Connects to /api/mandi (data.gov.in Agmarknet) with automatic 30-min cache,
 * dynamic GPS district lookup, real 7-day history, MSP bar, & nearby APMC comparison.
 */
export const mandiService = {
  getCustomMandisMap() {
    return readJsonStorage(CUSTOM_MANDIS_KEY, {});
  },

  getMandiById(mandiId) {
    if (!mandiId) return MANDIS.kolar;
    if (MANDIS[mandiId]) return MANDIS[mandiId];
    const customMap = this.getCustomMandisMap();
    if (customMap[mandiId]) return customMap[mandiId];
    return MANDIS.kolar;
  },

  registerCustomMandi({ state, district, marketName, lat = null, lon = null }) {
    const cleanState = String(state || '').trim();
    const cleanDistrict = String(district || '').replace(/\s+district$/i, '').trim();
    if (!cleanState || !cleanDistrict) return MANDIS.kolar;

    const id = `dyn:${cleanState}:${cleanDistrict}`;
    const entry = {
      id,
      name: marketName || `${cleanDistrict} APMC`,
      hindiName: `${cleanDistrict} मंडी`,
      marathiName: `${cleanDistrict} मंडी`,
      teluguName: `${cleanDistrict} మార్కెట్`,
      kannadaName: `${cleanDistrict} ಎಪಿಎಂಸಿ`,
      state: cleanState,
      district: cleanDistrict,
      agmarknetState: cleanState,
      agmarknetDistrict: cleanDistrict,
      lat: lat != null ? Number(lat) : null,
      lon: lon != null ? Number(lon) : null,
      regionTag: `Live Pan-India District • ${cleanState}`,
      isCustom: true,
    };

    const map = this.getCustomMandisMap();
    map[id] = entry;
    writeJsonStorage(CUSTOM_MANDIS_KEY, map);
    this.setPreferredMandi(id);
    return entry;
  },

  getPreferredMandi() {
    if (typeof window === 'undefined') return 'kolar';
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return 'kolar';
    if (MANDIS[saved]) return saved;
    const customMap = this.getCustomMandisMap();
    if (customMap[saved]) return saved;
    return 'kolar';
  },

  setPreferredMandi(mandiId) {
    if (typeof window === 'undefined') return;
    if (MANDIS[mandiId] || this.getCustomMandisMap()[mandiId]) {
      localStorage.setItem(STORAGE_KEY, mandiId);
    }
  },

  getSavedCrops() {
    const arr = readJsonStorage(SAVED_CROPS_KEY, []);
    return Array.isArray(arr) ? arr.filter((id) => Boolean(CROPS[id])) : [];
  },

  toggleSavedCrop(cropId) {
    if (!cropId || !CROPS[cropId]) return this.getSavedCrops();
    const current = this.getSavedCrops();
    let updated;
    if (current.includes(cropId)) {
      updated = current.filter((c) => c !== cropId);
    } else {
      updated = [...current, cropId].slice(0, 5);
    }
    writeJsonStorage(SAVED_CROPS_KEY, updated);
    return updated;
  },

  getMorningBriefCropIds(activeCropId = null) {
    const saved = this.getSavedCrops();
    if (saved.length > 0) return { cropIds: saved.slice(0, 3), isUserStarred: true };
    const defaults = [activeCropId || 'tomato', 'onion', 'potato'];
    const unique = [...new Set(defaults)].slice(0, 3);
    return { cropIds: unique, isUserStarred: false };
  },

  /**
   * Forward geocode an Indian District/State using zero-key Open-Meteo Geocoding API
   */
  async forwardGeocodeDistrict(district, state = '') {
    if (typeof fetch === 'undefined' || !district) return null;
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(district)}&count=6&language=en&format=json`;
      const res = await fetch(url);
      if (!res.ok) return null;
      const json = await res.json();
      const results = (json.results || []).filter((r) => r.country_code === 'IN');
      if (results.length === 0) return null;
      const stateLower = state.toLowerCase();
      const match =
        (stateLower && results.find((r) => (r.admin1 || '').toLowerCase().includes(stateLower))) ||
        results[0];
      return {
        lat: match.latitude,
        lon: match.longitude,
        state: match.admin1 || state,
        district: match.admin2 || match.name || district,
      };
    } catch {
      return null;
    }
  },

  /**
   * Reverse geocode GPS (lat, lon) into real Indian State & District using BigDataCloud
   * (zero API key), falling back to built-in hubs within 25km or registering dynamic APMC.
   */
  async resolveDistrictFromGPS(lat, lon) {
    const allBuiltIn = Object.values(MANDIS);
    let nearestBuiltIn = allBuiltIn[0];
    let minBuiltInKm = Infinity;
    for (const m of allBuiltIn) {
      const d = haversineDistanceKm(lat, lon, m.lat, m.lon);
      if (d < minBuiltInKm) {
        minBuiltInKm = d;
        nearestBuiltIn = m;
      }
    }

    if (typeof fetch !== 'undefined') {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
      try {
        const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
        const res = await fetch(url, { signal: controller ? controller.signal : undefined });
        if (timer) clearTimeout(timer);
        if (res.ok) {
          const data = await res.json();
          const state = data.principalSubdivision || '';
          const adminList = data.localityInfo?.administrative || [];
          const lvl5 = adminList.find((a) => a.adminLevel === 5);
          const lvl6 = adminList.find((a) => a.adminLevel === 6);
          const rawDist = lvl5?.name || lvl6?.name || data.city || data.locality || '';
          const district = rawDist.replace(/\s+district$/i, '').trim();

          if (district && state && (data.countryCode === 'IN' || !data.countryCode)) {
            // Check if this district matches one of our rich built-in 11 hubs closely
            const builtInMatch = allBuiltIn.find(
              (m) =>
                m.district.toLowerCase() === district.toLowerCase() ||
                (m.agmarknetDistrict || '').toLowerCase() === district.toLowerCase() ||
                haversineDistanceKm(lat, lon, m.lat, m.lon) <= 22
            );
            if (builtInMatch) {
              this.setPreferredMandi(builtInMatch.id);
              return { mandi: builtInMatch, distanceKm: minBuiltInKm, isDynamic: false };
            }
            const custom = this.registerCustomMandi({ state, district, lat, lon });
            return { mandi: custom, distanceKm: 0, isDynamic: true };
          }
        }
      } catch {
        if (timer) clearTimeout(timer);
      }
    }

    this.setPreferredMandi(nearestBuiltIn.id);
    return { mandi: nearestBuiltIn, distanceKm: minBuiltInKm, isDynamic: false };
  },

  invalidateLiveCache() {
    Object.keys(liveCache).forEach((k) => delete liveCache[k]);
    Object.keys(historyCache).forEach((k) => delete historyCache[k]);
  },

  /**
   * Fetch live daily APMC records from /api/mandi with deduplication & caching
   */
  async fetchLiveMandiFeed(marketId = null, forceRefresh = false) {
    const marketKey = marketId || this.getPreferredMandi();
    const mandiInfo = this.getMandiById(marketKey);

    const cached = liveCache[marketKey];
    if (!forceRefresh && cached) {
      const ttl = cached.isLive ? LIVE_TTL_MS : RETRY_TTL_MS;
      if (Date.now() - cached.fetchedAt < ttl) {
        return cached;
      }
    }

    // Fast short-circuit offline so UI/voice responds instantaneously without waiting 7.5s
    if (isDeviceOffline()) {
      const savedSnap = loadOfflineSnapshot(marketKey);
      if (savedSnap) {
        liveCache[marketKey] = savedSnap;
        return savedSnap;
      }
      const offlineBench = {
        isLive: false,
        isCachedOffline: false,
        source: 'apmc_benchmark',
        records: [],
        previousDayRecords: [],
        fetchedAt: Date.now(),
      };
      liveCache[marketKey] = offlineBench;
      return offlineBench;
    }

    if (inflightFetches[marketKey]) {
      return inflightFetches[marketKey];
    }

    const reqPromise = (async () => {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), 7500) : null;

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
            recordLiveHistorySnapshots(marketKey, json.records);
            if (Array.isArray(json.previousDayRecords) && json.previousDayRecords.length > 0) {
              recordLiveHistorySnapshots(marketKey, json.previousDayRecords);
            }
            const payload = {
              isLive: true,
              isCachedOffline: false,
              source: 'live_data_gov_in',
              dataset: json.dataset || 'agmarknet',
              arrivalDate: json.arrivalDate || json.records[0]?.arrival_date || '',
              prevArrivalDate: json.prevArrivalDate || '',
              records: json.records,
              previousDayRecords: json.previousDayRecords || [],
              fetchedAt: Date.now(),
              timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
            };
            liveCache[marketKey] = payload;
            saveLiveSnapshot(marketKey, payload);
            return payload;
          }
        }
      } catch (e) {
        if (timeoutId) clearTimeout(timeoutId);
        console.warn('[mandiService] Live API unavailable, using saved/reference data:', e.message);
      } finally {
        delete inflightFetches[marketKey];
      }

      const savedSnap = loadOfflineSnapshot(marketKey);
      if (savedSnap) {
        liveCache[marketKey] = savedSnap;
        return savedSnap;
      }

      const fallback = {
        isLive: false,
        isCachedOffline: false,
        source: 'apmc_benchmark',
        records: [],
        previousDayRecords: [],
        fetchedAt: Date.now(),
      };
      liveCache[marketKey] = fallback;
      return fallback;
    })();

    inflightFetches[marketKey] = reqPromise;
    return reqPromise;
  },

  /**
   * Fetch genuine multi-day (7-day) price history from Agmarknet + local snapshot cache
   */
  async fetchCropHistoryLive(cropId, mandiId = null, days = 7) {
    const marketKey = mandiId || this.getPreferredMandi();
    const mandiInfo = this.getMandiById(marketKey);
    const cacheKey = `${marketKey}|${cropId}|${days}`;

    const cachedHist = historyCache[cacheKey];
    if (cachedHist && Date.now() - cachedHist.fetchedAt < LIVE_TTL_MS) {
      return cachedHist.points;
    }

    // Use live commodity spelling from active cache (or saved offline snapshot) if available, else canonical Agmarknet map
    const liveFeed = liveCache[marketKey];
    const matchedRec =
      liveFeed?.isLive || liveFeed?.isCachedOffline
        ? findMatchingLiveRecord(cropId, marketKey, liveFeed.records)
        : null;
    const commodityFilter = matchedRec?.commodity || CROP_AGMARKNET_QUERY[cropId] || CROPS[cropId]?.name || 'Tomato';

    let apiPoints = [];
    if (typeof fetch !== 'undefined' && !isDeviceOffline()) {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 8000) : null;
      try {
        const stateParam = mandiInfo.agmarknetState || mandiInfo.state;
        const districtParam = mandiInfo.agmarknetDistrict || mandiInfo.district;
        const url =
          `/api/mandi?mode=history` +
          `&state=${encodeURIComponent(stateParam)}` +
          `&district=${encodeURIComponent(districtParam)}` +
          `&commodity=${encodeURIComponent(commodityFilter)}` +
          `&days=${days}`;
        const res = await fetch(url, { signal: controller ? controller.signal : undefined });
        if (timer) clearTimeout(timer);
        const contentType = res.headers?.get?.('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          const json = await res.json();
          if (json.source === 'live_data_gov_in' && Array.isArray(json.points)) {
            apiPoints = json.points;
          }
        }
      } catch {
        if (timer) clearTimeout(timer);
      }
    }

    // Merge with locally stored daily snapshots
    const localStore = readJsonStorage(PRICE_HISTORY_KEY, {});
    const localPoints = Array.isArray(localStore[`${marketKey}|${cropId}`])
      ? localStore[`${marketKey}|${cropId}`]
      : [];

    const mergedByDate = new Map();
    for (const p of [...localPoints, ...apiPoints]) {
      if (p?.date && p?.modal_price > 0) {
        mergedByDate.set(p.date, p);
      }
    }

    const sorted = Array.from(mergedByDate.values())
      .sort((a, b) => parseArrivalDateTimestamp(a.date) - parseArrivalDateTimestamp(b.date))
      .slice(-days);

    historyCache[cacheKey] = { fetchedAt: Date.now(), points: sorted };
    return sorted;
  },

  /**
   * Compare live modal prices across up to 4 nearest APMC markets for a crop
   */
  async compareNearbyMandisLive(cropId, currentMandiId = null) {
    const currentId = currentMandiId || this.getPreferredMandi();
    const currentMandi = this.getMandiById(currentId);
    const cropInfo = CROPS[cropId] || CROPS.tomato;

    const pool = this.getAllMandis().filter((m) => m.id !== currentId && m.lat && m.lon);
    const nearbySorted = pool
      .map((m) => ({
        mandi: m,
        distanceKm: haversineDistanceKm(currentMandi.lat, currentMandi.lon, m.lat, m.lon),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 3);

    const targets = [
      { mandi: currentMandi, distanceKm: 0, isCurrent: true },
      ...nearbySorted.map((x) => ({ ...x, isCurrent: false })),
    ];

    const settled = await Promise.all(
      targets.map(async (t) => {
        const price = await this.getCropPriceLive(cropId, t.mandi.id);
        return {
          mandiId: t.mandi.id,
          mandiInfo: t.mandi,
          distanceKm: t.distanceKm,
          isCurrent: t.isCurrent,
          modalPrice: price.modalPrice,
          minPrice: price.minPrice,
          maxPrice: price.maxPrice,
          varietyName: price.varietyName,
          isLive: price.isLive,
          isCachedOffline: Boolean(price.isCachedOffline),
          arrivalDate: price.arrivalDate || price.lastUpdated,
          provenance: price.provenance,
        };
      })
    );

    const ranked = [...settled].sort((a, b) => b.modalPrice - a.modalPrice);
    const currentRow = ranked.find((r) => r.isCurrent) || ranked[ranked.length - 1];
    const bestRow = ranked[0];

    return {
      cropId,
      cropInfo,
      currentMandi,
      comparisons: ranked.map((r, idx) => ({
        ...r,
        rank: idx + 1,
        isBest: idx === 0,
        diffFromCurrent: currentRow ? r.modalPrice - currentRow.modalPrice : 0,
      })),
      bestMandi: bestRow?.mandiInfo,
      bestPrice: bestRow?.modalPrice || 0,
      bestDiffVsCurrent: currentRow ? bestRow.modalPrice - currentRow.modalPrice : 0,
      anyLive: ranked.some((r) => r.isLive),
      anyCachedOffline: ranked.some((r) => r.isCachedOffline),
    };
  },

  /**
   * Synchronous reference lookup for immediate/offline reads
   */
  getCropPrice(cropId, mandiId = null) {
    const market = mandiId || this.getPreferredMandi();
    const mandiInfo = this.getMandiById(market);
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

    // Prefer live Agmarknet match (or saved offline snapshot) if cached
    if ((cached?.isLive || cached?.isCachedOffline) && cached.records?.length > 0) {
      const liveMatch = findMatchingLiveRecord(cropId, market, cached.records);
      if (liveMatch) {
        return formatLivePriceRecord(
          liveMatch,
          cropId,
          market,
          benchmarkRecord,
          cached.previousDayRecords,
          cached.dataset,
          { isCachedOffline: Boolean(cached.isCachedOffline && !cached.isLive) }
        );
      }
    }

    if (benchmarkRecord) {
      return {
        ...benchmarkRecord,
        isLive: false,
        isCachedOffline: false,
        source: 'apmc_benchmark',
        lastUpdated: 'Reference APMC Rate',
        mspComparison: getMspComparison(cropId, benchmarkRecord.modalPrice),
        provenance: {
          isLive: false,
          isCachedOffline: false,
          yardName: mandiInfo.name,
          district: mandiInfo.district,
          state: mandiInfo.state,
          commodity: CROPS[cropId]?.name || cropId,
          variety: benchmarkRecord.varietyName || 'Standard FAQ',
          grade: 'FAQ',
          arrivalDate: 'Reference Benchmark',
          dataset: 'KisanVani Offline APMC Baseline',
          sourceAgency: 'Historical APMC Modal Corridor',
        },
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
      isCachedOffline: false,
      source: 'apmc_benchmark',
      mspComparison: getMspComparison(cropId, b.modal),
      provenance: {
        isLive: false,
        isCachedOffline: false,
        yardName: mandiInfo.name,
        district: mandiInfo.district,
        state: mandiInfo.state,
        commodity: cropInfo.name,
        variety: cropInfo.defaultVariety || 'FAQ',
        grade: 'FAQ',
        arrivalDate: 'Reference Benchmark',
        dataset: 'KisanVani Offline APMC Baseline',
        sourceAgency: 'Historical APMC Modal Corridor',
      },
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
    const mandiInfo = this.getMandiById(market);
    const liveInfo = liveCache[market];

    // Use live Agmarknet records (or saved offline snapshot) when populated
    if ((liveInfo?.isLive || liveInfo?.isCachedOffline) && liveInfo.records?.length > 0) {
      const isLiveNow = Boolean(liveInfo.isLive);
      const isCachedOffline = Boolean(liveInfo.isCachedOffline && !isLiveNow);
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
          isLive: isLiveNow,
          isCachedOffline,
          arrivalDate: rec.arrival_date,
          mspComparison: mappedId ? getMspComparison(mappedId, modal) : { hasMsp: false },
          provenance: {
            isLive: isLiveNow,
            isCachedOffline,
            yardName: rec.market || mandiInfo.name,
            district: rec.district || mandiInfo.district,
            state: rec.state || mandiInfo.state,
            commodity: rec.commodity,
            variety: rec.variety || 'FAQ',
            grade: rec.grade || 'FAQ',
            arrivalDate: rec.arrival_date || liveInfo.arrivalDate,
            dataset: isCachedOffline ? 'Saved Offline Agmarknet Snapshot' : 'Agmarknet Daily Feed',
            sourceAgency: 'Ministry of Agriculture & Farmers Welfare (data.gov.in)',
          },
        });
      }

      if (liveItems.length > 0) {
        return {
          mandi: mandiInfo,
          items: liveItems,
          total: liveItems.length,
          isLiveAgmarknet: isLiveNow,
          isCachedOffline,
          arrivalDate: liveInfo.arrivalDate,
          lastUpdated: isCachedOffline
            ? `Saved (${liveInfo.arrivalDate || liveInfo.timestamp || 'Offline'})`
            : `Agmarknet (${liveInfo.arrivalDate || liveInfo.timestamp})`,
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
          isCachedOffline: false,
          mspComparison: getMspComparison(record.cropId, record.modalPrice),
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
            isCachedOffline: false,
            mspComparison: getMspComparison(c, template.modalPrice),
          });
        }
      });
    }

    return {
      mandi: mandiInfo,
      items: catalogItems,
      total: catalogItems.length,
      isLiveAgmarknet: false,
      isCachedOffline: false,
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
   * Build 7-day / 30-day price trend using real Agmarknet multi-day history when available
   */
  buildMonthlyTrendFromPrice(priceData, cropId, market, historyPoints = []) {
    const cropInfo = CROPS[cropId] || CROPS.tomato;
    const mandiInfo = this.getMandiById(market);

    const currentPrice = priceData.modalPrice || 1800;
    const validPoints = Array.isArray(historyPoints)
      ? historyPoints.filter((p) => Number(p.modal_price) > 0)
      : [];
    const hasRealHistory = validPoints.length >= 2;

    const historyAvg = hasRealHistory
      ? Math.round(validPoints.reduce((s, p) => s + Number(p.modal_price), 0) / validPoints.length)
      : null;
    const historyHigh = hasRealHistory
      ? Math.max(...validPoints.map((p) => Number(p.max_price) || Number(p.modal_price)))
      : null;
    const historyLow = hasRealHistory
      ? Math.min(...validPoints.map((p) => Number(p.min_price) || Number(p.modal_price)))
      : null;

    const monthlyAverage = historyAvg || priceData.monthlyAverage || Math.round(currentPrice * 0.92);
    const monthlyHigh = historyHigh || priceData.monthlyHigh || Math.round(currentPrice * 1.18);
    const monthlyLow = historyLow || priceData.monthlyLow || Math.round(currentPrice * 0.78);
    const diff = currentPrice - monthlyAverage;
    const trend = diff > 50 ? 'rising' : diff < -50 ? 'falling' : 'stable';

    const windowLabelEn = hasRealHistory ? `${validPoints.length}-day` : '30-day';
    const windowLabelHi = hasRealHistory ? `${validPoints.length} दिनों के` : '30 दिनों के';
    const windowLabelKn = hasRealHistory ? `${validPoints.length} ದಿನಗಳ` : '30 ದಿನಗಳ';
    const windowLabelTe = hasRealHistory ? `${validPoints.length} రోజుల` : '30 రోజుల';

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
      historyPoints: validPoints,
      hasRealHistory,
      isLive: Boolean(priceData.isLive),
      isCachedOffline: Boolean(priceData.isCachedOffline || (!priceData.isLive && hasRealHistory)),
      lastUpdated: priceData.lastUpdated,
      provenance: priceData.provenance,
      mspComparison: priceData.mspComparison || getMspComparison(cropId, currentPrice),
      recommendationHi: `आज का भाव ${windowLabelHi} औसत (₹${monthlyAverage}) से ₹${Math.abs(diff)} ${diff >= 0 ? 'अधिक' : 'कम'} है।`,
      recommendationKn: `ಇಂದಿನ ದರ ${windowLabelKn} ಸರಾಸರಿಗಿಂತ (₹${monthlyAverage}) ₹${Math.abs(diff)} ${diff >= 0 ? 'ಹೆಚ್ಚಾಗಿದೆ' : 'ಕಡಿಮೆಯಾಗಿದೆ'}.`,
      recommendationTe: `ఈరోజు ధర ${windowLabelTe} సగటు (₹${monthlyAverage}) కంటే ₹${Math.abs(diff)} ${diff >= 0 ? 'ఎక్కువ' : 'తక్కువ'}గా ఉంది.`,
      recommendationEn: `Current price is ₹${Math.abs(diff)} ${diff >= 0 ? 'above' : 'below'} ${windowLabelEn} average (₹${monthlyAverage}).`,
    };
  },

  getMonthlyTrend(cropId, mandiId = null) {
    const market = mandiId || this.getPreferredMandi();
    const priceData = this.getCropPrice(cropId, market);
    return this.buildMonthlyTrendFromPrice(priceData, cropId, market, []);
  },

  async getMonthlyTrendLive(cropId, mandiId = null) {
    const market = mandiId || this.getPreferredMandi();
    const [priceData, historyPoints] = await Promise.all([
      this.getCropPriceLive(cropId, market),
      this.fetchCropHistoryLive(cropId, market, 7),
    ]);
    return this.buildMonthlyTrendFromPrice(priceData, cropId, market, historyPoints);
  },

  getAllMandis() {
    const customMap = this.getCustomMandisMap();
    return [...Object.values(MANDIS), ...Object.values(customMap)];
  },
};
