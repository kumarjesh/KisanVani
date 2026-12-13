import { useState, useEffect, useRef, useCallback } from 'react';
import { EXTRA_LANGUAGES } from '../data/translations.js';

const LOCALE_TABLE = {
  hi: { stt: 'hi-IN', tts: 'hi-IN' },
  kn: { stt: 'kn-IN', tts: 'kn-IN' },
  te: { stt: 'te-IN', tts: 'te-IN' },
  en: { stt: 'en-IN', tts: 'en-IN' },
};
for (const entry of EXTRA_LANGUAGES) {
  LOCALE_TABLE[entry.code] = { stt: entry.sttLocale, tts: entry.ttsLocale };
}

/**
 * useVoiceEngine - Robust Web Speech API wrapper for SpeechRecognition & SpeechSynthesis.
 * - Handles 0.9x rate speech playback across 14 Indian + English locales cleanly with zero keys.
 * - Synchronous user-gesture SpeechRecognition.start() to prevent mobile browser permission blocks.
 * - Filters false 'no-speech' / 'aborted' events to avoid premature noise-retry / visual-grid lockouts.
 * - Recovers mobile interim transcripts when mobile browsers close recognition before marking isFinal.
 * - Chrome resume/cancel safety to prevent silent/muted speech synthesis queues.
 */
export function useVoiceEngine(initialLanguage = 'hi') {
  const [currentLanguage, setCurrentLanguage] = useState(initialLanguage);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isAudioUnlocked, setIsAudioUnlocked] = useState(false);
  const [voices, setVoices] = useState([]);
  const [hasSpeechRecognition, setHasSpeechRecognition] = useState(true);

  const recognitionRef = useRef(null);
  const activeCallbacksRef = useRef({ onResult: null, onEnd: null, onError: null, onNoSpeech: null });
  const currentUtteranceRef = useRef(null);
  const languageRef = useRef(initialLanguage);
  const latestSpokenTextRef = useRef('');
  const hasDispatchedResultRef = useRef(false);

  // Sync ref when language changes
  useEffect(() => {
    languageRef.current = currentLanguage;
  }, [currentLanguage]);

  // Public method to update language
  const setLanguage = useCallback((newLang) => {
    setCurrentLanguage(newLang);
    languageRef.current = newLang;
  }, []);

  // Initialize and listen for available voices
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateVoices = () => {
      if ('speechSynthesis' in window) {
        try {
          const availableVoices = window.speechSynthesis.getVoices();
          if (availableVoices && availableVoices.length > 0) {
            setVoices(availableVoices);
          }
        } catch (e) {
          console.warn('Error fetching voices:', e);
        }
      }
    };

    updateVoices();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }

    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  // Map app language code to BCP-47 STT & TTS locales across all 14 supported languages
  const getSttLocale = useCallback((langCode) => {
    return LOCALE_TABLE[langCode]?.stt || 'hi-IN';
  }, []);

  const getLocale = useCallback((langCode) => {
    return LOCALE_TABLE[langCode]?.tts || 'hi-IN';
  }, []);

  // Unlock audio context safely without speaking ghost whitespace
  const unlockAudio = useCallback(() => {
    if (typeof window === 'undefined') return;
    setIsAudioUnlocked(true);

    if ('speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      } catch (err) {
        console.warn('Audio unlock warning:', err);
      }
    }
  }, []);

  // Stop currently playing speech cleanly and unpause queue
  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      } catch (err) {
        // Ignore cancel errors
      }
    }
    setIsSpeaking(false);
    currentUtteranceRef.current = null;
  }, []);

  // Pick best available voice for language (including regional sibling fallbacks like ur-IN/ur-PK)
  const selectVoice = useCallback((langCode) => {
    if (!voices || voices.length === 0) return null;
    const targetLocale = getLocale(langCode).toLowerCase().replace('_', '-');

    // 1. Exact locale match (e.g. 'hi-in', 'mr-in', 'ta-in', 'bn-in', 'pa-in')
    const exact = voices.find(v => v.lang && v.lang.toLowerCase().replace('_', '-') === targetLocale);
    if (exact) return exact;

    // 2. Language prefix match (e.g. 'ur' catches ur-PK/ur-IN; 'pa' catches pa-IN/pa-Guru-IN; 'ne' catches ne-NP/ne-IN)
    const prefixMatch = voices.find(
      (v) => v.lang && (v.lang.toLowerCase().startsWith(`${langCode}-`) || v.lang.toLowerCase() === langCode)
    );
    if (prefixMatch) return prefixMatch;

    // Returning null allows Android/browser to map utterance.lang to its built-in TTS engine
    return null;
  }, [voices, getLocale]);

  // Speak text with 0.9x rate in the designated language
  const speakText = useCallback((text, onFinish = null, customLang = null) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      console.warn('SpeechSynthesis is not supported in this browser.');
      if (onFinish) onFinish();
      return;
    }

    if (!text || !text.trim()) {
      if (onFinish) onFinish();
      return;
    }

    // Reset any paused or locked synthesis state
    try {
      window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch (e) {
      // Ignore cancel error
    }

    const utterance = new SpeechSynthesisUtterance(text);
    currentUtteranceRef.current = utterance;
    const targetLang = customLang || languageRef.current || 'hi';
    const locale = getLocale(targetLang);
    utterance.lang = locale;
    utterance.rate = 0.90; // Exactly 0.9x rate for rural comprehension outdoors
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    const matchedVoice = selectVoice(targetLang);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    let finished = false;
    const handleComplete = () => {
      if (finished) return;
      finished = true;
      setIsSpeaking(false);
      currentUtteranceRef.current = null;
      if (onFinish) {
        onFinish();
      }
    };

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      handleComplete();
    };

    utterance.onerror = (e) => {
      console.warn('Speech synthesis utterance error:', e);
      handleComplete();
    };

    setIsAudioUnlocked(true);

    try {
      window.speechSynthesis.speak(utterance);
      // Ensure synthesis is not stuck paused
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch (err) {
      console.error('Speech synthesis speak exception:', err);
      handleComplete();
    }
  }, [getLocale, selectVoice]);

  // Cleanly abort any existing recognition session
  const abortExistingRecognition = useCallback(() => {
    if (recognitionRef.current) {
      try {
        const oldRec = recognitionRef.current;
        oldRec.onstart = null;
        oldRec.onresult = null;
        oldRec.onerror = null;
        oldRec.onend = null;
        oldRec.abort();
      } catch (e) {
        // Ignore abort exceptions
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  // Start Web Speech Recognition SYNCHRONOUSLY within the user gesture
  const startListening = useCallback(({ lang, onResult, onEnd, onError, onNoSpeech } = {}) => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setHasSpeechRecognition(false);
      console.warn('SpeechRecognition API not available in this browser.');
      if (onError) onError(new Error('SPEECH_RECOGNITION_UNAVAILABLE'));
      return;
    }

    // 1. Immediately cancel active speech playback so mic won't pick up speaker sound
    stopSpeaking();

    // 2. Abort previous recognition cleanly
    abortExistingRecognition();

    activeCallbacksRef.current = { onResult, onEnd, onError, onNoSpeech };
    latestSpokenTextRef.current = '';
    hasDispatchedResultRef.current = false;
    setTranscript('');
    setInterimTranscript('');

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;

      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      // Ensure recognition uses requested BCP-47 locale across all 14 supported languages
      const activeLang = lang || languageRef.current || 'hi';
      recognition.lang = getSttLocale(activeLang);
      console.log(`[useVoiceEngine] Starting SpeechRecognition synchronously with lang: ${recognition.lang}`);

      recognition.onstart = () => {
        console.log('[useVoiceEngine] SpeechRecognition active (mic listening)');
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        let interim = '';
        let final = '';
        let confidence = 0.90;

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const item = event.results[i];
          const text = item[0]?.transcript || '';
          const conf = item[0]?.confidence || 0.90;

          if (item.isFinal) {
            final += text;
            if (conf > 0) confidence = conf;
          } else {
            interim += text;
            if (conf > 0) confidence = conf;
          }
        }

        if (interim) {
          setInterimTranscript(interim);
          latestSpokenTextRef.current = interim;
        }

        if (final) {
          latestSpokenTextRef.current = final;
          hasDispatchedResultRef.current = true;
          setTranscript(final);
          setInterimTranscript('');
          if (activeCallbacksRef.current.onResult) {
            activeCallbacksRef.current.onResult({ transcript: final, confidence });
          }
        }
      };

      recognition.onerror = (event) => {
        const errorType = event.error;
        console.warn('[useVoiceEngine] Speech recognition error event:', errorType);
        setIsListening(false);

        // Ignore intentional aborts
        if (errorType === 'aborted') {
          return;
        }

        // User paused or hesitated: soft silence, NOT background noise failure!
        if (errorType === 'no-speech') {
          if (activeCallbacksRef.current.onNoSpeech) {
            activeCallbacksRef.current.onNoSpeech();
          }
          return;
        }

        if (activeCallbacksRef.current.onError) {
          activeCallbacksRef.current.onError(event);
        }
      };

      recognition.onend = () => {
        console.log('[useVoiceEngine] Speech recognition onend fired');
        setIsListening(false);

        // Mobile Fallback: If mobile browser closed recognition with spoken interim text
        // but didn't set isFinal, dispatch the captured interim text!
        if (!hasDispatchedResultRef.current && latestSpokenTextRef.current.trim().length >= 2) {
          hasDispatchedResultRef.current = true;
          const recoveredText = latestSpokenTextRef.current.trim();
          setTranscript(recoveredText);
          setInterimTranscript('');
          if (activeCallbacksRef.current.onResult) {
            activeCallbacksRef.current.onResult({ transcript: recoveredText, confidence: 0.85 });
          }
        }

        if (activeCallbacksRef.current.onEnd) {
          activeCallbacksRef.current.onEnd();
        }
      };

      // SYNCHRONOUS START DIRECTLY INSIDE USER GESTURE (NO SETTIMEOUT)
      recognition.start();
    } catch (err) {
      console.error('Failed to start speech recognition synchronously:', err);
      setIsListening(false);
      if (activeCallbacksRef.current.onError) {
        activeCallbacksRef.current.onError(err);
      }
    }
  }, [getSttLocale, stopSpeaking, abortExistingRecognition]);

  // Stop Speech Recognition cleanly
  const stopListening = useCallback(() => {
    abortExistingRecognition();
  }, [abortExistingRecognition]);

  return {
    currentLanguage,
    setLanguage,
    isListening,
    isSpeaking,
    transcript,
    interimTranscript,
    isAudioUnlocked,
    hasSpeechRecognition,
    unlockAudio,
    startListening,
    stopListening,
    speakText,
    stopSpeaking,
    setTranscript,
  };
}
