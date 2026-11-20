/**
 * mockDatabase.js - KisanVani Agricultural Data Store
 * Contains 5 Mandis, 5 Crops, 3-Day Weather Forecasts, and Localized Voice Scripts.
 */

export const MANDIS = {
  nashik: {
    id: 'nashik',
    name: 'Nashik',
    hindiName: 'नासिक',
    marathiName: 'नाशिक',
    teluguName: 'నాసిక్',
    state: 'Maharashtra',
  },
  indore: {
    id: 'indore',
    name: 'Indore',
    hindiName: 'इंदौर',
    marathiName: 'इंदूर',
    teluguName: 'ఇండోర్',
    state: 'Madhya Pradesh',
  },
  azadpur: {
    id: 'azadpur',
    name: 'Azadpur (Delhi)',
    hindiName: 'आजादपुर',
    marathiName: 'आझादपूर',
    teluguName: 'ఆజాద్‌పూర్',
    state: 'Delhi NCR',
  },
  pune: {
    id: 'pune',
    name: 'Pune',
    hindiName: 'पुणे',
    marathiName: 'पुणे',
    teluguName: 'పూణే',
    state: 'Maharashtra',
  },
  karnal: {
    id: 'karnal',
    name: 'Karnal',
    hindiName: 'करनाल',
    marathiName: 'कर्नाल',
    teluguName: 'కర్నాల్',
    state: 'Haryana',
  },
};

export const CROPS = {
  onion: {
    id: 'onion',
    name: 'Onion',
    hindiName: 'प्याज़ (कांदा)',
    marathiName: 'कांदा',
    teluguName: 'ఉల్లిపాయ',
    defaultVariety: 'Laal Pyaz',
  },
  tomato: {
    id: 'tomato',
    name: 'Tomato',
    hindiName: 'टमाटर',
    marathiName: 'टोमॅटो',
    teluguName: 'టమాటా',
    defaultVariety: 'Desi Hybrid',
  },
  wheat: {
    id: 'wheat',
    name: 'Wheat',
    hindiName: 'गेहूं (कनक)',
    marathiName: 'गहू',
    teluguName: 'గోధుమలు',
    defaultVariety: 'Sharbati / Lokwan',
  },
  soybean: {
    id: 'soybean',
    name: 'Soybean',
    hindiName: 'सोयाबीन',
    marathiName: 'सोयाबीन',
    teluguName: 'సోయాబీన్',
    defaultVariety: 'JS-335 Yellow',
  },
  potato: {
    id: 'potato',
    name: 'Potato',
    hindiName: 'आलू (बटाटा)',
    marathiName: 'बटाटा',
    teluguName: 'బంగాళాదుంప',
    defaultVariety: 'Jyoti / Pukhraj',
  },
};

// Crop Mandi Prices Map (Quintal)
export const MANDI_PRICES = {
  // Nashik (Matches exact prompt: Modal ₹2,100, High ₹2,450, Low ₹1,800, Change +₹100)
  'nashik-onion': {
    cropId: 'onion',
    mandiId: 'nashik',
    varietyName: 'Laal Pyaz (नाशिक लाल)',
    modalPrice: 2100,
    maxPrice: 2450,
    minPrice: 1800,
    changeFromYesterday: 100, // Positive = Upward green
    unit: 'Quintal',
    arrivalQuantity: '8,400 Quintals',
    lastUpdated: 'Today, 07:30 AM',
  },
  'nashik-tomato': {
    cropId: 'tomato',
    mandiId: 'nashik',
    varietyName: 'Hybrid Desi (नाशिक गोल)',
    modalPrice: 1650,
    maxPrice: 1900,
    minPrice: 1350,
    changeFromYesterday: -50,
    unit: 'Quintal',
    arrivalQuantity: '3,200 Quintals',
    lastUpdated: 'Today, 08:00 AM',
  },
  'nashik-wheat': {
    cropId: 'wheat',
    mandiId: 'nashik',
    varietyName: 'Lokwan Grade-A',
    modalPrice: 2350,
    maxPrice: 2500,
    minPrice: 2200,
    changeFromYesterday: 25,
    unit: 'Quintal',
    arrivalQuantity: '1,800 Quintals',
    lastUpdated: 'Today, 08:15 AM',
  },
  'nashik-soybean': {
    cropId: 'soybean',
    mandiId: 'nashik',
    varietyName: 'Yellow JS-9560',
    modalPrice: 4720,
    maxPrice: 4950,
    minPrice: 4500,
    changeFromYesterday: 80,
    unit: 'Quintal',
    arrivalQuantity: '2,100 Quintals',
    lastUpdated: 'Today, 07:45 AM',
  },
  'nashik-potato': {
    cropId: 'potato',
    mandiId: 'nashik',
    varietyName: 'Pukhraj Regular',
    modalPrice: 1450,
    maxPrice: 1600,
    minPrice: 1300,
    changeFromYesterday: -30,
    unit: 'Quintal',
    arrivalQuantity: '4,500 Quintals',
    lastUpdated: 'Today, 08:00 AM',
  },

  // Indore
  'indore-onion': {
    cropId: 'onion',
    mandiId: 'indore',
    varietyName: 'Malwa Red',
    modalPrice: 1950,
    maxPrice: 2200,
    minPrice: 1700,
    changeFromYesterday: 50,
    unit: 'Quintal',
    arrivalQuantity: '6,200 Quintals',
    lastUpdated: 'Today, 08:00 AM',
  },
  'indore-tomato': {
    cropId: 'tomato',
    mandiId: 'indore',
    varietyName: 'Desi Hybrid',
    modalPrice: 1580,
    maxPrice: 1820,
    minPrice: 1300,
    changeFromYesterday: 40,
    unit: 'Quintal',
    arrivalQuantity: '2,900 Quintals',
    lastUpdated: 'Today, 07:30 AM',
  },
  'indore-wheat': {
    cropId: 'wheat',
    mandiId: 'indore',
    varietyName: 'Sharbati Premium',
    modalPrice: 2850,
    maxPrice: 3200,
    minPrice: 2600,
    changeFromYesterday: 60,
    unit: 'Quintal',
    arrivalQuantity: '5,100 Quintals',
    lastUpdated: 'Today, 07:45 AM',
  },
  'indore-soybean': {
    cropId: 'soybean',
    mandiId: 'indore',
    varietyName: 'Malwa Soya Gold',
    modalPrice: 4850,
    maxPrice: 5100,
    minPrice: 4600,
    changeFromYesterday: 110,
    unit: 'Quintal',
    arrivalQuantity: '7,500 Quintals',
    lastUpdated: 'Today, 08:15 AM',
  },
  'indore-potato': {
    cropId: 'potato',
    mandiId: 'indore',
    varietyName: 'Jyoti New Crop',
    modalPrice: 1520,
    maxPrice: 1700,
    minPrice: 1350,
    changeFromYesterday: -20,
    unit: 'Quintal',
    arrivalQuantity: '3,800 Quintals',
    lastUpdated: 'Today, 08:30 AM',
  },

  // Azadpur
  'azadpur-onion': {
    cropId: 'onion',
    mandiId: 'azadpur',
    varietyName: 'Grade-1 Nasik/Alwar',
    modalPrice: 2350,
    maxPrice: 2650,
    minPrice: 2050,
    changeFromYesterday: 120,
    unit: 'Quintal',
    arrivalQuantity: '12,000 Quintals',
    lastUpdated: 'Today, 06:30 AM',
  },
  'azadpur-tomato': {
    cropId: 'tomato',
    mandiId: 'azadpur',
    varietyName: 'Himachal/Bangalore Hybrid',
    modalPrice: 1850,
    maxPrice: 2150,
    minPrice: 1550,
    changeFromYesterday: -70,
    unit: 'Quintal',
    arrivalQuantity: '9,500 Quintals',
    lastUpdated: 'Today, 07:00 AM',
  },
  'azadpur-wheat': {
    cropId: 'wheat',
    mandiId: 'azadpur',
    varietyName: 'UP/Punjab Dara',
    modalPrice: 2420,
    maxPrice: 2580,
    minPrice: 2300,
    changeFromYesterday: 15,
    unit: 'Quintal',
    arrivalQuantity: '4,000 Quintals',
    lastUpdated: 'Today, 07:15 AM',
  },
  'azadpur-soybean': {
    cropId: 'soybean',
    mandiId: 'azadpur',
    varietyName: 'Commercial Soya',
    modalPrice: 4680,
    maxPrice: 4900,
    minPrice: 4450,
    changeFromYesterday: -40,
    unit: 'Quintal',
    arrivalQuantity: '1,200 Quintals',
    lastUpdated: 'Today, 07:30 AM',
  },
  'azadpur-potato': {
    cropId: 'potato',
    mandiId: 'azadpur',
    varietyName: 'Agra Chipsona',
    modalPrice: 1650,
    maxPrice: 1850,
    minPrice: 1450,
    changeFromYesterday: 50,
    unit: 'Quintal',
    arrivalQuantity: '11,000 Quintals',
    lastUpdated: 'Today, 06:45 AM',
  },

  // Pune
  'pune-onion': {
    cropId: 'onion',
    mandiId: 'pune',
    varietyName: 'Chakan Gavran Kanda',
    modalPrice: 2150,
    maxPrice: 2400,
    minPrice: 1850,
    changeFromYesterday: 80,
    unit: 'Quintal',
    arrivalQuantity: '5,400 Quintals',
    lastUpdated: 'Today, 08:00 AM',
  },
  'pune-tomato': {
    cropId: 'tomato',
    mandiId: 'pune',
    varietyName: 'Narayangaon Red',
    modalPrice: 1620,
    maxPrice: 1880,
    minPrice: 1350,
    changeFromYesterday: -60,
    unit: 'Quintal',
    arrivalQuantity: '4,100 Quintals',
    lastUpdated: 'Today, 07:45 AM',
  },
  'pune-wheat': {
    cropId: 'wheat',
    mandiId: 'pune',
    varietyName: 'Sihore Lokwan',
    modalPrice: 2480,
    maxPrice: 2700,
    minPrice: 2320,
    changeFromYesterday: 30,
    unit: 'Quintal',
    arrivalQuantity: '1,600 Quintals',
    lastUpdated: 'Today, 08:30 AM',
  },
  'pune-soybean': {
    cropId: 'soybean',
    mandiId: 'pune',
    varietyName: 'Latur Special',
    modalPrice: 4790,
    maxPrice: 5020,
    minPrice: 4550,
    changeFromYesterday: 70,
    unit: 'Quintal',
    arrivalQuantity: '1,900 Quintals',
    lastUpdated: 'Today, 08:15 AM',
  },
  'pune-potato': {
    cropId: 'potato',
    mandiId: 'pune',
    varietyName: 'Manchar Special',
    modalPrice: 1490,
    maxPrice: 1680,
    minPrice: 1320,
    changeFromYesterday: -10,
    unit: 'Quintal',
    arrivalQuantity: '3,200 Quintals',
    lastUpdated: 'Today, 08:00 AM',
  },

  // Karnal
  'karnal-onion': {
    cropId: 'onion',
    mandiId: 'karnal',
    varietyName: 'Haryana Red',
    modalPrice: 2050,
    maxPrice: 2300,
    minPrice: 1750,
    changeFromYesterday: 40,
    unit: 'Quintal',
    arrivalQuantity: '3,600 Quintals',
    lastUpdated: 'Today, 08:15 AM',
  },
  'karnal-tomato': {
    cropId: 'tomato',
    mandiId: 'karnal',
    varietyName: 'Hybrid Desi',
    modalPrice: 1540,
    maxPrice: 1780,
    minPrice: 1280,
    changeFromYesterday: 30,
    unit: 'Quintal',
    arrivalQuantity: '2,400 Quintals',
    lastUpdated: 'Today, 08:00 AM',
  },
  'karnal-wheat': {
    cropId: 'wheat',
    mandiId: 'karnal',
    varietyName: 'Karnal HD-2967 MSP+',
    modalPrice: 2275,
    maxPrice: 2450,
    minPrice: 2200,
    changeFromYesterday: 0,
    unit: 'Quintal',
    arrivalQuantity: '8,200 Quintals',
    lastUpdated: 'Today, 07:15 AM',
  },
  'karnal-soybean': {
    cropId: 'soybean',
    mandiId: 'karnal',
    varietyName: 'Commercial Soya',
    modalPrice: 4620,
    maxPrice: 4850,
    minPrice: 4400,
    changeFromYesterday: -20,
    unit: 'Quintal',
    arrivalQuantity: '900 Quintals',
    lastUpdated: 'Today, 08:00 AM',
  },
  'karnal-potato': {
    cropId: 'potato',
    mandiId: 'karnal',
    varietyName: 'Kurukshetra Kufri Pukhraj',
    modalPrice: 1380,
    maxPrice: 1560,
    minPrice: 1220,
    changeFromYesterday: -40,
    unit: 'Quintal',
    arrivalQuantity: '6,100 Quintals',
    lastUpdated: 'Today, 07:30 AM',
  },
};

// 3-Day Weather Forecasts (Ensures 29°C, 80% Rain, sprayAdvisory false for Nashik/default region)
export const WEATHER_FORECASTS = {
  nashik: {
    locationName: 'Nashik & Surrounding Villages',
    today: {
      temperature: 29,
      unit: '°C',
      rainProbability: 80,
      condition: 'Heavy Rain in Afternoon',
      conditionHi: 'दोपहर में तेज बारिश',
      conditionMr: 'दुपारी मुसळधार पाऊस',
      conditionTe: 'మధ్యాహ్నం భారీ వర్షం',
      sprayAdvisory: false, // FALSE = NO SPRAYING (crossed-out icon)
      sprayReasonHi: 'दवा का छिड़काव आज ना करें (बारिश से धुल जाएगी)',
      sprayReasonMr: 'आज औषध फवारणी करू नका (पावसामुळे वाहून जाईल)',
      sprayReasonTe: 'ఈరోజు మందులు పిచికారీ చేయవద్దు (వర్షానికి కొట్టుకుపోతుంది)',
      humidity: '84%',
      windSpeed: '18 km/h',
    },
    days: [
      { day: 'Aaj (Today)', temp: '29°C', rain: '80%', icon: 'rain' },
      { day: 'Kal (Tomorrow)', temp: '27°C', rain: '65%', icon: 'rain' },
      { day: 'Parso (Day 3)', temp: '31°C', rain: '20%', icon: 'sun-cloud' },
    ]
  },
  indore: {
    locationName: 'Indore Malwa Region',
    today: {
      temperature: 30,
      unit: '°C',
      rainProbability: 75,
      condition: 'Thunderstorms Likely',
      conditionHi: 'गरज के साथ बारिश',
      conditionMr: 'वादळी वाऱ्यासह पाऊस',
      conditionTe: 'ఉరుములతో కూడిన వర్షం',
      sprayAdvisory: false,
      sprayReasonHi: 'दवा का छिड़काव आज ना करें',
      sprayReasonMr: 'आज औषध फवारणी करू नका',
      sprayReasonTe: 'ఈరోజు మందులు పిచికారీ చేయవద్దు',
      humidity: '80%',
      windSpeed: '15 km/h',
    },
    days: [
      { day: 'Aaj (Today)', temp: '30°C', rain: '75%', icon: 'rain' },
      { day: 'Kal (Tomorrow)', temp: '28°C', rain: '50%', icon: 'rain' },
      { day: 'Parso (Day 3)', temp: '32°C', rain: '15%', icon: 'sun-cloud' },
    ]
  },
  azadpur: {
    locationName: 'Delhi & NCR Rural Belt',
    today: {
      temperature: 33,
      unit: '°C',
      rainProbability: 40,
      condition: 'Partly Cloudy with Humid Breeze',
      conditionHi: 'हल्के बादल व उमस',
      conditionMr: 'अंशतः ढगाळ',
      conditionTe: 'పాక్షికంగా మేఘావృతం',
      sprayAdvisory: true,
      sprayReasonHi: 'छिड़काव शाम के समय किया जा सकता है',
      sprayReasonMr: 'संध्याकाळी फवारणी करता येईल',
      sprayReasonTe: 'సాయంత్రం పిచికారీ చేయవచ్చు',
      humidity: '65%',
      windSpeed: '12 km/h',
    },
    days: [
      { day: 'Aaj (Today)', temp: '33°C', rain: '40%', icon: 'sun-cloud' },
      { day: 'Kal (Tomorrow)', temp: '34°C', rain: '30%', icon: 'sun-cloud' },
      { day: 'Parso (Day 3)', temp: '32°C', rain: '60%', icon: 'rain' },
    ]
  },
  pune: {
    locationName: 'Pune & Western Ghats Foothills',
    today: {
      temperature: 28,
      unit: '°C',
      rainProbability: 85,
      condition: 'Continuous Drizzle & Showers',
      conditionHi: 'लगातार रिमझिम बारिश',
      conditionMr: 'सतत रिमझिम पाऊस',
      conditionTe: 'నిరంతర తుంపర్లు',
      sprayAdvisory: false,
      sprayReasonHi: 'दवा का छिड़काव आज ना करें',
      sprayReasonMr: 'आज औषध फवारणी करू नका',
      sprayReasonTe: 'ఈరోజు మందులు పిచికారీ చేయవద్దు',
      humidity: '88%',
      windSpeed: '22 km/h',
    },
    days: [
      { day: 'Aaj (Today)', temp: '28°C', rain: '85%', icon: 'rain' },
      { day: 'Kal (Tomorrow)', temp: '27°C', rain: '70%', icon: 'rain' },
      { day: 'Parso (Day 3)', temp: '29°C', rain: '35%', icon: 'sun-cloud' },
    ]
  },
  karnal: {
    locationName: 'Karnal & GT Road Belt',
    today: {
      temperature: 31,
      unit: '°C',
      rainProbability: 25,
      condition: 'Clear Sky with Sunny Spells',
      conditionHi: 'धूप व साफ मौसम',
      conditionMr: 'सूर्यप्रकाश व स्वच्छ हवामान',
      conditionTe: 'ఎండగా స్పష్టమైన వాతావరణం',
      sprayAdvisory: true,
      sprayReasonHi: 'छिड़काव के लिए मौसम अनुकूल है',
      sprayReasonMr: 'फवारणीसाठी हवामान अनुकूल आहे',
      sprayReasonTe: 'పిచికారీకి వాతావరణం అనుకూలంగా ఉంది',
      humidity: '55%',
      windSpeed: '10 km/h',
    },
    days: [
      { day: 'Aaj (Today)', temp: '31°C', rain: '25%', icon: 'sun-cloud' },
      { day: 'Kal (Tomorrow)', temp: '32°C', rain: '20%', icon: 'sun-cloud' },
      { day: 'Parso (Day 3)', temp: '30°C', rain: '45%', icon: 'rain' },
    ]
  },
};

// Localized Speech Scripts for Voice Synthesis
export const LOCALIZED_SCRIPTS = {
  hi: {
    greeting: "नमस्ते किसान भाई! हरा बटन दबाएं और आज का मंडी भाव या मौसम पूछें।",
    mobileAutoplayBanner: "नमस्ते सुनने के लिए कहीं भी छुएं",
    mandiMissingPrompt: "आप किस मंडी का भाव जानना चाहते हैं? जैसे नासिक, इंदौर, या आज़ादपुर?",
    followUp: "क्या आप किसी और फसल का भाव या मौसम जानना चाहते हैं?",
    noiseRetry: "खेत में पीछे शोर ज्यादा है। कृपया फोन को मुंह के पास लाकर दोबारा बोलें।",
    ambiguousConfirm: (candidate) => `मुझे लगा आपने ${candidate} कहा। सही है तो 'हाँ' बोलें, या नीचे चित्र दबाएं।`,
    mandiResponse: (mandi, crop, modal, high, change) => {
      const changeText = change > 0 
        ? `कल से भाव ${change} रुपये बढ़ा है।` 
        : change < 0 
        ? `कल से भाव ${Math.abs(change)} रुपये गिरा है।` 
        : `कल के मुकाबले भाव स्थिर है।`;
      return `आज ${mandi} मंडी में ${crop} का आम भाव ${modal} रुपये प्रति क्विंटल है, और सबसे ऊंचा भाव ${high} रुपये है। ${changeText}`;
    },
    weatherResponse: (location, temp, rain, spray) => {
      const sprayText = spray 
        ? "मौसम अनुकूल है, छिड़काव किया जा सकता है।" 
        : "खेत में दवा का छिड़काव आज ना करें।";
      return `आज दोपहर के बाद तेज बारिश होने की संभावना है। तापमान ${temp} डिग्री रहेगा और बारिश का अनुमान ${rain} प्रतिशत है। ${sprayText}`;
    },
    visualGridPrompt: "पहचानने में परेशानी हो रही है। अपनी पसंद की फसल या मौसम का चित्र दबाएं।"
  },
  mr: {
    greeting: "नमस्कार शेतकरी मित्र! हिरवे बटन दाबा आणि आजचा बाजार भाव किंवा हवामान विचारा.",
    mobileAutoplayBanner: "नमस्कार ऐकण्यासाठी कुठेही स्पर्श करा",
    mandiMissingPrompt: "तुम्हाला कोणत्या बाजारपेठेचा भाव हवा आहे? जसे नाशिक, पुणे, किंवा इंदूर?",
    followUp: "तुम्हाला अजून कोणत्या पिकाचा भाव किंवा हवामान जाणून घ्यायचे आहे का?",
    noiseRetry: "शेतात मागे गोंधळ जास्त आहे. कृपया फोन तोंडाजवळ आणून पुन्हा बोला.",
    ambiguousConfirm: (candidate) => `मला वाटले तुम्ही ${candidate} म्हंटले. बरोबर असल्यास 'हो' म्हणा किंवा खालील चित्र दाबा.`,
    mandiResponse: (mandi, crop, modal, high, change) => {
      const changeText = change > 0 
        ? `काल पेक्षा भाव ${change} रुपयांनी वाढला आहे.` 
        : change < 0 
        ? `काल पेक्षा भाव ${Math.abs(change)} रुपयांनी घसरला आहे.` 
        : `कालच्या तुलनेत भाव स्थिर आहे.`;
      return `आज ${mandi} बाजारपेठेत ${crop} चा सरासरी भाव ${modal} रुपये प्रति क्विंटल आहे, आणि सर्वोच्च भाव ${high} रुपये आहे. ${changeText}`;
    },
    weatherResponse: (location, temp, rain, spray) => {
      const sprayText = spray 
        ? "हवामान अनुकूल आहे, फवारणी करता येईल." 
        : "आज शेतात औषध फवारणी करू नका.";
      return `आज दुपारनंतर मुसळधार पाऊस पडण्याची शक्यता आहे. तापमान ${temp} अंश राहील आणि पाऊस ${rain} टक्के आहे. ${sprayText}`;
    },
    visualGridPrompt: "ओळखण्यात अडचण येत आहे. खालील चित्रावर बोट ठेवून माहिती मिळवा."
  },
  te: {
    greeting: "నమస్కారం రైతు సోదరుడా! పచ్చ బటన్ నొక్కి ఈరోజు మార్కెట్ ధరలు లేదా వాతావరణం అడగండి.",
    mobileAutoplayBanner: "నమస్కారం వినడానికి ఎక్కడైనా తాకండి",
    mandiMissingPrompt: "మీరు ఏ మార్కెట్ ధరలు తెలుసుకోవాలనుకుంటున్నారు? ఉదాహరణకు నాసిక్, ఇండోర్, లేదా ఆజాద్‌పూర్?",
    followUp: "మీరు ఇంకా ఏదైనా పంట ధర లేదా వాతావరణం తెలుసుకోవాలనుకుంటున్నారా?",
    noiseRetry: "పొలంలో శబ్దం ఎక్కువగా ఉంది. దయచేసి ఫోన్‌ను నోటికి దగ్గరగా పెట్టి మరలా మాట్లాడండి.",
    ambiguousConfirm: (candidate) => `నాకు మీరు ${candidate} అన్నారని అనిపించింది. నిజమైతే 'అవును' అనండి లేదా కింద చిత్రాన్ని నొక్కండి.`,
    mandiResponse: (mandi, crop, modal, high, change) => {
      const changeText = change > 0 
        ? `నిన్నటి కంటే ధర ${change} రూపాయలు పెరిగింది.` 
        : change < 0 
        ? `నిన్నటి కంటే ధర ${Math.abs(change)} రూపాయలు తగ్గింది.` 
        : `నిన్నటితో పోలిస్తే ధర స్థిరంగా ఉంది.`;
      return `ఈరోజు ${mandi} మార్కెట్‌లో ${crop} సగటు ధర క్వింటాలుకు ${modal} రూపాయలు, గరిష్ట ధర ${high} రూపాయలు. ${changeText}`;
    },
    weatherResponse: (location, temp, rain, spray) => {
      const sprayText = spray 
        ? "వాతావరణం అనుకూలంగా ఉంది, పిచికారీ చేయవచ్చు." 
        : "ఈరోజు పొలంలో మందులు పిచికారీ చేయవద్దు.";
      return `ఈరోజు మధ్యాహ్నం భారీ వర్షం కురిసే అవకాశం ఉంది. ఉష్ణోగ్రత ${temp} డిగ్రీలు, వర్ష సూచన ${rain} శాతం. ${sprayText}`;
    },
    visualGridPrompt: "గుర్తించడంలో ఇబ్బందిగా ఉంది. దయచేసి కింద ఉన్న బొమ్మను నొక్కండి."
  }
};
