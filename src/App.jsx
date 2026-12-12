import React, { useState } from 'react';
import HeaderLanguagePill from './components/HeaderLanguagePill';
import CityMandiSelector from './components/CityMandiSelector';
import MicController from './components/MicController';
import ResultCard from './components/ResultCard';
import { NoiseRetryView, AmbiguousConfirmView, VisualGridView } from './components/FallbackViews';
import DemoSimulatorModal from './components/DemoSimulatorModal';
import { useVoiceEngine } from './hooks/useVoiceEngine';
import { useKisanStateMachine, VOICE_STATES } from './hooks/useKisanStateMachine';
import { Sparkles, Volume2, Sun } from 'lucide-react';
import { LOCALIZED_SCRIPTS } from './data/mockDatabase';

export default function App() {
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);

  // 1. Initialize Voice Engine with default language 'hi'
  const voiceEngine = useVoiceEngine('hi');

  // 2. Initialize State Machine with Voice Engine
  const kisan = useKisanStateMachine(voiceEngine, 'hi');

  const {
    currentState,
    language,
    selectedMandi,
    changeMandi,
    savedCrops,
    toggleSavedCrop,
    priceUnit,
    setPriceUnit,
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
  } = kisan;

  const currentScripts = LOCALIZED_SCRIPTS[language] || LOCALIZED_SCRIPTS.hi;

  // Evaluator Simulator Trigger
  const handleSimulate = (utteranceText, confidence, forceFailures, targetLang, targetMandi) => {
    unlockAudio();
    const effectiveLang = targetLang || language;
    if (targetLang && targetLang !== language) {
      changeLanguage(targetLang);
    }
    if (targetMandi && targetMandi !== selectedMandi) {
      changeMandi(targetMandi);
    }

    if (forceFailures && forceFailures >= 2) {
      processUtterance(utteranceText, confidence, effectiveLang);
      setTimeout(() => {
        processUtterance('*** Second recognition timeout ***', 0.20, effectiveLang);
      }, 500);
      return;
    }

    processUtterance(utteranceText, confidence, effectiveLang);
  };

  const hasActiveResult = Boolean(activeResult);

  return (
    <div className="h-[100dvh] overflow-hidden bg-[#FFFDF7] text-gray-900 flex justify-center selection:bg-green-100 selection:text-green-900">
      {/* Single-Screen Mobile-First Constrained Frame (Zero Vertical Scrolling) */}
      <main className="w-full max-w-md h-[100dvh] bg-[#FFFDF7] flex flex-col justify-between border-x border-[#EADFCB] shadow-2xl relative pb-2 overflow-hidden">
        
        {/* Top Section: Autoplay Banner + Language Tabs + City Mandi Selector */}
        <div className="flex-shrink-0">
          {!isAudioUnlocked && (
            <div 
              onClick={() => speakGreeting(language)}
              role="button"
              tabIndex={0}
              className="w-full bg-agri text-white py-1.5 px-2 text-center cursor-pointer shadow-sm flex items-center justify-center space-x-1.5 animate-pulse hover:bg-agri-light transition-colors"
            >
              <Volume2 className="w-4 h-4 text-amberGold flex-shrink-0" />
              <span className="text-[11px] font-black tracking-wide truncate">
                {currentScripts.mobileAutoplayBanner} ({language === 'kn' ? 'ಧ್ವನಿ ಪ್ರಾರಂಭಿಸಿ' : language === 'te' ? 'వాయిస్ ప్రారంభించండి' : language === 'en' ? 'Start Voice' : 'आवाज़ शुरू करें'})
              </span>
            </div>
          )}

          {/* High-Contrast Language Toggle Pill */}
          <HeaderLanguagePill
            currentLang={language}
            onSelectLang={changeLanguage}
          />

          {/* City / Pan-India APMC Selector Pill + 1-Tap Morning Brief Trigger */}
          <div className="px-3 mb-1.5 flex items-stretch gap-1.5 select-none">
            <CityMandiSelector
              currentMandiId={selectedMandi}
              onSelectMandi={changeMandi}
              language={language}
              compactLayout={true}
            />
            <button
              type="button"
              onClick={() => {
                unlockAudio();
                deliverMorningBriefResult(selectedMandi, language);
              }}
              aria-label="Daily Morning Brief"
              className="flex-shrink-0 min-h-[44px] px-2.5 bg-amber-100 hover:bg-amber-200 border-2 border-amber-700 text-amber-950 rounded-2xl shadow-sm flex flex-col items-center justify-center active:scale-95 transition-transform"
            >
              <div className="flex items-center space-x-1">
                <Sun className="w-3.5 h-3.5 text-amber-700" strokeWidth={2.5} />
                <span className="text-[11px] font-black leading-none">
                  {language === 'kn' ? 'ವರದಿ' : language === 'te' ? 'రిపోర్ట్' : language === 'en' ? 'Brief' : 'रिपोर्ट'}
                </span>
              </div>
              <span className="text-[9px] font-extrabold text-amber-800 leading-none mt-0.5">
                {savedCrops.length > 0 ? `⭐ ${savedCrops.length}` : '⭐ Brief'}
              </span>
            </button>
          </div>
        </div>

        {/* Middle Section: Clamped cleanly between Header and Footer (inner cards handle overflow if needed) */}
        <div className="flex-1 min-h-0 flex flex-col px-1 overflow-hidden">
          {/* State: VISUAL_GRID (Triggered after 2 failures) */}
          {currentState === VOICE_STATES.VISUAL_GRID ? (
            <VisualGridView
              language={language}
              onSelect={handleGridSelect}
              onBackToVoice={returnToVoiceMode}
            />
          ) : currentState === VOICE_STATES.AMBIGUOUS_CONFIRM ? (
            /* State: AMBIGUOUS_CONFIRM (0.40 - 0.70 confidence or phonetic confusion) */
            <AmbiguousConfirmView
              ambiguityData={ambiguityData}
              onConfirm={confirmAmbiguity}
              language={language}
            />
          ) : currentState === VOICE_STATES.NOISE_RETRY ? (
            /* State: NOISE_RETRY (<0.40 confidence background noise) */
            <NoiseRetryView
              onRetry={handleMicTap}
              language={language}
            />
          ) : (
            /* Default Flow: Full Centered Home Mic OR Compact Dock + Card + Pinned Action Bar */
            <div className={`flex-1 min-h-0 flex flex-col ${hasActiveResult ? 'justify-between' : 'justify-center'}`}>
              <MicController
                currentState={currentState}
                isListening={isListening}
                isSpeaking={isSpeaking}
                isFetchingLive={isFetchingLive}
                compact={Boolean(hasActiveResult && currentState !== VOICE_STATES.LISTENING && !isListening)}
                transcript={transcript}
                interimTranscript={interimTranscript}
                activeSlots={activeSlots}
                countdownSeconds={countdownSeconds}
                isCountdownActive={isCountdownActive}
                onMicTap={handleMicTap}
                language={language}
              />

              {/* Result Summary Card (Scrolls internally for catalog while Replay & Demo buttons stay pinned) */}
              <ResultCard
                result={activeResult}
                language={language}
                isSpeaking={isSpeaking}
                onReplayAudio={replayAudio}
                onOpenSimulator={() => setIsSimulatorOpen(true)}
                priceUnit={priceUnit}
                onChangePriceUnit={setPriceUnit}
                savedCrops={savedCrops}
                onToggleSavedCrop={toggleSavedCrop}
                onCompareNearby={(cropId) => {
                  unlockAudio();
                  deliverNearbyComparisonResult(cropId, selectedMandi, language);
                }}
                onViewTrend={(cropId) => {
                  unlockAudio();
                  deliverMonthlyTrendResult(cropId, selectedMandi, language);
                }}
                onSelectCatalogCrop={(cropId) => {
                  unlockAudio();
                  deliverMandiResult(cropId, selectedMandi, language);
                }}
              />
            </div>
          )}
        </div>

        {/* Bottom Bar: Prominent Simulator Launcher (Home) & Outdoor Sunlight Tagline */}
        <footer className="w-full px-3 pt-1.5 flex-shrink-0 select-none">
          {!activeResult && currentState !== VOICE_STATES.VISUAL_GRID && (
            <button
              onClick={() => setIsSimulatorOpen(true)}
              className="w-full min-h-[50px] py-2.5 px-3 bg-cream-100 hover:bg-cream-200 active:scale-95 text-gray-900 border-2 border-gray-800 rounded-2xl font-black text-sm shadow flex items-center justify-center space-x-2 transition-transform mb-2"
            >
              <Sparkles className="w-5 h-5 text-amberGold-dark" />
              <span>
                {language === 'kn' 
                  ? 'ಡೆಮೋ ಸಿಮ್ಯುಲೇಟರ್ ತೆರೆಯಿರಿ (Test Chips)' 
                  : language === 'te' 
                  ? 'డెమో సిమ్యులేటర్ తెరవండి (Test Chips)' 
                  : language === 'en'
                  ? 'Open Test Simulator (Utterance Chips)'
                  : 'डेमो सिमुलेटर खोलें (Utterance Test Chips)'}
              </span>
            </button>
          )}

          <div className="text-center text-[11px] font-bold text-gray-500 flex items-center justify-center">
            <span className="truncate">
              {language === 'kn' 
                ? '🌾 ಕಿಸಾನ್‌ವಾಣಿ • ನಿಮ್ಮ ನಗರದ ಸ್ಥಳೀಯ ಮಂಡಿ ಬೆಲೆಗಳು' 
                : language === 'te' 
                ? '🌾 కిసాన్‌వాణి • మీ నగర స్థానిక మార్కెట్ ధరలు' 
                : language === 'en'
                ? '🌾 KisanVani • Real-time APMC Mandi rates for your city'
                : '🌾 किसानवाणी • सिर्फ आपके शहर की स्थानीय मंडी का भाव'}
            </span>
          </div>
        </footer>

        {/* Evaluator Demo Simulator Drawer / Modal */}
        <DemoSimulatorModal
          isOpen={isSimulatorOpen}
          onClose={() => setIsSimulatorOpen(false)}
          onSimulateUtterance={handleSimulate}
          currentLanguage={language}
          onChangeLanguage={changeLanguage}
        />
      </main>
    </div>
  );
}
