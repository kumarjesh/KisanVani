import { useState, useRef, useEffect, useCallback } from 'react';
import { parseTranscript } from '../utils/nlpParser';
import { MANDI_PRICES, WEATHER_FORECASTS, LOCALIZED_SCRIPTS, MANDIS, CROPS } from '../data/mockDatabase';

/**
 * Voice States:
 * - IDLE: Awaiting tap to listen / shows initial greeting
 * - LISTENING: User is speaking, mic is active with waveform
 * - SLOT_PROMPT: Asking for missing slot (e.g. missing Mandi location) with 6s timeout
 * - SPEAKING: Delivering mandi or weather response at 0.9x rate
 * - FOLLOW_UP: Post-response continuous query loop ("Kya aap kisi aur fasal...") with 6s timeout
 * - NOISE_RETRY: High background noise (<0.40 conf) hold-phone-closer prompt
 * - AMBIGUOUS_CONFIRM: Medium confidence (0.40-0.70) 2-card confirmation view (Aloo vs Aadu)
 * - VISUAL_GRID: 2 consecutive failures -> 6-button illustrated visual grid
 */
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

export function useKisanStateMachine(voiceEngine, initialLang = 'hi') {
  const [currentState, setCurrentState] = useState(VOICE_STATES.IDLE);
  const [language, setLanguageState] = useState(initialLang); // 'hi' | 'mr' | 'te'
  const [consecutiveFailures, setConsecutiveFailures] = useState(0);

  // Entities and Result State
  const [activeSlots, setActiveSlots] = useState({
    crop: null,
    mandi: null,
    location: 'nashik',
    intent: null,
  });
  const [activeResult, setActiveResult] = useState(null); // { type: 'mandi' | 'weather', data: object, spokenText: string }
  const [ambiguityData, setAmbiguityData] = useState(null); // { candidate: string, alternate: string, rawTranscript: string }
  const [countdownSeconds, setCountdownSeconds] = useState(6);
  const [isCountdownActive, setIsCountdownActive] = useState(false);

  // Timers and references
  const timerRef = useRef(null);
  const countdownIntervalRef = useRef(null);
  const stateRef = useRef(currentState);
  stateRef.current = currentState;
  const langRef = useRef(language);
  langRef.current = language;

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

  // Start 6-second countdown
  const startCountdown = useCallback((durationSec = 6, onTimeout) => {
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

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  // Transition helper
  const transitionTo = useCallback((nextState) => {
    console.log(`[KisanStateMachine] ${stateRef.current} -> ${nextState}`);
    setCurrentState(nextState);
  }, []);

  // Format and speak Mandi Price result
  const deliverMandiResult = useCallback((cropKey, mandiKey, currentLang) => {
    const key = `${mandiKey}-${cropKey}`;
    const priceData = MANDI_PRICES[key] || MANDI_PRICES[`nashik-${cropKey}`] || MANDI_PRICES['nashik-onion'];
    const cropInfo = CROPS[cropKey] || CROPS.onion;
    const mandiInfo = MANDIS[mandiKey] || MANDIS.nashik;

    const scripts = LOCALIZED_SCRIPTS[currentLang] || LOCALIZED_SCRIPTS.hi;
    const spokenCropName = currentLang === 'mr' ? cropInfo.marathiName : currentLang === 'te' ? cropInfo.teluguName : cropInfo.hindiName;
    const spokenMandiName = currentLang === 'mr' ? mandiInfo.marathiName : currentLang === 'te' ? mandiInfo.teluguName : mandiInfo.hindiName;

    const spokenText = scripts.mandiResponse(
      spokenMandiName,
      spokenCropName,
      priceData.modalPrice.toLocaleString('en-IN'),
      priceData.maxPrice.toLocaleString('en-IN'),
      priceData.changeFromYesterday
    );

    setActiveResult({
      type: 'mandi',
      data: priceData,
      cropInfo,
      mandiInfo,
      spokenText,
    });

    transitionTo(VOICE_STATES.SPEAKING);
    setConsecutiveFailures(0);

    speakText(spokenText, () => {
      // 2 seconds after TTS completes, transition to continuous follow-up loop
      timerRef.current = setTimeout(() => {
        initiateFollowUp(currentLang);
      }, 2000);
    }, currentLang);
  }, [speakText, transitionTo]);

  // Format and speak Weather result
  const deliverWeatherResult = useCallback((mandiKey, currentLang) => {
    const weatherData = WEATHER_FORECASTS[mandiKey] || WEATHER_FORECASTS.nashik;
    const scripts = LOCALIZED_SCRIPTS[currentLang] || LOCALIZED_SCRIPTS.hi;

    const spokenText = scripts.weatherResponse(
      weatherData.locationName,
      weatherData.today.temperature,
      weatherData.today.rainProbability,
      weatherData.today.sprayAdvisory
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
      }, 2000);
    }, currentLang);
  }, [speakText, transitionTo]);

  // Step 5: Continuous Follow-Up Loop
  const initiateFollowUp = useCallback((currentLang) => {
    const scripts = LOCALIZED_SCRIPTS[currentLang] || LOCALIZED_SCRIPTS.hi;
    transitionTo(VOICE_STATES.FOLLOW_UP);

    speakText(scripts.followUp, () => {
      // Prompt finished -> open microphone for 6 seconds in the selected language
      transitionTo(VOICE_STATES.LISTENING);
      startCountdown(6, () => {
        stopListening();
        transitionTo(VOICE_STATES.IDLE);
      });

      startListening({
        lang: currentLang,
        onResult: (res) => {
          clearAllTimers();
          processUtterance(res.transcript, res.confidence, currentLang);
        },
        onError: () => {
          clearAllTimers();
          transitionTo(VOICE_STATES.IDLE);
        },
        onEnd: () => {
          // Handled by countdown or result
        }
      });
    }, currentLang);
  }, [speakText, startCountdown, startListening, stopListening, clearAllTimers, transitionTo]);

  // Handle Missing Mandi Slot Prompt (Step 3)
  const promptForMissingMandi = useCallback((cropKey, currentLang) => {
    const scripts = LOCALIZED_SCRIPTS[currentLang] || LOCALIZED_SCRIPTS.hi;
    transitionTo(VOICE_STATES.SLOT_PROMPT);

    speakText(scripts.mandiMissingPrompt, () => {
      transitionTo(VOICE_STATES.LISTENING);
      startCountdown(6, () => {
        stopListening();
        handleRecognitionFailure(currentLang);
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
        onError: () => {
          clearAllTimers();
          handleRecognitionFailure(currentLang);
        }
      });
    }, currentLang);
  }, [speakText, startCountdown, startListening, stopListening, clearAllTimers, transitionTo, deliverMandiResult]);

  // Handle Low Confidence Noise / Timeout Failures
  const handleRecognitionFailure = useCallback((currentLang) => {
    setConsecutiveFailures(prev => {
      const nextFailures = prev + 1;
      const scripts = LOCALIZED_SCRIPTS[currentLang] || LOCALIZED_SCRIPTS.hi;

      if (nextFailures >= 2) {
        transitionTo(VOICE_STATES.VISUAL_GRID);
        speakText(scripts.visualGridPrompt, null, currentLang);
      } else {
        transitionTo(VOICE_STATES.NOISE_RETRY);
        speakText(scripts.noiseRetry, () => {
          transitionTo(VOICE_STATES.LISTENING);
          startCountdown(6, () => {
            stopListening();
            handleRecognitionFailure(currentLang);
          });

          startListening({
            lang: currentLang,
            onResult: (res) => {
              clearAllTimers();
              processUtterance(res.transcript, res.confidence, currentLang);
            },
            onError: () => {
              clearAllTimers();
              handleRecognitionFailure(currentLang);
            }
          });
        }, currentLang);
      }

      return nextFailures;
    });
  }, [speakText, startCountdown, startListening, stopListening, clearAllTimers, transitionTo]);

  // Main processing logic for any voice utterance or simulation
  const processUtterance = useCallback((rawText, rawConfidence = 0.92, currentLang = langRef.current) => {
    clearAllTimers();
    stopListening();
    setTranscript(rawText);

    // If currently in AMBIGUOUS_CONFIRM state, check for "Haan" / "Nahi"
    if (stateRef.current === VOICE_STATES.AMBIGUOUS_CONFIRM && ambiguityData) {
      const parsedCheck = parseTranscript(rawText, rawConfidence);
      if (parsedCheck.flags.isAffirmative) {
        setAmbiguityData(null);
        deliverMandiResult('potato', 'nashik', currentLang);
        return;
      } else if (parsedCheck.flags.isNegative) {
        setAmbiguityData(null);
        handleRecognitionFailure(currentLang);
        return;
      }
    }

    // Standard parse with existing slot context
    const parsed = parseTranscript(rawText, rawConfidence, activeSlots);

    // 1. Noise check (< 0.40 confidence)
    if (parsed.flags.isLowConfidence) {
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
      const candidateLabel = currentLang === 'mr' ? 'बटाटा' : currentLang === 'te' ? 'బంగాళాదుంప' : 'आलू';
      speakText(scripts.ambiguousConfirm(candidateLabel), null, currentLang);
      return;
    }

    // 3. Weather Intent
    if (parsed.flags.isWeatherQuery || parsed.intent === 'weather') {
      const mandiKey = parsed.slots.mandi || activeSlots.mandi || 'nashik';
      setActiveSlots(prev => ({ ...prev, intent: 'weather', location: mandiKey }));
      deliverWeatherResult(mandiKey, currentLang);
      return;
    }

    // 4. Mandi Price Intent: Complete Query
    if (parsed.flags.isMandiComplete) {
      setActiveSlots({
        crop: parsed.slots.crop,
        mandi: parsed.slots.mandi,
        intent: 'mandi_rate',
        location: parsed.slots.mandi,
      });
      deliverMandiResult(parsed.slots.crop, parsed.slots.mandi, currentLang);
      return;
    }

    // 5. Mandi Price Intent: Incomplete (Missing Mandi Location)
    if (parsed.flags.isMandiMissingLocation || (parsed.slots.crop && !parsed.slots.mandi)) {
      setActiveSlots(prev => ({
        ...prev,
        crop: parsed.slots.crop,
        intent: 'mandi_rate',
      }));
      promptForMissingMandi(parsed.slots.crop, currentLang);
      return;
    }

    // 6. Unrecognized or unexpected utterance -> count as failure
    handleRecognitionFailure(currentLang);
  }, [activeSlots, ambiguityData, clearAllTimers, stopListening, setTranscript, deliverMandiResult, deliverWeatherResult, promptForMissingMandi, handleRecognitionFailure, speakText, transitionTo]);

  // User taps the main 160px Mic Button
  const handleMicTap = useCallback(() => {
    unlockAudio();

    if (currentState === VOICE_STATES.LISTENING) {
      stopListening();
      clearAllTimers();
      transitionTo(VOICE_STATES.IDLE);
      return;
    }

    if (currentState === VOICE_STATES.SPEAKING) {
      stopSpeaking();
      clearAllTimers();
    }

    transitionTo(VOICE_STATES.LISTENING);
    startListening({
      lang: langRef.current,
      onResult: (res) => {
        clearAllTimers();
        processUtterance(res.transcript, res.confidence, langRef.current);
      },
      onError: (err) => {
        clearAllTimers();
        console.warn('Mic tap listen error:', err);
        handleRecognitionFailure(langRef.current);
      },
      onEnd: () => {
        // Normal end handled by state transitions
      }
    });
  }, [currentState, unlockAudio, stopListening, stopSpeaking, clearAllTimers, transitionTo, startListening, processUtterance, handleRecognitionFailure]);

  // Replay Audio ("Phir Se Sunein")
  const replayAudio = useCallback(() => {
    if (!activeResult || !activeResult.spokenText) return;
    unlockAudio();
    stopSpeaking();
    clearAllTimers();
    transitionTo(VOICE_STATES.SPEAKING);

    speakText(activeResult.spokenText, () => {
      timerRef.current = setTimeout(() => {
        initiateFollowUp(langRef.current);
      }, 2000);
    }, langRef.current);
  }, [activeResult, unlockAudio, stopSpeaking, clearAllTimers, transitionTo, speakText, initiateFollowUp]);

  // Switch Language
  const changeLanguage = useCallback((newLang) => {
    setLanguageState(newLang);
    langRef.current = newLang;
    if (setVoiceLanguage) {
      setVoiceLanguage(newLang);
    }
    stopSpeaking();
    stopListening();
    clearAllTimers();

    // Reset slots to fresh state on language switch
    setActiveSlots({
      crop: null,
      mandi: null,
      location: 'nashik',
      intent: null,
    });
    setActiveResult(null);

    // Speak brief localized greeting on switch
    const scripts = LOCALIZED_SCRIPTS[newLang] || LOCALIZED_SCRIPTS.hi;
    speakText(scripts.greeting, null, newLang);
  }, [setVoiceLanguage, stopSpeaking, stopListening, clearAllTimers, speakText]);

  // Trigger from Visual Grid card tap
  const handleGridSelect = useCallback((itemType, itemKey) => {
    unlockAudio();
    stopSpeaking();
    clearAllTimers();

    if (itemType === 'weather') {
      setActiveSlots(prev => ({ ...prev, intent: 'weather' }));
      deliverWeatherResult('nashik', langRef.current);
    } else {
      setActiveSlots({
        crop: itemKey,
        mandi: 'nashik',
        intent: 'mandi_rate',
        location: 'nashik',
      });
      deliverMandiResult(itemKey, 'nashik', langRef.current);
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
      deliverMandiResult(crop, 'nashik', langRef.current);
    } else {
      setAmbiguityData(null);
      handleRecognitionFailure(langRef.current);
    }
  }, [ambiguityData, unlockAudio, clearAllTimers, stopSpeaking, deliverMandiResult, handleRecognitionFailure]);

  // Attempt auto-greeting on launch (Step 1)
  useEffect(() => {
    const scripts = LOCALIZED_SCRIPTS[initialLang] || LOCALIZED_SCRIPTS.hi;
    const timer = setTimeout(() => {
      speakText(scripts.greeting, null, initialLang);
    }, 600);

    return () => clearTimeout(timer);
  }, []);

  return {
    currentState,
    language,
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
    unlockAudio,
    handleMicTap,
    replayAudio,
    changeLanguage,
    processUtterance,
    handleGridSelect,
    returnToVoiceMode,
    confirmAmbiguity,
  };
}
