import React, { useState } from 'react';
import {
  Volume2,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Calendar,
  CheckCircle2,
  Sun,
  Star,
  MapPin,
  BarChart3,
  ShieldCheck,
  AlertTriangle,
  ExternalLink,
  X,
  Info,
  Clock,
} from 'lucide-react';
import {
  CROP_ICONS,
  RaincloudIcon,
  CrossedOutSprayerIcon,
  AllowedSprayerIcon,
} from './icons/CustomIcons';
import { convertPriceByUnit } from '../services/mandiService';
import { getWeatherTextsForLang } from '../services/weatherService';
import { CROPS } from '../data/mockDatabase';
import {
  getLocalizedCropName,
  getLocalizedMandiName,
  getLocalizedUnitSuffix,
  t,
} from '../data/translations';
import { EXTRA_TREND_ADVICE } from '../data/langSpeechWeather';

function getUnitSuffix(unitType = 'quintal', language = 'hi') {
  return `/ ${getLocalizedUnitSuffix(unitType, language)}`;
}

function SourceStatusPill({ isLive, isCachedOffline = false, liveLabel, savedLabel, fallbackLabel, onClick }) {
  const Component = onClick ? 'button' : 'span';
  const pillStyle = isLive
    ? 'bg-emerald-100 text-emerald-900 border-emerald-500'
    : isCachedOffline
    ? 'bg-sky-100 text-sky-900 border-sky-500'
    : 'bg-amber-50 text-amber-900 border-amber-400';
  const pillLabel = isLive ? liveLabel : isCachedOffline ? (savedLabel || fallbackLabel) : fallbackLabel;
  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`text-[10px] font-black px-2 py-0.5 rounded-full border whitespace-nowrap flex-shrink-0 inline-flex items-center space-x-1 ${pillStyle} ${
        onClick ? 'cursor-pointer hover:opacity-85 active:scale-95' : ''
      }`}
    >
      <span>{pillLabel}</span>
      {onClick && <Info className="w-3 h-3 opacity-80" />}
    </Component>
  );
}

function UnitSelectorPills({ priceUnit = 'quintal', onChangePriceUnit, language = 'hi' }) {
  if (!onChangePriceUnit) return null;
  const units = ['quintal', 'kg', 'bag50', 'crate25'];
  return (
    <div className="flex items-center justify-center flex-wrap gap-1 my-1">
      {units.map((uId) => {
        const active = priceUnit === uId;
        const label =
          uId === 'quintal' && language === 'en'
            ? '100kg (Qtl)'
            : uId === 'kg'
            ? `1 ${getLocalizedUnitSuffix('kg', language)}`
            : getLocalizedUnitSuffix(uId, language);
        return (
          <button
            key={uId}
            type="button"
            onClick={() => onChangePriceUnit(uId)}
            className={`px-2 py-0.5 rounded-full text-[10px] font-black border transition-all ${
              active
                ? 'bg-gray-900 text-white border-gray-900 shadow-sm'
                : 'bg-cream-100 text-gray-800 border-gray-400 hover:bg-gray-200'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

function MspComparisonBar({ mspComparison, modalPriceQuintal, language = 'hi' }) {
  if (!mspComparison || !mspComparison.hasMsp) return null;
  const isAbove = mspComparison.isAboveMsp;
  const absDiff = Math.abs(mspComparison.diff);
  const label = `${t('govtMsp', language)} ₹${mspComparison.msp.toLocaleString('en-IN')}/${getLocalizedUnitSuffix('quintal', language)}`;
  const badgeText = isAbove
    ? `✅ +₹${absDiff} ${t('aboveMsp', language)}`
    : `⚠️ -₹${absDiff} ${t('belowMsp', language)}`;

  return (
    <div
      className={`mt-1.5 px-2.5 py-1.5 rounded-xl border flex items-center justify-between gap-1 text-[10px] font-black ${
        isAbove
          ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
          : 'bg-rose-50 border-rose-600 text-rose-950'
      }`}
    >
      <div className="flex items-center space-x-1 min-w-0">
        <ShieldCheck className={`w-3.5 h-3.5 flex-shrink-0 ${isAbove ? 'text-emerald-700' : 'text-rose-700'}`} />
        <span className="truncate">{label}</span>
      </div>
      <span className="whitespace-nowrap flex-shrink-0">{badgeText}</span>
    </div>
  );
}

function PriceSparklineSvg({ points = [], language = 'hi' }) {
  if (!Array.isArray(points) || points.length < 2) return null;
  const prices = points.map((p) => Number(p.modal_price) || 0);
  const minP = Math.min(...prices);
  const maxP = Math.max(...prices);
  const span = maxP - minP || 1;
  const width = 280;
  const height = 74;
  const padX = 14;
  const padY = 12;

  const coords = points.map((p, idx) => {
    const x = padX + (idx / Math.max(points.length - 1, 1)) * (width - padX * 2);
    const y = padY + (1 - (Number(p.modal_price) - minP) / span) * (height - padY * 2);
    return { x, y, price: Number(p.modal_price), date: p.date || '' };
  });

  const polylinePts = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaPts = `${coords[0].x.toFixed(1)},${height - 4} ${polylinePts} ${coords[coords.length - 1].x.toFixed(1)},${height - 4}`;

  return (
    <div className="bg-slate-50 border border-slate-300 rounded-xl p-2 my-1.5">
      <div className="flex items-center justify-between text-[10px] font-black text-slate-700 mb-1">
        <span>
          📊 {points.length} {t('realChartTitle', language)}
        </span>
        <span className="text-emerald-800">🟢 Verified</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-20 overflow-visible">
        <defs>
          <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B5E20" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#1B5E20" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <polygon points={areaPts} fill="url(#sparkGrad)" />
        <polyline
          fill="none"
          stroke="#1B5E20"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polylinePts}
        />
        {coords.map((c, idx) => (
          <g key={idx}>
            <circle
              cx={c.x}
              cy={c.y}
              r={idx === coords.length - 1 ? 4.2 : 3}
              fill={idx === coords.length - 1 ? '#1B5E20' : '#ffffff'}
              stroke="#1B5E20"
              strokeWidth="2"
            />
          </g>
        ))}
      </svg>
      <div className="flex items-center justify-between text-[9px] font-bold text-slate-600 mt-0.5 px-1">
        <span>{coords[0].date.slice(0, 5)} (₹{coords[0].price})</span>
        {coords.length >= 3 && (
          <span>{coords[Math.floor(coords.length / 2)].date.slice(0, 5)}</span>
        )}
        <span className="font-black text-agri">
          {coords[coords.length - 1].date.slice(0, 5)} (₹{coords[coords.length - 1].price})
        </span>
      </div>
    </div>
  );
}

function ProvenanceDrawer({ provenance, language = 'hi', onClose }) {
  if (!provenance) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-3 select-none">
      <div className="w-full max-w-md bg-[#FFFDF7] border-4 border-gray-900 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4">
        <div className="p-3 bg-agri text-white flex items-center justify-between border-b-2 border-gray-900">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-amberGold" />
            <h3 className="text-base font-black">
              {t('provenanceTitle', language)}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 space-y-2 text-xs">
          {[
            ['APMC Yard', provenance.yardName],
            ['District / State', `${provenance.district}, ${provenance.state}`],
            ['Commodity', provenance.commodity],
            ['Variety / Grade', `${provenance.variety} (${provenance.grade})`],
            ['Arrival Date', provenance.arrivalDate],
            ['Data Feed', provenance.dataset],
            ['Agency', provenance.sourceAgency],
          ].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between border-b border-gray-200 pb-1 gap-2">
              <span className="font-bold text-gray-500">{k}</span>
              <span className="font-black text-gray-950 text-right truncate max-w-[210px]">{v || 'Verified'}</span>
            </div>
          ))}

          <a
            href="https://agmarknet.gov.in/"
            target="_blank"
            rel="noreferrer"
            className="mt-2 w-full py-2 px-3 rounded-xl bg-emerald-100 border-2 border-emerald-700 text-emerald-950 font-black flex items-center justify-center space-x-1.5"
          >
            <span>{t('verifyAgmarknet', language)}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}

/**
 * ResultCard - High-contrast sunlight-readable compact cards engineered to fit
 * completely within a single mobile viewport alongside the header and mic dock.
 */
export default function ResultCard({
  result,
  language = 'hi',
  isSpeaking,
  onReplayAudio,
  onOpenSimulator,
  priceUnit = 'quintal',
  onChangePriceUnit,
  savedCrops = [],
  onToggleSavedCrop,
  onCompareNearby,
  onViewTrend,
  onSelectCatalogCrop,
}) {
  const [activeProvenance, setActiveProvenance] = useState(null);

  if (!result) return null;

  const isMandi = result.type === 'mandi';
  const isCatalog = result.type === 'market_catalog';
  const isMonthlyTrend = result.type === 'monthly_trend';
  const isWeather = result.type === 'weather';
  const isNearbyCompare = result.type === 'nearby_compare';
  const isMorningBrief = result.type === 'morning_brief';

  const getCropDisplayName = (cropInfo) => getLocalizedCropName(cropInfo, language, CROPS);

  const getMandiDisplayName = (mandiInfo) => getLocalizedMandiName(mandiInfo, language);

  const getReplayText = () => t('replayBtn', language);

  const getSimulatorBtnText = () => t('simBtn', language);

  const weatherTexts = isWeather
    ? getWeatherTextsForLang(result.data, language)
    : isMorningBrief
    ? getWeatherTextsForLang(result.briefData?.weather, language)
    : {};

  const getForecastDayTitle = (idx) => (weatherTexts.dayTitle ? weatherTexts.dayTitle(idx) : `Day ${idx + 1}`);

  return (
    <div className="w-full px-2.5 my-1 select-none flex-1 min-h-0 flex flex-col overflow-hidden">
      
      {/* =========================================================================
          1. MARKET CATALOG CARD: "What commodities are trading in my city mandi?"
         ========================================================================= */}
      {isCatalog && result.catalog && (
        <div className="w-full bg-white border-2 border-gray-900 rounded-2xl p-2.5 shadow-lg text-gray-900 overflow-hidden flex-1 min-h-0 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200 pb-1.5 mb-2 flex-shrink-0 gap-1">
            <div className="flex items-center space-x-1.5">
              <span className="px-2 py-0.5 rounded-md bg-agri text-white text-[10px] font-black uppercase tracking-wider whitespace-nowrap">
                {t('mandiListBadge', language)}
              </span>
              <span className="text-[11px] font-extrabold text-agri whitespace-nowrap">
                {result.catalog.items.length} {t('cropsWord', language)}
              </span>
            </div>
            <SourceStatusPill
              isLive={result.catalog.isLiveAgmarknet}
              isCachedOffline={Boolean(result.catalog.isCachedOffline)}
              liveLabel={`🟢 LIVE • ${result.catalog.arrivalDate || 'Agmarknet'}`}
              savedLabel={`${t('savedOfflineBadge', language)}${result.catalog.arrivalDate ? ` • ${result.catalog.arrivalDate}` : ''}`}
              fallbackLabel={t('refListLabel', language)}
            />
          </div>

          <div className="text-center mb-1 flex-shrink-0">
            <h3 className="text-sm sm:text-base font-black text-gray-950 leading-tight">
              {t('tradingToday', language)}
            </h3>
            <p className="text-[11px] font-bold text-gray-600">
              {getMandiDisplayName(result.catalog.mandi)}
            </p>
            <UnitSelectorPills
              priceUnit={priceUnit}
              onChangePriceUnit={onChangePriceUnit}
              language={language}
            />
          </div>

          {/* Scrollable Grid inside Card while keeping Outer Screen & Action Bar Pinned */}
          <div className="grid grid-cols-2 gap-2 overflow-y-auto overscroll-contain pr-1 flex-1 min-h-0">
            {result.catalog.items.map((item, idx) => {
              const IconComp = CROP_ICONS[item.cropId] || null;
              const convertedModal = convertPriceByUnit(item.modalPrice, priceUnit);
              const unitSuffix = getUnitSuffix(priceUnit, language);
              const hasMspBadge = item.mspComparison?.hasMsp;
              return (
                <button
                  type="button"
                  key={idx}
                  onClick={() => onSelectCatalogCrop && item.cropId && onSelectCatalogCrop(item.cropId)}
                  className="bg-cream-100/70 border border-gray-800 rounded-xl p-2 flex flex-col justify-between shadow-sm text-left hover:bg-cream-100 active:scale-98 transition-transform"
                >
                  <div className="flex items-center space-x-1.5">
                    <div className="w-8 h-8 rounded-lg bg-white border border-gray-700 flex items-center justify-center p-0.5 flex-shrink-0">
                      {IconComp ? <IconComp className="w-6 h-6" /> : <span className="text-base">🌾</span>}
                    </div>
                    <div className="min-w-0 leading-tight">
                      <span className="text-xs font-black text-gray-950 truncate block">
                        {getCropDisplayName(item.cropInfo)}
                      </span>
                      <span className="text-[9px] font-bold text-gray-500 truncate block">
                        {item.varietyName?.split(' ')[0]}
                      </span>
                    </div>
                  </div>

                  <div className="mt-1.5 pt-1 border-t border-gray-300 flex items-end justify-between gap-1">
                    <div className="min-w-0">
                      <span className="text-[10px] text-gray-600 font-bold block leading-none">
                        {t('modalPrefix', language)}
                      </span>
                      <div className="flex items-baseline flex-wrap">
                        <span className="text-sm font-black text-agri">
                          ₹{convertedModal.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[9px] font-bold text-gray-600 ml-0.5 whitespace-nowrap">
                          {unitSuffix}
                        </span>
                      </div>
                    </div>
                    <span className={`text-[8px] font-extrabold px-1 py-0.5 rounded flex-shrink-0 ${
                      hasMspBadge
                        ? (item.mspComparison.isAboveMsp ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900')
                        : item.changeFromYesterday === null || item.changeFromYesterday === undefined
                        ? (item.isLive
                            ? 'bg-emerald-100 text-emerald-900'
                            : item.isCachedOffline
                            ? 'bg-sky-100 text-sky-900'
                            : 'bg-amber-100 text-amber-900')
                        : item.changeFromYesterday > 0 
                        ? 'bg-emerald-100 text-emerald-950' 
                        : item.changeFromYesterday < 0 
                        ? 'bg-rose-100 text-rose-950' 
                        : 'bg-gray-200 text-gray-800'
                    }`}>
                      {hasMspBadge
                        ? (item.mspComparison.isAboveMsp ? 'MSP✅' : 'MSP⚠️')
                        : item.changeFromYesterday === null || item.changeFromYesterday === undefined
                        ? (item.isLive ? 'LIVE' : item.isCachedOffline ? 'SAVED' : 'REF')
                        : item.changeFromYesterday > 0 ? `+₹${item.changeFromYesterday}` : item.changeFromYesterday < 0 ? `-₹${Math.abs(item.changeFromYesterday)}` : '='}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* =========================================================================
          2–4. MONTHLY TREND / SINGLE MANDI / WEATHER CARDS (Bounded above Action Bar)
         ========================================================================= */}
      {!isCatalog && (
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col">
          <div className="my-auto w-full">
          {/* 2. MONTHLY / 7-DAY REAL HISTORY TREND CARD */}
          {isMonthlyTrend && result.trendData && (
        <div className="w-full bg-white border-2 border-gray-900 rounded-2xl p-2.5 sm:p-3 shadow-lg text-gray-900 overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-200 pb-1.5 mb-1.5 gap-1">
            <div className="flex items-center space-x-1 min-w-0">
              <span className="px-2 py-0.5 rounded-md bg-indigo-900 text-white text-[10px] font-black uppercase tracking-wider flex items-center whitespace-nowrap">
                <Calendar className="w-3 h-3 mr-1" />
                <span>
                  {result.trendData.hasRealHistory
                    ? `${result.trendData.historyPoints.length} ${t('dayTrendSuffix', language)}`
                    : t('thirtyDayTrend', language)}
                </span>
              </span>
              {result.trendData.provenance && (
                <SourceStatusPill
                  isLive={result.trendData.isLive}
                  isCachedOffline={Boolean(result.trendData.isCachedOffline)}
                  liveLabel="🟢 LIVE"
                  savedLabel={t('savedOfflineBadge', language)}
                  fallbackLabel={t('refWord', language)}
                  onClick={() => setActiveProvenance(result.trendData.provenance)}
                />
              )}
            </div>
            <span className="text-[11px] font-bold text-gray-700 truncate">
              {getMandiDisplayName(result.trendData.mandiInfo)}
            </span>
          </div>

          <div className="flex items-center space-x-2.5 mb-1.5">
            <div className="w-10 h-10 rounded-xl bg-cream-100 border-2 border-gray-800 flex items-center justify-center p-1 flex-shrink-0">
              {CROP_ICONS[result.trendData.cropId] ? (
                React.createElement(CROP_ICONS[result.trendData.cropId], { className: "w-8 h-8" })
              ) : (
                <span className="text-xl">🌾</span>
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-black text-gray-950 leading-tight truncate">
                {getCropDisplayName(result.trendData.cropInfo)}
              </h2>
              <p className="text-[11px] font-bold text-indigo-900 truncate">
                {getMandiDisplayName(result.trendData.mandiInfo)}
              </p>
            </div>
          </div>

          {/* Real 7-Day SVG Sparkline Chart when 2+ Auction Days Retrieved */}
          <PriceSparklineSvg points={result.trendData.historyPoints} language={language} />

          <div className="grid grid-cols-2 gap-2 my-1">
            <div className="bg-emerald-50 border-2 border-emerald-700 rounded-xl p-1.5 text-center">
              <span className="text-[9px] font-black uppercase text-emerald-900 block">
                {t('todayPrice', language)}
              </span>
              <span className="text-xl font-black text-gray-950">
                ₹{result.trendData.currentPrice.toLocaleString('en-IN')}
              </span>
              <span className="text-[9px] font-bold text-gray-600 block">
                {t('perQtlWord', language)}
              </span>
            </div>

            <div className="bg-indigo-50 border-2 border-indigo-700 rounded-xl p-1.5 text-center">
              <span className="text-[9px] font-black uppercase text-indigo-900 block">
                {result.trendData.hasRealHistory
                  ? `${result.trendData.historyPoints.length} ${t('dayAvgSuffix', language)}`
                  : t('thirtyAvg', language)}
              </span>
              <span className="text-xl font-black text-indigo-950">
                ₹{result.trendData.monthlyAverage.toLocaleString('en-IN')}
              </span>
              <span className="text-[9px] font-bold text-gray-600 block">
                High ₹{result.trendData.monthlyHigh} • Low ₹{result.trendData.monthlyLow}
              </span>
            </div>
          </div>

          <MspComparisonBar
            mspComparison={result.trendData.mspComparison}
            modalPriceQuintal={result.trendData.currentPrice}
            language={language}
          />

          <div className="bg-cream-100 border border-amberGold-dark rounded-xl p-1.5 mt-1.5 flex items-start space-x-1.5">
            <CheckCircle2 className="w-4 h-4 text-agri flex-shrink-0 mt-0.5" />
            <p className="text-[11px] font-black text-gray-900 leading-snug line-clamp-2">
              {language === 'kn'
                ? (result.trendData.recommendationKn || result.trendData.recommendationHi)
                : language === 'te'
                ? result.trendData.recommendationTe
                : language === 'en'
                ? (result.trendData.recommendationEn || result.trendData.recommendationHi)
                : language === 'hi'
                ? result.trendData.recommendationHi
                : (EXTRA_TREND_ADVICE[language]?.[result.trendData.diff >= 0 ? 0 : 1] || result.trendData.recommendationEn)}
            </p>
          </div>
        </div>
      )}

      {/* =========================================================================
          3. SINGLE CROP MANDI PRICE CARD (With Unit Converter, MSP Bar, Star, & Compare)
         ========================================================================= */}
      {isMandi && result.data && (
        <div className="w-full bg-white border-2 border-gray-900 rounded-2xl p-2.5 sm:p-3 shadow-lg text-gray-900 overflow-hidden relative">
          <div className="flex items-center justify-between border-b border-gray-200 pb-1.5 mb-1.5 gap-1">
            <div className="flex items-center space-x-1.5 min-w-0">
              <span className="px-2 py-0.5 rounded-md bg-agri text-white text-[10px] font-black uppercase tracking-wider whitespace-nowrap flex-shrink-0">
                {t('mandiRateBadge', language)}
              </span>
              <SourceStatusPill
                isLive={result.data.isLive}
                isCachedOffline={Boolean(result.data.isCachedOffline)}
                liveLabel="🟢 LIVE"
                savedLabel={t('savedOfflineBadge', language)}
                fallbackLabel={t('refWord', language)}
                onClick={() => setActiveProvenance(result.data.provenance)}
              />
            </div>
            <span className="text-[10px] font-bold text-gray-700 bg-gray-100 px-2 py-0.5 rounded-md truncate">
              {result.data.isLive || result.data.isCachedOffline
                ? result.data.lastUpdated
                : `${t('arrivalWord', language)} ${result.data.arrivalQuantity}`}
            </span>
          </div>

          <div className="flex items-center justify-between space-x-2 mb-1.5">
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-cream-100 border-2 border-gray-800 flex items-center justify-center p-1 shadow-inner flex-shrink-0">
                {CROP_ICONS[result.data.cropId] ? (
                  React.createElement(CROP_ICONS[result.data.cropId], { className: "w-8 h-8" })
                ) : (
                  <span className="text-2xl">🌾</span>
                )}
              </div>
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-black text-gray-950 leading-tight truncate">
                  {getCropDisplayName(result.cropInfo)}
                </h2>
                <p className="text-[11px] sm:text-xs font-bold text-agri truncate">
                  {getMandiDisplayName(result.mandiInfo)} • <span className="text-gray-700 font-semibold">{result.data.varietyName}</span>
                </p>
              </div>
            </div>

            {onToggleSavedCrop && (
              <button
                type="button"
                onClick={() => onToggleSavedCrop(result.data.cropId)}
                aria-label="Toggle favorite crop"
                className={`px-2 py-1 rounded-xl border text-[10px] font-black flex items-center space-x-1 flex-shrink-0 active:scale-95 transition-transform ${
                  savedCrops.includes(result.data.cropId)
                    ? 'bg-amber-100 border-amber-600 text-amber-950'
                    : 'bg-gray-50 border-gray-400 text-gray-700'
                }`}
              >
                <Star
                  className={`w-3.5 h-3.5 ${
                    savedCrops.includes(result.data.cropId) ? 'fill-amber-500 text-amber-600' : 'text-gray-500'
                  }`}
                />
                <span>
                  {savedCrops.includes(result.data.cropId)
                    ? t('savedWord', language)
                    : t('saveWord', language)}
                </span>
              </button>
            )}
          </div>

          <UnitSelectorPills
            priceUnit={priceUnit}
            onChangePriceUnit={onChangePriceUnit}
            language={language}
          />

          <div className="bg-[#E8F5E9] border-2 border-[#1B5E20] rounded-xl p-2 text-center my-1 shadow-sm">
            <div className="text-[10px] font-black text-[#1B5E20] uppercase tracking-wider">
              {t('modalRateTitle', language)}
            </div>
            <div className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight leading-tight">
              ₹{convertPriceByUnit(result.data.modalPrice, priceUnit).toLocaleString('en-IN')}
              <span className="text-xs sm:text-sm font-bold text-gray-700 ml-1">
                {getUnitSuffix(priceUnit, language)}
              </span>
            </div>
          </div>

          {result.quantityQuote && (
            <div className="bg-amber-50 border-2 border-amber-600 rounded-xl px-2.5 py-1.5 my-1 text-center">
              <span className="text-[11px] font-black text-amber-950">
                🧮 {result.quantityQuote.quantity} × {getUnitSuffix(result.quantityQuote.unitType, language).replace('/ ', '')} = ₹{result.quantityQuote.totalValue.toLocaleString('en-IN')} {t('estValue', language)}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 mt-1.5">
            <div className="bg-gray-50 border-2 border-gray-700 rounded-xl p-1.5 flex flex-col justify-center">
              <span className="text-[9px] font-extrabold text-gray-600 uppercase leading-none">
                {t('rangeTitle', language)}
              </span>
              <span className="text-xs sm:text-sm font-black text-gray-900 mt-0.5">
                ₹{convertPriceByUnit(result.data.minPrice, priceUnit).toLocaleString('en-IN')} - ₹{convertPriceByUnit(result.data.maxPrice, priceUnit).toLocaleString('en-IN')}
              </span>
            </div>

            {result.data.changeFromYesterday === null || result.data.changeFromYesterday === undefined ? (
              <div className="border-2 rounded-xl p-1.5 flex items-center space-x-1.5 bg-emerald-50 border-emerald-700 text-emerald-950">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0" strokeWidth={2.5} />
                <div className="min-w-0">
                  <span className="text-[10px] font-black block leading-tight truncate">
                    {t('officialWord', language)}
                  </span>
                  <span className="text-[9px] text-emerald-800 font-bold block">
                    {result.data.arrivalDate || 'Govt APMC'}
                  </span>
                </div>
              </div>
            ) : (
              <div className={`border-2 rounded-xl p-1.5 flex items-center space-x-1.5 ${
                result.data.changeFromYesterday > 0
                  ? 'bg-emerald-50 border-emerald-700 text-emerald-950'
                  : result.data.changeFromYesterday < 0
                  ? 'bg-rose-50 border-rose-700 text-rose-950'
                  : 'bg-gray-50 border-gray-700 text-gray-900'
              }`}>
                {result.data.changeFromYesterday > 0 ? (
                  <TrendingUp className="w-4 h-4 text-emerald-700 flex-shrink-0" strokeWidth={3} />
                ) : result.data.changeFromYesterday < 0 ? (
                  <TrendingDown className="w-4 h-4 text-rose-700 flex-shrink-0" strokeWidth={3} />
                ) : (
                  <span className="text-base font-black text-gray-600">=</span>
                )}
                <div>
                  <span className="text-xs font-black block leading-tight">
                    {result.data.changeFromYesterday > 0 
                      ? `+₹${result.data.changeFromYesterday}` 
                      : result.data.changeFromYesterday < 0 
                      ? `-₹${Math.abs(result.data.changeFromYesterday)}` 
                      : '₹0'}
                  </span>
                  <span className="text-[9px] text-gray-600 font-bold block">
                    {t('vsPriorDay', language)}
                  </span>
                </div>
              </div>
            )}
          </div>

          <MspComparisonBar
            mspComparison={result.data.mspComparison}
            modalPriceQuintal={result.data.modalPrice}
            language={language}
          />

          {/* Quick Drilldown Action Pills: Compare Nearby Mandis & 7-Day Chart */}
          <div className="grid grid-cols-2 gap-1.5 mt-1.5 pt-1.5 border-t border-gray-200">
            <button
              type="button"
              onClick={() => onCompareNearby && onCompareNearby(result.data.cropId)}
              className="py-1.5 px-2 rounded-xl bg-sky-50 border border-sky-700 text-sky-950 text-[10px] font-black flex items-center justify-center space-x-1 active:scale-95"
            >
              <MapPin className="w-3.5 h-3.5 text-sky-700" />
              <span className="truncate">{t('compareNearby', language)}</span>
            </button>
            <button
              type="button"
              onClick={() => onViewTrend && onViewTrend(result.data.cropId)}
              className="py-1.5 px-2 rounded-xl bg-indigo-50 border border-indigo-700 text-indigo-950 text-[10px] font-black flex items-center justify-center space-x-1 active:scale-95"
            >
              <BarChart3 className="w-3.5 h-3.5 text-indigo-700" />
              <span className="truncate">{t('chart7Day', language)}</span>
            </button>
          </div>
        </div>
      )}

      {/* =========================================================================
          4. WEATHER FORECAST CARD (Hourly Spray Windows + Crop Disease Alert)
         ========================================================================= */}
      {isWeather && result.data && (
        <div className="w-full bg-white border-2 border-gray-900 rounded-2xl p-2.5 sm:p-3 shadow-lg text-gray-900 overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-200 pb-1.5 mb-1.5 gap-1">
            <div className="flex items-center space-x-1.5 min-w-0">
              <span className="px-2 py-0.5 rounded-md bg-sky-900 text-white text-[10px] font-black uppercase tracking-wider whitespace-nowrap">
                {t('villageWeather', language)}
              </span>
              <SourceStatusPill
                isLive={result.data.isLive}
                isCachedOffline={Boolean(result.data.isCachedOffline)}
                liveLabel="🟢 LIVE • Open-Meteo"
                savedLabel={`${t('savedOfflineBadge', language)} • Open-Meteo`}
                fallbackLabel={t('offlineWord', language)}
              />
            </div>
            <span className="text-[11px] font-bold text-gray-600 text-right truncate max-w-[125px]">
              {result.data.mandiInfo ? getMandiDisplayName(result.data.mandiInfo) : result.data.locationName}
            </span>
          </div>

          <div className="flex items-center justify-between my-1 bg-gradient-to-r from-sky-50 to-blue-50 border-2 border-sky-600 rounded-xl p-2">
            <div>
              <span className="text-3xl font-black text-gray-950 leading-none">
                {result.data.today.temperature}°C
              </span>
              <span className="text-xs sm:text-sm font-black text-sky-900 block mt-0.5">
                {weatherTexts.condition}
              </span>
              {(result.data.today.humidity || result.data.today.windSpeed) && (
                <div className="flex items-center space-x-2 mt-0.5 text-[10px] font-bold text-sky-950">
                  {result.data.today.humidity && <span>💧 {result.data.today.humidity}</span>}
                  {result.data.today.windSpeed && <span>💨 {result.data.today.windSpeed}</span>}
                </div>
              )}
            </div>

            <div className="text-center flex-shrink-0">
              <div className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center p-1 shadow-sm mb-1 mx-auto ${
                result.data.today.rainProbability >= 40
                  ? 'bg-white border-sky-400'
                  : 'bg-amber-50 border-amber-400'
              }`}>
                {result.data.today.rainProbability >= 40 ? (
                  <RaincloudIcon className="w-9 h-9" />
                ) : (
                  <Sun className="w-8 h-8 text-amber-500" strokeWidth={2.5} />
                )}
              </div>
              <span className="text-[10px] font-black text-sky-900 bg-sky-200 px-2 py-0.5 rounded-full">
                {t('rainWord', language)}: {result.data.today.rainProbability}%
              </span>
            </div>
          </div>

          <div className={`mt-1.5 p-2 rounded-xl border-2 flex items-center space-x-2 shadow-sm ${
            !result.data.today.sprayAdvisory
              ? 'bg-rose-50 border-rose-600 text-rose-950'
              : 'bg-emerald-50 border-emerald-600 text-emerald-950'
          }`}>
            <div className="flex-shrink-0">
              {!result.data.today.sprayAdvisory ? (
                <CrossedOutSprayerIcon className="w-9 h-9" />
              ) : (
                <AllowedSprayerIcon className="w-9 h-9" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black leading-tight">
                {!result.data.today.sprayAdvisory ? t('dontSpray', language) : t('safeSpray', language)}
              </div>
              <p className="text-[10px] font-bold text-gray-800 mt-0.5 leading-snug">
                {weatherTexts.sprayReason}
              </p>
            </div>
          </div>

          {/* Hourly Time-of-Day Spray Slots */}
          {result.data.sprayWindows?.slots && (
            <div className="grid grid-cols-3 gap-1 mt-1.5">
              {result.data.sprayWindows.slots.map((sl) => (
                <div
                  key={sl.key}
                  className={`p-1 rounded-lg border text-center ${
                    sl.safe ? 'bg-emerald-50 border-emerald-500 text-emerald-950' : 'bg-rose-50 border-rose-400 text-rose-950'
                  }`}
                >
                  <div className="text-[9px] font-black leading-none flex items-center justify-center space-x-0.5">
                    <span>{sl.safe ? '✅' : '⚠️'}</span>
                    <span>{weatherTexts.slotLabel ? weatherTexts.slotLabel(sl) : sl.en}</span>
                  </div>
                  <div className="text-[8px] font-bold opacity-80 mt-0.5">{sl.range}</div>
                  <div className="text-[9px] font-black mt-0.5">{sl.avgWind} km/h • {sl.maxRain}%</div>
                </div>
              ))}
            </div>
          )}

          {/* Crop Disease / Humidity Alert */}
          {result.data.diseaseRisk && (
            <div
              className={`mt-1.5 p-1.5 rounded-xl border flex items-start space-x-1.5 text-[10px] ${
                result.data.diseaseRisk.severity === 'high'
                  ? 'bg-rose-50 border-rose-600 text-rose-950'
                  : result.data.diseaseRisk.severity === 'medium'
                  ? 'bg-amber-50 border-amber-600 text-amber-950'
                  : 'bg-emerald-50 border-emerald-600 text-emerald-950'
              }`}
            >
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div className="min-w-0 leading-snug">
                <div className="font-black">
                  {weatherTexts.diseaseTitle}
                </div>
                <p className="font-bold opacity-90">
                  {weatherTexts.diseaseAdvice}
                </p>
              </div>
            </div>
          )}

          <div className="mt-1.5 pt-1.5 border-t border-gray-200">
            <span className="text-[10px] font-black text-gray-700 uppercase tracking-wide block mb-1">
              {t('next3Days', language)}
            </span>
            <div className="grid grid-cols-3 gap-1.5 text-center">
              {result.data.days.map((d, idx) => (
                <div key={idx} className="bg-gray-50 border border-gray-700 rounded-xl p-1 flex flex-col items-center">
                  <span className="text-[9px] font-black text-gray-800 leading-none">{getForecastDayTitle(idx)}</span>
                  <span className="text-sm font-black text-gray-950 my-0.5">{d.temp}</span>
                  <span className="text-[10px] font-black text-sky-800 bg-sky-100 px-1.5 py-0.5 rounded-full leading-none">
                    🌧️ {d.rain}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          5. NEARBY MANDI PRICE COMPARISON CARD
         ========================================================================= */}
      {isNearbyCompare && result.comparison && (
        <div className="w-full bg-white border-2 border-gray-900 rounded-2xl p-2.5 sm:p-3 shadow-lg text-gray-900 overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-200 pb-1.5 mb-1.5 gap-1">
            <span className="px-2 py-0.5 rounded-md bg-sky-900 text-white text-[10px] font-black uppercase tracking-wider flex items-center space-x-1">
              <MapPin className="w-3 h-3" />
              <span>{t('nearbyBadge', language)}</span>
            </span>
            <SourceStatusPill
              isLive={result.comparison.anyLive}
              isCachedOffline={Boolean(!result.comparison.anyLive && result.comparison.anyCachedOffline)}
              liveLabel="🟢 LIVE Agmarknet"
              savedLabel={t('savedOfflineBadge', language)}
              fallbackLabel={t('refWord', language)}
            />
          </div>

          <div className="text-center mb-1">
            <h3 className="text-base font-black text-gray-950">
              {getCropDisplayName(result.comparison.cropInfo)} — {t('bestRateHeading', language)}
            </h3>
            <UnitSelectorPills
              priceUnit={priceUnit}
              onChangePriceUnit={onChangePriceUnit}
              language={language}
            />
          </div>

          <div className="space-y-1.5 mt-1">
            {result.comparison.comparisons.map((row) => (
              <div
                key={row.mandiId}
                className={`p-2 rounded-xl border-2 flex items-center justify-between gap-2 ${
                  row.isBest
                    ? 'bg-emerald-50 border-emerald-700'
                    : row.isCurrent
                    ? 'bg-cream-100 border-gray-700'
                    : 'bg-white border-gray-300'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center space-x-1.5">
                    <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${row.isBest ? 'bg-emerald-700 text-white' : 'bg-gray-200 text-gray-800'}`}>
                      #{row.rank}
                    </span>
                    <span className="text-xs sm:text-sm font-black text-gray-950 truncate">
                      {getMandiDisplayName(row.mandiInfo)}
                    </span>
                    {row.isBest && (
                      <span className="text-[9px] font-black bg-amber-300 text-gray-950 px-1.5 py-0.5 rounded-full">
                        {t('topWord', language)}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] font-bold text-gray-600 mt-0.5 truncate">
                    {row.isCurrent
                      ? t('yourMandiBadge', language)
                      : `~${row.distanceKm} km`} • {row.isLive ? '🟢 Live' : row.isCachedOffline ? '💾 Saved' : 'Ref'}
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <div className="text-base font-black text-agri">
                    ₹{convertPriceByUnit(row.modalPrice, priceUnit).toLocaleString('en-IN')}
                    <span className="text-[9px] font-bold text-gray-600 ml-0.5">
                      {getUnitSuffix(priceUnit, language)}
                    </span>
                  </div>
                  {row.diffFromCurrent !== 0 && !row.isCurrent && (
                    <span className={`text-[9px] font-black ${row.diffFromCurrent > 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {row.diffFromCurrent > 0 ? `+₹${row.diffFromCurrent}/qtl` : `-₹${Math.abs(row.diffFromCurrent)}/qtl`}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          6. MORNING BRIEF CARD (Saved Crops + Spray Window + Disease Warning)
         ========================================================================= */}
      {isMorningBrief && result.briefData && (
        <div className="w-full bg-white border-2 border-gray-900 rounded-2xl p-2.5 sm:p-3 shadow-lg text-gray-900 overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-200 pb-1.5 mb-1.5 gap-1">
            <span className="px-2 py-0.5 rounded-md bg-amber-600 text-white text-[10px] font-black uppercase tracking-wider flex items-center space-x-1">
              <Sun className="w-3 h-3" />
              <span>{t('morningBadge', language)}</span>
            </span>
            <span className="text-[10px] font-bold text-gray-600 truncate">
              {getMandiDisplayName(result.briefData.mandiInfo)} • {result.briefData.generatedAt}
            </span>
          </div>

          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-black text-gray-700">
              {result.briefData.isUserStarred
                ? t('starredTitle', language)
                : t('staplesTitle', language)}
            </span>
          </div>

          <UnitSelectorPills
            priceUnit={priceUnit}
            onChangePriceUnit={onChangePriceUnit}
            language={language}
          />

          <div className="space-y-1.5 my-1.5">
            {result.briefData.items.map((it) => (
              <div
                key={it.cropId}
                className="p-2 rounded-xl bg-cream-100/80 border border-gray-700 flex items-center justify-between gap-2"
              >
                <div className="flex items-center space-x-2 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-white border border-gray-600 flex items-center justify-center p-0.5 flex-shrink-0">
                    {CROP_ICONS[it.cropId] ? React.createElement(CROP_ICONS[it.cropId], { className: 'w-6 h-6' }) : <span>🌾</span>}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-gray-950 truncate">{getCropDisplayName(it.cropInfo)}</div>
                    <div className="text-[9px] font-bold text-gray-600 truncate">
                      {it.priceData.isLive
                        ? '🟢 Agmarknet Live'
                        : it.priceData.isCachedOffline
                        ? t('savedOfflineBadge', language)
                        : t('refWord', language)}
                      {it.mspComparison?.hasMsp ? (it.mspComparison.isAboveMsp ? ` • ${t('aboveMsp', language)} ✅` : ` • ${t('belowMsp', language)} ⚠️`) : ''}
                    </div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="text-sm font-black text-agri">
                    ₹{convertPriceByUnit(it.priceData.modalPrice, priceUnit).toLocaleString('en-IN')}
                  </span>
                  <span className="text-[9px] font-bold text-gray-600 block">
                    {getUnitSuffix(priceUnit, language)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {result.briefData.weather && (
            <div className="space-y-1.5 mt-1.5 pt-1.5 border-t border-gray-200 text-[10px]">
              <div className="p-1.5 rounded-xl bg-sky-50 border border-sky-600 flex items-center space-x-1.5 font-black text-sky-950">
                <Clock className="w-4 h-4 text-sky-700 flex-shrink-0" />
                <span>{weatherTexts.bestWindowText || weatherTexts.sprayReason}</span>
              </div>
              {result.briefData.weather.diseaseRisk && (
                <div className="p-1.5 rounded-xl bg-amber-50 border border-amber-600 flex items-center space-x-1.5 font-bold text-amber-950">
                  <AlertTriangle className="w-4 h-4 text-amber-700 flex-shrink-0" />
                  <span>{weatherTexts.diseaseTitle}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
          </div>
        </div>
      )}

      {/* Action Bar (Always Pinned & Stationary below Card) */}
      <div className="w-full flex items-center space-x-2 mt-2 flex-shrink-0">
        <button
          onClick={onReplayAudio}
          className="flex-1 min-h-[48px] py-2 px-3 bg-[#1B5E20] hover:bg-[#256d2b] active:scale-95 text-white font-black text-xs sm:text-sm rounded-xl shadow-md border-2 border-gray-900 flex items-center justify-center space-x-1.5 transition-transform cursor-pointer"
        >
          <Volume2 className={`w-5 h-5 ${isSpeaking ? 'animate-bounce' : ''}`} strokeWidth={2.5} />
          <span className="truncate">{getReplayText()}</span>
        </button>

        <button
          onClick={onOpenSimulator}
          className="min-h-[48px] py-2 px-3 bg-amberGold hover:bg-amberGold-light active:scale-95 text-black font-black text-xs sm:text-sm rounded-xl shadow-md border-2 border-gray-900 flex items-center space-x-1 transition-transform cursor-pointer flex-shrink-0"
        >
          <Sparkles className="w-4 h-4 text-black" strokeWidth={2.5} />
          <span>{getSimulatorBtnText()}</span>
        </button>
      </div>

      {/* Auction Provenance Drawer */}
      <ProvenanceDrawer
        provenance={activeProvenance}
        language={language}
        onClose={() => setActiveProvenance(null)}
      />
    </div>
  );
}
