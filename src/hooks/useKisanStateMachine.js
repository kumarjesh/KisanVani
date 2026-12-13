import { useState, useRef, useEffect, useCallback } from 'react';
import { parseTranscript } from '../utils/nlpParser.js';
import { LOCALIZED_SCRIPTS, MANDIS, CROPS } from '../data/mockDatabase.js';
import { mandiService, convertPriceByUnit } from '../services/mandiService.js';
import { weatherService, getWeatherTextsForLang } from '../services/weatherService.js';
import {
  getLocalizedCropName,
  getLocalizedMandiName,
  getLocalizedUnitSuffix,
} from '../data/translations.js';
import { EXTRA_TREND_ADVICE } from '../data/langSpeechWeather.js';

export const VOICE_STATES = {
  IDLE: 'IDLE',
  LISTENING: 'LISTENING',
  SLOT_PROMPT: 'SLOT_PROMPT',
  SPEAKING: 'SPEAKING',
  FOLLOW_UP: 'FOLLOW_UP',
  NOISE_RETRY: 'NOISE_RETRY',
  AMBIGUOUS_CONFIRM: 'AMBIGUOUS_CONFIRM',
  VISUAL_GRID: 'VISUAL_GRID',
};

function getLocalizedLabel(obj = {}, lang = 'hi', fallbackKey = 'name') {
  if (!obj) return '';
  if (obj.district && (obj.famousFor !== undefined || obj.isCustom)) {
    return getLocalizedMandiName(obj, lang);
  }
  return getLocalizedCropName(obj, lang, CROPS) || obj[fallbackKey] || obj.name || '';
}

function getLocalizedUnitWord(unitType = 'quintal', lang = 'hi') {
  return getLocalizedUnitSuffix(unitType, lang);
}

export function useKisanStateMachine(voiceEngine, initialLang = 'hi') {
  const [currentState, setCurrentState] = useState(VOICE_STATES.IDLE);
  const [language, setLanguageState] = useState(initialLang); // 'hi' | 'kn' | 'te' | 'en'
  const [selectedMandi, setSelectedMandi] = useState(() => mandiService.getPreferredMandi());
  const [savedCrops, setSavedCrops] = useState(() => mandiService.getSavedCrops());
  const [priceUnit, setPriceUnit] = useState('quintal');
  const [consecutiveFailures, setConsecutiveFailures] = useState(0);

  // Entities and Result State
  const [activeSlots, setActiveSlots] = useState({
    crop: null,
    mandi: mandiService.getPreferredMandi(),
    location: mandiService.getPreferredMandi(),
    intent: null,
  });
  const [activeResult, setActiveResult] = useState(null);
  const [ambiguityData, setAmbiguityData] = useState(null);
  const [countdownSeconds, setCountdownSeconds] = useState(8);
  const [isCountdownActive, setIsCountdownActive] = useState(false);
  const [isFetchingLive, setIsFetchingLive] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true
  );

  // Timers and references
  const timerRef = useRef(null);
  const countdownIntervalRef = useRef(null);
  const requestSeqRef = useRef(0);
  const stateRef = useRef(currentState);
  stateRef.current = currentState;
  const langRef = useRef(language);
  langRef.current = language;
  const mandiRef = useRef(selectedMandi);
  mandiRef.current = selectedMandi;
  const savedCropsRef = useRef(savedCrops);
  savedCropsRef.current = savedCrops;

  const toggleSavedCrop = useCallback((cropId) => {
    const next = mandiService.toggleSavedCrop(cropId);
    setSavedCrops(next);
    return next;
  }, []);

  const {
    isListening,
    isSpeaking,
    transcript,
    interimTranscript,
    isAudioUnlocked,
    unlockAudio,
    startListening,
    stopListening,
    speakText,
    stopSpeaking,
    setTranscript,
    setLanguage: setVoiceLanguage,
  } = voiceEngine;

  // Clear all pending timeouts
  const clearAllTimers = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    setIsCountdownActive(false);
  }, []);

  // Start countdown timer
  const startCountdown = useCallback((durationSec = 8, onTimeout) => {
    clearAllTimers();
    setCountdownSeconds(durationSec);
    setIsCountdownActive(true);

    let remaining = durationSec;
    countdownIntervalRef.current = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
        setIsCountdownActive(false);
        if (onTimeout) onTimeout();
      } else {
        setCountdownSeconds(remaining);
      }
    }, 1000);
  }, [clearAllTimers]);

  useEffect(() => {
    // Prefetch live weather and Agmarknet feed for active mandi in the background
    mandiService.fetchLiveMandiFeed(selectedMandi).catch(() => {});
    weatherService.fetchLiveWeather(selectedMandi).catch(() => {});
  }, [selectedMandi]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleOnline = () => {
      setIsOnline(true);
      mandiService.invalidateLiveCache();
      weatherService.clearWeatherCache();
      mandiService.fetchLiveMandiFeed(mandiRef.current, true).catch(() => {});
      weatherService.fetchLiveWeather(mandiRef.current, { forceRefresh: true }).catch(() => {});
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  const transitionTo = useCallback((nextState) => {
    console.log(`[KisanStateMachine] ${stateRef.current} -> ${nextState}`);
    setCurrentState(nextState);
  }, []);

  // Forward ref for utterance processor
  const processUtteranceRef = useRef(null);

  // 1. Format and speak Single Mandi Price result (Live Agmarknet + Quantity/Unit calculator + MSP)
  const deliverMandiResult = useCallback(async (cropKey, mandiKey = mandiRef.current, currentLang = langRef.current, quoteOptions = {}) => {
    const seq = ++requestSeqRef.current;
    const market = mandiKey || mandiRef.current || 'kolar';
    setIsFetchingLive(true);

    let priceData;
    try {
      priceData = await mandiService.getCropPriceLive(cropKey, market);
    } finally {
      if (seq === requestSeqRef.current) setIsFetchingLive(false);
    }
    if (seq !== requestSeqRef.current) return;

    const cropInfo = CROPS[cropKey] || CROPS.tomato;
    const mandiInfo = mandiService.getMandiById(market);

    const scripts = LOCALIZED_SCRIPTS[currentLang] || LOCALIZED_SCRIPTS.hi;
    const spokenCropName = getLocalizedLabel(cropInfo, currentLang);
    const spokenMandiName = getLocalizedLabel(mandiInfo, currentLang);

    const reqUnit = quoteOptions?.unitType || null;
    const reqQty = quoteOptions?.quantity || null;
    if (reqUnit) {
      setPriceUnit(reqUnit);
    }

    let quantityQuote = null;
    let spokenText;

    if (reqQty && reqUnit) {
      const ratePerUnit = convertPriceByUnit(priceData.modalPrice, reqUnit);
      const totalValue = Math.round(ratePerUnit * reqQty);
      const unitWord = getLocalizedUnitWord(reqUnit, currentLang);
      quantityQuote = {
        quantity: reqQty,
        unitType: reqUnit,
        ratePerUnit,
        totalValue,
      };
      spokenText = scripts.quantityQuoteResponse(
        spokenMandiName,
        spokenCropName,
        reqQty,
        unitWord,
        ratePerUnit.toLocaleString('en-IN'),
        totalValue.toLocaleString('en-IN')
      );
    } else {
      spokenText = scripts.mandiResponse(
        spokenMandiName,
        spokenCropName,
        priceData.modalPrice.toLocaleString('en-IN'),
        priceData.maxPrice.toLocaleString('en-IN'),
        priceData.changeFromYesterday
      );
    }

    setActiveResult({
      type: 'mandi',
      data: priceData,
      cropInfo,
      mandiInfo,
      quantityQuote,
      spokenText,
    });

    transitionTo(VOICE_STATES.SPEAKING);
    setConsecutiveFailures(0);

    speakText(spokenText, () => {
      timerRef.current = setTimeout(() => {
        initiateFollowUp(currentLang);
      }, 1500);
    }, currentLang);
  }, [speakText, transitionTo]);

  // 2. Deliver Full City Vegetable Catalog ("What is selling in my mandi today?")
  const deliverMarketCatalogResult = useCallback(async (mandiKey = mandiRef.current, currentLang = langRef.current) => {
    const seq = ++requestSeqRef.current;
    const market = mandiKey || mandiRef.current || 'kolar';
    setIsFetchingLive(true);

    let catalog;
    try {
      catalog = await mandiService.getCityCatalogLive(market);
    } finally {
      if (seq === requestSeqRef.current) setIsFetchingLive(false);
    }
    if (seq !== requestSeqRef.current) return;

    const mandiInfo = mandiService.getMandiById(market);
    const scripts = LOCALIZED_SCRIPTS[currentLang] || LOCALIZED_SCRIPTS.hi;
    const spokenMandiName = getLocalizedLabel(mandiInfo, currentLang);

    const topItems = catalog.items.slice(0, 3).map(it => {
      const name = getLocalizedLabel(it.cropInfo, currentLang) || it.cropName;
      if (currentLang === 'kn') return `${name} ಕ್ವಿಂಟಾಲ್‌ಗೆ ${it.modalPrice} ರೂಪಾಯಿ`;
      if (currentLang === 'te') return `${name} క్వింటాలుకు ${it.modalPrice} రూపాయలు`;
      if (currentLang === 'en') return `${name} ₹${it.modalPrice} per quintal`;
      if (currentLang === 'hi') return `${name} ${it.modalPrice} रुपये प्रति क्विंटल`;
      return `${name} ₹${it.modalPrice} / ${getLocalizedUnitSuffix('quintal', currentLang)}`;
    }).join(', ');

    const spokenText = scripts.marketCatalogResponse(
      spokenMandiName,
      catalog.total,
      topItems
    );

    setActiveResult({
      type: 'market_catalog',
      catalog,
      mandiInfo,
      spokenText,
    });

    transitionTo(VOICE_STATES.SPEAKING);
    setConsecutiveFailures(0);

    speakText(spokenText, () => {
      timerRef.current = setTimeout(() => {
        initiateFollowUp(currentLang);
      }, 1500);
    }, currentLang);
  }, [speakText, transitionTo]);

  // 3. Deliver Real 7-Day / Monthly Price History Trend
  const deliverMonthlyTrendResult = useCallback(async (cropKey = 'tomato', mandiKey = mandiRef.current, currentLang = langRef.current) => {
    const seq = ++requestSeqRef.current;
    const market = mandiKey || mandiRef.current || 'kolar';
    setIsFetchingLive(true);

    let trendData;
    try {
      trendData = await mandiService.getMonthlyTrendLive(cropKey, market);
    } finally {
      if (seq === requestSeqRef.current) setIsFetchingLive(false);
    }
    if (seq !== requestSeqRef.current) return;

    const scripts = LOCALIZED_SCRIPTS[currentLang] || LOCALIZED_SCRIPTS.hi;
    const spokenCropName = getLocalizedLabel(trendData.cropInfo, currentLang);
    const spokenMandiName = getLocalizedLabel(trendData.mandiInfo, currentLang);
    const extraAdvice = EXTRA_TREND_ADVICE[currentLang]
      ? EXTRA_TREND_ADVICE[currentLang][trendData.diff >= 0 ? 0 : 1]
      : '';
    const recText =
      currentLang === 'kn'
        ? trendData.recommendationKn
        : currentLang === 'te'
        ? trendData.recommendationTe
        : currentLang === 'en'
        ? trendData.recommendationEn
        : currentLang === 'hi'
        ? trendData.recommendationHi
        : extraAdvice || trendData.recommendationEn;

    const spokenText = scripts.monthlyTrendResponse(
      spokenMandiName,
      spokenCropName,
      trendData.currentPrice.toLocaleString('en-IN'),
      trendData.monthlyAverage.toLocaleString('en-IN'),
      trendData.diff,
      trendData.trend,
      recText
    );

    setActiveResult({
      type: 'monthly_trend',
      trendData,
      spokenText,
    });

    transitionTo(VOICE_STATES.SPEAKING);
    setConsecutiveFailures(0);

    speakText(spokenText, () => {
      timerRef.current = setTimeout(() => {
        initiateFollowUp(currentLang);
      }, 1500);
    }, currentLang);
  }, [speakText, transitionTo]);

  // 4. Format and speak Live Open-Meteo Weather + Hourly Spray Window + Disease Risk
  const deliverWeatherResult = useCallback(async (mandiKey = mandiRef.current, currentLang = langRef.current, cropHint = null) => {
    const seq = ++requestSeqRef.current;
    const market = mandiKey || mandiRef.current || 'kolar';
    const mandiObj = mandiService.getMandiById(market);
    setIsFetchingLive(true);

    let weatherData;
    try {
      weatherData = await weatherService.fetchLiveWeather(market, {
        activeCropId: cropHint,
        savedCrops: savedCropsRef.current,
        mandiOverride: mandiObj,
      });
    } finally {
      if (seq === requestSeqRef.current) setIsFetchingLive(false);
    }
    if (seq !== requestSeqRef.current) return;

    const scripts = LOCALIZED_SCRIPTS[currentLang] || LOCALIZED_SCRIPTS.hi;
    const wTexts = getWeatherTextsForLang(weatherData, currentLang);
    const winText = wTexts.bestWindowText || '';
    const dRisk = weatherData.diseaseRisk;
    const riskText = dRisk && dRisk.severity !== 'low' ? (wTexts.diseaseTitle || '') : '';
    const detailSnippet = [winText, riskText].filter(Boolean).join('. ');

    const spokenText = scripts.weatherResponse(
      weatherData.locationName,
      weatherData.today.temperature,
      weatherData.today.rainProbability,
      weatherData.today.sprayAdvisory,
      detailSnippet
    );

    setActiveResult({
      type: 'weather',
      data: weatherData,
      spokenText,
    });

    transitionTo(VOICE_STATES.SPEAKING);
    setConsecutiveFailures(0);

    speakText(spokenText, () => {
      timerRef.current = setTimeout(() => {
        initiateFollowUp(currentLang);
      }, 1500);
    }, currentLang);
  }, [speakText, transitionTo]);

  // 5. Deliver Nearby Mandi Price Comparison ("Where is tomato selling highest near me?")
  const deliverNearbyComparisonResult = useCallback(async (cropKey = 'tomato', mandiKey = mandiRef.current, currentLang = langRef.current) => {
    const seq = ++requestSeqRef.current;
    const market = mandiKey || mandiRef.current || 'kolar';
    setIsFetchingLive(true);

    let comparison;
    try {
      comparison = await mandiService.compareNearbyMandisLive(cropKey, market);
    } finally {
      if (seq === requestSeqRef.current) setIsFetchingLive(false);
    }
    if (seq !== requestSeqRef.current) return;

    const scripts = LOCALIZED_SCRIPTS[currentLang] || LOCALIZED_SCRIPTS.hi;
    const spokenCropName = getLocalizedLabel(comparison.cropInfo, currentLang);
    const spokenBestMandi = getLocalizedLabel(comparison.bestMandi, currentLang);

    const summaryText = comparison.comparisons.slice(0, 3).map((row) => {
      const mName = getLocalizedLabel(row.mandiInfo, currentLang);
      return `${mName} ₹${row.modalPrice}`;
    }).join(', ');

    const spokenText = scripts.nearbyCompareResponse(
      spokenCropName,
      spokenBestMandi,
      comparison.bestPrice.toLocaleString('en-IN'),
      summaryText
    );

    setActiveResult({
      type: 'nearby_compare',
      comparison,
      spokenText,
    });

    transitionTo(VOICE_STATES.SPEAKING);
    setConsecutiveFailures(0);

    speakText(spokenText, () => {
      timerRef.current = setTimeout(() => {
        initiateFollowUp(currentLang);
      }, 1500);
    }, currentLang);
  }, [speakText, transitionTo]);

  // 6. Deliver Saved Crops Morning Brief Card + Advisory
  const deliverMorningBriefResult = useCallback(async (mandiKey = mandiRef.current, currentLang = langRef.current) => {
    const seq = ++requestSeqRef.current;
    const market = mandiKey || mandiRef.current || 'kolar';
    const mandiInfo = mandiService.getMandiById(market);
    const { cropIds, isUserStarred } = mandiService.getMorningBriefCropIds(activeSlots?.crop);
    setIsFetchingLive(true);

    let pricesList;
    let weatherData;
    try {
      [pricesList, weatherData] = await Promise.all([
        Promise.all(cropIds.map((c) => mandiService.getCropPriceLive(c, market))),
        weatherService.fetchLiveWeather(market, { savedCrops: cropIds, mandiOverride: mandiInfo }),
      ]);
    } finally {
      if (seq === requestSeqRef.current) setIsFetchingLive(false);
    }
    if (seq !== requestSeqRef.current) return;

    const items = cropIds.map((cId, idx) => ({
      cropId: cId,
      cropInfo: CROPS[cId] || CROPS.tomato,
      priceData: pricesList[idx],
      mspComparison: pricesList[idx]?.mspComparison,
    }));

    const scripts = LOCALIZED_SCRIPTS[currentLang] || LOCALIZED_SCRIPTS.hi;
    const spokenMandiName = getLocalizedLabel(mandiInfo, currentLang);

    const cropsSummary = items.map((it) => {
      const name = getLocalizedLabel(it.cropInfo, currentLang);
      return `${name} ₹${it.priceData.modalPrice}`;
    }).join(', ');

    const wTexts = getWeatherTextsForLang(weatherData, currentLang);
    const sprayWin = wTexts.bestWindowText || wTexts.sprayReason || '';
    const diseaseText = wTexts.diseaseTitle || '';

    const spokenText = scripts.morningBriefResponse(spokenMandiName, cropsSummary, sprayWin, diseaseText);

    setActiveResult({
      type: 'morning_brief',
      briefData: {
        mandiInfo,
        items,
        weather: weatherData,
        isUserStarred,
        generatedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      },
      spokenText,
    });

    transitionTo(VOICE_STATES.SPEAKING);
    setConsecutiveFailures(0);

    speakText(spokenText, () => {
      timerRef.current = setTimeout(() => {
        initiateFollowUp(currentLang);
      }, 1500);
    }, currentLang);
  }, [activeSlots?.crop, speakText, transitionTo]);

  // Gracefully route offline speech recognition ('network') errors to visual tap cards
  const handleSpeechRecognitionError = useCallback((err, currentLang = langRef.current) => {
    clearAllTimers();
    const errorType = err?.error || err?.message || '';
    const offlineError =
      errorType === 'network' ||
      (typeof navigator !== 'undefined' && navigator.onLine === false);

    if (offlineError) {
      const scripts = LOCALIZED_SCRIPTS[currentLang] || LOCALIZED_SCRIPTS.hi;
      transitionTo(VOICE_STATES.VISUAL_GRID);
      speakText(scripts.offlineMicFallback || scripts.visualGridPrompt, null, currentLang);
      return;
    }

    transitionTo(VOICE_STATES.IDLE);
  }, [clearAllTimers, transitionTo, speakText]);

  // Continuous Follow-Up Loop
  const initiateFollowUp = useCallback((currentLang) => {
    // Offline: keep user on the delivered price/weather card without triggering cloud STT failure
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      transitionTo(VOICE_STATES.IDLE);
      return;
    }
    const scripts = LOCALIZED_SCRIPTS[currentLang] || LOCALIZED_SCRIPTS.hi;
    transitionTo(VOICE_STATES.SPEAKING);

    speakText(scripts.followUp, () => {
      transitionTo(VOICE_STATES.LISTENING);
      startCountdown(8, () => {
        stopListening();
        transitionTo(VOICE_STATES.IDLE);
      });

      startListening({
        lang: currentLang,
        onResult: (res) => {
          clearAllTimers();
          if (processUtteranceRef.current) {
            processUtteranceRef.current(res.transcript, res.confidence, currentLang);
          }
        },
        onNoSpeech: () => {
          // Waiting for user to answer
        },
        onError: () => {
          clearAllTimers();
          transitionTo(VOICE_STATES.IDLE);
        },
        onEnd: () => {
          setTimeout(() => {
            if (stateRef.current === VOICE_STATES.LISTENING) {
              transitionTo(VOICE_STATES.IDLE);
            }
          }, 1200);
        }
      });
    }, currentLang);
  }, [speakText, startCountdown, startListening, stopListening, clearAllTimers, transitionTo]);

  // Handle Missing Mandi Slot Prompt
  const promptForMissingMandi = useCallback((cropKey, currentLang) => {
    const scripts = LOCALIZED_SCRIPTS[currentLang] || LOCALIZED_SCRIPTS.hi;
    transitionTo(VOICE_STATES.SPEAKING);

    speakText(scripts.mandiMissingPrompt, () => {
      transitionTo(VOICE_STATES.LISTENING);
      startCountdown(8, () => {
        stopListening();
        transitionTo(VOICE_STATES.IDLE);
      });

      startListening({
        lang: currentLang,
        onResult: (res) => {
          clearAllTimers();
          const parsed = parseTranscript(res.transcript, res.confidence, { crop: cropKey, intent: 'mandi_rate' });
          if (parsed.slots.mandi) {
            setActiveSlots(prev => ({ ...prev, mandi: parsed.slots.mandi }));
            deliverMandiResult(cropKey, parsed.slots.mandi, currentLang);
          } else {
            handleRecognitionFailure(currentLang);
          }
        },
        onNoSpeech: () => {
          // Waiting for user to answer
        },
        onError: (err) => {
          handleSpeechRecognitionError(err, currentLang);
        },
        onEnd: () => {
          setTimeout(() => {
            if (stateRef.current === VOICE_STATES.LISTENING) {
              transitionTo(VOICE_STATES.IDLE);
            }
          }, 1200);
        }
      });
    }, currentLang);
  }, [speakText, startCountdown, startListening, stopListening, clearAllTimers, transitionTo, deliverMandiResult, handleSpeechRecognitionError]);

  // Handle Genuine Low Confidence Noise or Repeated Unknown Queries
  const handleRecognitionFailure = useCallback((currentLang) => {
    setConsecutiveFailures(prev => {
      const nextFailures = prev + 1;
      const scripts = LOCALIZED_SCRIPTS[currentLang] || LOCALIZED_SCRIPTS.hi;

      if (nextFailures >= 2) {
        // After 2 genuine failures, lock into 6-card visual grid
        transitionTo(VOICE_STATES.VISUAL_GRID);
        speakText(scripts.visualGridPrompt, null, currentLang);
      } else {
        // First genuine failure: NOISE_RETRY
        transitionTo(VOICE_STATES.NOISE_RETRY);
        speakText(scripts.noiseRetry, () => {
          transitionTo(VOICE_STATES.LISTENING);
          startCountdown(8, () => {
            stopListening();
            transitionTo(VOICE_STATES.IDLE);
          });

          startListening({
            lang: currentLang,
            onResult: (res) => {
              clearAllTimers();
              if (processUtteranceRef.current) {
                processUtteranceRef.current(res.transcript, res.confidence, currentLang);
              }
            },
            onNoSpeech: () => {},
            onError: (err) => {
              handleSpeechRecognitionError(err, currentLang);
            },
            onEnd: () => {
              setTimeout(() => {
                if (stateRef.current === VOICE_STATES.LISTENING) {
                  transitionTo(VOICE_STATES.IDLE);
                }
              }, 1200);
            }
          });
        }, currentLang);
      }

      return nextFailures;
    });
  }, [speakText, startCountdown, startListening, stopListening, clearAllTimers, transitionTo, handleSpeechRecognitionError]);

  // Main processing logic for any voice utterance or simulation
  const processUtterance = useCallback((rawText, rawConfidence = 0.90, currentLang = langRef.current) => {
    clearAllTimers();
    stopListening();
    setTranscript(rawText);

    // If currently in AMBIGUOUS_CONFIRM state
    if (stateRef.current === VOICE_STATES.AMBIGUOUS_CONFIRM && ambiguityData) {
      const parsedCheck = parseTranscript(rawText, rawConfidence);
      if (parsedCheck.flags.isAffirmative) {
        setAmbiguityData(null);
        deliverMandiResult('potato', mandiRef.current, currentLang);
        return;
      } else if (parsedCheck.flags.isNegative) {
        setAmbiguityData(null);
        handleRecognitionFailure(currentLang);
        return;
      }
    }

    // Parse transcript with active context
    const parsed = parseTranscript(rawText, rawConfidence, {
      ...activeSlots,
      mandi: activeSlots.mandi || mandiRef.current,
    });

    const targetMandi = parsed.slots.mandi || mandiRef.current || 'kolar';

    // 1. Noise check: True acoustic noise (only if text is essentially empty or less than 3 characters)
    if (parsed.flags.isLowConfidence && (!rawText || rawText.trim().length < 3)) {
      handleRecognitionFailure(currentLang);
      return;
    }

    // 2. Phonetic Ambiguity (confidence 0.40-0.70 or explicit 'Aadu' confusion)
    if (parsed.flags.isPhoneticallyAmbiguous) {
      setAmbiguityData({
        candidate: parsed.flags.ambiguityCandidate || 'Aloo (Potato)',
        alternate: parsed.flags.ambiguityAlternate || 'Aadu (Peach)',
        cropKey: parsed.slots.crop || 'potato',
        rawTranscript: rawText,
      });
      transitionTo(VOICE_STATES.AMBIGUOUS_CONFIRM);
      const scripts = LOCALIZED_SCRIPTS[currentLang] || LOCALIZED_SCRIPTS.hi;
      const candidateLabel = getLocalizedCropName('potato', currentLang, CROPS);
      speakText(scripts.ambiguousConfirm(candidateLabel), null, currentLang);
      return;
    }

    // 3. Weather Intent: "What is today's weather?" / spraying window / disease check
    if (parsed.flags.isWeatherQuery || parsed.intent === 'weather') {
      setActiveSlots(prev => ({ ...prev, intent: 'weather', location: targetMandi }));
      deliverWeatherResult(targetMandi, currentLang, parsed.slots.crop || activeSlots.crop);
      return;
    }

    // 4. Morning Brief Intent: Saved crops + spray window + disease alert
    if (parsed.flags.isMorningBriefQuery || parsed.intent === 'morning_brief') {
      setActiveSlots(prev => ({ ...prev, intent: 'morning_brief', mandi: targetMandi, location: targetMandi }));
      deliverMorningBriefResult(targetMandi, currentLang);
      return;
    }

    // 5. Nearby APMC Comparison Intent: "Where is tomato selling highest near me?"
    if (parsed.flags.isNearbyCompareQuery || parsed.intent === 'compare_nearby') {
      const crop = parsed.slots.crop || activeSlots.crop || 'tomato';
      setActiveSlots(prev => ({ ...prev, intent: 'compare_nearby', crop, mandi: targetMandi, location: targetMandi }));
      deliverNearbyComparisonResult(crop, targetMandi, currentLang);
      return;
    }

    // 6. Real 7-Day / Monthly Trend Intent
    if (parsed.flags.isMonthlyTrendQuery || parsed.intent === 'monthly_trend') {
      const crop = parsed.slots.crop || activeSlots.crop || 'tomato';
      setActiveSlots(prev => ({ ...prev, intent: 'monthly_trend', crop, mandi: targetMandi }));
      deliverMonthlyTrendResult(crop, targetMandi, currentLang);
      return;
    }

    // 7. Mandi Price Intent with Specific Crop (+ optional spoken Quantity/Unit calculator)
    if (parsed.slots.crop) {
      const cropKey = parsed.slots.crop;
      setActiveSlots({
        crop: cropKey,
        mandi: targetMandi,
        intent: 'mandi_rate',
        location: targetMandi,
      });
      deliverMandiResult(cropKey, targetMandi, currentLang, {
        quantity: parsed.slots.quantity,
        unitType: parsed.slots.unitType,
      });
      return;
    }

    // 8. Market Catalog Intent: Only when NO crop was named (plus apply requested display unit if spoken)
    if (parsed.slots.unitType) {
      setPriceUnit(parsed.slots.unitType);
    }
    if (
      parsed.flags.isMarketCatalogQuery || 
      parsed.intent === 'market_catalog' || 
      parsed.intent === 'mandi_rate'
    ) {
      setActiveSlots(prev => ({ ...prev, crop: null, intent: 'market_catalog', mandi: targetMandi }));
      deliverMarketCatalogResult(targetMandi, currentLang);
      return;
    }

    // 9. General Query Fallback: Deliver City Mandi Catalog
    console.log('[KisanStateMachine] General query without crop, delivering city mandi catalog:', rawText);
    setActiveSlots(prev => ({ ...prev, crop: null, intent: 'market_catalog', mandi: targetMandi }));
    deliverMarketCatalogResult(targetMandi, currentLang);
  }, [activeSlots, ambiguityData, clearAllTimers, stopListening, setTranscript, deliverMarketCatalogResult, deliverMonthlyTrendResult, deliverNearbyComparisonResult, deliverMorningBriefResult, deliverMandiResult, deliverWeatherResult, promptForMissingMandi, handleRecognitionFailure, speakText, transitionTo]);

  processUtteranceRef.current = processUtterance;

  // User taps the main 160px Mic Button
  const handleMicTap = useCallback(() => {
    unlockAudio();
    requestSeqRef.current++;
    setIsFetchingLive(false);

    // If currently listening, tap stops listening and returns to IDLE
    if (currentState === VOICE_STATES.LISTENING) {
      stopListening();
      clearAllTimers();
      transitionTo(VOICE_STATES.IDLE);
      return;
    }

    // If currently speaking, interrupt speech cleanly
    if (currentState === VOICE_STATES.SPEAKING || isSpeaking) {
      stopSpeaking();
      clearAllTimers();
    }

    // Transition immediately to LISTENING state
    transitionTo(VOICE_STATES.LISTENING);

    // Start 8-second countdown for farmer voice input
    startCountdown(8, () => {
      stopListening();
      transitionTo(VOICE_STATES.IDLE);
    });

    // Start listening synchronously within the tap gesture
    startListening({
      lang: langRef.current,
      onResult: (res) => {
        clearAllTimers();
        processUtterance(res.transcript, res.confidence, langRef.current);
      },
      onNoSpeech: () => {
        // Silence or pause: wait for countdown or user re-tap
      },
      onError: (err) => {
        console.warn('[handleMicTap] Speech recognition error:', err);
        handleSpeechRecognitionError(err, langRef.current);
      },
      onEnd: () => {
        setTimeout(() => {
          if (stateRef.current === VOICE_STATES.LISTENING) {
            transitionTo(VOICE_STATES.IDLE);
          }
        }, 1200);
      }
    });
  }, [currentState, isSpeaking, unlockAudio, stopListening, stopSpeaking, clearAllTimers, transitionTo, startCountdown, startListening, processUtterance, handleSpeechRecognitionError]);

  // Replay Audio ("Phir Se Sunein")
  const replayAudio = useCallback(() => {
    if (!activeResult || !activeResult.spokenText) return;
    unlockAudio();
    requestSeqRef.current++;
    setIsFetchingLive(false);
    stopSpeaking();
    clearAllTimers();
    transitionTo(VOICE_STATES.SPEAKING);

    speakText(activeResult.spokenText, () => {
      timerRef.current = setTimeout(() => {
        initiateFollowUp(langRef.current);
      }, 1500);
    }, langRef.current);
  }, [activeResult, unlockAudio, stopSpeaking, clearAllTimers, transitionTo, speakText, initiateFollowUp]);

  // Play Welcome Greeting (invoked on user gesture)
  const speakGreeting = useCallback((langToSpeak = langRef.current) => {
    unlockAudio();
    requestSeqRef.current++;
    setIsFetchingLive(false);
    stopSpeaking();
    clearAllTimers();
    const scripts = LOCALIZED_SCRIPTS[langToSpeak] || LOCALIZED_SCRIPTS.hi;
    transitionTo(VOICE_STATES.SPEAKING);
    speakText(scripts.greeting, () => {
      transitionTo(VOICE_STATES.IDLE);
    }, langToSpeak);
  }, [unlockAudio, stopSpeaking, clearAllTimers, transitionTo, speakText]);

  // Switch City / Mandi (supports both 11 built-in APMCs and Pan-India dynamic GPS districts)
  const changeMandi = useCallback((mandiId) => {
    const customMap = mandiService.getCustomMandisMap();
    if (MANDIS[mandiId] || customMap[mandiId]) {
      mandiService.setPreferredMandi(mandiId);
      setSelectedMandi(mandiId);
      mandiRef.current = mandiId;
      setActiveSlots(prev => ({ ...prev, crop: null, mandi: mandiId, location: mandiId }));
      const mandiObj = mandiService.getMandiById(mandiId);
      weatherService.fetchLiveWeather(mandiId, { mandiOverride: mandiObj }).catch(() => {});

      // Auto-deliver catalog of newly selected mandi
      deliverMarketCatalogResult(mandiId, langRef.current);
    }
  }, [deliverMarketCatalogResult]);

  // Switch Language
  const changeLanguage = useCallback((newLang) => {
    requestSeqRef.current++;
    setIsFetchingLive(false);
    setLanguageState(newLang);
    langRef.current = newLang;
    if (setVoiceLanguage) {
      setVoiceLanguage(newLang);
    }
    stopSpeaking();
    stopListening();
    clearAllTimers();

    const scripts = LOCALIZED_SCRIPTS[newLang] || LOCALIZED_SCRIPTS.hi;
    transitionTo(VOICE_STATES.SPEAKING);
    speakText(scripts.greeting, () => {
      transitionTo(VOICE_STATES.IDLE);
    }, newLang);
  }, [setVoiceLanguage, stopSpeaking, stopListening, clearAllTimers, transitionTo, speakText]);

  // Trigger from Visual Grid card tap
  const handleGridSelect = useCallback((itemType, itemKey) => {
    unlockAudio();
    stopSpeaking();
    clearAllTimers();
    setConsecutiveFailures(0);

    if (itemType === 'weather') {
      setActiveSlots(prev => ({ ...prev, crop: null, intent: 'weather' }));
      deliverWeatherResult(mandiRef.current, langRef.current);
    } else {
      setActiveSlots({
        crop: itemKey,
        mandi: mandiRef.current,
        intent: 'mandi_rate',
        location: mandiRef.current,
      });
      deliverMandiResult(itemKey, mandiRef.current, langRef.current);
    }
  }, [unlockAudio, stopSpeaking, clearAllTimers, deliverWeatherResult, deliverMandiResult]);

  // Return to Voice Mode from Visual Grid
  const returnToVoiceMode = useCallback(() => {
    clearAllTimers();
    stopSpeaking();
    stopListening();
    setConsecutiveFailures(0);
    transitionTo(VOICE_STATES.IDLE);
  }, [clearAllTimers, stopSpeaking, stopListening, transitionTo]);

  // Confirm Ambiguity
  const confirmAmbiguity = useCallback((isConfirmed) => {
    unlockAudio();
    clearAllTimers();
    stopSpeaking();

    if (isConfirmed) {
      const crop = ambiguityData?.cropKey || 'potato';
      setAmbiguityData(null);
      deliverMandiResult(crop, mandiRef.current, langRef.current);
    } else {
      setAmbiguityData(null);
      handleRecognitionFailure(langRef.current);
    }
  }, [ambiguityData, unlockAudio, clearAllTimers, stopSpeaking, deliverMandiResult, handleRecognitionFailure]);

  return {
    currentState,
    language,
    selectedMandi,
    changeMandi,
    savedCrops,
    toggleSavedCrop,
    priceUnit,
    setPriceUnit,
    consecutiveFailures,
    activeSlots,
    activeResult,
    ambiguityData,
    countdownSeconds,
    isCountdownActive,
    transcript,
    interimTranscript,
    isListening,
    isSpeaking,
    isAudioUnlocked,
    isFetchingLive,
    isOnline,
    unlockAudio,
    handleMicTap,
    replayAudio,
    speakGreeting,
    changeLanguage,
    processUtterance,
    handleGridSelect,
    returnToVoiceMode,
    confirmAmbiguity,
    deliverMandiResult,
    deliverMonthlyTrendResult,
    deliverNearbyComparisonResult,
    deliverMorningBriefResult,
  };
}
