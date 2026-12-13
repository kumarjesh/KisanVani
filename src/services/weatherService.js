import { MANDIS, WEATHER_FORECASTS } from '../data/mockDatabase.js';
import { EXTRA_WEATHER_TRANSLATIONS } from '../data/langSpeechWeather.js';

const WEATHER_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const WEATHER_STORAGE_KEY = 'kisanvani_weather_cache';
const WEATHER_OFFLINE_MAX_AGE_MS = 72 * 60 * 60 * 1000; // 72 hours offline retention
const weatherCache = {};

function isWeatherOffline() {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

function saveWeatherSnapshot(cacheKey, fetchedAt, data) {
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(WEATHER_STORAGE_KEY);
    const store = raw ? JSON.parse(raw) : {};
    store[cacheKey] = { fetchedAt, data };
    const entries = Object.entries(store);
    if (entries.length > 8) {
      entries.sort((a, b) => (b[1]?.fetchedAt || 0) - (a[1]?.fetchedAt || 0));
      localStorage.setItem(WEATHER_STORAGE_KEY, JSON.stringify(Object.fromEntries(entries.slice(0, 8))));
    } else {
      localStorage.setItem(WEATHER_STORAGE_KEY, JSON.stringify(store));
    }
  } catch {
    // ignore storage quota errors
  }
}

function loadOfflineWeatherSnapshot(cacheKey) {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(WEATHER_STORAGE_KEY);
    if (!raw) return null;
    const store = JSON.parse(raw);
    const entry = store?.[cacheKey];
    if (!entry?.data || !entry?.data?.today) return null;
    if (Date.now() - (entry.fetchedAt || 0) > WEATHER_OFFLINE_MAX_AGE_MS) return null;
    return entry;
  } catch {
    return null;
  }
}

export function clearWeatherCache() {
  Object.keys(weatherCache).forEach((k) => delete weatherCache[k]);
}

/**
 * Maps WMO Weather Interpretation Codes (from Open-Meteo) to localized strings & icons.
 */
function describeWmoCode(code = 0) {
  if (code === 0) {
    return {
      wmoKey: 'clear',
      icon: 'sun-cloud',
      en: 'Clear & Sunny Sky',
      hi: 'साफ आसमान व धूप',
      kn: 'ಸ್ಪಷ್ಟ ಆಕಾಶ ಮತ್ತು ಬಿಸಿಲು',
      te: 'స్పష్టమైన ఆకాశం, ఎండ',
    };
  }
  if (code >= 1 && code <= 3) {
    return {
      wmoKey: code === 3 ? 'overcast' : 'partly_cloudy',
      icon: 'sun-cloud',
      en: code === 3 ? 'Overcast Clouds' : 'Partly Cloudy',
      hi: code === 3 ? 'घने बादल छाए हैं' : 'हल्के बादल व धूप',
      kn: code === 3 ? 'ದಟ್ಟ ಮೋಡ ಕವಿದ ವಾತಾವರಣ' : 'ಭಾಗಶಃ ಮೋಡ ಮತ್ತು ಬಿಸಿಲು',
      te: code === 3 ? 'దట్టమైన మేఘాలు' : 'పాక్షిక మేఘావృతం',
    };
  }
  if (code === 45 || code === 48) {
    return {
      wmoKey: 'fog',
      icon: 'sun-cloud',
      en: 'Morning Fog / Mist',
      hi: 'हल्का कोहरा व धुंध',
      kn: 'ಬೆಳಗಿನ ಮಂಜು',
      te: 'ఉదయపు పొగమంచు',
    };
  }
  if (code >= 51 && code <= 57) {
    return {
      wmoKey: 'drizzle',
      icon: 'rain',
      en: 'Light Drizzle',
      hi: 'हल्की रिमझिम फुहारें',
      kn: 'ತುಂತುರು ಮಳೆ',
      te: 'చిరు జల్లులు',
    };
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return {
      wmoKey: 'rain',
      icon: 'rain',
      en: 'Rain & Showers',
      hi: 'बारिश की संभावना',
      kn: 'ಮಳೆ ಸಾಧ್ಯತೆ',
      te: 'వర్షం సూచన',
    };
  }
  if (code >= 95) {
    return {
      wmoKey: 'thunder',
      icon: 'rain',
      en: 'Thunderstorms Likely',
      hi: 'गरज के साथ तेज बारिश',
      kn: 'ಗುಡುಗು ಸಹಿತ ಮಳೆ',
      te: 'ఉరుములతో కూడిన వర్షం',
    };
  }
  return {
    wmoKey: 'fair',
    icon: 'sun-cloud',
    en: 'Fair Weather',
    hi: 'सामान्य मौसम',
    kn: 'ಸಾಮಾನ್ಯ ಹವಾಮಾನ',
    te: 'సాధారణ వాతావరణం',
  };
}

/**
 * Derives localized pesticide spraying advisory from real weather metrics.
 */
function buildSprayAdvisory({ rainProb, precipitationMm, windSpeedKmh, weatherCode }) {
  const highRainRisk = rainProb >= 50 || precipitationMm >= 0.5 || weatherCode >= 51;
  const highWindRisk = windSpeedKmh >= 20;

  if (highRainRisk) {
    return {
      sprayKey: 'hold_rain',
      sprayAdvisory: false,
      sprayReasonEn: `Do not spray today: ${rainProb}% rain chance risks washing away pesticides.`,
      sprayReasonHi: `आज दवा का छिड़काव न करें: बारिश की ${rainProb}% संभावना से दवा धुल सकती है।`,
      sprayReasonKn: `ಇಂದು ಔಷಧಿ ಸಿಂಪಡಣೆ ಬೇಡ: ${rainProb}% ಮಳೆ ಸಾಧ್ಯತೆಯಿಂದ ಔಷಧಿ ಕೊಚ್ಚಿಹೋಗಬಹುದು.`,
      sprayReasonTe: `ఈరోజు పిచికారీ చేయవద్దు: ${rainProb}% వర్షం వల్ల మందు కొట్టుకుపోవచ్చు.`,
    };
  }

  if (highWindRisk) {
    return {
      sprayKey: 'hold_wind',
      sprayAdvisory: false,
      sprayReasonEn: `Hold spraying: Strong winds (${windSpeedKmh} km/h) can cause spray drift.`,
      sprayReasonHi: `छिड़काव टालें: तेज हवा (${windSpeedKmh} km/h) से दवा उड़ सकती है।`,
      sprayReasonKn: `ಸಿಂಪಡಣೆ ಮುಂದೂಡಿ: ಜೋರಾದ ಗಾಳಿ (${windSpeedKmh} km/h) ಇದೆ.`,
      sprayReasonTe: `పిచికారీ వాయిదా వేయండి: బలమైన గాలులు (${windSpeedKmh} km/h) వీస్తున్నాయి.`,
    };
  }

  return {
    sprayKey: 'good',
    sprayAdvisory: true,
    sprayReasonEn: `Good conditions for spraying (${rainProb}% rain risk, wind ${windSpeedKmh} km/h).`,
    sprayReasonHi: `मौसम अनुकूल है (${rainProb}% बारिश, हवा ${windSpeedKmh} km/h), छिड़काव किया जा सकता है।`,
    sprayReasonKn: `ಸಿಂಪಡಣೆಗೆ ಅನುಕೂಲಕರ ಹವಾಮಾನ (${rainProb}% ಮಳೆ, ಗಾಳಿ ${windSpeedKmh} km/h).`,
    sprayReasonTe: `పిచికారీకి అనుకూలమైన వాతావరణం (${rainProb}% వర్ష సూచన, గాలి ${windSpeedKmh} km/h).`,
  };
}

const CUSTOM_MANDIS_KEY = 'kisanvani_custom_mandis';

function loadCustomMandisMap() {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(CUSTOM_MANDIS_KEY);
      if (raw) return JSON.parse(raw);
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

function resolveMandiObj(mandiId = 'kolar', mandiOverride = null) {
  if (mandiOverride && mandiOverride.lat && mandiOverride.lon) return mandiOverride;
  if (MANDIS[mandiId]) return MANDIS[mandiId];
  const customMap = loadCustomMandisMap();
  if (customMap[mandiId] && customMap[mandiId].lat && customMap[mandiId].lon) {
    return customMap[mandiId];
  }
  return MANDIS.kolar;
}

function formatHour12(hour24) {
  if (hour24 === 0) return '12 AM';
  if (hour24 < 12) return `${hour24} AM`;
  if (hour24 === 12) return '12 PM';
  return `${hour24 - 12} PM`;
}

function computeHourlySprayWindows(hourly = null) {
  if (!hourly || !Array.isArray(hourly.time) || hourly.time.length === 0) {
    return null;
  }

  // Filter today's daytime hours (05:00 to 20:00 on day 0)
  const firstDate = hourly.time[0]?.slice(0, 10);
  const todayHours = [];
  for (let i = 0; i < hourly.time.length; i += 1) {
    const t = hourly.time[i];
    if (!t || !t.startsWith(firstDate)) continue;
    const hr = Number(t.slice(11, 13));
    if (hr < 5 || hr > 20) continue;
    const wind = Number(hourly.wind_speed_10m?.[i] ?? 10);
    const rain = Number(hourly.precipitation_probability?.[i] ?? 0);
    const code = Number(hourly.weather_code?.[i] ?? 0);
    const humidity = Number(hourly.relative_humidity_2m?.[i] ?? 55);
    const temp = Number(hourly.temperature_2m?.[i] ?? 28);
    const safe = wind < 18 && rain < 40 && code < 51;
    todayHours.push({ hr, wind, rain, code, humidity, temp, safe });
  }

  if (todayHours.length === 0) return null;

  const blockDefs = [
    {
      key: 'morning',
      minHr: 5,
      maxHr: 11,
      range: '6AM–11AM',
      en: 'Morning',
      hi: 'सुबह',
      kn: 'ಬೆಳಿಗ್ಗೆ',
      te: 'ఉదయం',
    },
    {
      key: 'afternoon',
      minHr: 12,
      maxHr: 16,
      range: '12PM–4PM',
      en: 'Afternoon',
      hi: 'दोपहर',
      kn: 'ಮಧ್ಯಾಹ್ನ',
      te: 'మధ్యాహ్నం',
    },
    {
      key: 'evening',
      minHr: 17,
      maxHr: 20,
      range: '5PM–8PM',
      en: 'Evening',
      hi: 'शाम',
      kn: 'ಸಂಜೆ',
      te: 'సాయంత్రం',
    },
  ];

  const slots = blockDefs.map((def) => {
    const hrs = todayHours.filter((h) => h.hr >= def.minHr && h.hr <= def.maxHr);
    if (hrs.length === 0) {
      return { ...def, safe: true, avgWind: 8, maxRain: 10, avgTemp: 28 };
    }
    const avgWind = Math.round(hrs.reduce((s, h) => s + h.wind, 0) / hrs.length);
    const maxRain = Math.round(Math.max(...hrs.map((h) => h.rain)));
    const avgTemp = Math.round(hrs.reduce((s, h) => s + h.temp, 0) / hrs.length);
    const maxCode = Math.max(...hrs.map((h) => h.code));
    const safe = avgWind < 18 && maxRain < 40 && maxCode < 51;
    return { ...def, safe, avgWind, maxRain, avgTemp };
  });

  // Find longest contiguous safe run among todayHours (focus 6AM..19PM)
  let bestRun = [];
  let currentRun = [];
  for (const h of todayHours) {
    if (h.hr < 6 || h.hr > 19) continue;
    if (h.safe) {
      currentRun.push(h);
      if (currentRun.length > bestRun.length) {
        bestRun = [...currentRun];
      }
    } else {
      currentRun = [];
    }
  }

  // Locate risky hours to warn farmer
  const unsafeHours = todayHours.filter((h) => h.hr >= 6 && h.hr <= 19 && !h.safe);
  const hourlyMaxHumidity = Math.round(Math.max(...todayHours.map((h) => h.humidity)));

  let bestWindow;
  if (bestRun.length >= 2) {
    const startLabel = formatHour12(bestRun[0].hr);
    const endLabel = formatHour12(bestRun[bestRun.length - 1].hr);
    const avgWind = Math.round(bestRun.reduce((s, h) => s + h.wind, 0) / bestRun.length);
    bestWindow = {
      hasSafeWindow: true,
      rangeText: `${startLabel} – ${endLabel}`,
      avgWind,
      en: `${startLabel} – ${endLabel} (Calm wind ${avgWind} km/h)`,
      hi: `${startLabel} – ${endLabel} (हल्की हवा ${avgWind} km/h)`,
      kn: `${startLabel} – ${endLabel} (ಶಾಂತ ಗಾಳಿ ${avgWind} km/h)`,
      te: `${startLabel} – ${endLabel} (తక్కువ గాలి ${avgWind} km/h)`,
    };
  } else {
    bestWindow = {
      hasSafeWindow: false,
      rangeText: null,
      avgWind: Math.round(todayHours.reduce((s, h) => s + h.wind, 0) / todayHours.length),
      en: 'Avoid spraying today (wind gusts or rain risk across hours)',
      hi: 'आज छिड़काव से बचें (तेज हवा या बारिश का खतरा)',
      kn: 'ಇಂದು ಸಿಂಪಡಣೆ ತಪ್ಪಿಸಿ (ಗಾಳಿ ಅಥವಾ ಮಳೆ ಸಾಧ್ಯತೆ)',
      te: 'ఈరోజు పిచికారీ వద్దు (గాలి లేదా వర్షం ముప్పు)',
    };
  }

  let avoidNote = null;
  if (unsafeHours.length > 0 && bestRun.length >= 2) {
    const firstRisk = formatHour12(unsafeHours[0].hr);
    const peakWind = Math.round(Math.max(...unsafeHours.map((h) => h.wind)));
    const peakRain = Math.round(Math.max(...unsafeHours.map((h) => h.rain)));
    const reasonEn = peakRain >= 40 ? `${peakRain}% rain` : `${peakWind} km/h gusts`;
    const reasonHi = peakRain >= 40 ? `${peakRain}% बारिश` : `${peakWind} km/h तेज हवा`;
    const reasonKn = peakRain >= 40 ? `${peakRain}% ಮಳೆ` : `${peakWind} km/h ಗಾಳಿ`;
    const reasonTe = peakRain >= 40 ? `${peakRain}% వర్షం` : `${peakWind} km/h గాలి`;
    avoidNote = {
      en: `Avoid after ${firstRisk} (${reasonEn})`,
      hi: `${firstRisk} के बाद टालें (${reasonHi})`,
      kn: `${firstRisk} ನಂತರ ಬೇಡ (${reasonKn})`,
      te: `${firstRisk} తర్వాత వద్దు (${reasonTe})`,
    };
  }

  return {
    slots,
    bestWindow,
    avoidNote,
    hourlyMaxHumidity,
  };
}

export function computeDiseaseRisk({
  temp = 28,
  maxTemp = 31,
  minTemp = 20,
  humidity = 55,
  hourlyMaxHumidity = null,
  rainProb = 10,
  activeCropId = null,
  savedCrops = [],
} = {}) {
  const effectiveHumidity = Math.max(Number(humidity) || 0, Number(hourlyMaxHumidity) || 0);
  const fungalCrops = ['tomato', 'potato', 'onion', 'chilli', 'chilli_dry', 'brinjal', 'capsicum', 'grapes'];
  const heatCrops = ['chilli', 'chilli_dry', 'cotton', 'onion', 'okra', 'tomato'];
  const dewCrops = ['wheat', 'grapes', 'pomegranate', 'cabbage', 'cauliflower', 'cucumber'];

  const watched = [activeCropId, ...(Array.isArray(savedCrops) ? savedCrops : [])].filter(Boolean);

  if ((effectiveHumidity >= 80 && temp >= 14 && temp <= 32) || (effectiveHumidity >= 72 && rainProb >= 55)) {
    const focusMatch = watched.some((c) => fungalCrops.includes(c));
    return {
      level: 'fungal',
      severity: 'high',
      humidityPeak: effectiveHumidity,
      highlightMatch: focusMatch,
      titleEn: 'Fungal / Blight Risk Alert',
      titleHi: 'फफूंद / झुलसा रोग चेतावनी',
      titleKn: 'ಶಿಲೀಂಧ್ರ / ಅಂಗಮಾರಿ ರೋಗ ಎಚ್ಚರಿಕೆ',
      titleTe: 'ఫంగస్ / ఆకుమచ్చ తెగులు హెచ్చరిక',
      adviceEn: `Sustained ${effectiveHumidity}% humidity triggers Early/Late Blight & mildew in Tomato, Potato, Onion & Chilli. Keep drainage clear and check undersides of leaves.`,
      adviceHi: `अधिक नमी (${effectiveHumidity}%) से टमाटर, आलू, प्याज और मिर्च में झुलसा व फफूंद रोग बढ़ सकता है। जल निकासी व पत्तियों की जांच रखें।`,
      adviceKn: `ಹೆಚ್ಚಿನ ತೇವಾಂಶದಿಂದ (${effectiveHumidity}%) ಟೊಮೇಟೊ, ಆಲೂಗಡ್ಡೆ, ಈರುಳ್ಳಿ ಮತ್ತು ಮೆಣಸಿನಕಾಯಿಯಲ್ಲಿ ಅಂಗಮಾರಿ/ಶಿಲೀಂಧ್ರ ರೋಗ ಸಾಧ್ಯತೆ ಇದೆ. ಎಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.`,
      adviceTe: `అధిక తేమ (${effectiveHumidity}%) వల్ల టమాటా, బంగాళదుంప, ఉల్లి మరియు మిర్చిలో ఆకుమచ్చ/బూజు తెగులు వచ్చే అవకాశం ఉంది. ఆకుల కింద పరిశీలించండి.`,
    };
  }

  if (maxTemp >= 34 && effectiveHumidity <= 40) {
    const focusMatch = watched.some((c) => heatCrops.includes(c));
    return {
      level: 'heat_thrips',
      severity: 'medium',
      humidityPeak: effectiveHumidity,
      highlightMatch: focusMatch,
      titleEn: 'Thrips & Dry Heat Stress',
      titleHi: 'थ्रिप्स व तेज गर्मी चेतावनी',
      titleKn: 'ಥ್ರಿಪ್ಸ್ ಮತ್ತು ಬಿಸಿಲಿನ ಒತ್ತಡ',
      titleTe: 'తామర పురుగు & అధిక వేడి హెచ్చరిక',
      adviceEn: `Hot dry weather (${maxTemp}°C, ${effectiveHumidity}% humidity) favors thrips & mites in Chilli, Onion & Cotton. Irrigate lightly in evening.`,
      adviceHi: `शुष्क व गर्म मौसम (${maxTemp}°C) से मिर्च, प्याज और कपास में थ्रिप्स व माइट्स का प्रकोप हो सकता है। शाम को हल्की सिंचाई करें।`,
      adviceKn: `ಒಣ ಮತ್ತು ಬಿಸಿ ಹವಾಮಾನದಿಂದ (${maxTemp}°C) ಮೆಣಸಿನಕಾಯಿ, ಈರುಳ್ಳಿ ಮತ್ತು ಹತ್ತಿಯಲ್ಲಿ ಥ್ರಿಪ್ಸ್ ಕೀಟ ಹೆಚ್ಚಾಗಬಹುದು. ಸಂಜೆ ನೀರು ಹಾಯಿಸಿ.`,
      adviceTe: `పొడి మరియు అధిక వేడి (${maxTemp}°C) వల్ల మిర్చి, ఉల్లి, పత్తిలో తామర పురుగులు పెరగవచ్చు. సాయంత్రం తడి ఇవ్వండి.`,
    };
  }

  if (minTemp <= 15 && effectiveHumidity >= 75) {
    const focusMatch = watched.some((c) => dewCrops.includes(c));
    return {
      level: 'dew_rust',
      severity: 'medium',
      humidityPeak: effectiveHumidity,
      highlightMatch: focusMatch,
      titleEn: 'Cool Dew / Mildew Watch',
      titleHi: 'सुबह की ओस व बुकनी रोग सतर्कता',
      titleKn: 'ತಂಪು ಮಂಜು / ಬೂದಿ ರೋಗ ಎಚ್ಚರಿಕೆ',
      titleTe: 'చలి మంచు / బూడిద తెగులు హెచ్చరిక',
      adviceEn: `Cool nights (${minTemp}°C) with ${effectiveHumidity}% humidity raise powdery mildew & rust risk on Wheat, Vegetables & Grapes.`,
      adviceHi: `ठंडी रात (${minTemp}°C) व ${effectiveHumidity}% नमी से गेहूं, सब्जियों और अंगूर में बुकनी व रतुआ रोग का खतरा है।`,
      adviceKn: `ತಂಪಾದ ರಾತ್ರಿ (${minTemp}°C) ಮತ್ತು ${effectiveHumidity}% ತೇವಾಂಶದಿಂದ ಗೋಧಿ, ದ್ರಾಕ್ಷಿ ಮತ್ತು ತರಕಾರಿಗಳಲ್ಲಿ ಬೂದಿ ರೋಗ ಬರಬಹುದು.`,
      adviceTe: `చల్లని రాత్రి (${minTemp}°C) మరియు ${effectiveHumidity}% తేమ వల్ల గోధుమ, ద్రాక్ష మరియు కూరగాయల్లో బూడిద తెగులు రావచ్చు.`,
    };
  }

  return {
    level: 'low',
    severity: 'low',
    humidityPeak: effectiveHumidity,
    highlightMatch: false,
    titleEn: 'Low Crop Disease Pressure',
    titleHi: 'कम रोग जोखिम (सुरक्षित)',
    titleKn: 'ಕಡಿಮೆ ರೋಗದ ಅಪಾಯ',
    titleTe: 'తక్కువ తెగులు ముప్పు',
    adviceEn: `Balanced humidity (${effectiveHumidity}%) and ${temp}°C keep major fungal and pest risks low today.`,
    adviceHi: `संतुलित नमी (${effectiveHumidity}%) और ${temp}°C तापमान के कारण आज फफूंद रोग का खतरा कम है।`,
    adviceKn: `ಸಮತೋಲಿತ ತೇವಾಂಶ (${effectiveHumidity}%) ಮತ್ತು ${temp}°C ತಾಪಮಾನದಿಂದ ಇಂದು ರೋಗ ಬಾಧೆ ಕಡಿಮೆ ಇದೆ.`,
    adviceTe: `సమతుల్య తేమ (${effectiveHumidity}%) మరియు ${temp}°C ఉష్ణోగ్రత వల్ల ఈరోజు తెగుళ్ల ముప్పు తక్కువగా ఉంది.`,
  };
}

/**
 * Fetches live hyper-local forecast + hourly spray windows from Open-Meteo (zero API key required)
 * using the selected mandi's exact lat/lon coordinates (including Pan-India dynamic districts).
 * Automatically falls back to WEATHER_FORECASTS if offline or unreachable.
 */
export async function fetchLiveWeather(mandiId = 'kolar', options = {}) {
  const { activeCropId = null, savedCrops = [], mandiOverride = null, forceRefresh = false } = options || {};
  const mandi = resolveMandiObj(mandiId, mandiOverride);
  const marketKey = MANDIS[mandi.id] ? mandi.id : 'kolar';
  const cacheKey = mandi.id || marketKey;
  const offlineNow = isWeatherOffline();

  const cached = weatherCache[cacheKey];
  const staleOfflineEntryOnline = !offlineNow && cached?.data && !cached.data.isLive;
  if (!forceRefresh && !staleOfflineEntryOnline && cached && Date.now() - cached.fetchedAt < WEATHER_CACHE_TTL_MS) {
    const dRisk = computeDiseaseRisk({
      temp: cached.data.today.temperature,
      maxTemp: cached.data.today.maxTemp,
      minTemp: cached.data.today.minTemp,
      humidity: parseInt(cached.data.today.humidity, 10) || 55,
      hourlyMaxHumidity: cached.data.sprayWindows?.hourlyMaxHumidity || null,
      rainProb: cached.data.today.rainProbability,
      activeCropId,
      savedCrops,
    });
    return {
      ...cached.data,
      diseaseRisk: dRisk,
    };
  }

  const lat = mandi.lat;
  const lon = mandi.lon;

  if (typeof fetch !== 'undefined' && !offlineNow && lat && lon) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 5500) : null;

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,precipitation&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=3`;

      const res = await fetch(url, {
        signal: controller ? controller.signal : undefined,
        headers: { Accept: 'application/json' },
      });

      if (timeoutId) clearTimeout(timeoutId);

      if (res.ok) {
        const json = await res.json();
        const current = json.current || {};
        const daily = json.daily || {};
        const hourly = json.hourly || null;

        const todayMaxTemp = daily.temperature_2m_max?.[0] ?? current.temperature_2m ?? 28;
        const todayMinTemp = daily.temperature_2m_min?.[0] ?? todayMaxTemp - 7;
        const currentTemp = Math.round(current.temperature_2m ?? todayMaxTemp);
        const rainProb = Math.round(daily.precipitation_probability_max?.[0] ?? 0);
        const windSpeed = Math.round(current.wind_speed_10m ?? 10);
        const humidity = Math.round(current.relative_humidity_2m ?? 55);
        const weatherCode = Number(current.weather_code ?? daily.weather_code?.[0] ?? 0);
        const precipitationMm = Number(current.precipitation ?? 0);

        const cond = describeWmoCode(weatherCode);
        const advisory = buildSprayAdvisory({
          rainProb,
          precipitationMm,
          windSpeedKmh: windSpeed,
          weatherCode,
        });
        const sprayWindows = computeHourlySprayWindows(hourly);

        // Enrich spray reason with time-of-day window when available
        const bestW = sprayWindows?.bestWindow;
        const enrichedReasonEn = bestW?.hasSafeWindow
          ? `${advisory.sprayReasonEn} Best window: ${bestW.en}.`
          : advisory.sprayReasonEn;
        const enrichedReasonHi = bestW?.hasSafeWindow
          ? `${advisory.sprayReasonHi} सही समय: ${bestW.hi}।`
          : advisory.sprayReasonHi;
        const enrichedReasonKn = bestW?.hasSafeWindow
          ? `${advisory.sprayReasonKn} ಉತ್ತಮ ಸಮಯ: ${bestW.kn}.`
          : advisory.sprayReasonKn;
        const enrichedReasonTe = bestW?.hasSafeWindow
          ? `${advisory.sprayReasonTe} సరైన సమయం: ${bestW.te}.`
          : advisory.sprayReasonTe;

        const days = [0, 1, 2].map((idx) => {
          const dayMax = daily.temperature_2m_max?.[idx];
          const dayRain = daily.precipitation_probability_max?.[idx];
          const dayCode = Number(daily.weather_code?.[idx] ?? 0);
          const dayDesc = describeWmoCode(dayCode);
          return {
            day: idx === 0 ? 'Today' : idx === 1 ? 'Tomorrow' : 'Day 3',
            temp: dayMax != null ? `${Math.round(dayMax)}°C` : `${currentTemp}°C`,
            rain: dayRain != null ? `${Math.round(dayRain)}%` : `${rainProb}%`,
            icon: dayDesc.icon,
          };
        });

        const observedTime = new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        });

        const baseFormatted = {
          locationName: `${mandi.district || mandi.name}, ${mandi.state}`,
          mandiInfo: mandi,
          isLive: true,
          isCachedOffline: false,
          source: 'open_meteo',
          observedAt: observedTime,
          today: {
            temperature: currentTemp,
            maxTemp: Math.round(todayMaxTemp),
            minTemp: Math.round(todayMinTemp),
            unit: '°C',
            rainProbability: rainProb,
            wmoKey: cond.wmoKey,
            sprayKey: advisory.sprayKey,
            condition: cond.en,
            conditionEn: cond.en,
            conditionHi: cond.hi,
            conditionKn: cond.kn,
            conditionTe: cond.te,
            sprayAdvisory: bestW ? bestW.hasSafeWindow : advisory.sprayAdvisory,
            sprayReasonEn: enrichedReasonEn,
            sprayReasonHi: enrichedReasonHi,
            sprayReasonKn: enrichedReasonKn,
            sprayReasonTe: enrichedReasonTe,
            humidity: `${humidity}%`,
            windSpeed: `${windSpeed} km/h`,
          },
          sprayWindows,
          days,
        };

        const fetchedAt = Date.now();
        weatherCache[cacheKey] = {
          fetchedAt,
          data: baseFormatted,
        };
        saveWeatherSnapshot(cacheKey, fetchedAt, baseFormatted);

        return {
          ...baseFormatted,
          diseaseRisk: computeDiseaseRisk({
            temp: currentTemp,
            maxTemp: Math.round(todayMaxTemp),
            minTemp: Math.round(todayMinTemp),
            humidity,
            hourlyMaxHumidity: sprayWindows?.hourlyMaxHumidity || null,
            rainProb,
            activeCropId,
            savedCrops,
          }),
        };
      }
    } catch (err) {
      if (timeoutId) clearTimeout(timeoutId);
      console.warn('[weatherService] Open-Meteo fetch failed, using offline fallback:', err.message);
    }
  }

  const offlineSaved = loadOfflineWeatherSnapshot(cacheKey);
  if (offlineSaved?.data) {
    const savedData = {
      ...offlineSaved.data,
      locationName: `${mandi.district || mandi.name}, ${mandi.state}`,
      mandiInfo: mandi,
      isLive: false,
      isCachedOffline: true,
      source: 'offline_saved',
      savedAt: offlineSaved.fetchedAt,
    };
    weatherCache[cacheKey] = {
      fetchedAt: Date.now(),
      data: savedData,
    };
    return {
      ...savedData,
      diseaseRisk: computeDiseaseRisk({
        temp: savedData.today.temperature,
        maxTemp: savedData.today.maxTemp,
        minTemp: savedData.today.minTemp,
        humidity: parseInt(savedData.today.humidity, 10) || 55,
        hourlyMaxHumidity: savedData.sprayWindows?.hourlyMaxHumidity || null,
        rainProb: savedData.today.rainProbability,
        activeCropId,
        savedCrops,
      }),
    };
  }

  const fallback = WEATHER_FORECASTS[marketKey] || WEATHER_FORECASTS.kolar || WEATHER_FORECASTS.nashik;
  const fallbackHum = parseInt(fallback.today.humidity, 10) || 55;
  const fallbackRain = Number(fallback.today.rainProbability ?? 20);
  const fallbackTemp = Number(fallback.today.temperature ?? 29);

  return {
    ...fallback,
    locationName: `${mandi.district || mandi.name}, ${mandi.state}`,
    mandiInfo: mandi,
    isLive: false,
    isCachedOffline: false,
    source: 'offline_fallback',
    today: {
      ...fallback.today,
      wmoKey: 'fair',
      sprayKey: fallback.today.sprayAdvisory ? 'good' : 'hold_rain',
      maxTemp: fallbackTemp + 2,
      minTemp: fallbackTemp - 6,
      conditionEn: fallback.today.conditionEn || fallback.today.condition,
      sprayReasonEn:
        fallback.today.sprayReasonEn ||
        (fallback.today.sprayAdvisory
          ? 'Weather is favorable, safe to spray pesticides.'
          : 'Do not spray pesticides today due to rain risk.'),
    },
    sprayWindows: {
      bestWindow: {
        hasSafeWindow: Boolean(fallback.today.sprayAdvisory),
        rangeText: fallback.today.sprayAdvisory ? '6 AM – 10 AM' : null,
        avgWind: parseInt(fallback.today.windSpeed, 10) || 10,
        en: fallback.today.sprayAdvisory ? '6 AM – 10 AM (Calm morning air)' : 'Avoid spraying today (rain/wind risk)',
        hi: fallback.today.sprayAdvisory ? 'सुबह 6 – 10 बजे (शांत हवा)' : 'आज छिड़काव से बचें',
        kn: fallback.today.sprayAdvisory ? 'ಬೆಳಿಗ್ಗೆ 6 – 10 ಗಂಟೆ (ಶಾಂತ ಗಾಳಿ)' : 'ಇಂದು ಸಿಂಪಡಣೆ ತಪ್ಪಿಸಿ',
        te: fallback.today.sprayAdvisory ? 'ఉదయం 6 – 10 గంటలు (తక్కువ గాలి)' : 'ఈరోజు పిచికారీ వద్దు',
      },
      slots: [
        { key: 'morning', range: '6AM–11AM', en: 'Morning', hi: 'सुबह', kn: 'ಬೆಳಿಗ್ಗೆ', te: 'ఉదయం', safe: Boolean(fallback.today.sprayAdvisory), avgWind: 8, maxRain: fallbackRain },
        { key: 'afternoon', range: '12PM–4PM', en: 'Afternoon', hi: 'दोपहर', kn: 'ಮಧ್ಯಾಹ್ನ', te: 'మధ్యాహ్నం', safe: fallbackRain < 35, avgWind: 14, maxRain: fallbackRain },
        { key: 'evening', range: '5PM–8PM', en: 'Evening', hi: 'शाम', kn: 'ಸಂಜೆ', te: 'సాయంత్రం', safe: Boolean(fallback.today.sprayAdvisory), avgWind: 10, maxRain: fallbackRain },
      ],
    },
    diseaseRisk: computeDiseaseRisk({
      temp: fallbackTemp,
      maxTemp: fallbackTemp + 2,
      minTemp: fallbackTemp - 6,
      humidity: fallbackHum,
      rainProb: fallbackRain,
      activeCropId,
      savedCrops,
    }),
  };
}

export function getWeatherTextsForLang(weatherData, lang = 'hi') {
  if (!weatherData) return {};
  const tData = weatherData.today || {};
  const bw = weatherData.sprayWindows?.bestWindow;
  const dr = weatherData.diseaseRisk;

  if (['hi', 'kn', 'te', 'en'].includes(lang)) {
    const cap = lang === 'kn' ? 'Kn' : lang === 'te' ? 'Te' : lang === 'en' ? 'En' : 'Hi';
    return {
      condition: tData[`condition${cap}`] || tData.condition || '',
      sprayReason: tData[`sprayReason${cap}`] || tData.sprayReasonHi || '',
      bestWindowText: bw ? (bw[lang] || bw.en) : '',
      slotLabel: (slot) => slot?.[lang] || slot?.en || '',
      dayTitle: (idx) => {
        if (lang === 'te') return idx === 0 ? 'ఈరోజు' : idx === 1 ? 'రేపు' : 'ఎల్లుండి';
        if (lang === 'kn') return idx === 0 ? 'ಇಂದು' : idx === 1 ? 'ನಾಳೆ' : 'ನಾಡಿದ್ದು';
        if (lang === 'en') return idx === 0 ? 'Today' : idx === 1 ? 'Tomorrow' : 'Day 3';
        return idx === 0 ? 'आज' : idx === 1 ? 'कल' : 'परसों';
      },
      diseaseTitle: dr ? (dr[`title${cap}`] || dr.titleEn) : '',
      diseaseAdvice: dr ? (dr[`advice${cap}`] || dr.adviceEn) : '',
    };
  }

  const ext = EXTRA_WEATHER_TRANSLATIONS[lang] || EXTRA_WEATHER_TRANSLATIONS.mr;
  const cond = ext.wmo?.[tData.wmoKey || 'fair'] || tData.conditionEn || tData.condition;
  const baseSpray = ext.spray?.[tData.sprayKey || (tData.sprayAdvisory ? 'good' : 'hold_rain')] || '';
  const bestRange = bw?.hasSafeWindow && bw?.rangeText ? ` (${ext.spray.best_prefix}: ${bw.rangeText}, ${bw.avgWind} km/h)` : '';
  const bestWindowText = bw?.hasSafeWindow
    ? `${ext.spray.best_prefix}: ${bw.rangeText} (${bw.avgWind} km/h)`
    : (ext.spray.hold_rain || '');

  const dTuple = ext.disease?.[dr?.level || 'low'] || [];
  return {
    condition: cond,
    sprayReason: `${baseSpray}${bestRange}`.trim(),
    bestWindowText,
    slotLabel: (slot) => ext.slots?.[slot?.key] || slot?.en || '',
    dayTitle: (idx) => ext.days?.[idx] || `Day ${idx + 1}`,
    diseaseTitle: dTuple[0] || dr?.titleEn || '',
    diseaseAdvice: dTuple[1] || dr?.adviceEn || '',
  };
}

export const weatherService = {
  fetchLiveWeather,
  computeDiseaseRisk,
  getWeatherTextsForLang,
  clearWeatherCache,
};
