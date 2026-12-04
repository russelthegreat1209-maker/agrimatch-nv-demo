/**
 * AgriMatch NV — Sleek Enterprise Standard Icon System
 * Modern, executive monochrome & forest green vector graphics.
 * Inspired by Stripe / Linear enterprise design systems: clean, disciplined, and cohesive.
 */
(function() {
  'use strict';

  // Enterprise Color Tokens (Strictly brand-aligned: Slate, Forest Green, Crisp White)
  const ENTERPRISE_PALETTES = {
    // Default Enterprise Neutral (Refined Slate)
    neutral: {
      bg: '#F8FAFC',
      color: '#334155',
      border: '#E2E8F0',
      shadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
      darkBg: 'rgba(30, 41, 59, 0.6)',
      darkColor: '#94A3B8',
      darkBorder: 'rgba(255, 255, 255, 0.08)'
    },
    // Signature Executive Emerald
    brand: {
      bg: '#F0FDF4',
      color: '#15803D',
      border: 'rgba(34, 197, 94, 0.25)',
      shadow: '0 1px 2px rgba(21, 128, 61, 0.06)',
      darkBg: 'rgba(20, 83, 45, 0.35)',
      darkColor: '#86EFAC',
      darkBorder: 'rgba(34, 197, 94, 0.25)'
    },
    // Subtle Functional Accents (Strictly muted, never loud candy colors)
    amber: {
      bg: '#FFFBEB',
      color: '#92400E',
      border: 'rgba(217, 119, 6, 0.2)',
      shadow: '0 1px 2px rgba(146, 64, 14, 0.04)',
      darkBg: 'rgba(120, 53, 15, 0.3)',
      darkColor: '#FDE68A',
      darkBorder: 'rgba(245, 158, 11, 0.2)'
    },
    danger: {
      bg: '#FEF2F2',
      color: '#991B1B',
      border: 'rgba(220, 38, 38, 0.2)',
      shadow: '0 1px 2px rgba(153, 27, 27, 0.04)',
      darkBg: 'rgba(127, 29, 29, 0.3)',
      darkColor: '#FCA5A5',
      darkBorder: 'rgba(239, 68, 68, 0.2)'
    }
  };

  // Map icon keys to palettes (Dominantly neutral & brand emerald)
  const ICON_PALETTE_MAP = {
    home: 'brand',
    farmer: 'brand',
    supply: 'brand',
    mapPin: 'brand',
    location: 'brand',
    agribee: 'brand',
    check: 'brand',
    verified: 'brand',
    leaf: 'brand',
    toPay: 'brand',
    toShip: 'brand',
    toReceive: 'brand',
    toRate: 'amber',
    truck: 'brand',
    route: 'brand',
    package: 'brand',
    nearMe: 'brand',
    cancelled: 'danger',
    returnRefund: 'amber'
  };

  // Precision SVG Glyphs (Linear/Feather precision standard)
  const ICONS = {
    eye: `
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2" fill="none"/>
    `,
    eyeOff: `
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    `,
    externalLink: `
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    moreHorizontal: `
      <circle cx="12" cy="12" r="1.5" fill="currentColor"/>
      <circle cx="19" cy="12" r="1.5" fill="currentColor"/>
      <circle cx="5" cy="12" r="1.5" fill="currentColor"/>
    `,
    // Vector Reaction Icons (Strictly NO Unicode emojis)
    reactionLike: `
      <circle cx="12" cy="12" r="10" fill="#2563EB"/>
      <path d="M7 11v8M10 19h7a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-3l1-4.5a1.5 1.5 0 0 0-3-1l-2 5.5v8z" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    `,
    reactionHeart: `
      <circle cx="12" cy="12" r="10" fill="#EF4444"/>
      <path d="M12 17.5l-5.3-5.3a3.5 3.5 0 0 1 4.9-5l.4.4.4-.4a3.5 3.5 0 0 1 4.9 5L12 17.5z" fill="#FFFFFF"/>
    `,
    reactionCare: `
      <circle cx="12" cy="12" r="10" fill="#F59E0B"/>
      <path d="M12 16.2l-3.8-3.8a2.5 2.5 0 0 1 3.5-3.5l.3.3.3-.3a2.5 2.5 0 0 1 3.5 3.5L12 16.2z" fill="#FFFFFF"/>
      <path d="M5.5 13.5a4.5 4.5 0 0 0 4.5 4.5M18.5 13.5a4.5 4.5 0 0 1-4.5 4.5" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" fill="none"/>
    `,
    reactionHaha: `
      <circle cx="12" cy="12" r="10" fill="#EAB308"/>
      <path d="M7.5 9.5l2.2 1.5M16.5 9.5l-2.2 1.5" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M8 13.5a4 4 0 0 0 8 0H8z" fill="#FFFFFF"/>
    `,
    reactionWow: `
      <circle cx="12" cy="12" r="10" fill="#F59E0B"/>
      <circle cx="9" cy="9.5" r="1.3" fill="#FFFFFF"/>
      <circle cx="15" cy="9.5" r="1.3" fill="#FFFFFF"/>
      <ellipse cx="12" cy="14.5" rx="2.4" ry="3.2" fill="#FFFFFF"/>
    `,
    reactionSad: `
      <circle cx="12" cy="12" r="10" fill="#64748B"/>
      <path d="M7.5 10.5l2-.6M16.5 10.5l-2-.6" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M8.5 15.5a3.5 3.5 0 0 1 7 0" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" fill="none"/>
      <circle cx="8" cy="12.5" r="1" fill="#38BDF8"/>
    `,

    // Vector Weather Graphics (Strictly NO Unicode emojis)
    weatherSun: `
      <circle cx="12" cy="12" r="4.5" fill="#F59E0B"/>
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" stroke="#F59E0B" stroke-width="1.8" stroke-linecap="round"/>
    `,
    weatherRain: `
      <path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <path d="M8 18l-1 4M12 18l-1 4M16 18l-1 4" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>
    `,
    weatherCloud: `
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9z" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    `,
    weatherWind: `
      <path d="M9.59 4.59A2 2 0 1 1 11 8H2M12.59 19.41A2 2 0 1 0 14 16H2M17.73 7.73A2.5 2.5 0 1 1 19.5 12H2" stroke="#60A5FA" stroke-width="1.8" stroke-linecap="round"/>
    `,
    weatherHumidity: `
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" stroke="#38BDF8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    `,

    // Connections & Social System Icons
    userPlus: `
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM20 8v6M23 11h-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    userCheck: `
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM16 11l2 2 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    facebookLogo: `
      <rect width="24" height="24" rx="5" fill="#1877F2"/>
      <path d="M16.5 12.5h-2.5v7h-3v-7h-1.5v-2.5h1.5v-1.8c0-2.1 1.2-3.2 3.1-3.2.9 0 1.7.1 1.9.1v2.2h-1.3c-1 0-1.2.5-1.2 1.2v1.5h2.5l-.5 2.5z" fill="#FFFFFF"/>
    `,
    pin: `
      <path d="M12 17v5M9 2h6l-1 7 3 3v2H7v-2l3-3-1-7z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    play: `
      <polygon points="5 3 19 12 5 21 5 3" fill="currentColor"/>
    `,
    cart: `
      <circle cx="9" cy="20" r="1.5" fill="currentColor"/>
      <circle cx="18" cy="20" r="1.5" fill="currentColor"/>
      <path d="M1 1h4l2.68 12.39a2 2 0 0 0 2 1.61h8.72a2 2 0 0 0 2-1.61L22 5H6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    home: `
      <path d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5h-5a1 1 0 0 1-1-1v-4.5h-3V20a1 1 0 0 1-1 1.5h-5A1.5 1.5 0 0 1 3 20v-9.5z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M9 21v-5h6v5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
    market: `
      <path d="M3 9l1.5-5h15L21 9v1.5a3 3 0 0 1-5.5 1.7A3 3 0 0 1 12 12a3 3 0 0 1-3.5-.2A3 3 0 0 1 3 10.5V9z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M5 12.2V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7.8" stroke="currentColor" stroke-width="1.8"/>
      <path d="M10 21v-5h4v5" stroke="currentColor" stroke-width="1.8"/>
    `,
    inventory: `
      <path d="M21 8l-9-5-9 5 9 5 9-5z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M3 8v8l9 5 9-5V8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M12 13v8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
    supply: `
      <path d="M3 20h18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M6 16l4-6 4 4 6-9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="6" cy="16" r="1.5" fill="currentColor"/>
      <circle cx="10" cy="10" r="1.5" fill="currentColor"/>
      <circle cx="14" cy="14" r="1.5" fill="currentColor"/>
      <circle cx="20" cy="5" r="1.5" fill="currentColor"/>
    `,
    news: `
      <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" stroke-width="1.8"/>
      <path d="M8 8h8M8 12h8M8 16h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
    messages: `
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8.5v.5z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    orders: `
      <path d="M6 3h12a1.5 1.5 0 0 1 1.5 1.5v16.5l-3-2-3 2-3-2-3 2-3-2V4.5A1.5 1.5 0 0 1 6 3z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M9 8h6M9 12h6M9 16h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
    admin: `
      <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.8"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" stroke="currentColor" stroke-width="1.8"/>
    `,
    farmer: `
      <path d="M12 2a9 9 0 0 0-9 9c0 4.1 2.8 7.6 6.6 8.7L10 22h4l.4-2.3A9 9 0 0 0 21 11a9 9 0 0 0-9-9z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M12 6v6m-3-3l3 3 3-3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M5 14h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
    supplier: `
      <path d="M3 9l9-5 9 5v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M9 20V12h6v8" stroke="currentColor" stroke-width="1.8"/>
      <path d="M12 4v8" stroke="currentColor" stroke-width="1.8"/>
    `,
    buyer: `
      <path d="M2.5 3.5h3l2.6 11.5a1.5 1.5 0 0 0 1.4 1.1h8.5a1.5 1.5 0 0 0 1.4-1l2.4-7.6H6.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="9" cy="20" r="1.8" fill="currentColor"/>
      <circle cx="18" cy="20" r="1.8" fill="currentColor"/>
    `,
    coop: `
      <circle cx="6" cy="12" r="3" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="18" cy="12" r="3" stroke="currentColor" stroke-width="1.8"/>
      <path d="M16 11l-4-4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M8 17l4 4 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M9.5 12h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
    gov: `
      <path d="M12 3l9 5H3l9-5z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M3 21h18M4 18h16M6 18V10M10 18V10M14 18V10M18 18V10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
    toPay: `
      <rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" stroke-width="1.8"/>
      <line x1="2" y1="10" x2="22" y2="10" stroke="currentColor" stroke-width="1.8"/>
      <line x1="6" y1="15" x2="10" y2="15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    `,
    toShip: `
      <path d="M16.5 9.4L7.55 4.24a1.78 1.78 0 0 0-2.5 1.55v12.42a1.78 1.78 0 0 0 2.5 1.55L16.5 14.6a1.78 1.78 0 0 0 0-3.2z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M20 7v10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    `,
    toReceive: `
      <rect x="1" y="4" width="14" height="12" rx="1.5" stroke="currentColor" stroke-width="1.8"/>
      <path d="M15 8h4l3 3v5h-7V8z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="5.5" cy="18.5" r="2.2" fill="currentColor"/>
      <circle cx="17.5" cy="18.5" r="2.2" fill="currentColor"/>
    `,
    toRate: `
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    `,
    cancelled: `
      <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/>
      <line x1="15" y1="9" x2="9" y2="15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <line x1="9" y1="9" x2="15" y2="15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    `,
    returnRefund: `
      <path d="M3 10h10a5 5 0 0 1 5 5v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <polyline points="7 6 3 10 7 14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    switchAcc: `
      <path d="M20 7h-9a4 4 0 0 0-4 4v1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <polyline points="17 4 20 7 17 10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M4 17h9a4 4 0 0 0 4-4v-1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <polyline points="7 20 4 17 7 14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    videoGuide: `
      <rect x="2" y="3" width="20" height="18" rx="3" stroke="currentColor" stroke-width="1.8"/>
      <polygon points="10 8 16 12 10 16 10 8" fill="currentColor"/>
    `,
    talkback: `
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M15.5 8.5a5 5 0 0 1 0 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M19 5a9 9 0 0 1 0 14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
    darkMode: `
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    `,
    lightMode: `
      <circle cx="12" cy="12" r="5" stroke="currentColor" stroke-width="1.8"/>
      <line x1="12" y1="1" x2="12" y2="3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="12" y1="21" x2="12" y2="23" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="1" y1="12" x2="3" y2="12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="21" y1="12" x2="23" y2="12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
    logout: `
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <polyline points="16 17 21 12 16 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
    agribee: `
      <circle cx="12" cy="12" r="3.5" stroke="currentColor" stroke-width="1.8"/>
      <path d="M7.5 8.5a4.5 4.5 0 0 1 9 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M7.5 15.5a4.5 4.5 0 0 0 9 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="12" y1="2" x2="12" y2="5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="12" y1="19" x2="12" y2="22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
    helpCentre: `
      <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/>
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="12" cy="17" r="1" fill="currentColor"/>
    `,
    customerService: `
      <path d="M3 18v-6a9 9 0 0 1 18 0v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" stroke="currentColor" stroke-width="1.8"/>
    `,
    bell: `
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" stroke-width="1.8"/>
      <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
    location: `
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="12" cy="10" r="3" stroke="currentColor" stroke-width="1.8"/>
    `,
    mapPin: `
      <path d="M12 21s-6-5.5-6-10a6 6 0 1 1 12 0c0 4.5-6 10-6 10z" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="12" cy="11" r="2.5" stroke="currentColor" stroke-width="1.8"/>
    `,
    map: `
      <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <line x1="8" y1="2" x2="8" y2="18" stroke="currentColor" stroke-width="1.8"/>
      <line x1="16" y1="6" x2="16" y2="22" stroke="currentColor" stroke-width="1.8"/>
    `,
    satellite: `
      <path d="M13 2L3 12m18-2l-7 7m5-15l-3 3m5 7l-3 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="12" cy="12" r="2" fill="currentColor"/>
    `,
    shield: `
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    `,
    trendingUp: `
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="17 6 23 6 23 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    trendingDown: `
      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="17 18 23 18 23 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    arrowUp: `
      <line x1="12" y1="19" x2="12" y2="5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="5 12 12 5 19 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    arrowDown: `
      <line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="19 12 12 19 5 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    verified: `
      <path d="M12 2l2.4 3.7 4.3.4-1.2 4.2 2.3 3.7-3.3 2.8.2 4.4-4.4-.8-3.1 3-2.2-3.8-4.4.2.9-4.3-2.6-3.5 3.5-2.6-.5-4.4 4.3-.2L12 2z" stroke="currentColor" stroke-width="1.6"/>
      <polyline points="9 12 11 14 15 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    check: `
      <polyline points="20 6 9 17 4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    arrowRight: `
      <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <polyline points="12 5 19 12 12 19" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    plus: `
      <line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    `,
    search: `
      <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8"/>
      <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    `,
    globe: `
      <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.8"/>
      <line x1="2" y1="12" x2="22" y2="12" stroke="currentColor" stroke-width="1.8"/>
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" stroke="currentColor" stroke-width="1.8"/>
    `,
    phone: `
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" stroke-width="1.8"/>
    `,
    leaf: `
      <path d="M11 20A7 7 0 0 1 4 13C4 7 10 2 20 2c0 10-5 16-11 16z" stroke="currentColor" stroke-width="1.8"/>
      <path d="M4 13a10 10 0 0 1 10 7" stroke="currentColor" stroke-width="1.8"/>
    `,
    heart: `
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="currentColor" stroke-width="1.8"/>
    `,
    send: `
      <polygon points="22 2 15 22 11 13 2 9 22 2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <line x1="22" y1="2" x2="11" y2="13" stroke="currentColor" stroke-width="1.8"/>
    `,
    user: `
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="12" cy="7" r="4" stroke="currentColor" stroke-width="1.8"/>
    `,
    bolt: `
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    `,
    thumbsUp: `
      <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    messageSquare: `
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    share: `
      <circle cx="18" cy="5" r="3" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="6" cy="12" r="3" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="18" cy="19" r="3" stroke="currentColor" stroke-width="1.8"/>
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" stroke="currentColor" stroke-width="1.8"/>
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" stroke="currentColor" stroke-width="1.8"/>
    `,
    users: `
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="1.8"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" stroke-width="1.8"/>
      <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" stroke-width="1.8"/>
    `,
    camera: `
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="12" cy="13" r="4" stroke="currentColor" stroke-width="1.8"/>
    `,
    settings: `
      <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.8"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    help: `
      <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/>
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="12" cy="17" r="1" fill="currentColor"/>
    `,
    alertCircle: `
      <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.8"/>
      <line x1="12" y1="8" x2="12" y2="12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="12" y1="16" x2="12.01" y2="16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    `,
    info: `
      <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.8"/>
      <line x1="12" y1="16" x2="12" y2="12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="12" cy="8" r="1" fill="currentColor"/>
    `,
    volume: `
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
    route: `
      <circle cx="6" cy="19" r="3" stroke="currentColor" stroke-width="1.8"/>
      <path d="M9 19h8.5a4.5 4.5 0 0 0 0-9H7a4 4 0 0 1 0-8h11.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <polyline points="16 5 19 2 22 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    truck: `
      <rect x="1" y="4" width="14" height="12" rx="1.5" stroke="currentColor" stroke-width="1.8"/>
      <path d="M15 8h4l3 3v5h-7V8z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="5.5" cy="18.5" r="2.2" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="17.5" cy="18.5" r="2.2" stroke="currentColor" stroke-width="1.8"/>
    `,
    package: `
      <path d="M21 8l-9-4.5L3 8l9 4.5L21 8z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M3 8v8l9 4.5 9-4.5V8" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M12 12.5V20.5M7.5 5.8l9 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
    lock: `
      <rect x="4" y="11" width="16" height="10" rx="2" stroke="currentColor" stroke-width="1.8"/>
      <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
    clock: `
      <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/>
      <polyline points="12 7 12 12 15.5 14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    sliders: `
      <line x1="4" y1="6" x2="20" y2="6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="4" y1="12" x2="20" y2="12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="4" y1="18" x2="20" y2="18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="9" cy="6" r="2" fill="var(--bg-surface, #fff)" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="15" cy="12" r="2" fill="var(--bg-surface, #fff)" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="10" cy="18" r="2" fill="var(--bg-surface, #fff)" stroke="currentColor" stroke-width="1.8"/>
    `,
    x: `
      <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    close: `
      <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    chevronDown: `
      <polyline points="6 9 12 15 18 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    chevronUp: `
      <polyline points="18 15 12 9 6 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    chevronLeft: `
      <polyline points="15 18 9 12 15 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    chevronRight: `
      <polyline points="9 18 15 12 9 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    nearMe: `
      <polygon points="3 11 21 3 13 21 11 13 3 11" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    `,
    star: `
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    `,
    starFilled: `
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="#F59E0B" stroke="#F59E0B" stroke-width="1.5" stroke-linejoin="round"/>
    `,
    refresh: `
      <polyline points="23 4 23 10 17 10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    trash: `
      <polyline points="3 6 5 6 21 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    edit: `
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    crate: `
      <rect x="2" y="5" width="20" height="15" rx="2" stroke="currentColor" stroke-width="1.8" fill="none"/>
      <line x1="2" y1="10" x2="22" y2="10" stroke="currentColor" stroke-width="1.5"/>
      <line x1="2" y1="15" x2="22" y2="15" stroke="currentColor" stroke-width="1.5"/>
      <line x1="6" y1="5" x2="6" y2="20" stroke="currentColor" stroke-width="1.5"/>
      <line x1="18" y1="5" x2="18" y2="20" stroke="currentColor" stroke-width="1.5"/>
      <line x1="6" y1="10" x2="18" y2="15" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 2"/>
    `,
    shelf: `
      <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="1.8" fill="none"/>
      <line x1="3" y1="9" x2="21" y2="9" stroke="currentColor" stroke-width="1.8"/>
      <line x1="3" y1="15" x2="21" y2="15" stroke="currentColor" stroke-width="1.8"/>
      <line x1="9" y1="9" x2="9" y2="15" stroke="currentColor" stroke-width="1.5"/>
      <line x1="15" y1="9" x2="15" y2="15" stroke="currentColor" stroke-width="1.5"/>
    `,
    archive: `
      <polyline points="21 8 21 21 3 21 3 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="1" y="3" width="22" height="5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="10" y1="12" x2="14" y2="12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
    barChart: `
      <line x1="18" y1="20" x2="18" y2="10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <line x1="12" y1="20" x2="12" y2="4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <line x1="6" y1="20" x2="6" y2="14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    `,
    lineChart: `
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    download: `
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="7 10 12 15 17 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    `,
    printer: `
      <polyline points="6 9 6 2 18 2 18 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="6" y="14" width="12" height="8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    pieChart: `
      <path d="M21.21 15.89A10 10 0 1 1 8 2.83" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M22 12A10 10 0 0 0 12 2v10z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    filter: `
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    shield: `
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    `,
    idCard: `
      <rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="8" cy="11" r="3" stroke="currentColor" stroke-width="1.8"/>
      <path d="M14 9h4M14 13h4M6 18c0-1.7 1.3-3 3-3s3 1.3 3 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `
  };

  window.AgriIcons = {
    /**
     * Get an inline SVG markup for an enterprise icon
     * @param {string} name - The icon identifier
     * @param {number} size - Dimension in pixels (default: 18)
     * @param {string} className - Optional CSS classes
     * @returns {string} SVG HTML string
     */
    get(name, size = 18, className = '') {
      const path = ICONS[name] || ICONS.home;
      const cls = className ? `agri-icon ${className}` : 'agri-icon';
      return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">${path}</svg>`;
    },

    /**
     * Get an icon enclosed inside an enterprise refined badge
     * @param {string} name - The icon identifier
     * @param {number} badgeSize - Badge size in px (default: 32)
     * @param {number} iconSize - Inner icon size in px (default: 16)
     * @param {string} className - Optional extra class
     */
    badge(name, badgeSize = 32, iconSize = 16, className = '') {
      const paletteKey = ICON_PALETTE_MAP[name] || 'neutral';
      const p = ENTERPRISE_PALETTES[paletteKey];
      const inlineStyle = `width:${badgeSize}px;height:${badgeSize}px;background:${p.bg};color:${p.color};border:1px solid ${p.border};box-shadow:${p.shadow};--badge-dark-bg:${p.darkBg};--badge-dark-color:${p.darkColor};--badge-dark-border:${p.darkBorder};`;
      return `<span class="ui-icon-badge ${className}" data-theme="${name}" style="${inlineStyle}">${this.get(name, iconSize)}</span>`;
    }
  };
})();
