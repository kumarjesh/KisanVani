import React from 'react';

/**
 * HeaderLanguagePill - High-contrast multilingual language toggle pill
 * Supports: Hindi (हिंदी) | Kannada (ಕನ್ನಡ) | Telugu (తెలుగు) | English (Testing Mode)
 * Allows developers & farmers to instantly toggle languages or view the full UI in English.
 */
export default function HeaderLanguagePill({ currentLang, onSelectLang }) {
  const languages = [
    { code: 'hi', label: 'हिंदी', english: 'Hindi' },
    { code: 'kn', label: 'ಕನ್ನಡ', english: 'Kannada' },
    { code: 'te', label: 'తెలుగు', english: 'Telugu' },
    { code: 'en', label: 'English', english: 'Test UI' },
  ];

  return (
    <header className="w-full pt-2.5 pb-1.5 px-3 flex flex-col items-center select-none">
      {/* Brand & Sun-Readability Badge */}
      <div className="w-full flex items-center justify-between mb-2 px-0.5">
        <div className="flex items-center space-x-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-agri flex items-center justify-center text-white shadow flex-shrink-0">
            <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 2a10 10 0 0 1 10 10c0 5.523-4.477 10-10 10S2 17.523 2 12" />
              <path d="M12 6v6l4 2" />
              <path d="M7 16l3-3" />
            </svg>
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-black tracking-tight text-agri leading-none">
              KisanVani <span className="text-[11px] font-semibold text-amberGold px-1.5 py-0.5 rounded bg-amberGold-surface border border-amberGold/30">Voice AI</span>
            </h1>
            <p className="text-[11px] font-bold text-gray-600 tracking-tight truncate mt-0.5">
              {currentLang === 'kn' ? 'ಧ್ವನಿಯಿಂದ ತಿಳಿಯಿರಿ ಮಂಡಿ ಬೆಲೆ ಹಾಗೂ ಹವಾಮಾನ' : currentLang === 'te' ? 'వాయిస్‌తో మార్కెట్ ధరలు & వాతావరణం' : currentLang === 'en' ? 'Voice Mandi Rates & Weather Assistant' : 'बोलकर जानें मंडी भाव व मौसम'}
            </p>
          </div>
        </div>

        {/* Sunlight mode badge */}
        <div className="flex items-center space-x-1 bg-cream-200 border border-amber-300 text-amber-900 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase flex-shrink-0">
          <span className="w-2 h-2 rounded-full bg-green-600 animate-pulse"></span>
          <span>
            {currentLang === 'kn' ? 'ಬಿಸಿಲಿನಲ್ಲಿ ಸ್ಪಷ್ಟ' : currentLang === 'te' ? 'ఎండలో స్పష్టంగా' : currentLang === 'en' ? 'Outdoor HD' : 'धूप में स्पष्ट'}
          </span>
        </div>
      </div>

      {/* 4-Language Toggle Pill Container */}
      <div 
        role="tablist"
        aria-label="Language Selector"
        className="w-full bg-[#EAE3D2] p-1 rounded-2xl grid grid-cols-4 gap-1 shadow-inner border border-[#D5CAA8]"
      >
        {languages.map((lang) => {
          const isActive = currentLang === lang.code;
          return (
            <button
              key={lang.code}
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectLang(lang.code)}
              className={`min-h-[42px] py-1 px-1 rounded-xl text-center transition-all duration-200 flex flex-col items-center justify-center active:scale-95 cursor-pointer ${
                isActive
                  ? 'bg-agri text-white shadow-md font-black ring-1 ring-agri-dark'
                  : 'bg-transparent text-gray-800 hover:bg-cream-100/60 font-bold'
              }`}
            >
              <span className="text-sm sm:text-base leading-tight tracking-wide font-black">
                {lang.label}
              </span>
              <span className={`text-[9px] uppercase font-semibold leading-none ${isActive ? 'text-green-100' : 'text-gray-600'}`}>
                {lang.english}
              </span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
