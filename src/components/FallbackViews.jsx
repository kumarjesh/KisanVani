import React from 'react';
import { Smartphone, Check, X, RotateCcw, Volume2, Mic } from 'lucide-react';
import { CROP_ICONS, PotatoIcon, RaincloudIcon } from './icons/CustomIcons';
import { CROPS } from '../data/mockDatabase';
import { getLocalizedCropName, t } from '../data/translations';

/**
 * FallbackViews - Houses the 3 specialized fallback and assistance screens:
 * 1. Hold-phone-closer noise prompt (NOISE_RETRY)
 * 2. 2-Card ambiguous confirm view (AMBIGUOUS_CONFIRM)
 * 3. 6-Button voice-guided visual grid (VISUAL_GRID)
 * Fully localized across all 14 languages.
 */

// 1. Noise Retry View
export function NoiseRetryView({ onRetry, language = 'hi' }) {
  const badgeText = t('noiseBadge', language);
  const headingText = t('noiseHeading', language);
  const subText = t('noiseSub', language);
  const btnText = t('noiseBtn', language);

  return (
    <div className="w-full bg-amber-50 border-3 border-amber-600 rounded-3xl p-5 my-3 shadow-xl text-center select-none">
      <div className="w-20 h-20 mx-auto rounded-full bg-amber-200 border-3 border-amber-700 flex items-center justify-center mb-3 animate-bounce">
        <Smartphone className="w-12 h-12 text-amber-900" strokeWidth={2.5} />
      </div>

      <span className="inline-block px-3 py-1 rounded-full bg-amber-600 text-white text-xs font-black uppercase tracking-wider mb-2">
        {badgeText}
      </span>

      <h3 className="text-xl font-black text-gray-950 mb-1 leading-snug">
        {headingText}
      </h3>

      <p className="text-sm font-bold text-gray-700 mb-4">
        &ldquo;{subText}&rdquo;
      </p>

      <button
        onClick={onRetry}
        className="w-full min-h-[56px] py-3 px-4 bg-amberGold hover:bg-amberGold-light active:scale-95 text-black font-black text-lg rounded-2xl shadow-lg border-2 border-gray-900 flex items-center justify-center space-x-2 transition-transform cursor-pointer"
      >
        <RotateCcw className="w-6 h-6 text-black" strokeWidth={2.5} />
        <span>{btnText}</span>
      </button>
    </div>
  );
}

// 2. 2-Card Ambiguous Confirmation View (e.g. Aloo vs Aadu)
export function AmbiguousConfirmView({ ambiguityData, onConfirm, language = 'hi' }) {
  const badgeText = t('confirmBadge', language);
  const headingText = t('confirmHeading', language);
  const subText = t('confirmSub', language);
  const yesLabel = t('confirmYes', language);
  const noLabel = t('confirmNo', language);

  return (
    <div className="w-full bg-white border-3 border-gray-900 rounded-3xl p-4 my-3 shadow-2xl text-center select-none">
      <span className="inline-block px-3 py-1 rounded-full bg-amber-200 border border-amber-600 text-amber-950 text-xs font-black uppercase tracking-wider mb-2">
        {badgeText}
      </span>

      <h3 className="text-xl font-black text-gray-950 mb-1 leading-snug">
        {headingText}
      </h3>

      <p className="text-xs sm:text-sm font-bold text-gray-700 mb-3">
        {subText}
      </p>

      {/* 2 Big Tappable Cards */}
      <div className="grid grid-cols-2 gap-3 my-2">
        {/* Option 1: Aloo (Confirmed) */}
        <button
          onClick={() => onConfirm(true)}
          className="min-h-[140px] p-3 rounded-2xl border-3 border-emerald-600 bg-emerald-50 hover:bg-emerald-100 active:scale-95 flex flex-col items-center justify-center shadow-md transition-transform cursor-pointer"
        >
          <div className="w-16 h-16 rounded-xl bg-white border-2 border-emerald-600 flex items-center justify-center p-1 mb-2">
            <PotatoIcon className="w-12 h-12" />
          </div>
          <span className="text-lg font-black text-emerald-950 leading-tight">
            {yesLabel}
          </span>
          {language !== 'en' && (
            <span className="text-xs font-bold text-emerald-800 mt-0.5">
              (Yes, Potato)
            </span>
          )}
          <div className="mt-2 w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center">
            <Check className="w-5 h-5" strokeWidth={3} />
          </div>
        </button>

        {/* Option 2: Aadu / Other */}
        <button
          onClick={() => onConfirm(false)}
          className="min-h-[140px] p-3 rounded-2xl border-3 border-rose-500 bg-rose-50 hover:bg-rose-100 active:scale-95 flex flex-col items-center justify-center shadow-md transition-transform cursor-pointer"
        >
          <div className="w-16 h-16 rounded-xl bg-white border-2 border-rose-500 flex items-center justify-center p-1 mb-2 text-3xl">
            🍑
          </div>
          <span className="text-lg font-black text-rose-950 leading-tight">
            {noLabel}
          </span>
          {language !== 'en' && (
            <span className="text-xs font-bold text-rose-800 mt-0.5">
              (No, Other Crop)
            </span>
          )}
          <div className="mt-2 w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center">
            <X className="w-5 h-5" strokeWidth={3} />
          </div>
        </button>
      </div>

      <div className="mt-2 text-xs font-extrabold text-gray-500 flex items-center justify-center space-x-1">
        <Volume2 className="w-4 h-4 text-agri" />
        <span>{t('confirmMicHint', language)}</span>
      </div>
    </div>
  );
}

// 3. 6-Button Voice-Guided Visual Grid (After 2 consecutive failures)
export function VisualGridView({ onSelect, onBackToVoice, language = 'hi' }) {
  const getCropTitle = (item) => {
    if (item.type === 'weather') return t('villageWeather', language);
    return getLocalizedCropName(item.id, language, CROPS);
  };

  const gridItems = [
    { id: 'onion', type: 'crop', en: 'Onion', icon: CROP_ICONS.onion, bg: 'bg-purple-50', border: 'border-purple-600' },
    { id: 'tomato', type: 'crop', en: 'Tomato', icon: CROP_ICONS.tomato, bg: 'bg-red-50', border: 'border-red-600' },
    { id: 'wheat', type: 'crop', en: 'Wheat', icon: CROP_ICONS.wheat, bg: 'bg-amber-50', border: 'border-amber-600' },
    { id: 'soybean', type: 'crop', en: 'Soybean', icon: CROP_ICONS.soybean, bg: 'bg-lime-50', border: 'border-lime-600' },
    { id: 'potato', type: 'crop', en: 'Potato', icon: CROP_ICONS.potato, bg: 'bg-yellow-50', border: 'border-yellow-700' },
    { id: 'weather', type: 'weather', en: 'Village Weather', icon: RaincloudIcon, bg: 'bg-sky-50', border: 'border-sky-700' },
  ];

  const badgeText = t('visualBadge', language);
  const headingText = t('visualHeading', language);
  const subText = t('visualSub', language);
  const backText = t('visualBack', language);

  return (
    <div className="w-full bg-white border-2 border-gray-900 rounded-2xl p-3 my-1 shadow-xl select-none">
      <div className="text-center mb-2">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-rose-100 border border-rose-500 text-rose-950 text-[10px] font-black uppercase tracking-wider mb-1">
          {badgeText}
        </span>
        <h2 className="text-lg font-black text-gray-950 leading-tight">
          {headingText}
        </h2>
        <p className="text-[11px] font-bold text-gray-700">
          {subText}
        </p>
      </div>

      {/* 6-Button Illustrated Grid */}
      <div className="grid grid-cols-2 gap-2">
        {gridItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.type, item.id)}
              className={`min-h-[80px] p-2 rounded-xl border-2 ${item.border} ${item.bg} active:scale-95 shadow-sm flex flex-col items-center justify-center transition-transform hover:brightness-105 cursor-pointer`}
            >
              <div className="w-10 h-10 rounded-lg bg-white border border-gray-800 flex items-center justify-center p-0.5 mb-1 shadow-sm">
                <IconComponent className="w-7 h-7" />
              </div>
              <span className="text-sm font-black text-gray-950 text-center leading-tight">
                {getCropTitle(item)}
              </span>
              {language !== 'en' && (
                <span className="text-[10px] font-bold text-gray-600 uppercase">
                  {item.en}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Return to Voice Mode Button */}
      <button
        onClick={onBackToVoice}
        className="w-full mt-2.5 min-h-[42px] py-2 px-3 bg-emerald-800 hover:bg-emerald-900 active:scale-95 text-white font-black text-xs sm:text-sm rounded-xl shadow border-2 border-emerald-950 flex items-center justify-center space-x-2 transition-transform cursor-pointer"
      >
        <Mic className="w-4 h-4 text-amber-300" />
        <span>{backText}</span>
      </button>
    </div>
  );
}
