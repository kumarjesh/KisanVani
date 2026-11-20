import React from 'react';

/**
 * HeaderLanguagePill - High-contrast language toggle pill
 * Sunlight-readable, large touch target (>= 56px height)
 * Supports: Hindi (हिंदी) | Marathi (मराठी) | Telugu (తెలుగు)
 */
export default function HeaderLanguagePill({ currentLang, onSelectLang }) {
  const languages = [
    { code: 'hi', label: 'हिंदी', english: 'Hindi' },
    { code: 'mr', label: 'मराठी', english: 'Marathi' },
    { code: 'te', label: 'తెలుగు', english: 'Telugu' },
  ];

  return (
    <header className="w-full pt-3 pb-2 px-3 flex flex-col items-center select-none">
      {/* Brand & Sun-Readability Badge */}
      <div className="w-full flex items-center justify-between mb-3 px-1">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-agri flex items-center justify-center text-white shadow">
            <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 2a10 10 0 0 1 10 10c0 5.523-4.477 10-10 10S2 17.523 2 12" />
              <path d="M12 6v6l4 2" />
              <path d="M7 16l3-3" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-agri leading-none">
              KisanVani <span className="text-xs font-semibold text-amberGold px-1.5 py-0.5 rounded bg-amberGold-surface border border-amberGold/30">आवाज़</span>
            </h1>
            <p className="text-[11px] font-bold text-gray-600 tracking-wide mt-0.5">
              बोलकर जानें मंडी भाव व मौसम
            </p>
          </div>
        </div>

        {/* High sunlight tag */}
        <div className="flex items-center space-x-1 bg-cream-200 border border-amber-300 text-amber-900 px-2 py-1 rounded-full text-[10px] font-extrabold uppercase">
          <span className="w-2 h-2 rounded-full bg-green-600 animate-pulse"></span>
          <span>धूप में साफ</span>
        </div>
      </div>

      {/* Language Toggle Pill Container */}
      <div 
        role="tablist"
        aria-label="Language Selector"
        className="w-full bg-[#EAE3D2] p-1.5 rounded-2xl flex items-center justify-between shadow-inner border border-[#D5CAA8]"
      >
        {languages.map((lang) => {
          const isActive = currentLang === lang.code;
          return (
            <button
              key={lang.code}
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectLang(lang.code)}
              className={`flex-1 min-h-[50px] py-2 px-2 rounded-xl text-center transition-all duration-200 flex flex-col items-center justify-center active:scale-95 ${
                isActive
                  ? 'bg-agri text-white shadow-md font-black ring-2 ring-agri-dark'
                  : 'bg-transparent text-gray-800 hover:bg-cream-100/60 font-bold'
              }`}
            >
              <span className="text-base sm:text-lg leading-tight tracking-wide">
                {lang.label}
              </span>
              <span className={`text-[10px] uppercase font-semibold ${isActive ? 'text-green-100' : 'text-gray-600'}`}>
                {lang.english}
              </span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
