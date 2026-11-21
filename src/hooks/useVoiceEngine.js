import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * useVoiceEngine - Web Speech API wrapper for SpeechRecognition & SpeechSynthesis.
 * - Handles 0.9x rate speech playback.
 * - Dynamic language selection for hi-IN, mr-IN, te-IN with en-IN fallback.
 * - Mobile autoplay audio unlocking.
 * - Clean synthesis cancellation to prevent overlapping speech.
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
  const activeCallbacksRef = useRef({ onResult: null, onEnd: null, onError: null });
  const currentUtteranceRef = useRef(null);
  const languageRef = useRef(initialLanguage);

  // Sync ref when language changes
  useEffect(() => {
    languageRef.current = currentLanguage;
  }, [currentLanguage]);

  // Public method to update language
  const setLanguage = useCallback((newLang) => {
    setCurrentLanguage(newLang);
    languageRef.current = newLang;
  }, []);

  // Initialize and listen for voices
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateVoices = () => {
      if ('speechSynthesis' in window) {
        const availableVoices = window.speechSynthesis.getVoices();
        setVoices(availableVoices);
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

  // Map app language code to BCP 47 locale
  const getLocale = useCallback((langCode) => {
    switch (langCode) {
      case 'mr': return 'mr-IN';
      case 'te': return 'te-IN';
      case 'hi':
      default: return 'hi-IN';
    }
  }, []);

  // Unlock audio context for mobile browsers (iOS Safari & Android Chrome)
  const unlockAudio = useCallback(() => {
    if (typeof window === 'undefined') return;
    setIsAudioUnlocked(true);

    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const silent = new SpeechSynthesisUtterance(' ');
        silent.volume = 0.01;
        silent.rate = 1;
        window.speechSynthesis.speak(silent);
      } catch (err) {
        console.warn('Audio unlock warmup warning:', err);
      }
    }
  }, []);

  // Stop currently playing speech cleanly
  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    currentUtteranceRef.current = null;
  }, []);

  // Pick best available voice for language
  const selectVoice = useCallback((langCode) => {
    if (!voices || voices.length === 0) return null;
    const targetLocale = getLocale(langCode).toLowerCase();

    // 1. Direct match with locale prefix (e.g. 'hi-in', 'mr-in', 'te-in')
    let matched = voices.find(v => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith(targetLocale));

    // 2. Fallback to language code prefix (e.g. 'hi', 'mr', 'te')
    if (!matched) {
      matched = voices.find(v => v.lang && v.lang.toLowerCase().startsWith(langCode));
    }

    // 3. Fallback to Indian English (en-IN)
    if (!matched) {
      matched = voices.find(v => v.lang && v.lang.toLowerCase().includes('en-in'));
    }

    // 4. Default voice
    if (!matched) {
      matched = voices.find(v => v.default) || voices[0];
    }

    return matched;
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

    // Cleanly cancel previous utterances
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    currentUtteranceRef.current = utterance;
    const targetLang = customLang || languageRef.current || 'hi';
    utterance.lang = getLocale(targetLang);
    utterance.rate = 0.90; // Exactly 0.9x rate for rural comprehension outdoors
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    const matchedVoice = selectVoice(targetLang);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      currentUtteranceRef.current = null;
      if (onFinish) {
        onFinish();
      }
    };

    utterance.onerror = (e) => {
      console.warn('Speech synthesis error or interrupted:', e);
      setIsSpeaking(false);
      currentUtteranceRef.current = null;
      if (onFinish) {
        onFinish();
      }
    };

    setIsAudioUnlocked(true);

    try {
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('Speech synthesis speak exception:', err);
      setIsSpeaking(false);
      if (onFinish) onFinish();
    }
  }, [getLocale, selectVoice]);

  // Start Web Speech Recognition with explicit language locale
  const startListening = useCallback(({ lang, onResult, onEnd, onError } = {}) => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setHasSpeechRecognition(false);
      console.warn('SpeechRecognition API not available in this browser.');
      if (onError) onError(new Error('SPEECH_RECOGNITION_UNAVAILABLE'));
      return;
    }

    stopSpeaking();

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {
        // Ignore abort errors
      }
    }

    activeCallbacksRef.current = { onResult, onEnd, onError };
    setTranscript('');
    setInterimTranscript('');

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;

      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      
      // CRITICAL: Ensure recognition uses the requested language (mr-IN, te-IN, hi-IN)
      const activeLang = lang || languageRef.current || 'hi';
      recognition.lang = getLocale(activeLang);
      console.log(`[useVoiceEngine] SpeechRecognition started with lang: ${recognition.lang}`);

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        let interim = '';
        let final = '';
        let confidence = 0.92;

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const item = event.results[i];
          if (item.isFinal) {
            final += item[0].transcript;
            if (item[0].confidence && item[0].confidence > 0) {
              confidence = item[0].confidence;
            }
          } else {
            interim += item[0].transcript;
          }
        }

        if (interim) {
          setInterimTranscript(interim);
        }

        if (final) {
          setTranscript(final);
          setInterimTranscript('');
          if (activeCallbacksRef.current.onResult) {
            activeCallbacksRef.current.onResult({ transcript: final, confidence });
          }
        }
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition event error:', event.error);
        setIsListening(false);
        if (activeCallbacksRef.current.onError) {
          activeCallbacksRef.current.onError(event);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        if (activeCallbacksRef.current.onEnd) {
          activeCallbacksRef.current.onEnd();
        }
      };

      recognition.start();
    } catch (err) {
      console.error('Failed to start speech recognition:', err);
      setIsListening(false);
      if (onError) onError(err);
    }
  }, [getLocale, stopSpeaking]);

  // Stop Speech Recognition
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Ignore stop error
      }
    }
    setIsListening(false);
  }, []);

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
