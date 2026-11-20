/**
 * nlpParser.js - Agricultural NLP Code-Switching & Dialect Normalization Engine
 * Handles code-switching (Romanized Hindi/Marathi/Telugu/Punjabi and regional scripts),
 * intent classification, slot extraction, phonetic ambiguity resolution, and confidence scoring.
 */

// Normalized synonym maps
const CROP_SYNONYMS = {
  onion: [
    'onion', 'pyaz', 'pyaaz', 'piaz', 'kanda', 'kaanda', 'ulli', 'ullipaya', 'erragadda',
    'प्याज', 'कांदा', 'कांदे', 'ఉల్లిపాయ', 'ఎర్రగడ్డ', 'ਪਿਆਜ਼', 'గడ్డ'
  ],
  tomato: [
    'tomato', 'tamatar', 'tamaatar', 'tamata', 'tometo',
    'टमाटर', 'टोमॅटो', 'టమాటా', 'టమాట', 'ਟਮਾਟਰ'
  ],
  wheat: [
    'wheat', 'gehu', 'gehun', 'genhu', 'kanak', 'gahu', 'gahun', 'godhumalu', 'godhuma',
    'गेहूं', 'गेहू', 'गहू', 'गोధుమలు', 'గోధుమ', 'ਕਣਕ'
  ],
  soybean: [
    'soybean', 'soyabean', 'soya', 'soyabin', 'soya bean',
    'सोयाबीन', 'सोया', 'సోయాబీన్', 'ਸੋਇਆਬੀਨ'
  ],
  potato: [
    'potato', 'aloo', 'alu', 'aaloo', 'batata', 'bataata', 'bangaladumpa', 'uralagadda',
    'आलू', 'आलु', 'बटाटा', 'बटाटे', 'బంగాళాదుంప', 'బంగాళదుంప', 'ਆਲੂ'
  ]
};

const MANDI_SYNONYMS = {
  nashik: [
    'nashik', 'nasik', 'naasik', 'नाशिक', 'नासिक', 'నాసిక్', 'ਨਾਸਿਕ'
  ],
  indore: [
    'indore', 'indor', 'इन्दौर', 'इंदौर', 'ఇండోర్', 'ਇੰਦੌਰ'
  ],
  azadpur: [
    'azadpur', 'azad pur', 'delhi', 'dilli', 'आजादपुर', 'आज़ादपुर', 'दिल्ली', 'ఆజాద్‌పూర్', 'ਦਿੱਲੀ'
  ],
  pune: [
    'pune', 'poona', 'पुणे', 'పూణే', 'పునె', 'ਪੁਣੇ'
  ],
  karnal: [
    'karnal', 'karnaal', 'करनाल', 'కర్నాల్', 'ਕਰਨਾਲ'
  ]
};

const INTENT_SYNONYMS = {
  mandi_rate: [
    'rate', 'bhav', 'bhaav', 'price', 'daam', 'dam', 'kimat', 'keemat', 'dar',
    'भाव', 'दर', 'दाम', 'कीमत', 'रेट', 'ధర', 'ధరలు', 'రేటు', 'ਭਾਅ', 'ਰੇਟ'
  ],
  weather: [
    'weather', 'baarish', 'barish', 'barsaat', 'rain', 'mausam', 'mosam', 'paus', 'havaman',
    'varsham', 'vaatavaranam', 'megh', 'badal',
    'बारिश', 'मौसम', 'बरसात', 'पाऊस', 'हवामान', 'వర్షం', 'వాతావరణం', 'ਬਾਰਿਸ਼', 'ਮੌਸਮ'
  ]
};

// Words that indicate affirmation (for ambiguity resolution)
const YES_WORDS = ['haan', 'ha', 'sahi', 'barobar', 'ho', 'avunu', 'yes', 'yep', 'thik', 'bilkul', 'हाँ', 'हो', 'అవును'];
const NO_WORDS = ['nahi', 'na', 'nako', 'vaddu', 'kaadhu', 'no', 'nope', 'galat', 'नाही', 'नहीं', 'వద్దు', 'కాదు'];

// Phonetic confusion candidates
const PHONETIC_PAIRS = {
  potato: ['Aadu', 'Adrak', 'Arbi'],
  onion: ['Khanda', 'Karela'],
};

/**
 * Normalizes text by removing punctuation, extra spaces, and lowercasing
 */
export function normalizeText(text = '') {
  return text
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?'"॥।]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Parses user speech transcript, detects intent, extracts entities, and scores confidence.
 * @param {string} rawTranscript - The raw speech recognition transcript
 * @param {number} [rawConfidence=0.90] - Recognition confidence (0.0 to 1.0)
 * @param {object} [contextSlots={}] - Previously collected slots (e.g. from SLOT_PROMPT)
 * @returns {object} Parsed NLU result
 */
export function parseTranscript(rawTranscript = '', rawConfidence = 0.90, contextSlots = {}) {
  const normalized = normalizeText(rawTranscript);
  const words = normalized.split(' ');

  // 1. Check for quick affirmative / negative answers (e.g. when confirming ambiguity)
  const isAffirmative = YES_WORDS.some(w => normalized.includes(w));
  const isNegative = NO_WORDS.some(w => normalized.includes(w));

  // 2. Intent Detection
  let detectedIntent = contextSlots.intent || null;
  for (const [intent, synonyms] of Object.entries(INTENT_SYNONYMS)) {
    if (synonyms.some(s => normalized.includes(s))) {
      detectedIntent = intent;
      break;
    }
  }

  // 3. Slot Extraction: Crop
  let detectedCrop = contextSlots.crop || null;
  for (const [cropKey, synonyms] of Object.entries(CROP_SYNONYMS)) {
    if (synonyms.some(s => normalized.includes(s))) {
      detectedCrop = cropKey;
      break;
    }
  }

  // 4. Slot Extraction: Mandi / Location
  let detectedMandi = contextSlots.mandi || null;
  for (const [mandiKey, synonyms] of Object.entries(MANDI_SYNONYMS)) {
    if (synonyms.some(s => normalized.includes(s))) {
      detectedMandi = mandiKey;
      break;
    }
  }

  // 5. Slot Extraction: Timeframe
  let timeframe = 'today';
  if (normalized.includes('kal') || normalized.includes('tomorrow') || normalized.includes('రేపు')) {
    timeframe = 'tomorrow';
  } else if (normalized.includes('agle do din') || normalized.includes('next 2 days') || normalized.includes('2 days') || normalized.includes('రెండు రోజులు')) {
    timeframe = '2_days';
  } else if (normalized.includes('parso') || normalized.includes('day after')) {
    timeframe = 'day_after';
  }

  // If intent was not explicitly stated but crop is mentioned, default intent to mandi_rate
  if (!detectedIntent && detectedCrop) {
    detectedIntent = 'mandi_rate';
  }

  // If user asked about weather words, ensure intent is weather
  if (INTENT_SYNONYMS.weather.some(s => normalized.includes(s))) {
    detectedIntent = 'weather';
  }

  // 6. Phonetic Ambiguity Detection
  // e.g., if raw transcript has "aadu" or confidence is in 0.40 - 0.70 range with potato/onion sounds
  let isPhoneticallyAmbiguous = false;
  let ambiguityCandidate = null;
  let ambiguityAlternate = null;

  if (normalized.includes('aadu') || normalized.includes('आडू') || normalized.includes('adu')) {
    isPhoneticallyAmbiguous = true;
    ambiguityCandidate = 'Aloo (Potato)';
    ambiguityAlternate = 'Aadu (Peach)';
    detectedCrop = 'potato';
  } else if ((rawConfidence >= 0.40 && rawConfidence < 0.70) && detectedCrop === 'potato') {
    isPhoneticallyAmbiguous = true;
    ambiguityCandidate = 'Aloo (Potato)';
    ambiguityAlternate = 'Aadu (Peach)';
  } else if ((rawConfidence >= 0.40 && rawConfidence < 0.70) && detectedCrop === 'onion') {
    isPhoneticallyAmbiguous = true;
    ambiguityCandidate = 'Kanda (Onion)';
    ambiguityAlternate = 'Karela (Bitter Gourd)';
  }

  // 7. Check if Mandi query is complete or missing slots
  const isMandiComplete = Boolean(detectedIntent === 'mandi_rate' && detectedCrop && detectedMandi);
  const isMandiMissingLocation = Boolean(detectedIntent === 'mandi_rate' && detectedCrop && !detectedMandi);
  const isWeatherQuery = Boolean(detectedIntent === 'weather');

  return {
    rawTranscript,
    normalized,
    confidence: rawConfidence,
    intent: detectedIntent,
    slots: {
      crop: detectedCrop,
      mandi: detectedMandi,
      location: detectedMandi || 'nashik', // Default village location
      timeframe,
    },
    flags: {
      isMandiComplete,
      isMandiMissingLocation,
      isWeatherQuery,
      isPhoneticallyAmbiguous,
      ambiguityCandidate,
      ambiguityAlternate,
      isAffirmative,
      isNegative,
      isLowConfidence: rawConfidence < 0.40,
      isAmbiguousConfidence: rawConfidence >= 0.40 && rawConfidence < 0.70,
    }
  };
}
