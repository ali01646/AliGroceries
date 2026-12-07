import React from 'react';

export default function CategoryIcon({
  categoryId,
  fallbackEmoji = '🛒',
  className = 'w-6 h-6',
  emojiClassName = 'text-xl leading-none',
}) {
  if (categoryId === 'produce') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} fill="none" aria-hidden="true">
        {/* Broccoli */}
        <circle cx="19" cy="18" r="6" fill="#15803d" />
        <circle cx="14" cy="21" r="4.5" fill="#16a34a" />
        <circle cx="24" cy="20" r="4.5" fill="#22c55e" />
        {/* Corn */}
        <ellipse cx="38" cy="17" rx="4.5" ry="9" transform="rotate(14 38 17)" fill="#facc15" />
        <path d="M33 24c1-5 3-8 5-10M42 25c0-4-1-8-3-10" stroke="#65a30d" strokeWidth="2" strokeLinecap="round" />
        {/* Tomato / Apple inside crate */}
        <circle cx="29" cy="26" r="5.5" fill="#ef4444" />
        <path d="M29 20.5l-1.5-2.5M29 20.5l2-2" stroke="#16a34a" strokeWidth="1.6" strokeLinecap="round" />
        {/* Wooden crate */}
        <rect x="12" y="27" width="44" height="23" rx="2" fill="#92400e" />
        <rect x="10" y="27" width="48" height="5.5" rx="1.2" fill="#d97706" />
        <rect x="10" y="35.5" width="48" height="5.5" rx="1.2" fill="#b45309" />
        <rect x="10" y="44" width="48" height="5.5" rx="1.2" fill="#d97706" />
        {/* Front pumpkin */}
        <ellipse cx="16" cy="45" rx="9" ry="7.5" fill="#f97316" />
        <ellipse cx="16" cy="45" rx="4.5" ry="7.5" fill="#fb923c" />
        <path d="M16 37.5c0-3 1.5-4.5 3-5" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round" />
        {/* Front red apple */}
        <circle cx="37" cy="47" r="6" fill="#dc2626" />
        <path d="M37 41c0-2 1-3 2-3.5" stroke="#78350f" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (categoryId === 'rice-grains') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} fill="none" aria-hidden="true">
        {/* Green stem & leaves */}
        <path d="M12 56L26 24" stroke="#65a30d" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M16 48C21 32 28 18 35 8" stroke="#84cc16" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M18 44C23 30 30 20 38 12" stroke="#65a30d" strokeWidth="2" strokeLinecap="round" />
        {/* Drooping golden stalks */}
        <path d="M22 36C29 22 40 16 52 17" stroke="#84cc16" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M20 40C29 27 42 23 56 26" stroke="#84cc16" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M19 45C28 34 40 31 51 35" stroke="#84cc16" strokeWidth="1.6" strokeLinecap="round" />
        {/* Golden rice grains */}
        <ellipse cx="36" cy="19" rx="3.2" ry="1.5" transform="rotate(-25 36 19)" fill="#fbbf24" />
        <ellipse cx="43" cy="17" rx="3.2" ry="1.5" transform="rotate(-10 43 17)" fill="#f59e0b" />
        <ellipse cx="50" cy="17" rx="3.2" ry="1.5" transform="rotate(8 50 17)" fill="#fbbf24" />
        <ellipse cx="33" cy="27" rx="3.2" ry="1.5" transform="rotate(-20 33 27)" fill="#f59e0b" />
        <ellipse cx="41" cy="24" rx="3.2" ry="1.5" transform="rotate(-5 41 24)" fill="#fbbf24" />
        <ellipse cx="49" cy="24" rx="3.2" ry="1.5" transform="rotate(12 49 24)" fill="#f59e0b" />
        <ellipse cx="55" cy="26" rx="3.2" ry="1.5" transform="rotate(20 55 26)" fill="#fbbf24" />
        <ellipse cx="30" cy="35" rx="3.2" ry="1.5" transform="rotate(-18 30 35)" fill="#fbbf24" />
        <ellipse cx="38" cy="33" rx="3.2" ry="1.5" transform="rotate(0 38 33)" fill="#f59e0b" />
        <ellipse cx="46" cy="33" rx="3.2" ry="1.5" transform="rotate(15 46 33)" fill="#fbbf24" />
      </svg>
    );
  }

  if (categoryId === 'meat-fish') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} fill="none" aria-hidden="true">
        {/* Steak 3D side */}
        <path
          d="M8 24c0 9 11 13 21 12 9-1 17-5 17-12v-5H8v5z"
          fill="#991b1b"
        />
        {/* Steak top */}
        <path
          d="M8 19c0-6 7-8 14-6 6 2 10 1 16 0 5-1 8 2 8 6 0 6-8 11-18 12C17 32 8 27 8 19z"
          fill="#ef4444"
          stroke="#fecaca"
          strokeWidth="1.5"
        />
        {/* Bone */}
        <ellipse cx="26" cy="21" rx="4.5" ry="2.6" fill="#fef3c7" stroke="#d6d3d1" strokeWidth="1.2" />
        <ellipse cx="26" cy="21" rx="2" ry="1.1" fill="#a8a29e" />
        {/* Fish */}
        <path
          d="M28 45c7-9 18-13 28-11-3 9-12 16-24 16l-7 5 2-7-6-2 7-1z"
          fill="#71717a"
          stroke="#3f3f46"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M32 43c7-5 15-7 22-6"
          stroke="#d4d4d8"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <circle cx="50" cy="37.5" r="1.4" fill="#18181b" />
      </svg>
    );
  }

  if (categoryId === 'dairy-eggs') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} fill="none" aria-hidden="true">
        {/* Glass milk pitcher */}
        <path
          d="M27 10h12l-1.5 7 4.5 14c1 3 0 11-2 13H26c-2-2-3-10-2-13l4.5-14L27 10z"
          fill="#e0f2fe"
          stroke="#7dd3fc"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Pitcher handle */}
        <path d="M38.5 16c4 0 5.5 4 4.5 8.5-.5 2-2 3.5-3.5 4" stroke="#7dd3fc" strokeWidth="2.2" strokeLinecap="round" />
        {/* Milk inside pitcher */}
        <path d="M25.5 26c3-1.5 11-1.5 15 0l1 6c1 3 0 10-1.5 12H26c-1.5-2-2.5-9-1.5-12l1-6z" fill="#ffffff" />
        {/* Cheese wedge */}
        <polygon points="40,34 55,30 55,48 40,51" fill="#facc15" />
        <polygon points="40,34 50,26 55,30" fill="#fde047" />
        <circle cx="46" cy="40" r="1.8" fill="#eab308" />
        <circle cx="51" cy="44" r="1.4" fill="#eab308" />
        {/* Curd/yogurt bowl */}
        <path d="M7 42h18c0 6-4 10-9 10s-9-4-9-10z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.2" />
        <ellipse cx="16" cy="42" rx="9" ry="2.5" fill="#f8fafc" />
        {/* Brown eggs */}
        <ellipse cx="29" cy="49" rx="6" ry="7.5" transform="rotate(-18 29 49)" fill="#d97706" stroke="#b45309" strokeWidth="1" />
        <ellipse cx="37" cy="52" rx="6" ry="7" transform="rotate(14 37 52)" fill="#ea580c" stroke="#c2410c" strokeWidth="1" />
        <ellipse cx="27" cy="46.5" rx="1.8" ry="2.5" transform="rotate(-18 27 46.5)" fill="#fdba74" fillOpacity="0.55" />
      </svg>
    );
  }

  if (categoryId === 'spices-oil') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} fill="none" aria-hidden="true">
        {/* Golden cooking oil bottle */}
        <rect x="40" y="13" width="8" height="4" rx="1.5" fill="#d4d4d8" />
        <path d="M41.5 17h5l3.5 7v14c0 2-1.5 3.5-3.5 3.5h-5c-2 0-3.5-1.5-3.5-3.5V24l3.5-7z" fill="#fde047" stroke="#eab308" strokeWidth="1.3" />
        <rect x="40" y="27" width="8" height="11" rx="1.5" fill="#f59e0b" fillOpacity="0.65" />
        {/* Turmeric bowl (yellow) */}
        <circle cx="15" cy="24" r="9.5" fill="#9a3412" />
        <circle cx="15" cy="24" r="7.2" fill="#facc15" />
        {/* Red chili bowl */}
        <circle cx="31" cy="22" r="9" fill="#9a3412" />
        <circle cx="31" cy="22" r="6.8" fill="#dc2626" />
        {/* Cumin / coriander bowl */}
        <circle cx="23" cy="42" r="9.5" fill="#9a3412" />
        <circle cx="23" cy="42" r="7.2" fill="#a16207" />
        {/* Salt bowl */}
        <circle cx="48" cy="46" r="8.5" fill="#9a3412" />
        <circle cx="48" cy="46" r="6.5" fill="#f8fafc" />
        {/* Green chilies */}
        <path d="M8 48c4-1 8 1 11 5" stroke="#16a34a" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M6 53c4-.5 7.5 1 10 4" stroke="#22c55e" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (categoryId === 'bakery-snacks') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} fill="none" aria-hidden="true">
        {/* Milk tea cup */}
        <path d="M24 18c1-2.5 3-2.5 2-5M30 17c1-2.5 3-2.5 2-5" stroke="#a1a1aa" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="27" cy="27" r="10.5" fill="#e7e5e4" stroke="#a8a29e" strokeWidth="1.4" />
        <circle cx="27" cy="27" r="8" fill="#d97706" fillOpacity="0.75" />
        <path d="M37 25h3a2.5 2.5 0 0 1 0 5h-3" stroke="#a8a29e" strokeWidth="2" strokeLinecap="round" />
        {/* Black coffee cup */}
        <circle cx="47" cy="24" r="9" fill="#f5f5f4" stroke="#a8a29e" strokeWidth="1.4" />
        <circle cx="47" cy="24" r="6.8" fill="#292524" />
        {/* Tea leaf bowl */}
        <circle cx="13" cy="28" r="7.5" fill="#9a3412" />
        <circle cx="13" cy="28" r="5.5" fill="#3f3f46" />
        {/* Biscuits & snacks plate */}
        <circle cx="36" cy="47" r="12" fill="#b45309" stroke="#92400e" strokeWidth="1.4" />
        <rect x="28" y="40" width="8" height="7" rx="1.5" transform="rotate(-12 28 40)" fill="#fcd34d" stroke="#d97706" strokeWidth="1" />
        <circle cx="40" cy="45" r="4.2" fill="#fbbf24" stroke="#d97706" strokeWidth="1" />
        <circle cx="34" cy="51" r="4" fill="#f59e0b" stroke="#b45309" strokeWidth="1" />
        {/* Snack bowl */}
        <circle cx="16" cy="48" r="8" fill="#9a3412" />
        <circle cx="16" cy="48" r="6" fill="#fbbf24" />
        <circle cx="14" cy="47" r="1.2" fill="#dc2626" />
        <circle cx="18" cy="49" r="1.2" fill="#16a34a" />
      </svg>
    );
  }

  if (categoryId === 'beverages') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} fill="none" aria-hidden="true">
        {/* Syrup bottle left */}
        <rect x="9" y="20" width="5" height="4" rx="1" fill="#d6d3d1" />
        <path d="M9.5 24h4l3 10v13c0 2-1.5 3-3 3h-4c-1.5 0-3-1-3-3V34l3-10z" fill="#ea580c" stroke="#fed7aa" strokeWidth="1.2" />
        {/* Honey jar center */}
        <rect x="22" y="16" width="20" height="32" rx="4" fill="#fef3c7" stroke="#93c5fd" strokeWidth="1.2" />
        <rect x="23.5" y="24" width="17" height="22" rx="2.5" fill="#f59e0b" />
        <path d="M24 26c4-2 12-2 16 0" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
        {/* Jar cloth lid */}
        <path d="M21 15h22l2 6c-4 1.5-8 0-13 1-5 1-9-1-13-1l2-6z" fill="#e7e5e4" stroke="#d6d3d1" strokeWidth="1" />
        <rect x="24" y="12" width="16" height="4" rx="1.5" fill="#d6d3d1" />
        {/* Juice glass with straw right */}
        <path d="M46 32h11l-1.5 18h-8L46 32z" fill="#bae6fd" fillOpacity="0.6" stroke="#7dd3fc" strokeWidth="1.2" />
        <path d="M47 36h9l-1.2 13h-6.6L47 36z" fill="#fb923c" />
        <path d="M52 20l-1.5 28" stroke="#27272a" strokeWidth="2" strokeLinecap="round" />
        {/* Lemon wedge & mint */}
        <path d="M16 48a8 8 0 0 0 14 0H16z" fill="#facc15" stroke="#eab308" strokeWidth="1.2" />
        <ellipse cx="42" cy="49" rx="4" ry="2.5" transform="rotate(-20 42 49)" fill="#16a34a" />
        <ellipse cx="47" cy="50" rx="4" ry="2.5" transform="rotate(20 47 50)" fill="#22c55e" />
      </svg>
    );
  }

  if (categoryId === 'personal-care') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} fill="none" aria-hidden="true">
        {/* Amber pump bottle */}
        <path d="M17 14h6M20 14v5" stroke="#e4e4e7" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="17" y="18" width="6" height="4" rx="1" fill="#f4f4f5" />
        <rect x="12" y="22" width="16" height="28" rx="5" fill="#9a3412" stroke="#c2410c" strokeWidth="1.2" />
        <rect x="15" y="27" width="3" height="16" rx="1.5" fill="#fb923c" fillOpacity="0.45" />
        {/* Coral squeeze tube */}
        <polygon points="27,13 39,13 37,44 29,44" fill="#fb7185" stroke="#fda4af" strokeWidth="1.1" />
        <rect x="30" y="44" width="6" height="4" rx="1" fill="#f43f5e" />
        {/* Soap dish & bar */}
        <circle cx="44" cy="31" r="9.5" fill="#c2410c" />
        <rect x="38" y="27" width="12" height="8" rx="2" fill="#fef3c7" />
        {/* Bamboo toothbrush */}
        <rect x="52" y="15" width="3.5" height="33" rx="1.7" transform="rotate(6 52 15)" fill="#d97706" />
        <rect x="51" y="15" width="4.5" height="7" rx="1.2" transform="rotate(6 51 15)" fill="#f8fafc" />
        {/* Aloe vera leaf */}
        <path d="M6 48c3-7 7-10 10-12-1 6-3 10-6 13z" fill="#22c55e" />
      </svg>
    );
  }

  if (categoryId === 'baby-care') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} fill="none" aria-hidden="true">
        {/* Baby lotion bottle back */}
        <path d="M27 12h7M30.5 12v5" stroke="#fb7185" strokeWidth="2" strokeLinecap="round" />
        <rect x="24" y="18" width="13" height="26" rx="5" fill="#fda4af" />
        {/* Baby milk feeding bottle */}
        <path d="M16 14c0-2.5 4-2.5 4 0v4h-4v-4z" fill="#e2e8f0" />
        <rect x="13" y="18" width="10" height="4.5" rx="2" fill="#7dd3fc" />
        <rect x="12" y="22.5" width="12" height="26" rx="3.5" fill="#f8fafc" stroke="#bae6fd" strokeWidth="1.3" />
        <rect x="13" y="31" width="10" height="16" rx="2" fill="#ffffff" />
        {/* Teddy bear right */}
        <circle cx="44" cy="24" r="3" fill="#e7d3b8" />
        <circle cx="56" cy="24" r="3" fill="#e7d3b8" />
        <circle cx="50" cy="30" r="8" fill="#f3e5d0" stroke="#d6bfa3" strokeWidth="1" />
        <circle cx="47.5" cy="29" r="1.1" fill="#451a03" />
        <circle cx="52.5" cy="29" r="1.1" fill="#451a03" />
        <ellipse cx="50" cy="32" rx="2.5" ry="1.8" fill="#d6bfa3" />
        <circle cx="50" cy="31.5" r="1" fill="#78350f" />
        <ellipse cx="50" cy="44" rx="7.5" ry="8" fill="#f3e5d0" stroke="#d6bfa3" strokeWidth="1" />
        {/* Toy blocks & pacifier */}
        <rect x="6" y="42" width="7" height="7" rx="1.5" fill="#86efac" />
        <rect x="6" y="49" width="7" height="7" rx="1.5" fill="#7dd3fc" />
        <rect x="24" y="42" width="16" height="9" rx="3" fill="#d97706" />
        <circle cx="38" cy="52" r="4" fill="#6ee7b7" stroke="#34d399" strokeWidth="1.2" />
      </svg>
    );
  }

  if (categoryId === 'household') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} fill="none" aria-hidden="true">
        {/* Spray bottle left */}
        <path d="M12 16h10l3 4-4 2h-6l-3-6z" fill="#2dd4bf" />
        <rect x="15" y="22" width="4" height="3" fill="#0d9488" />
        <path d="M14 25h6l3 10v11c0 2-1.5 3-3 3h-6c-1.5 0-3-1-3-3V35l3-10z" fill="#fef08a" stroke="#eab308" strokeWidth="1.2" />
        {/* Blue sponge */}
        <rect x="24" y="21" width="11" height="16" rx="2" transform="rotate(-12 24 21)" fill="#60a5fa" stroke="#3b82f6" strokeWidth="1.1" />
        <circle cx="29" cy="26" r="0.9" fill="#1d4ed8" />
        <circle cx="32" cy="30" r="0.9" fill="#1d4ed8" />
        {/* Detergent jug right */}
        <rect x="46" y="18" width="6" height="4" rx="1.5" fill="#fb7185" />
        <path d="M43 22h12c2.5 0 4 2 4 5v18c0 2.5-2 4-4 4H43c-2 0-3.5-1.5-3.5-4V27c0-3 1.5-5 3.5-5z" fill="#fdba74" stroke="#fb923c" strokeWidth="1.2" />
        <rect x="52" y="28" width="3.5" height="9" rx="1.5" fill="#fff7ed" />
        {/* Coral bucket & mop */}
        <path d="M32 34h14l-2 15H34l-2-15z" fill="#fb7185" stroke="#f43f5e" strokeWidth="1.2" />
        <path d="M41 36l6-18" stroke="#fda4af" strokeWidth="2.4" strokeLinecap="round" />
        {/* Scrub brush front */}
        <rect x="19" y="45" width="15" height="5" rx="2.5" fill="#fed7aa" stroke="#fb923c" strokeWidth="1" />
        <path d="M21 50v4M24 50v4M27 50v4M30 50v4M32 50v4" stroke="#2dd4bf" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  return <span className={`${emojiClassName} shrink-0`}>{fallbackEmoji}</span>;
}
