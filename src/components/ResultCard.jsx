import React from 'react';
import { Volume2, Sparkles, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Layers, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';
import { 
  CROP_ICONS, 
  RaincloudIcon, 
  CrossedOutSprayerIcon, 
  AllowedSprayerIcon, 
  UpwardTrendArrow, 
  DownwardTrendArrow 
} from './icons/CustomIcons';

/**
 * ResultCard - High-contrast sunlight-readable results for:
 * 1. Single Crop Mandi Price Card
 * 2. Full City Market Catalog Card ("What vegetables are selling in my mandi today?")
 * 3. 30-Day Monthly Trend Card ("How have prices been over the past month?")
 * 4. Weather Forecast Card with Pesticide Spray Advisory
 */
export default function ResultCard({
  result,
  language = 'hi',
  isSpeaking,
  onReplayAudio,
  onOpenSimulator,
}) {
  if (!result) return null;

  const isMandi = result.type === 'mandi';
  const isCatalog = result.type === 'market_catalog';
  const isMonthlyTrend = result.type === 'monthly_trend';
  const isWeather = result.type === 'weather';

  const getCropDisplayName = (cropInfo) => {
    if (!cropInfo) return 'Crop';
    if (language === 'mr') return cropInfo.marathiName || cropInfo.name;
    if (language === 'te') return cropInfo.teluguName || cropInfo.name;
    return cropInfo.hindiName || cropInfo.name;
  };

  const getMandiDisplayName = (mandiInfo) => {
    if (!mandiInfo) return 'Mandi';
    if (language === 'mr') return mandiInfo.marathiName || mandiInfo.name;
    if (language === 'te') return mandiInfo.teluguName || mandiInfo.name;
    return mandiInfo.hindiName || mandiInfo.name;
  };

  return (
    <div className="w-full px-3 my-2 select-none">
      
      {/* =========================================================================
          1. MARKET CATALOG CARD: "What vegetables are selling in my city mandi today?"
         ========================================================================= */}
      {isCatalog && result.catalog && (
        <div className="w-full bg-white border-3 border-gray-900 rounded-3xl p-4 shadow-xl text-gray-900 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-gray-200 pb-2 mb-3">
            <div className="flex items-center space-x-1.5">
              <span className="px-2.5 py-1 rounded-lg bg-agri text-white text-xs font-black uppercase tracking-wider">
                {language === 'mr' ? 'बाजारपेठ आवक यादी' : language === 'te' ? 'మార్కెట్ కూరగాయల జాబితా' : 'मंडी आवक व भाव सूची'}
              </span>
              <span className="text-xs font-extrabold text-agri">
                {result.catalog.items.length} {language === 'mr' ? 'भाज्या' : language === 'te' ? 'పంటలు' : 'सब्जियां'}
              </span>
            </div>
            <span className="text-xs font-bold text-gray-600">
              {getMandiDisplayName(result.catalog.mandi)}
            </span>
          </div>

          <div className="text-center mb-3">
            <h3 className="text-xl font-black text-gray-950">
              {language === 'mr' ? 'आज बाजारात विक्री होत असलेल्या भाज्या' : language === 'te' ? 'ఈరోజు మార్కెట్లో అమ్ముడవుతున్న కూరగాయలు' : 'आज आपकी मंडी में बिक रही सब्जियां'}
            </h3>
            <p className="text-xs font-bold text-gray-600">
              {result.catalog.mandi.name} • {result.catalog.mandi.state}
            </p>
          </div>

          {/* Grid of Vegetables in this specific city mandi */}
          <div className="grid grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
            {result.catalog.items.map((item, idx) => {
              const IconComp = CROP_ICONS[item.cropId] || null;
              return (
                <div 
                  key={idx}
                  className="bg-cream-100/70 border-2 border-gray-800 rounded-2xl p-2.5 flex flex-col justify-between shadow-sm"
                >
                  <div className="flex items-center space-x-2">
                    <div className="w-10 h-10 rounded-xl bg-white border border-gray-700 flex items-center justify-center p-0.5 flex-shrink-0">
                      {IconComp ? <IconComp className="w-7 h-7" /> : <span className="text-lg">🌾</span>}
                    </div>
                    <div className="min-w-0 leading-tight">
                      <span className="text-sm font-black text-gray-950 truncate block">
                        {getCropDisplayName(item.cropInfo)}
                      </span>
                      <span className="text-[10px] font-bold text-gray-500 truncate block">
                        {item.varietyName?.split(' ')[0]}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 pt-1 border-t border-gray-300 flex items-baseline justify-between">
                    <div>
                      <span className="text-xs text-gray-600 font-bold block leading-none">आम भाव:</span>
                      <span className="text-base font-black text-agri">
                        ₹{item.modalPrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${
                      item.changeFromYesterday > 0 
                        ? 'bg-emerald-100 text-emerald-950' 
                        : item.changeFromYesterday < 0 
                        ? 'bg-rose-100 text-rose-950' 
                        : 'bg-gray-200 text-gray-800'
                    }`}>
                      {item.changeFromYesterday > 0 ? `+₹${item.changeFromYesterday}` : item.changeFromYesterday < 0 ? `-₹${Math.abs(item.changeFromYesterday)}` : '='}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =========================================================================
          2. MONTHLY TREND CARD: "What are the prices per month? (30-day analysis)"
         ========================================================================= */}
      {isMonthlyTrend && result.trendData && (
        <div className="w-full bg-white border-3 border-gray-900 rounded-3xl p-4 shadow-xl text-gray-900 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-gray-200 pb-2 mb-3">
            <span className="px-2.5 py-1 rounded-lg bg-indigo-900 text-white text-xs font-black uppercase tracking-wider flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5 mr-1" />
              <span>{language === 'mr' ? '३० दिवसांचा कल' : language === 'te' ? '30 రోజుల విశ్లేషణ' : '30 दिनों का मासिक विश्लेषण'}</span>
            </span>
            <span className="text-xs font-bold text-gray-700">
              {getMandiDisplayName(result.trendData.mandiInfo)}
            </span>
          </div>

          {/* Crop Title */}
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-14 h-14 rounded-2xl bg-cream-100 border-2 border-gray-800 flex items-center justify-center p-1">
              {CROP_ICONS[result.trendData.cropId] ? (
                React.createElement(CROP_ICONS[result.trendData.cropId], { className: "w-10 h-10" })
              ) : (
                <span className="text-2xl">🌾</span>
              )}
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-950 leading-tight">
                {getCropDisplayName(result.trendData.cropInfo)}
              </h2>
              <p className="text-xs font-bold text-indigo-900">
                {result.trendData.mandiInfo?.name} APMC • मासिक भाव तुलना
              </p>
            </div>
          </div>

          {/* Comparison Cards: Today vs 30-Day Average */}
          <div className="grid grid-cols-2 gap-2 my-2">
            <div className="bg-emerald-50 border-2 border-emerald-700 rounded-2xl p-2.5 text-center">
              <span className="text-[10px] font-black uppercase text-emerald-900 block">आज का भाव (Today)</span>
              <span className="text-2xl sm:text-3xl font-black text-gray-950">
                ₹{result.trendData.currentPrice.toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] font-bold text-gray-600 block">प्रति क्विंटल</span>
            </div>

            <div className="bg-indigo-50 border-2 border-indigo-700 rounded-2xl p-2.5 text-center">
              <span className="text-[10px] font-black uppercase text-indigo-900 block">30 दिन का औसत (Monthly Avg)</span>
              <span className="text-2xl sm:text-3xl font-black text-indigo-950">
                ₹{result.trendData.monthlyAverage.toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] font-bold text-gray-600 block">प्रति क्विंटल</span>
            </div>
          </div>

          {/* Trend Delta Pill */}
          <div className={`w-full py-2 px-3 rounded-xl border-2 flex items-center justify-between my-2 font-black text-xs ${
            result.trendData.diff >= 0
              ? 'bg-emerald-100 border-emerald-700 text-emerald-950'
              : 'bg-rose-100 border-rose-700 text-rose-950'
          }`}>
            <div className="flex items-center space-x-1.5">
              {result.trendData.diff >= 0 ? (
                <TrendingUp className="w-4 h-4 text-emerald-700" strokeWidth={3} />
              ) : (
                <TrendingDown className="w-4 h-4 text-rose-700" strokeWidth={3} />
              )}
              <span>
                {result.trendData.diff >= 0 
                  ? `औसत से +₹${result.trendData.diff} अधिक चल रहा है` 
                  : `औसत से -₹${Math.abs(result.trendData.diff)} कम चल रहा है`}
              </span>
            </div>
            <span className="uppercase text-[10px] px-2 py-0.5 rounded bg-white border font-extrabold">
              {result.trendData.trend}
            </span>
          </div>

          {/* 30-Day High / Low Corridor */}
          <div className="bg-gray-50 border-2 border-gray-700 rounded-xl p-2 flex items-center justify-around my-2 text-center text-xs">
            <div>
              <span className="text-gray-500 font-bold block text-[10px]">महीने का सबसे ऊंचा (High)</span>
              <span className="font-black text-emerald-700 text-sm">₹{result.trendData.monthlyHigh}</span>
            </div>
            <div className="h-6 w-px bg-gray-300"></div>
            <div>
              <span className="text-gray-500 font-bold block text-[10px]">महीने का सबसे निचला (Low)</span>
              <span className="font-black text-rose-700 text-sm">₹{result.trendData.monthlyLow}</span>
            </div>
          </div>

          {/* Advisory Box */}
          <div className="bg-cream-100 border-2 border-amberGold-dark rounded-xl p-2.5 mt-2 flex items-start space-x-2">
            <CheckCircle2 className="w-5 h-5 text-agri flex-shrink-0 mt-0.5" />
            <p className="text-xs font-black text-gray-900 leading-snug">
              {language === 'mr' 
                ? result.trendData.recommendationMr 
                : language === 'te' 
                ? result.trendData.recommendationTe 
                : result.trendData.recommendationHi}
            </p>
          </div>
        </div>
      )}

      {/* =========================================================================
          3. SINGLE CROP MANDI PRICE CARD
         ========================================================================= */}
      {isMandi && result.data && (
        <div className="w-full bg-white border-3 border-gray-900 rounded-3xl p-4 shadow-xl text-gray-900 overflow-hidden relative">
          {/* Top Header Tag */}
          <div className="flex items-center justify-between border-b-2 border-gray-200 pb-2 mb-3">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-1 rounded-lg bg-agri text-white text-xs font-black uppercase tracking-wider">
                {language === 'mr' ? 'बाजार भाव' : language === 'te' ? 'మార్కెట్ ధరలు' : 'मंडी भाव'}
              </span>
              <span className="text-xs font-extrabold text-gray-600">
                {result.data.lastUpdated}
              </span>
            </div>
            <span className="text-xs font-bold text-gray-700 bg-gray-100 px-2 py-0.5 rounded-md">
              {language === 'mr' ? 'आवक:' : language === 'te' ? 'రాక:' : 'आवक:'} {result.data.arrivalQuantity}
            </span>
          </div>

          {/* Crop Icon + Names */}
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-16 h-16 rounded-2xl bg-cream-100 border-2 border-gray-800 flex items-center justify-center p-1 shadow-inner">
              {CROP_ICONS[result.data.cropId] ? (
                React.createElement(CROP_ICONS[result.data.cropId], { className: "w-12 h-12" })
              ) : (
                <span className="text-3xl">🌾</span>
              )}
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-950 leading-tight">
                {getCropDisplayName(result.cropInfo)}
              </h2>
              <p className="text-sm font-bold text-agri">
                {getMandiDisplayName(result.mandiInfo)} • <span className="text-gray-700 font-semibold">{result.data.varietyName}</span>
              </p>
            </div>
          </div>

          {/* Oversized Modal Price Highlight */}
          <div className="bg-[#E8F5E9] border-2 border-[#1B5E20] rounded-2xl p-3 text-center my-2 shadow-sm">
            <div className="text-xs font-black text-[#1B5E20] uppercase tracking-wider mb-0.5">
              {language === 'mr' ? 'आजचा सरासरी भाव (Modal Rate)' : language === 'te' ? 'ఈరోజు సగటు ధర (Modal Rate)' : 'आज का आम भाव (Modal Rate)'}
            </div>
            <div className="text-4xl sm:text-5xl font-black text-gray-950 tracking-tight">
              ₹{result.data.modalPrice.toLocaleString('en-IN')}
              <span className="text-base sm:text-lg font-bold text-gray-700 ml-1">
                {language === 'te' ? '/ క్వింటాల్' : '/ क्विंटल'}
              </span>
            </div>
          </div>

          {/* High / Low Range & Price Trend Arrow */}
          <div className="grid grid-cols-2 gap-2 mt-3">
            <div className="bg-gray-50 border-2 border-gray-700 rounded-xl p-2.5 flex flex-col justify-center">
              <span className="text-[11px] font-extrabold text-gray-600 uppercase">
                {language === 'mr' ? 'भाव मर्यादा (Min - Max)' : language === 'te' ? 'ధర పరిధి (Min - Max)' : 'भाव दायरा (Min - Max)'}
              </span>
              <span className="text-lg font-black text-gray-900 mt-0.5">
                ₹{result.data.minPrice.toLocaleString('en-IN')} - ₹{result.data.maxPrice.toLocaleString('en-IN')}
              </span>
            </div>

            <div className={`border-2 rounded-xl p-2.5 flex items-center space-x-2 ${
              result.data.changeFromYesterday > 0
                ? 'bg-emerald-50 border-emerald-700 text-emerald-950'
                : result.data.changeFromYesterday < 0
                ? 'bg-rose-50 border-rose-700 text-rose-950'
                : 'bg-gray-50 border-gray-700 text-gray-900'
            }`}>
              {result.data.changeFromYesterday > 0 ? (
                <UpwardTrendArrow className="w-8 h-8 flex-shrink-0" />
              ) : result.data.changeFromYesterday < 0 ? (
                <DownwardTrendArrow className="w-8 h-8 flex-shrink-0" />
              ) : null}
              <div className="leading-tight">
                <span className="text-[11px] font-extrabold uppercase block">
                  {language === 'mr' ? 'कालपासून बदल' : language === 'te' ? 'నిన్నటి మార్పు' : 'कल से बदलाव'}
                </span>
                <span className="text-base font-black">
                  {result.data.changeFromYesterday > 0 
                    ? `+₹${result.data.changeFromYesterday} ${language === 'mr' ? 'वाढ' : language === 'te' ? 'పెరిగింది' : 'तेज'}` 
                    : result.data.changeFromYesterday < 0
                    ? `-₹${Math.abs(result.data.changeFromYesterday)} ${language === 'mr' ? 'घट' : language === 'te' ? 'తగ్గింది' : 'मंदी'}`
                    : (language === 'mr' ? 'स्थिर' : language === 'te' ? 'స్థిరం' : 'समान')}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          4. WEATHER FORECAST RESULT CARD
         ========================================================================= */}
      {isWeather && result.data && (
        <div className="w-full bg-white border-3 border-gray-900 rounded-3xl p-4 shadow-xl text-gray-900 overflow-hidden relative">
          <div className="flex items-center justify-between border-b-2 border-gray-200 pb-2 mb-3">
            <span className="px-2.5 py-1 rounded-lg bg-sky-800 text-white text-xs font-black uppercase tracking-wider">
              {language === 'mr' ? 'हवामान इशारा व अंदाज' : language === 'te' ? 'వాతావరణ హెచ్చరిక మరియు సూచన' : 'मौसम चेतावनी व पूर्वानुमान'}
            </span>
            <span className="text-xs font-bold text-gray-700">
              {result.data.locationName}
            </span>
          </div>

          <div className="flex items-center justify-between bg-sky-50 border-2 border-sky-800 rounded-2xl p-3 mb-3 shadow-inner">
            <div className="flex items-center space-x-3">
              <div className="w-16 h-16 rounded-xl bg-white border-2 border-sky-800 flex items-center justify-center p-1">
                <RaincloudIcon className="w-12 h-12" />
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-black text-gray-950">
                  {result.data.today.temperature}°C
                </div>
                <div className="text-sm font-extrabold text-sky-900">
                  {language === 'mr' ? result.data.today.conditionMr : language === 'te' ? result.data.today.conditionTe : result.data.today.conditionHi}
                </div>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs font-black text-sky-900 uppercase block">
                {language === 'mr' ? 'पाऊस शक्यता' : language === 'te' ? 'వర్ష సూచన' : 'बारिश संभावना'}
              </span>
              <span className="text-3xl font-black text-sky-800">
                {result.data.today.rainProbability}%
              </span>
            </div>
          </div>

          {/* Pesticide Spray Advisory */}
          <div className={`w-full rounded-2xl border-3 p-3 flex items-center space-x-3 shadow-md my-2 ${
            !result.data.today.sprayAdvisory
              ? 'bg-[#FFEBEE] border-[#C62828] text-[#B71C1C]'
              : 'bg-[#E8F5E9] border-[#2E7D32] text-[#1B5E20]'
          }`}>
            <div className="flex-shrink-0">
              {!result.data.today.sprayAdvisory ? (
                <CrossedOutSprayerIcon className="w-14 h-14" />
              ) : (
                <AllowedSprayerIcon className="w-14 h-14" />
              )}
            </div>
            <div>
              <div className="text-sm sm:text-base font-black leading-tight">
                {!result.data.today.sprayAdvisory 
                  ? (language === 'mr' ? '⚠️ आज कीटकनाशक/औषध फवारणी करू नका!' : language === 'te' ? '⚠️ ఈరోజు క్రిమిసంహారక మందులు పిచికారీ చేయవద్దు!' : '⚠️ आज कीटनाशक/दवा का छिड़काव ना करें!')
                  : (language === 'mr' ? '✅ आज फवारणीसाठी अनुकूल हवामान' : language === 'te' ? '✅ ఈరోజు పిచికారీకి అనుకూలమైన వాతావరణం' : '✅ आज छिड़काव के लिए अनुकूल मौसम')}
              </div>
              <p className="text-xs sm:text-sm font-bold text-gray-800 mt-1">
                {language === 'mr' ? result.data.today.sprayReasonMr : language === 'te' ? result.data.today.sprayReasonTe : result.data.today.sprayReasonHi}
              </p>
            </div>
          </div>

          {/* 3-Day Forecast Strip */}
          <div className="mt-3 pt-2 border-t-2 border-gray-200">
            <span className="text-[11px] font-black text-gray-700 uppercase tracking-wide block mb-1.5">
              {language === 'mr' ? 'पुढील ३ दिवसांचा अंदाज:' : language === 'te' ? 'తదుపరి 3 రోజుల సూచన:' : 'अगले 3 दिनों का पूर्वानुमान:'}
            </span>
            <div className="grid grid-cols-3 gap-1.5 text-center">
              {result.data.days.map((d, idx) => (
                <div key={idx} className="bg-gray-50 border-2 border-gray-700 rounded-xl p-1.5 flex flex-col items-center">
                  <span className="text-[10px] font-black text-gray-700 leading-none">{d.day.split(' ')[0]}</span>
                  <span className="text-base font-black text-gray-950 my-0.5">{d.temp}</span>
                  <span className="text-[11px] font-black text-sky-800 bg-sky-100 px-1.5 py-0.5 rounded-full">
                    🌧️ {d.rain}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Action Bar */}
      <div className="w-full flex items-center space-x-2 mt-3">
        <button
          onClick={onReplayAudio}
          className="flex-1 min-h-[56px] py-3 px-3 bg-[#1B5E20] hover:bg-[#256d2b] active:scale-95 text-white font-black text-base rounded-2xl shadow-lg border-2 border-gray-900 flex items-center justify-center space-x-2 transition-transform"
        >
          <Volume2 className={`w-6 h-6 ${isSpeaking ? 'animate-bounce' : ''}`} strokeWidth={2.5} />
          <span>
            {language === 'mr' ? 'पुन्हा ऐका (Replay)' : language === 'te' ? 'మరలా వినండి (Replay)' : 'फिर से सुनें (Replay)'}
          </span>
        </button>

        <button
          onClick={onOpenSimulator}
          className="min-h-[56px] px-3.5 bg-amberGold hover:bg-amberGold-light active:scale-95 text-black font-black text-sm rounded-2xl shadow-lg border-2 border-gray-900 flex items-center space-x-1.5 transition-transform"
        >
          <Sparkles className="w-5 h-5 text-black" strokeWidth={2.5} />
          <span>
            {language === 'mr' ? 'डेमो सिम्युलेटर' : language === 'te' ? 'డెమో సిమ్యులేటర్' : 'डेमो सिमुलेटर'}
          </span>
        </button>
      </div>
    </div>
  );
}
