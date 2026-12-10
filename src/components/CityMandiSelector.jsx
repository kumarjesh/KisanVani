import React, { useState, useRef, useEffect } from 'react';
import { MapPin, Navigation, Check, ChevronDown, X } from 'lucide-react';
import { MANDIS } from '../data/mockDatabase';

/**
 * CityMandiSelector - High-contrast city & APMC mandi lock
 * Ensures farmer gets prices ONLY from their city/APMC yard.
 */
export default function CityMandiSelector({
  currentMandiId,
  onSelectMandi,
  language = 'hi',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [gpsFeedback, setGpsFeedback] = useState(null);
  const gpsTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (gpsTimerRef.current) clearTimeout(gpsTimerRef.current);
    };
  }, []);

  const currentMandi = MANDIS[currentMandiId] || MANDIS.kolar;

  const getLocalizedMandiName = (mandi) => {
    if (!mandi) return '';
    if (language === 'kn') return mandi.kannadaName || mandi.name;
    if (language === 'te') return mandi.teluguName || mandi.name;
    if (language === 'en') return mandi.name;
    return mandi.hindiName || mandi.name;
  };

  const getGpsStatusText = () => {
    if (!gpsFeedback) return '';

    switch (gpsFeedback.type) {
      case 'unsupported':
        if (language === 'kn') return 'ಈ ಸಾಧನದಲ್ಲಿ GPS ಲಭ್ಯವಿಲ್ಲ';
        if (language === 'te') return 'ఈ పరికరంలో GPS అందుబాటులో లేదు';
        if (language === 'en') return 'GPS is not supported on this device';
        return 'GPS उपलब्ध नहीं है';
      case 'searching':
        if (language === 'kn') return 'ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ...';
        if (language === 'te') return 'మీ స్థానాన్ని గుర్తిస్తున్నాము...';
        if (language === 'en') return 'Detecting your location...';
        return 'स्थान खोज रहा हूँ...';
      case 'found': {
        const mandiName = getLocalizedMandiName(gpsFeedback.mandi);
        const dist = gpsFeedback.distanceKm;
        if (language === 'kn') return `✅ ಹತ್ತಿರದ ಮಂಡಿ: ${mandiName} (~${dist} km)`;
        if (language === 'te') return `✅ సమీప మార్కెట్: ${mandiName} (~${dist} km)`;
        if (language === 'en') return `✅ Nearest Mandi: ${mandiName} (~${dist} km)`;
        return `✅ नजदीकी मंडी: ${mandiName} (~${dist} km)`;
      }
      case 'error':
      default:
        if (language === 'kn') return 'GPS ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ ಅಥವಾ ಸಿಗ್ನಲ್ ದುರ್ಬಲವಾಗಿದೆ';
        if (language === 'te') return 'GPS అనుమతి లభించలేదు లేదా సిగ్నల్ బలహీనంగా ఉంది';
        if (language === 'en') return 'GPS permission denied or weak signal';
        return 'GPS अनुमति नहीं मिली या सिग्नल कमजोर है';
    }
  };

  // Group mandis by State
  const allMandis = Object.values(MANDIS);
  const karnatakaMandis = allMandis.filter(m => m.state === 'Karnataka');
  const otherMandis = allMandis.filter(m => m.state !== 'Karnataka');

  // Calculate distance in kilometers using Haversine formula
  const getDistanceKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  };

  // Handle GPS detection with real nearest APMC calculation
  const handleGPSDetect = () => {
    if (gpsTimerRef.current) {
      clearTimeout(gpsTimerRef.current);
      gpsTimerRef.current = null;
    }

    if (typeof window === 'undefined' || !navigator.geolocation) {
      setGpsFeedback({ type: 'unsupported' });
      return;
    }

    setGpsFeedback({ type: 'searching' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const userLat = pos.coords.latitude;
        const userLon = pos.coords.longitude;

        // Find nearest APMC mandi by geographic distance
        let nearestMandi = allMandis[0];
        let minDistance = Infinity;

        allMandis.forEach((mandi) => {
          if (mandi.lat && mandi.lon) {
            const dist = getDistanceKm(userLat, userLon, mandi.lat, mandi.lon);
            if (dist < minDistance) {
              minDistance = dist;
              nearestMandi = mandi;
            }
          }
        });

        onSelectMandi(nearestMandi.id);
        setGpsFeedback({ type: 'found', mandi: nearestMandi, distanceKm: minDistance });

        gpsTimerRef.current = setTimeout(() => {
          setIsOpen(false);
          setGpsFeedback(null);
        }, 1500);
      },
      (err) => {
        console.warn('GPS error:', err);
        setGpsFeedback({ type: 'error' });
        gpsTimerRef.current = setTimeout(() => setGpsFeedback(null), 2500);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const gpsStatusText = getGpsStatusText();

  return (
    <div className="w-full px-2.5 mb-1 select-none">
      {/* City Mandi Pill Header */}
      <button
        onClick={() => setIsOpen(true)}
        aria-label="Change city APMC mandi"
        className="w-full min-h-[38px] py-1 px-2.5 bg-white border-2 border-agri rounded-xl shadow-sm flex items-center justify-between active:scale-98 transition-transform hover:bg-cream-100/80"
      >
        <div className="flex items-center space-x-2 text-left min-w-0">
          <div className="w-6 h-6 rounded-full bg-agri-surface border border-agri flex items-center justify-center text-agri flex-shrink-0">
            <MapPin className="w-3.5 h-3.5 text-agri" strokeWidth={2.5} />
          </div>
          <div className="min-w-0">
            <div className="text-[9px] font-black uppercase text-gray-500 tracking-wider leading-none">
              {language === 'kn' ? 'ನಿಮ್ಮ ಮಂಡಿ (ಕೇವಲ ನಿಮ್ಮ ನಗರ)' : language === 'te' ? 'మీ మార్కెట్ (కేవలం మీ నగరం)' : language === 'en' ? 'Your Mandi (Your City Only)' : 'आपकी चुनी हुई मंडी (सिर्फ आपका शहर)'}
            </div>
            <div className="text-xs sm:text-sm font-black text-gray-950 leading-tight truncate">
              {getLocalizedMandiName(currentMandi)} • <span className="text-agri text-[11px] font-bold">{currentMandi.state}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-1 text-agri font-extrabold text-xs flex-shrink-0">
          <span>{language === 'kn' ? 'ಬದಲಿಸಿ' : language === 'te' ? 'మార్చండి' : language === 'en' ? 'Change' : 'बदलें'}</span>
          <ChevronDown className="w-3.5 h-3.5" />
        </div>
      </button>

      {/* City Selection Modal / Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-[#FFFDF7] border-4 border-gray-900 rounded-3xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="p-3.5 bg-agri text-white flex items-center justify-between border-b-2 border-gray-900">
              <div className="flex items-center space-x-2">
                <MapPin className="w-5 h-5 text-amberGold" />
                <div>
                  <h3 className="text-lg font-black leading-tight">
                    {language === 'kn' ? 'ನಿಮ್ಮ ಮಾರುಕಟ್ಟೆ / ನಗರವನ್ನು ಆಯ್ಕೆಮಾಡಿ' : language === 'te' ? 'మీ మార్కెట్ ఎంచుకోండి' : language === 'en' ? 'Select Mandi / City' : 'अपनी मंडी / शहर चुनें'}
                  </h3>
                  <p className="text-[11px] text-green-100 font-semibold">
                    {language === 'kn' ? 'ನಿಮ್ಮ ನಗರದ ನೈಜ ಎಪಿಎಂಸಿ ದರಗಳನ್ನು ಮಾತ್ರ ತೋರಿಸಲಾಗುತ್ತದೆ' : language === 'te' ? 'మీ నగరం యొక్క నిజమైన APMC ధరలు మాత్రమే చూపబడతాయి' : language === 'en' ? 'Real APMC rates from your city will be shown' : 'सिर्फ आपके शहर के वास्तविक एपीएमसी भाव दिखाए जाएंगे'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  if (gpsTimerRef.current) clearTimeout(gpsTimerRef.current);
                  setGpsFeedback(null);
                  setIsOpen(false);
                }}
                className="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center font-bold"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* GPS Auto-Detect Button */}
            <div className="p-3 border-b border-gray-200 bg-cream-100">
              <button
                onClick={handleGPSDetect}
                className="w-full py-2 px-3 bg-white border-2 border-agri text-agri rounded-xl font-black text-xs flex items-center justify-center space-x-2 shadow-sm active:scale-95"
              >
                <Navigation className="w-4 h-4 text-agri animate-spin-slow" />
                <span>{language === 'kn' ? 'ಫೋನ್ GPS ಮೂಲಕ ಹತ್ತಿರದ ಮಂಡಿ ಹುಡುಕಿ (Auto-Detect GPS)' : language === 'te' ? 'ఫోన్ GPS ద్వారా సమీప మార్కెಟ್ కనుగొనండి (Auto-Detect GPS)' : language === 'en' ? 'Find Nearest Mandi with GPS (Auto-Detect)' : 'फोन GPS से नजदीकी मंडी खोजें (Auto-Detect GPS)'}</span>
              </button>
              {gpsStatusText && (
                <p className="text-center text-xs font-bold text-amber-900 mt-1">
                  {gpsStatusText}
                </p>
              )}
            </div>

            {/* Mandi List */}
            <div className="p-3 overflow-y-auto space-y-3">
              {/* Karnataka APMCs */}
              <div>
                <span className="text-xs font-black uppercase text-agri tracking-wider block mb-1.5 px-1">
                  {language === 'kn' ? '🌾 ಕರ್ನಾಟಕ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಗಳು (Karnataka APMCs):' : language === 'te' ? '🌾 కర్ణాటక మార్కెట్లు (Karnataka APMCs):' : language === 'en' ? '🌾 Karnataka APMCs:' : '🌾 कर्नाटक एपीएमसी (Karnataka APMCs):'}
                </span>
                <div className="space-y-1.5">
                  {karnatakaMandis.map((m) => {
                    const isSelected = m.id === currentMandiId;
                    return (
                      <button
                        key={m.id}
                        onClick={() => {
                          onSelectMandi(m.id);
                          setIsOpen(false);
                        }}
                        className={`w-full p-2.5 rounded-xl border-2 text-left flex items-center justify-between transition-all ${
                          isSelected
                            ? 'bg-agri text-white border-agri shadow font-black'
                            : 'bg-white hover:bg-cream-100 border-gray-300 text-gray-900 font-bold'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-black">
                            {getLocalizedMandiName(m)}
                          </div>
                          <div className={`text-[11px] ${isSelected ? 'text-green-100' : 'text-gray-500'}`}>
                            {m.famousFor} • {m.district}
                          </div>
                        </div>
                        {isSelected && <Check className="w-5 h-5 text-white" strokeWidth={3} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Other States */}
              <div className="pt-2 border-t border-gray-200">
                <span className="text-xs font-black uppercase text-gray-600 tracking-wider block mb-1.5 px-1">
                  {language === 'kn' ? '📍 ಇತರೆ ಪ್ರಮುಖ ಮಂಡಿಗಳು (Other Major Hubs):' : language === 'te' ? '📍 ఇతర ముఖ్య మార్కెట్లు:' : language === 'en' ? '📍 Other Major Mandis:' : '📍 अन्य प्रमुख मंडियां (Other Major Hubs):'}
                </span>
                <div className="space-y-1.5">
                  {otherMandis.map((m) => {
                    const isSelected = m.id === currentMandiId;
                    return (
                      <button
                        key={m.id}
                        onClick={() => {
                          onSelectMandi(m.id);
                          setIsOpen(false);
                        }}
                        className={`w-full p-2.5 rounded-xl border-2 text-left flex items-center justify-between transition-all ${
                          isSelected
                            ? 'bg-agri text-white border-agri shadow font-black'
                            : 'bg-white hover:bg-cream-100 border-gray-300 text-gray-900 font-bold'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-black">
                            {getLocalizedMandiName(m)}
                          </div>
                          <div className={`text-[11px] ${isSelected ? 'text-green-100' : 'text-gray-500'}`}>
                            {m.famousFor} • {m.state}
                          </div>
                        </div>
                        {isSelected && <Check className="w-5 h-5 text-white" strokeWidth={3} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-3 bg-cream-100 border-t border-gray-300 text-center">
              <p className="text-[11px] font-bold text-gray-600">
                {language === 'kn' ? 'ನಿಮ್ಮ ಆಯ್ಕೆ ಮಾಡಿದ ಮಂಡಿ ಉಳಿಯುತ್ತದೆ. ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಿದಾಗ ಈ ನಗರದ ದರಗಳನ್ನೇ ನೀಡಲಾಗುತ್ತದೆ.' : language === 'te' ? 'మీ ఎంపిక చేసిన మార్కెట్ సేవ్ అవుతుంది. ప్రశ్నలకు ఈ నగర ధరలే చెప్పబడతాయి.' : language === 'en' ? 'Your chosen Mandi is saved. All queries will fetch rates from this city APMC.' : 'आपकी चुनी हुई मंडी सेव रहेगी। कोई भी सवाल पूछने पर इसी शहर के भाव बताए जाएंगे।'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
