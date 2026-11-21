import React from 'react';
import { Mic, Volume2 } from 'lucide-react';
import { VOICE_STATES } from '../hooks/useKisanStateMachine';
import { CROPS, MANDIS } from '../data/mockDatabase';

/**
 * MicController - Centered 160px circular pulsing button with animated waveform
 * Displays live transcripts, entity chips, and 6s countdown indicator.
 * Fully localized across Hindi, Marathi, and Telugu.
 */
export default function MicController({
  currentState,
  isListening,
  isSpeaking,
  transcript,
  interimTranscript,
  activeSlots,
  countdownSeconds,
  isCountdownActive,
  onMicTap,
  language = 'hi',
}) {
  const isListeningState = currentState === VOICE_STATES.LISTENING || isListening;
  const isSpeakingState = currentState === VOICE_STATES.SPEAKING || isSpeaking;
  const isSlotPrompt = currentState === VOICE_STATES.SLOT_PROMPT;

  // Visual status text localized
  const getStatusText = () => {
    switch (currentState) {
      case VOICE_STATES.LISTENING:
        return language === 'mr' ? 'ऐकत आहे... बोला' : language === 'te' ? 'వింటున్నాను... మాట్లాడండి' : 'सुन रहा हूँ... बोलिए';
      case VOICE_STATES.SPEAKING:
        return language === 'mr' ? 'उत्तर देत आहे...' : language === 'te' ? 'సమాధానం ఇస్తున్నాను...' : 'उत्तर दे रहा हूँ...';
      case VOICE_STATES.SLOT_PROMPT:
        return language === 'mr' ? 'बाजारपेठेचे नाव सांगा' : language === 'te' ? 'మార్కెట్ పేరు చెప్పండి' : 'मंडी का नाम बताइए';
      case VOICE_STATES.FOLLOW_UP:
        return language === 'mr' ? 'आणखी काही विचारायचे आहे?' : language === 'te' ? 'ఇంకేమైనా అడగాలా?' : 'कुछ और पूछना है?';
      case VOICE_STATES.NOISE_RETRY:
        return language === 'mr' ? 'फोन तोंडाजवळ आणा' : language === 'te' ? 'ఫోన్ దగ్గరగా పెట్టండి' : 'फोन मुंह के पास लाएं';
      case VOICE_STATES.IDLE:
      default:
        return language === 'mr' ? 'बोलण्यासाठी हिरवे बटन दाबा' : language === 'te' ? 'మాట్లాడటానికి పచ్చ బటన్ నొక్కండి' : 'बोलने के लिए हरा बटन दबाएं';
    }
  };

  // Button center label localized
  const getMicButtonLabel = () => {
    if (isListeningState) {
      return language === 'mr' ? 'ऐकत आहे' : language === 'te' ? 'వింటున్నాను' : 'सुन रहा हूँ';
    }
    if (isSpeakingState) {
      return language === 'mr' ? 'बोलत आहे' : language === 'te' ? 'మాట్లాడుతున్నాను' : 'बोल रहा हूँ';
    }
    return language === 'mr' ? 'माइक दाबा' : language === 'te' ? 'మైక్ నొక్కండి' : 'माइक दबाएं';
  };

  // Transcript title localized
  const getTranscriptTitle = () => {
    return language === 'mr' ? 'तुमचा आवाज (Transcript):' : language === 'te' ? 'మీ స్వరం (Transcript):' : 'आपकी आवाज़ (Transcript):';
  };

  // Transcript placeholder example localized
  const getTranscriptPlaceholder = () => {
    return language === 'mr' 
      ? 'उदाहरण: "आज नाशिक बाजारपेठेत कांद्याचा भाव काय आहे?"' 
      : language === 'te' 
      ? 'ఉదాహరణ: "ఈరోజు నాసిక్ మార్కెట్‌లో ఉల్లిపాయ ధర ఎంత?"' 
      : 'उदाहरण: "आज नासिक मंडी में प्याज का भाव क्या है?"';
  };

  // Countdown badge label localized
  const getCountdownLabel = () => {
    return language === 'mr' ? `वेळ शिल्लक: ${countdownSeconds}s` : language === 'te' ? `సమయం మిగిలింది: ${countdownSeconds}s` : `समय शेष: ${countdownSeconds}s`;
  };

  // Entity names localized
  const getLocalizedCropName = (cropKey) => {
    const crop = CROPS[cropKey];
    if (!crop) return cropKey;
    if (language === 'mr') return crop.marathiName || crop.name;
    if (language === 'te') return crop.teluguName || crop.name;
    return crop.hindiName || crop.name;
  };

  const getLocalizedMandiName = (mandiKey) => {
    const mandi = MANDIS[mandiKey];
    if (!mandi) return mandiKey;
    if (language === 'mr') return mandi.marathiName || mandi.name;
    if (language === 'te') return mandi.teluguName || mandi.name;
    return mandi.hindiName || mandi.name;
  };

  const cropName = activeSlots.crop ? getLocalizedCropName(activeSlots.crop) : null;
  const mandiName = activeSlots.mandi ? getLocalizedMandiName(activeSlots.mandi) : null;

  return (
    <div className="w-full flex flex-col items-center justify-center my-3 px-4 select-none">
      {/* 6-Second Countdown Ring Badge (when active) */}
      {isCountdownActive && (
        <div className="mb-2 flex items-center space-x-2 bg-amber-100 border-2 border-amber-600 px-3 py-1 rounded-full text-amber-900 font-black text-sm animate-bounce shadow">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-600 animate-ping"></span>
          <span>{getCountdownLabel()}</span>
        </div>
      )}

      {/* 160px x 160px Centered Circular Button */}
      <div className="relative flex items-center justify-center">
        {/* Pulsing halo ring */}
        <div
          className={`absolute w-44 h-44 rounded-full transition-all duration-300 pointer-events-none ${
            isListeningState
              ? 'mic-halo-listening'
              : 'mic-halo-idle'
          }`}
        />

        <button
          onClick={onMicTap}
          aria-label={isListeningState ? 'Stop listening' : 'Start speaking'}
          className={`relative z-10 w-40 h-40 rounded-full flex flex-col items-center justify-center transition-all duration-300 transform active:scale-95 shadow-2xl focus:outline-none focus:ring-4 ${
            isListeningState
              ? 'bg-[#FF8F00] text-gray-950 focus:ring-amber-400'
              : isSpeakingState
              ? 'bg-[#2E7D32] text-white focus:ring-green-400'
              : 'bg-[#1B5E20] text-white hover:bg-[#256d2b] focus:ring-green-500'
          }`}
        >
          {/* Animated Audio Waveform when listening */}
          {isListeningState ? (
            <div className="flex flex-col items-center justify-center">
              <div className="flex items-center space-x-2 h-12 mb-1">
                <span className="w-2.5 bg-black rounded-full animate-wave-1 h-8"></span>
                <span className="w-2.5 bg-black rounded-full animate-wave-2 h-12"></span>
                <span className="w-2.5 bg-black rounded-full animate-wave-3 h-10"></span>
                <span className="w-2.5 bg-black rounded-full animate-wave-4 h-12"></span>
                <span className="w-2.5 bg-black rounded-full animate-wave-5 h-7"></span>
              </div>
              <span className="text-xs font-black tracking-wider uppercase text-black mt-1">
                {getMicButtonLabel()}
              </span>
            </div>
          ) : isSpeakingState ? (
            <div className="flex flex-col items-center justify-center">
              <Volume2 className="w-16 h-16 animate-pulse" strokeWidth={2.5} />
              <span className="text-xs font-black tracking-wider uppercase text-white mt-1">
                {getMicButtonLabel()}
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center">
              <Mic className="w-16 h-16 text-white" strokeWidth={2.5} />
              <span className="text-sm font-black tracking-wider uppercase text-white mt-1">
                {getMicButtonLabel()}
              </span>
            </div>
          )}
        </button>
      </div>

      {/* Status Prompt Line */}
      <p className="mt-4 text-center text-lg font-black text-gray-900 tracking-tight">
        {getStatusText()}
      </p>

      {/* Live Transcript Box (Sunlight-readable) */}
      <div className="w-full mt-3 bg-white border-2 border-gray-800 rounded-2xl p-3 shadow-sm min-h-[56px] flex flex-col justify-center">
        <div className="text-xs font-extrabold uppercase text-gray-600 mb-0.5 flex items-center justify-between">
          <span>{getTranscriptTitle()}</span>
          {isListeningState && (
            <span className="text-amber-800 font-black animate-pulse flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-amber-600"></span>
              <span>LIVE</span>
            </span>
          )}
        </div>
        <p className="text-base sm:text-lg font-bold text-gray-900 leading-snug">
          {interimTranscript ? (
            <span className="text-amber-700 italic">{interimTranscript}</span>
          ) : transcript ? (
            transcript
          ) : (
            <span className="text-gray-400 font-normal">
              {getTranscriptPlaceholder()}
            </span>
          )}
        </p>
      </div>

      {/* Extracted Entity Chips */}
      {(cropName || mandiName || activeSlots.intent || isSlotPrompt) && (
        <div className="w-full flex flex-wrap gap-2 mt-2.5 justify-center">
          {cropName && (
            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-950 border-2 border-emerald-700 shadow-sm">
              🌾 {language === 'mr' ? 'पीक' : language === 'te' ? 'పంట' : 'फसल'}: {cropName}
            </span>
          )}

          {mandiName ? (
            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-black bg-blue-100 text-blue-950 border-2 border-blue-700 shadow-sm">
              📍 {language === 'mr' ? 'बाजार' : language === 'te' ? 'మార్కెట్' : 'मंडी'}: {mandiName}
            </span>
          ) : isSlotPrompt ? (
            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-black bg-amber-100 text-amber-950 border-2 border-amber-600 animate-pulse shadow-sm">
              ⚠️ {language === 'mr' ? 'बाजारपेठ: बाकी आहे' : language === 'te' ? 'మార్కెట్: అవసరం' : 'मंडी: बाकी है (बताएं)'}
            </span>
          ) : null}

          {activeSlots.intent === 'weather' && (
            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-black bg-cyan-100 text-cyan-950 border-2 border-cyan-700 shadow-sm">
              🌧️ {language === 'mr' ? 'हवामान माहिती' : language === 'te' ? 'వాతావరణ సమాచారం' : 'मौसम जानकारी'}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
