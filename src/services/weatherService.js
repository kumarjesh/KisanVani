import { MANDIS, WEATHER_FORECASTS } from '../data/mockDatabase.js';

const WEATHER_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const weatherCache = {};

/**
 * Maps WMO Weather Interpretation Codes (from Open-Meteo) to localized strings & icons.
 */
function describeWmoCode(code = 0) {
  if (code === 0) {
    return {
      icon: 'sun-cloud',
      en: 'Clear & Sunny Sky',
      hi: 'साफ आसमान व धूप',
      kn: 'ಸ್ಪಷ್ಟ ಆಕಾಶ ಮತ್ತು ಬಿಸಿಲು',
      te: 'స్పష్టమైన ఆకాశం, ఎండ',
    };
  }
  if (code >= 1 && code <= 3) {
    return {
      icon: 'sun-cloud',
      en: code === 3 ? 'Overcast Clouds' : 'Partly Cloudy',
      hi: code === 3 ? 'घने बादल छाए हैं' : 'हल्के बादल व धूप',
      kn: code === 3 ? 'ದಟ್ಟ ಮೋಡ ಕವಿದ ವಾತಾವರಣ' : 'ಭಾಗಶಃ ಮೋಡ ಮತ್ತು ಬಿಸಿಲು',
      te: code === 3 ? 'దట్టమైన మేఘాలు' : 'పాక్షిక మేఘావృతం',
    };
  }
  if (code === 45 || code === 48) {
    return {
      icon: 'sun-cloud',
      en: 'Morning Fog / Mist',
      hi: 'हल्का कोहरा व धुंध',
      kn: 'ಬೆಳಗಿನ ಮಂಜು',
      te: 'ఉదయపు పొగమంచు',
    };
  }
  if (code >= 51 && code <= 57) {
    return {
      icon: 'rain',
      en: 'Light Drizzle',
      hi: 'हल्की रिमझिम फुहारें',
      kn: 'ತುಂತುರು ಮಳೆ',
      te: 'చిరు జల్లులు',
    };
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return {
      icon: 'rain',
      en: 'Rain & Showers',
      hi: 'बारिश की संभावना',
      kn: 'ಮಳೆ ಸಾಧ್ಯತೆ',
      te: 'వర్షం సూచన',
    };
  }
  if (code >= 95) {
    return {
      icon: 'rain',
      en: 'Thunderstorms Likely',
      hi: 'गरज के साथ तेज बारिश',
      kn: 'ಗುಡುಗು ಸಹಿತ ಮಳೆ',
      te: 'ఉరుములతో కూడిన వర్షం',
    };
  }
  return {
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
      sprayAdvisory: false,
      sprayReasonEn: `Do not spray today: ${rainProb}% rain chance risks washing away pesticides.`,
      sprayReasonHi: `आज दवा का छिड़काव न करें: बारिश की ${rainProb}% संभावना से दवा धुल सकती है।`,
      sprayReasonKn: `ಇಂದು ಔಷಧಿ ಸಿಂಪಡಣೆ ಬೇಡ: ${rainProb}% ಮಳೆ ಸಾಧ್ಯತೆಯಿಂದ ಔಷಧಿ ಕೊಚ್ಚಿಹೋಗಬಹುದು.`,
      sprayReasonTe: `ఈరోజు పిచికారీ చేయవద్దు: ${rainProb}% వర్షం వల్ల మందు కొట్టుకుపోవచ్చు.`,
    };
  }

  if (highWindRisk) {
    return {
      sprayAdvisory: false,
      sprayReasonEn: `Hold spraying: Strong winds (${windSpeedKmh} km/h) can cause spray drift.`,
      sprayReasonHi: `छिड़काव टालें: तेज हवा (${windSpeedKmh} km/h) से दवा उड़ सकती है।`,
      sprayReasonKn: `ಸಿಂಪಡಣೆ ಮುಂದೂಡಿ: ಜೋರಾದ ಗಾಳಿ (${windSpeedKmh} km/h) ಇದೆ.`,
      sprayReasonTe: `పిచికారీ వాయిదా వేయండి: బలమైన గాలులు (${windSpeedKmh} km/h) వీస్తున్నాయి.`,
    };
  }

  return {
    sprayAdvisory: true,
    sprayReasonEn: `Good conditions for spraying (${rainProb}% rain risk, wind ${windSpeedKmh} km/h).`,
    sprayReasonHi: `मौसम अनुकूल है (${rainProb}% बारिश, हवा ${windSpeedKmh} km/h), छिड़काव किया जा सकता है।`,
    sprayReasonKn: `ಸಿಂಪಡಣೆಗೆ ಅನುಕೂಲಕರ ಹವಾಮಾನ (${rainProb}% ಮಳೆ, ಗಾಳಿ ${windSpeedKmh} km/h).`,
    sprayReasonTe: `పిచికారీకి అనుకూలమైన వాతావరణం (${rainProb}% వర్ష సూచన, గాలి ${windSpeedKmh} km/h).`,
  };
}

/**
 * Fetches live hyper-local forecast from Open-Meteo (zero API key required)
 * using the selected mandi's exact lat/lon coordinates.
 * Automatically falls back to WEATHER_FORECASTS if offline or unreachable.
 */
export async function fetchLiveWeather(mandiId = 'kolar') {
  const marketKey = MANDIS[mandiId] ? mandiId : 'kolar';
  const mandi = MANDIS[marketKey] || MANDIS.kolar;

  const cached = weatherCache[marketKey];
  if (cached && Date.now() - cached.fetchedAt < WEATHER_CACHE_TTL_MS) {
    return cached.data;
  }

  const lat = mandi.lat;
  const lon = mandi.lon;

  if (typeof fetch !== 'undefined' && lat && lon) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 5000) : null;

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,precipitation&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=3`;

      const res = await fetch(url, {
        signal: controller ? controller.signal : undefined,
        headers: { Accept: 'application/json' },
      });

      if (timeoutId) clearTimeout(timeoutId);

      if (res.ok) {
        const json = await res.json();
        const current = json.current || {};
        const daily = json.daily || {};

        const todayMaxTemp = daily.temperature_2m_max?.[0] ?? current.temperature_2m ?? 28;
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

        const formatted = {
          locationName: `${mandi.district || mandi.name}, ${mandi.state}`,
          mandiInfo: mandi,
          isLive: true,
          source: 'open_meteo',
          observedAt: observedTime,
          today: {
            temperature: currentTemp,
            maxTemp: Math.round(todayMaxTemp),
            minTemp: Math.round(daily.temperature_2m_min?.[0] ?? currentTemp - 6),
            unit: '°C',
            rainProbability: rainProb,
            condition: cond.en,
            conditionEn: cond.en,
            conditionHi: cond.hi,
            conditionKn: cond.kn,
            conditionTe: cond.te,
            sprayAdvisory: advisory.sprayAdvisory,
            sprayReasonEn: advisory.sprayReasonEn,
            sprayReasonHi: advisory.sprayReasonHi,
            sprayReasonKn: advisory.sprayReasonKn,
            sprayReasonTe: advisory.sprayReasonTe,
            humidity: `${humidity}%`,
            windSpeed: `${windSpeed} km/h`,
          },
          days,
        };

        weatherCache[marketKey] = {
          fetchedAt: Date.now(),
          data: formatted,
        };
        return formatted;
      }
    } catch (err) {
      if (timeoutId) clearTimeout(timeoutId);
      console.warn('[weatherService] Open-Meteo fetch failed, using offline fallback:', err.message);
    }
  }

  const fallback = WEATHER_FORECASTS[marketKey] || WEATHER_FORECASTS.kolar || WEATHER_FORECASTS.nashik;
  return {
    ...fallback,
    mandiInfo: mandi,
    isLive: false,
    source: 'offline_fallback',
    today: {
      ...fallback.today,
      conditionEn: fallback.today.conditionEn || fallback.today.condition,
      sprayReasonEn:
        fallback.today.sprayReasonEn ||
        (fallback.today.sprayAdvisory
          ? 'Weather is favorable, safe to spray pesticides.'
          : 'Do not spray pesticides today due to rain risk.'),
    },
  };
}

export const weatherService = {
  fetchLiveWeather,
};
