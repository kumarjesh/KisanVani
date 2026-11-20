import React from 'react';
import { Mic, Volume2 } from 'lucide-react';
import { VOICE_STATES } from '../hooks/useKisanStateMachine';
import { CROPS, MANDIS } from '../data/mockDatabase';

/**
 * MicController - Centered 160px circular pulsing button with animated waveform
 * Displays live transcripts, entity chips, and 6s countdown indicator.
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
  language,
}) {
  const isListeningState = currentState === VOICE_STATES.LISTENING || isListening;
  const isSpeakingState = currentState === VOICE_STATES.SPEAKING || isSpeaking;
  const isSlotPrompt = currentState === VOICE_STATES.SLOT_PROMPT;
  const isFollowUp = currentState === VOICE_STATES.FOLLOW_UP;

  // Visual status text
  const getStatusText = () => {
    switch (currentState) {
      case VOICE_STATES.LISTENING:
        return language === 'mr' ? 'ऐकत आहे... बोला' : language === 'te' ? 'వింటున్నాను... మాట్లాడండి' : 'सुन रहा हूँ... बोलिए';
      case VOICE_STATES.SPEAKING:
        return language === 'mr' ? 'बोलत आहे...' : language === 'te' ? 'సమాధానం ఇస్తున్నాను...' : 'उत्तर दे रहा हूँ...';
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

  const cropName = activeSlots.crop ? (CROPS[activeSlots.crop]?.name || activeSlots.crop) : null;
  const mandiName = activeSlots.mandi ? (MANDIS[activeSlots.mandi]?.name || activeSlots.mandi) : null;

  return (
    <div className="w-full flex flex-col items-center justify-center my-3 px-4 select-none">
      {/* 6-Second Countdown Ring Badge (when active) */}
      {isCountdownActive && (
        <div className="mb-2 flex items-center space-x-2 bg-amber-100 border-2 border-amber-600 px-3 py-1 rounded-full text-amber-900 font-black text-sm animate-bounce shadow">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-600 animate-ping"></span>
          <span>समय शेष: {countdownSeconds}s</span>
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
                सुन रहा हूँ
              </span>
            </div>
          ) : isSpeakingState ? (
            <div className="flex flex-col items-center justify-center">
              <Volume2 className="w-16 h-16 animate-pulse" strokeWidth={2.5} />
              <span className="text-xs font-black tracking-wider uppercase text-white mt-1">
                बोल रहा हूँ
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center">
              <Mic className="w-16 h-16 text-white" strokeWidth={2.5} />
              <span className="text-sm font-black tracking-wider uppercase text-white mt-1">
                माइक दबाएं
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
          <span>आपकी आवाज़ (Transcript):</span>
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
              उदाहरण: &quot;आज नासिक मंडी में प्याज का भाव क्या है?&quot;
            </span>
          )}
        </p>
      </div>

      {/* Extracted Entity Chips */}
      {(cropName || mandiName || activeSlots.intent || isSlotPrompt) && (
        <div className="w-full flex flex-wrap gap-2 mt-2.5 justify-center">
          {cropName && (
            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-950 border-2 border-emerald-700 shadow-sm">
              🌾 फसल: {cropName}
            </span>
          )}

          {mandiName ? (
            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-black bg-blue-100 text-blue-950 border-2 border-blue-700 shadow-sm">
              📍 मंडी: {mandiName}
            </span>
          ) : isSlotPrompt ? (
            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-black bg-amber-100 text-amber-950 border-2 border-amber-600 animate-pulse shadow-sm">
              ⚠️ मंडी: बाकी है (बताएं)
            </span>
          ) : null}

          {activeSlots.intent === 'weather' && (
            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-black bg-cyan-100 text-cyan-950 border-2 border-cyan-700 shadow-sm">
              🌧️ मौसम जानकारी
            </span>
          )}
        </div>
      )}
    </div>
  );
}
