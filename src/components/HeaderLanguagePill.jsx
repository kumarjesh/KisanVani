import React from 'react';
import { Globe, ChevronDown } from 'lucide-react';
import { EXTRA_LANGUAGES, t } from '../data/translations';

/**
 * HeaderLanguagePill - High-contrast multilingual language selector
 * Keeps the primary 4 tabs untouched (Hindi, Kannada, Telugu, English)
 * and provides a dropdown box below them for 10 additional Indian languages.
 */
export default function HeaderLanguagePill({ currentLang, onSelectLang }) {
  const languages = [
    { code: 'hi', label: 'हिंदी', english: 'Hindi' },
    { code: 'kn', label: 'ಕನ್ನಡ', english: 'Kannada' },
    { code: 'te', label: 'తెలుగు', english: 'Telugu' },
    { code: 'en', label: 'English', english: 'Test UI' },
  ];

  const activeExtra = EXTRA_LANGUAGES.find((l) => l.code === currentLang) || null;

  return (
    <header className="w-full pt-2 pb-1 px-3 flex flex-col items-center select-none">
      {/* Brand & Sun-Readability Badge */}
      <div className="w-full flex items-center justify-between mb-1.5 px-0.5">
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
              {t('brandSubtitle', currentLang)}
            </p>
          </div>
        </div>

        {/* Sunlight mode badge */}
        <div className="flex items-center space-x-1 bg-cream-200 border border-amber-300 text-amber-900 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase flex-shrink-0">
          <span className="w-2 h-2 rounded-full bg-green-600 animate-pulse"></span>
          <span>{t('sunlightBadge', currentLang)}</span>
        </div>
      </div>

      {/* Fixed Primary 4-Language Toggle Pill Container (Hindi, Kannada, Telugu, English) */}
      <div
        role="tablist"
        aria-label="Primary Language Selector"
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
              className={`min-h-[38px] py-0.5 px-1 rounded-xl text-center transition-all duration-200 flex flex-col items-center justify-center active:scale-95 cursor-pointer ${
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

      {/* Dropdown Box for 10 Additional Indian Languages */}
      <div className="w-full mt-1 relative">
        <div
          className={`w-full h-8 rounded-xl border-2 flex items-center px-2.5 transition-colors ${
            activeExtra
              ? 'bg-agri text-white border-agri-dark shadow-sm'
              : 'bg-[#FFFDF7] text-gray-900 border-[#D5CAA8]'
          }`}
        >
          <Globe className={`w-3.5 h-3.5 mr-1.5 flex-shrink-0 ${activeExtra ? 'text-amberGold' : 'text-agri'}`} />
          <select
            aria-label="Other Regional Languages"
            value={activeExtra ? activeExtra.code : ''}
            onChange={(e) => {
              if (e.target.value) {
                onSelectLang(e.target.value);
              }
            }}
            className={`w-full bg-transparent text-xs font-black appearance-none focus:outline-none cursor-pointer pr-5 ${
              activeExtra ? 'text-white' : 'text-gray-900'
            }`}
          >
            <option value="" disabled className="text-gray-700 bg-white font-bold">
              {t('moreLanguages', currentLang)} — मराठी, தமிழ், বাংলা, ગુજરાતી, ਪੰਜਾਬੀ...
            </option>
            {EXTRA_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code} className="text-gray-950 bg-white font-bold">
                {lang.label} ({lang.english})
              </option>
            ))}
          </select>
          <ChevronDown className={`w-4 h-4 pointer-events-none flex-shrink-0 ${activeExtra ? 'text-white' : 'text-agri'}`} />
        </div>
      </div>
    </header>
  );
}
