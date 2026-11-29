import React from 'react';

/**
 * Custom High-Contrast SVG Vector Icons for KisanVani
 * Designed specifically for high sunlight readability and low-literacy users.
 */

// 1. Onion Icon
export const OnionIcon = ({ className = "w-12 h-12" }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    {/* Shoots */}
    <path d="M32 18 C30 10 26 6 22 2 C28 8 30 14 31 18 Z" fill="#2E7D32" stroke="#1B5E20" strokeWidth="1.5" />
    <path d="M32 18 C34 9 40 5 44 2 C38 8 35 14 33 18 Z" fill="#388E3C" stroke="#1B5E20" strokeWidth="1.5" />
    <path d="M32 18 L32 4 C31 9 33 14 32 18 Z" fill="#4CAF50" />
    {/* Bulb */}
    <ellipse cx="32" cy="40" rx="20" ry="19" fill="#9C27B0" stroke="#4A148C" strokeWidth="3" />
    <ellipse cx="32" cy="40" rx="15" ry="17" fill="#BA68C8" />
    <ellipse cx="32" cy="40" rx="9" ry="15" fill="#E1BEE7" />
    <path d="M32 23 L32 57" stroke="#4A148C" strokeWidth="2" strokeLinecap="round" />
    {/* Roots */}
    <path d="M28 59 L26 63 M32 59 L32 63 M36 59 L38 63" stroke="#8D6E63" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

// 2. Tomato Icon
export const TomatoIcon = ({ className = "w-12 h-12" }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    {/* Tomato Body */}
    <circle cx="32" cy="38" r="22" fill="#D32F2F" stroke="#B71C1C" strokeWidth="3" />
    <ellipse cx="26" cy="32" rx="12" ry="14" fill="#E53935" />
    {/* Highlight */}
    <ellipse cx="24" cy="28" rx="4" ry="2" transform="rotate(-30 24 28)" fill="#FFCDD2" />
    {/* Calyx / Leaves */}
    <path d="M32 16 L32 8 C33 7 35 7 35 6" stroke="#2E7D32" strokeWidth="3" strokeLinecap="round" />
    <path d="M32 16 C27 15 22 13 18 17 C22 18 27 18 31 18 Z" fill="#2E7D32" />
    <path d="M32 16 C37 15 42 13 46 17 C42 18 37 18 33 18 Z" fill="#2E7D32" />
    <path d="M32 16 C33 21 34 25 35 28 C32 24 31 20 32 16 Z" fill="#388E3C" />
  </svg>
);

// 3. Wheat / Grain Icon
export const WheatIcon = ({ className = "w-12 h-12" }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    {/* Stem */}
    <path d="M32 60 L32 14" stroke="#F57F17" strokeWidth="3" strokeLinecap="round" />
    {/* Grains / Husks */}
    <ellipse cx="26" cy="22" rx="5" ry="3" transform="rotate(-35 26 22)" fill="#FBC02D" stroke="#E65100" strokeWidth="2" />
    <ellipse cx="38" cy="22" rx="5" ry="3" transform="rotate(35 38 22)" fill="#FBC02D" stroke="#E65100" strokeWidth="2" />
    <ellipse cx="24" cy="30" rx="5" ry="3" transform="rotate(-35 24 30)" fill="#FBC02D" stroke="#E65100" strokeWidth="2" />
    <ellipse cx="40" cy="30" rx="5" ry="3" transform="rotate(35 40 30)" fill="#FBC02D" stroke="#E65100" strokeWidth="2" />
    <ellipse cx="25" cy="38" rx="5" ry="3" transform="rotate(-35 25 38)" fill="#FBC02D" stroke="#E65100" strokeWidth="2" />
    <ellipse cx="39" cy="38" rx="5" ry="3" transform="rotate(35 39 38)" fill="#FBC02D" stroke="#E65100" strokeWidth="2" />
    <ellipse cx="32" cy="14" rx="4" ry="6" fill="#FBC02D" stroke="#E65100" strokeWidth="2" />
    {/* Awns */}
    <path d="M32 10 L32 2 M24 20 L16 12 M40 20 L48 12" stroke="#F57F17" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

// 4. Soybean Icon
export const SoybeanIcon = ({ className = "w-12 h-12" }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    {/* Pod */}
    <path d="M12 48 C16 36 28 22 52 14 C48 28 38 48 18 54 C15 54 12 51 12 48 Z" fill="#689F38" stroke="#33691E" strokeWidth="3" />
    {/* Three Beans */}
    <ellipse cx="24" cy="42" rx="6" ry="5" fill="#C0CA33" stroke="#33691E" strokeWidth="2" />
    <ellipse cx="34" cy="32" rx="6" ry="5" fill="#CDDC39" stroke="#33691E" strokeWidth="2" />
    <ellipse cx="43" cy="22" rx="5" ry="4" fill="#D4E157" stroke="#33691E" strokeWidth="2" />
    <path d="M52 14 C55 12 58 12 60 10" stroke="#33691E" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

// 5. Potato Icon
export const PotatoIcon = ({ className = "w-12 h-12" }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    {/* Potato Body */}
    <path d="M20 20 C32 12 46 16 54 26 C62 36 58 50 46 56 C34 62 18 58 12 48 C6 38 10 26 20 20 Z" fill="#BCAAA4" stroke="#5D4037" strokeWidth="3" />
    <path d="M22 24 C32 17 44 20 50 28 C56 36 53 47 43 52" fill="#D7CCC8" />
    {/* Eyes */}
    <ellipse cx="25" cy="30" rx="3" ry="1.5" transform="rotate(-15 25 30)" fill="#5D4037" />
    <ellipse cx="42" cy="35" rx="3" ry="1.5" transform="rotate(20 42 35)" fill="#5D4037" />
    <ellipse cx="30" cy="45" rx="3" ry="1.5" transform="rotate(-10 30 45)" fill="#5D4037" />
    <ellipse cx="44" cy="46" rx="2" ry="1" fill="#5D4037" />
  </svg>
);

// 6. Raincloud Icon
export const RaincloudIcon = ({ className = "w-12 h-12" }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    {/* Cloud Body */}
    <path d="M18 42 C13 42 9 38 9 33 C9 28.5 12.5 25 17 24.2 C18.5 17 24.5 12 32 12 C40 12 46.5 17.5 47.8 25 C52 25.5 55 29 55 33.5 C55 38.2 51.2 42 46.5 42 L18 42 Z" fill="#455A64" stroke="#263238" strokeWidth="3" />
    <ellipse cx="28" cy="26" rx="10" ry="7" fill="#78909C" />
    {/* Rain Drops */}
    <path d="M20 48 L17 56" stroke="#0288D1" strokeWidth="3" strokeLinecap="round" />
    <path d="M30 48 L27 58" stroke="#0288D1" strokeWidth="3" strokeLinecap="round" />
    <path d="M40 48 L37 56" stroke="#0288D1" strokeWidth="3" strokeLinecap="round" />
    <path d="M48 48 L45 54" stroke="#0288D1" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

// 7. Crossed-Out Pesticide Sprayer Icon (Crucial Warning for sprayAdvisory = false)
export const CrossedOutSprayerIcon = ({ className = "w-16 h-16" }) => (
  <div className="relative inline-flex items-center justify-center">
    <svg viewBox="0 0 64 64" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      {/* Tank body */}
      <rect x="18" y="24" width="20" height="26" rx="4" fill="#78909C" stroke="#37474F" strokeWidth="2.5" />
      {/* Cap */}
      <rect x="23" y="19" width="10" height="5" rx="1.5" fill="#546E7A" stroke="#37474F" strokeWidth="2" />
      {/* Handle / Lever */}
      <path d="M38 30 L45 30 L45 42" stroke="#37474F" strokeWidth="2.5" strokeLinecap="round" />
      {/* Hose & Spray Lance */}
      <path d="M22 50 C22 56 12 56 12 42 L12 26 L8 22" stroke="#263238" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Droplets from nozzle */}
      <circle cx="6" cy="18" r="1.5" fill="#0288D1" />
      <circle cx="3" cy="22" r="1" fill="#0288D1" />

      {/* Large Bold Red Circle and Cross-out Slash */}
      <circle cx="32" cy="32" r="28" stroke="#C62828" strokeWidth="5" fill="none" />
      <line x1="12" y1="12" x2="52" y2="52" stroke="#C62828" strokeWidth="5" strokeLinecap="round" />
    </svg>
  </div>
);

// Allowed Spray Icon (When sprayAdvisory = true)
export const AllowedSprayerIcon = ({ className = "w-16 h-16" }) => (
  <div className="relative inline-flex items-center justify-center">
    <svg viewBox="0 0 64 64" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect x="18" y="24" width="20" height="26" rx="4" fill="#81C784" stroke="#2E7D32" strokeWidth="2.5" />
      <rect x="23" y="19" width="10" height="5" rx="1.5" fill="#4CAF50" stroke="#2E7D32" strokeWidth="2" />
      <path d="M38 30 L45 30 L45 42" stroke="#2E7D32" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M22 50 C22 56 12 56 12 42 L12 26 L8 22" stroke="#2E7D32" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Green Check Ring */}
      <circle cx="32" cy="32" r="28" stroke="#2E7D32" strokeWidth="4" fill="none" />
      <path d="M22 33 L29 40 L44 24" stroke="#2E7D32" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);

// 8. Trend Arrows
export const UpwardTrendArrow = ({ className = "w-6 h-6" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="11" fill="#E8F5E9" stroke="#2E7D32" strokeWidth="2" />
    <path d="M12 17 L12 7 M12 7 L7 12 M12 7 L17 12" stroke="#1B5E20" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const DownwardTrendArrow = ({ className = "w-6 h-6" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="11" fill="#FFEBEE" stroke="#C62828" strokeWidth="2" />
    <path d="M12 7 L12 17 M12 17 L7 12 M12 17 L17 12" stroke="#C62828" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const createEmojiIcon = (emoji) => ({ className = "w-12 h-12" }) => (
  <div className={`flex items-center justify-center text-3xl select-none ${className}`}>
    <span>{emoji}</span>
  </div>
);

// Map of crop icons
export const CROP_ICONS = {
  onion: OnionIcon,
  tomato: TomatoIcon,
  wheat: WheatIcon,
  soybean: SoybeanIcon,
  potato: PotatoIcon,
  chilli: createEmojiIcon('🌶️'),
  capsicum: createEmojiIcon('🫑'),
  carrot: createEmojiIcon('🥕'),
  brinjal: createEmojiIcon('🍆'),
  cauliflower: createEmojiIcon('🥦'),
  ginger: createEmojiIcon('🫚'),
  garlic: createEmojiIcon('🧄'),
  okra: createEmojiIcon('🌱'),
  cucumber: createEmojiIcon('🥒'),
  lemon: createEmojiIcon('🍋'),
  coriander: createEmojiIcon('🌿'),
  rice: createEmojiIcon('🌾'),
  maize: createEmojiIcon('🌽'),
  cotton: createEmojiIcon('🪴'),
  groundnut: createEmojiIcon('🥜'),
  beans: createEmojiIcon('🫘'),
  cabbage: createEmojiIcon('🥬'),
};
