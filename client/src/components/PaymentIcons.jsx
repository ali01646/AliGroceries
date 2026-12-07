import React from 'react';

export function BkashIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#E2136E" />
      {/* Secondary upper wing edge */}
      <polygon points="13,16.5 21,23.5 19.5,24.5 12.5,18" fill="#FFFFFF" />
      {/* Main left wing */}
      <polygon
        points="14,13 31.5,15.5 26.5,31.5 19,21"
        fill="#FFFFFF"
        stroke="#E2136E"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Central chest/back triangle */}
      <polygon
        points="31.5,15.5 42.5,27.5 26.5,31.5"
        fill="#FFFFFF"
        stroke="#E2136E"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Head */}
      <polygon
        points="39.5,24.5 49,24.5 47,29 42.5,27.5"
        fill="#FFFFFF"
        stroke="#E2136E"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Beak */}
      <polygon
        points="49,24.5 54,29 47,29"
        fill="#FFFFFF"
        stroke="#E2136E"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Lower body facet */}
      <polygon
        points="26.5,31.5 42.5,27.5 44.5,35.5 30,40.5"
        fill="#FFFFFF"
        stroke="#E2136E"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Tail */}
      <polygon
        points="26.5,31.5 30,40.5 21.5,50 24,38"
        fill="#FFFFFF"
        stroke="#E2136E"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Lower wing highlight */}
      <polygon
        points="30,40.5 44.5,35.5 44.5,38 31.5,42.5"
        fill="#FFFFFF"
        stroke="#E2136E"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function NagadIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      {/* Left/bottom swirling ring */}
      <path
        d="M21 15C11 20 7 32 11 43c4 11 16 17 28 14 11-3 18-13 17-24-1-4-3-8-6-10h-9c4 3 6 8 5 13-2 7-9 12-17 11-9-1-15-9-14-18 1-6 3-10 6-14z"
        fill="#F7941D"
      />
      <path
        d="M21 15c-7 6-10 15-8 24 2 9 10 15 19 15 6 0 11-2 15-6-6 3-13 3-19 0-8-4-12-13-10-22 1-4 2-8 3-11z"
        fill="#ED1C24"
      />
      {/* 3 fanned petals top-right */}
      <path
        d="M20 30c1-9 5-16 11-21 2-1.5 4.5-.5 5 2l2 8c-6 2-12 6-18 11z"
        fill="#F7941D"
        stroke="#18181b"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M24 28c4-7 10-12 18-14 2.5-.5 4.5 1 4.5 3.5l-.5 7.5c-7 0-15 1-22 3z"
        fill="#F15A24"
        stroke="#18181b"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M28 28c6-4 14-6 23-5 2.5.3 4 2.5 3 4.8l-3.5 6.7c-7-4-14-6-22.5-6.5z"
        fill="#ED1C24"
        stroke="#18181b"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CashOnDeliveryHandIcon({ className = 'w-7 h-6' }) {
  return (
    <svg viewBox="0 0 64 56" className={className} fill="none" aria-hidden="true">
      {/* Green banknotes held by top hand */}
      <rect
        x="16"
        y="12"
        width="20"
        height="11"
        rx="1.8"
        transform="rotate(-14 16 12)"
        fill="#16a34a"
      />
      <rect
        x="19"
        y="14"
        width="20"
        height="11"
        rx="1.8"
        transform="rotate(-28 19 14)"
        fill="#4ade80"
        stroke="#15803d"
        strokeWidth="0.9"
      />
      <circle cx="28" cy="17" r="2.2" fill="#16a34a" />

      {/* Top-left hand + orange cuff */}
      <rect x="2" y="4" width="9" height="10" rx="3" transform="rotate(-10 2 4)" fill="#f59e0b" />
      <path
        d="M10 6.5c5-1.5 11.5-.5 15.5 2.5l4.2 3.2c1 .8.8 2.2-.3 2.7-.9.4-2 .1-2.8-.5l-2.6-2c-1.8 1.4-4.5 2-7.5 1.3L10 12.2V6.5z"
        fill="#f3c6a5"
        stroke="#d9a07a"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />

      {/* Delivery parcel box */}
      {/* Top face */}
      <polygon points="24,29 38,24 51,29 37,34" fill="#e8be88" />
      {/* Left face */}
      <polygon points="24,29 37,34 37,47 24,42" fill="#c28e52" />
      {/* Right face */}
      <polygon points="37,34 51,29 51,42 37,47" fill="#d9a76a" />
      {/* Orange packing tape */}
      <polygon points="31,26.5 34,25.5 46,30.2 46,35 43,36 43,31.2" fill="#f59e0b" />
      {/* Shipping label on left face */}
      <polygon points="26,32.5 31.5,34.5 31.5,40.5 26,38.5" fill="#f4f4f5" />
      <path d="M27 35.5l3.5 1.3M27 37.5l3.5 1.3" stroke="#27272a" strokeWidth="1" strokeLinecap="round" />

      {/* Bottom-right receiving hand + orange cuff */}
      <rect x="52" y="40" width="9" height="10" rx="3" transform="rotate(8 52 40)" fill="#f59e0b" />
      <path
        d="M52 43.5l-6.5-4c-1.3-.8-3-.3-3.6 1-.5 1 0 2.2 1 2.7l2.6 1.3c-3.5 1.3-7.5 1.2-11.2-.3l-3.5-1.5c-1.2-.5-2.5.1-2.9 1.3-.4 1 .2 2.2 1.2 2.6l5.2 2.2c5.5 2.2 11.8 1.8 17.7-1.1V43.5z"
        fill="#f3c6a5"
        stroke="#d9a07a"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
