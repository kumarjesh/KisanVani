import React from 'react';
import { Mic, Volume2 } from 'lucide-react';
import { VOICE_STATES } from '../hooks/useKisanStateMachine';
import { CROPS, MANDIS } from '../data/mockDatabase';

/**
 * MicController - Centered 160px circular pulsing button with animated waveform.
 * Displays live transcripts, entity chips, and 6s countdown indicator.
 * State-driven styling:
 * - LISTENING: #FF8F00 (Amber orange) + Waveform + "सुन रहा हूँ... बोलिए"
 * - SPEAKING:  #2E7D32 (Speaking green) + Volume Pulse + "उत्तर दे रहा हूँ..."
 * - IDLE:      #1B5E20 (Deep agricultural green) + Mic + "बोलने के लिए हरा बटन दबाएं"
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
  // Single source of truth is currentState
  const isListeningState = currentState === VOICE_STATES.LISTENING;
  const isSpeakingState = currentState === VOICE_STATES.SPEAKING || (isSpeaking && !isListeningState);
  const isIdleState = !isListeningState && !isSpeakingState;

  // Visual status text localized
  const getStatusText = () => {
    if (isListeningState) {
      return language === 'mr' ? 'ऐकत आहे... बोला' : language === 'te' ? 'వింటున్నాను... మాట్లాడండి' : 'सुन रहा हूँ... बोलिए';
    }
    if (isSpeakingState) {
      return language === 'mr' ? 'उत्तर देत आहे...' : language === 'te' ? 'సమాధానం ఇస్తున్నాను...' : 'उत्तर दे रहा हूँ...';
    }
    switch (currentState) {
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
    <div className="w-full flex flex-col items-center justify-center my-3 px-4 select-none touch-manipulation">
      {/* 6-Second Countdown Ring Badge (when active in listening mode) */}
      {isCountdownActive && isListeningState && (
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
              : isSpeakingState
              ? 'mic-halo-speaking'
              : 'mic-halo-idle'
          }`}
        />

        <button
          onClick={onMicTap}
          type="button"
          aria-label={isListeningState ? 'Stop listening' : 'Start speaking'}
          className={`relative z-10 w-40 h-40 rounded-full flex flex-col items-center justify-center transition-all duration-300 transform active:scale-95 shadow-2xl focus:outline-none focus:ring-4 select-none cursor-pointer ${
            isListeningState
              ? 'bg-[#FF8F00] text-gray-950 focus:ring-amber-400 shadow-[0_0_35px_rgba(255,143,0,0.6)]'
              : isSpeakingState
              ? 'bg-[#2E7D32] text-white focus:ring-green-400 shadow-[0_0_30px_rgba(46,125,50,0.5)]'
              : 'bg-[#1B5E20] text-white hover:bg-[#256d2b] focus:ring-green-500 shadow-xl'
          }`}
        >
          {/* Animated Audio Waveform when listening */}
          {isListeningState ? (
            <div className="flex flex-col items-center justify-center pointer-events-none">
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
            <div className="flex flex-col items-center justify-center pointer-events-none">
              <Volume2 className="w-16 h-16 animate-pulse" strokeWidth={2.5} />
              <span className="text-xs font-black tracking-wider uppercase text-white mt-1">
                {getMicButtonLabel()}
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center pointer-events-none">
              <Mic className="w-16 h-16 mb-1 text-white" strokeWidth={2.5} />
              <span className="text-xs font-black tracking-wider uppercase text-white">
                {getMicButtonLabel()}
              </span>
            </div>
          )}
        </button>
      </div>

      {/* Primary Voice Action Helper Prompt */}
      <div className="mt-4 text-center">
        <p className={`text-base font-black transition-colors ${
          isListeningState 
            ? 'text-amber-800 animate-pulse font-extrabold' 
            : isSpeakingState 
            ? 'text-emerald-800' 
            : 'text-gray-900'
        }`}>
          {getStatusText()}
        </p>

        {/* Dynamic Context Extraction Chips (Crop / Mandi) */}
        {(cropName || mandiName) && (
          <div className="flex items-center justify-center space-x-2 mt-2">
            {cropName && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-black bg-green-100 text-green-900 border border-green-700">
                🌱 {cropName}
              </span>
            )}
            {mandiName && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-100 text-amber-900 border border-amber-700">
                📍 {mandiName}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Real-Time Live Transcript Display Box */}
      <div className="w-full mt-3 bg-white border-2 border-[#D8C7B0] rounded-2xl p-3 shadow-inner">
        <span className="text-[11px] font-black text-gray-500 uppercase tracking-wider block mb-1">
          {getTranscriptTitle()}
        </span>
        <p className="text-sm font-bold text-gray-800 min-h-[22px] leading-snug">
          {transcript ? (
            <span className="text-gray-950 font-black">&ldquo;{transcript}&rdquo;</span>
          ) : interimTranscript ? (
            <span className="text-amber-700 italic font-bold">&ldquo;{interimTranscript}...&rdquo;</span>
          ) : (
            <span className="text-gray-400 italic">
              {getTranscriptPlaceholder()}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
