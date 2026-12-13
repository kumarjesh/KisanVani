import React from 'react';
import { Mic, Volume2 } from 'lucide-react';
import { VOICE_STATES } from '../hooks/useKisanStateMachine';
import { CROPS } from '../data/mockDatabase';
import { mandiService } from '../services/mandiService';
import { getLocalizedCropName as translateCropName, getLocalizedMandiName as translateMandiName, t } from '../data/translations';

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
  isFetchingLive = false,
  compact = false,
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

  // Visual status text localized across all 14 languages
  const getStatusText = () => {
    if (isFetchingLive) return t('fetchingLive', language);
    if (isListeningState) return t('listeningSpeak', language);
    if (isSpeakingState) return t('answering', language);
    switch (currentState) {
      case VOICE_STATES.SLOT_PROMPT:
        return t('slotPrompt', language);
      case VOICE_STATES.FOLLOW_UP:
        return t('followUpPrompt', language);
      case VOICE_STATES.NOISE_RETRY:
        return t('noiseShort', language);
      case VOICE_STATES.IDLE:
      default:
        return t('tapSpeak', language);
    }
  };

  // Button center label localized
  const getMicButtonLabel = () => {
    if (isListeningState) return t('micListening', language);
    if (isSpeakingState) return t('micSpeaking', language);
    return t('micTap', language);
  };

  // Transcript title localized
  const getTranscriptTitle = () => t('transcriptTitle', language);

  // Transcript placeholder example localized
  const getTranscriptPlaceholder = () => t('transcriptExample', language);

  // Countdown badge label localized
  const getCountdownLabel = () => `${t('timeLeftPrefix', language)} ${countdownSeconds}s`;

  // Entity names localized
  const getLocalizedCropName = (cropKey) => translateCropName(cropKey, language, CROPS);

  const getLocalizedMandiName = (mandiKey) => {
    const mandi = mandiService.getMandiById(mandiKey);
    return mandi ? translateMandiName(mandi, language) : mandiKey;
  };

  const cropName = activeSlots.crop ? getLocalizedCropName(activeSlots.crop) : null;
  const mandiName = activeSlots.mandi ? getLocalizedMandiName(activeSlots.mandi) : null;

  if (compact) {
    return (
      <div className="w-full px-2.5 my-1 select-none touch-manipulation flex-shrink-0">
        <div className="w-full bg-white border-2 border-[#D8C7B0] rounded-2xl p-2 shadow-sm flex items-center space-x-2.5">
          {/* Compact 48px Circular Mic Dock Button */}
          <button
            onClick={onMicTap}
            type="button"
            aria-label="Start speaking"
            className={`relative w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 shadow-md active:scale-95 transition-transform cursor-pointer ${
              isFetchingLive
                ? 'bg-amberGold text-gray-950 animate-pulse'
                : isSpeakingState
                ? 'bg-[#2E7D32] text-white'
                : 'bg-[#1B5E20] text-white hover:bg-[#256d2b]'
            }`}
          >
            {isSpeakingState ? (
              <Volume2 className="w-6 h-6 animate-pulse" strokeWidth={2.5} />
            ) : (
              <Mic className="w-6 h-6 text-white" strokeWidth={2.5} />
            )}
          </button>

          {/* Compact Status + Chips + 1-Line Transcript */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1 mb-0.5">
              <span className={`text-[11px] font-black truncate ${
                isFetchingLive ? 'text-amber-800' : isSpeakingState ? 'text-emerald-800' : 'text-gray-800'
              }`}>
                {getStatusText()}
              </span>
              <div className="flex items-center space-x-1 flex-shrink-0">
                {cropName && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-green-100 text-green-900 border border-green-600">
                    🌱 {cropName}
                  </span>
                )}
                {mandiName && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-600 truncate max-w-[100px]">
                    📍 {mandiName}
                  </span>
                )}
              </div>
            </div>
            <p className="text-xs font-bold text-gray-700 truncate">
              {transcript ? (
                <span className="text-gray-950">&ldquo;{transcript}&rdquo;</span>
              ) : interimTranscript ? (
                <span className="text-amber-700 italic">&ldquo;{interimTranscript}...&rdquo;</span>
              ) : (
                <span className="text-gray-400 italic">{getTranscriptPlaceholder()}</span>
              )}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center justify-center my-2 px-4 select-none touch-manipulation">
      {/* 6-Second Countdown Ring Badge (when active in listening mode) */}
      {isCountdownActive && isListeningState && (
        <div className="mb-2 flex items-center space-x-2 bg-amber-100 border-2 border-amber-600 px-3 py-1 rounded-full text-amber-900 font-black text-sm animate-bounce shadow">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-600 animate-ping"></span>
          <span>{getCountdownLabel()}</span>
        </div>
      )}

      {/* Oversized Centered 160px Circular Button on Home & Listening Screen */}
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
              <span className="text-xs sm:text-sm font-black tracking-wider uppercase text-white">
                {getMicButtonLabel()}
              </span>
            </div>
          )}
        </button>
      </div>

      {/* Primary Voice Action Helper Prompt */}
      <div className="mt-4 text-center">
        <p className={`text-base sm:text-lg font-black transition-colors ${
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
      <div className="w-full mt-3.5 bg-white border-2 border-[#D8C7B0] rounded-2xl p-3.5 shadow-inner">
        <span className="text-[11px] font-black text-gray-500 uppercase tracking-wider block mb-1">
          {getTranscriptTitle()}
        </span>
        <p className="text-sm sm:text-base font-bold text-gray-800 min-h-[26px] leading-snug">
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
