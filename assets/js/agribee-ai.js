/* ==========================================================================
   AGRIMATCH NV — AgriBee AI Companion, Multi-Agent Router & Video Demo Engine
   Features:
   - Cute animated AgriBee mascot SVG with fluttering wings & bee sound effects
   - Trilingual AI chat router (English, Tagalog, Ilocano) powered by IAGMAIF
   - 7-Part Interactive Video Demonstration with HTML5 Canvas moving animation
     and synchronized Web Speech API voice narration
   ========================================================================== */
'use strict';

window.AgriBeeAI = (function () {
  let isOpen = false;
  let beeVoiceAuto = false;
  let inlineSceneIdx = 0;
  let inlinePlaying = true;
  let inlineTimer = null;
  let modalGuideIdx = 0;

  /* Cute Animated SVG Mascot for AgriBee with dynamic tab-specific emotion, face, and hobby props */
  function getBeeSvg(size = 48, tabId = 'home') {
    let accessorySvg = '';
    let faceSvg = '';

    if (tabId === 'market' || tabId === 'map') {
      // Explorer Visor + Magnifying Glass + Fresh Carrot Prop
      accessorySvg = `
        <!-- Explorer Visor -->
        <path d="M26 29 Q50 18 74 29 L70 33 Q50 23 30 33 Z" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
        <!-- Magnifying Glass held in hand -->
        <circle cx="76" cy="62" r="11" fill="rgba(224,242,254,0.75)" stroke="#0284C7" stroke-width="2.5"/>
        <line x1="84" y1="70" x2="94" y2="80" stroke="#0369A1" stroke-width="4" stroke-linecap="round"/>
        <!-- Tiny Carrot beside magnifying glass -->
        <path d="M72 63 L79 56 L77 54 Z" fill="#F97316"/>
        <path d="M78 55 L81 52" stroke="#16A34A" stroke-width="1.8"/>
      `;
      // Curious sparkly blinking eyes + Inquisitive mouth
      faceSvg = `
        <g class="bee-blinking-eyes">
          <circle cx="39" cy="44" r="5" fill="#13331E"/>
          <circle cx="38" cy="42" r="1.8" fill="#FFFFFF"/>
          <polygon points="40,43 41,45 43,45 41,46 42,48 40,47 38,48 39,46 37,45 39,45" fill="#FDE047"/>
          <circle cx="61" cy="44" r="5" fill="#13331E"/>
          <circle cx="60" cy="42" r="1.8" fill="#FFFFFF"/>
          <polygon points="62,43 63,45 65,45 63,46 64,48 62,47 60,48 61,46 59,45 61,45" fill="#FDE047"/>
        </g>
        <ellipse cx="32" cy="50" rx="4" ry="2.2" fill="#FF8A80" fill-opacity="0.7"/>
        <ellipse cx="68" cy="50" rx="4" ry="2.2" fill="#FF8A80" fill-opacity="0.7"/>
        <ellipse cx="50" cy="51" rx="3.5" ry="4" fill="#13331E"/>
      `;
    } else if (tabId === 'inventory') {
      // Farmer Cap + Wooden Checklist Clipboard
      accessorySvg = `
        <!-- Farmer Cap -->
        <path d="M26 31 Q50 16 74 31 Z" fill="#92400E" stroke="#13331E" stroke-width="2"/>
        <path d="M22 31 Q50 25 78 31" stroke="#D97706" stroke-width="3" stroke-linecap="round"/>
        <!-- Clipboard held on right -->
        <rect x="68" y="52" width="22" height="28" rx="3" fill="#FEF3C7" stroke="#78350F" stroke-width="2"/>
        <rect x="74" y="49" width="10" height="5" rx="1.5" fill="#92400E"/>
        <line x1="72" y1="58" x2="86" y2="58" stroke="#15803D" stroke-width="1.8"/>
        <line x1="72" y1="64" x2="86" y2="64" stroke="#15803D" stroke-width="1.8"/>
        <line x1="72" y1="70" x2="82" y2="70" stroke="#15803D" stroke-width="1.8"/>
      `;
      // Winking organized focused blinking face
      faceSvg = `
        <g class="bee-blinking-eyes">
          <path d="M35 44 Q40 40 45 44" stroke="#13331E" stroke-width="3" stroke-linecap="round" fill="none"/>
          <circle cx="61" cy="44" r="4.2" fill="#13331E"/>
          <circle cx="59.8" cy="42.5" r="1.5" fill="#FFFFFF"/>
        </g>
        <ellipse cx="33" cy="49" rx="4" ry="2.2" fill="#FF8A80" fill-opacity="0.7"/>
        <ellipse cx="67" cy="49" rx="4" ry="2.2" fill="#FF8A80" fill-opacity="0.7"/>
        <path d="M45 50 Q51 55 57 48" stroke="#13331E" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      `;
    } else if (tabId === 'supply') {
      // Analyst Glasses + Green Upward Trend Arrow
      accessorySvg = `
        <!-- Analyst Glasses -->
        <rect x="33" y="38" width="14" height="11" rx="2" fill="rgba(255,255,255,0.4)" stroke="#1E3A8A" stroke-width="2"/>
        <rect x="53" y="38" width="14" height="11" rx="2" fill="rgba(255,255,255,0.4)" stroke="#1E3A8A" stroke-width="2"/>
        <line x1="47" y1="43" x2="53" y2="43" stroke="#1E3A8A" stroke-width="2"/>
        <!-- Upward Trending Arrow -->
        <path d="M68 76 L76 68 L81 72 L90 58" fill="none" stroke="#10B981" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <polygon points="90,58 84,60 88,64" fill="#10B981"/>
      `;
      // Smart analytical blinking smile
      faceSvg = `
        <g class="bee-blinking-eyes">
          <circle cx="40" cy="43.5" r="3.5" fill="#13331E"/>
          <circle cx="60" cy="43.5" r="3.5" fill="#13331E"/>
        </g>
        <ellipse cx="33" cy="50" rx="3.5" ry="2" fill="#FF8A80" fill-opacity="0.6"/>
        <ellipse cx="67" cy="50" rx="3.5" ry="2" fill="#FF8A80" fill-opacity="0.6"/>
        <path d="M43 51 Q50 56 57 51" stroke="#13331E" stroke-width="2.8" stroke-linecap="round" fill="none"/>
      `;
    } else if (tabId === 'community' || tabId === 'news') {
      // Audio Headset + Waving Hand
      accessorySvg = `
        <!-- Headset band -->
        <path d="M26 44 C26 22 74 22 74 44" fill="none" stroke="#4F46E5" stroke-width="3" stroke-linecap="round"/>
        <rect x="23" y="38" width="6" height="12" rx="3" fill="#4F46E5"/>
        <rect x="71" y="38" width="6" height="12" rx="3" fill="#4F46E5"/>
        <path d="M72 47 Q65 56 56 56" fill="none" stroke="#4F46E5" stroke-width="2"/>
        <circle cx="55" cy="56" r="2.5" fill="#4338CA"/>
        <!-- Waving little hand -->
        <path d="M22 62 Q14 54 16 48" stroke="#FFD54F" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="16" cy="47" r="3.5" fill="#FFD54F" stroke="#13331E" stroke-width="1.5"/>
      `;
      // Cheerful talking blinking mouth
      faceSvg = `
        <g class="bee-blinking-eyes">
          <path d="M36 43 Q40 38 44 43" stroke="#13331E" stroke-width="3" stroke-linecap="round" fill="none"/>
          <path d="M56 43 Q60 38 64 43" stroke="#13331E" stroke-width="3" stroke-linecap="round" fill="none"/>
        </g>
        <ellipse cx="32" cy="49" rx="4.5" ry="2.5" fill="#FF8A80" fill-opacity="0.8"/>
        <ellipse cx="68" cy="49" rx="4.5" ry="2.5" fill="#FF8A80" fill-opacity="0.8"/>
        <path d="M43 49 Q50 60 57 49 Z" fill="#DC2626" stroke="#13331E" stroke-width="2"/>
      `;
    } else if (tabId === 'messages-orders' || tabId === 'messages' || tabId === 'orders') {
      // Delivery Mail Cap + Parcel Box
      accessorySvg = `
        <!-- Delivery Mail Visor -->
        <path d="M27 30 Q50 18 73 30 Z" fill="#2563EB" stroke="#1E40AF" stroke-width="2"/>
        <rect x="42" y="22" width="16" height="6" rx="2" fill="#FDE047"/>
        <!-- Delivery parcel box -->
        <rect x="68" y="56" width="22" height="20" rx="3" fill="#D97706" stroke="#78350F" stroke-width="2"/>
        <line x1="68" y1="66" x2="90" y2="66" stroke="#FEF3C7" stroke-width="2.5"/>
        <line x1="79" y1="56" x2="79" y2="76" stroke="#FEF3C7" stroke-width="2.5"/>
      `;
      // Attentive friendly blinking eyes
      faceSvg = `
        <g class="bee-blinking-eyes">
          <circle cx="40" cy="44" r="4.2" fill="#13331E"/>
          <circle cx="38.8" cy="42.5" r="1.5" fill="#FFFFFF"/>
          <circle cx="60" cy="44" r="4.2" fill="#13331E"/>
          <circle cx="58.8" cy="42.5" r="1.5" fill="#FFFFFF"/>
        </g>
        <ellipse cx="33" cy="49" rx="4" ry="2.2" fill="#FF8A80" fill-opacity="0.7"/>
        <ellipse cx="67" cy="49" rx="4" ry="2.2" fill="#FF8A80" fill-opacity="0.7"/>
        <path d="M44 49 Q50 56 56 49" stroke="#13331E" stroke-width="2.8" stroke-linecap="round" fill="none"/>
      `;
    } else if (tabId === 'admin') {
      // Moderator Beret + Gold Star Shield + Tablet
      accessorySvg = `
        <!-- Moderator Beret -->
        <path d="M28 29 Q50 15 72 29 Z" fill="#7C3AED" stroke="#4C1D95" stroke-width="2"/>
        <!-- Golden Star Badge on chest -->
        <polygon points="50,60 52,64 56,64 53,66 54,70 50,68 46,70 47,66 44,64 48,64" fill="#F59E0B" stroke="#B45309" stroke-width="1.2"/>
        <!-- Digital Tablet -->
        <rect x="69" y="55" width="20" height="24" rx="2" fill="#1E293B" stroke="#64748B" stroke-width="1.5"/>
        <rect x="72" y="58" width="14" height="15" fill="#38BDF8" fill-opacity="0.6"/>
        <circle cx="79" cy="76" r="1.2" fill="#94A3B8"/>
      `;
      // Protective blinking eyes
      faceSvg = `
        <g class="bee-blinking-eyes">
          <circle cx="40" cy="44" r="4.2" fill="#13331E"/>
          <circle cx="38.8" cy="42.5" r="1.5" fill="#FFFFFF"/>
          <path d="M56 44 Q60 40 65 44" stroke="#13331E" stroke-width="2.8" stroke-linecap="round" fill="none"/>
        </g>
        <ellipse cx="33" cy="49" rx="4" ry="2.2" fill="#FF8A80" fill-opacity="0.7"/>
        <ellipse cx="67" cy="49" rx="4" ry="2.2" fill="#FF8A80" fill-opacity="0.7"/>
        <path d="M44 50 Q50 56 56 50" stroke="#13331E" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      `;
    } else {
      // Default 'home': Salakot Straw Hat + Bamboo Honey Tea Cup
      accessorySvg = `
        <!-- Farmer Salakot straw hat -->
        <path d="M25 31 Q50 15 75 31 Z" fill="#15803D" stroke="#13331E" stroke-width="2.5"/>
        <ellipse cx="50" cy="21" rx="6" ry="3" fill="#86EFAC"/>
        <!-- Bamboo Tea Cup on Right -->
        <rect x="71" y="58" width="14" height="18" rx="2" fill="#A16207" stroke="#713F12" stroke-width="2"/>
        <path d="M74 54 Q76 50 78 54 Q80 50 82 54" stroke="#CBD5E1" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      `;
      // Happy smiling curved blinking eyes & rosy cheeks
      faceSvg = `
        <g class="bee-blinking-eyes">
          <path d="M36 44 Q40 39 44 44" stroke="#13331E" stroke-width="3" stroke-linecap="round" fill="none"/>
          <path d="M56 44 Q60 39 64 44" stroke="#13331E" stroke-width="3" stroke-linecap="round" fill="none"/>
        </g>
        <ellipse cx="33" cy="49" rx="4.2" ry="2.4" fill="#FF8A80" fill-opacity="0.8"/>
        <ellipse cx="67" cy="49" rx="4.2" ry="2.4" fill="#FF8A80" fill-opacity="0.8"/>
        <path d="M44 49 Q50 56 56 49" stroke="#13331E" stroke-width="2.8" stroke-linecap="round" fill="none"/>
      `;
    }

    return `<svg class="agribee-mascot-svg tab-${tabId}" width="${size}" height="${size}" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <!-- Left & Right Fluttering Wings -->
      <ellipse class="bee-wing-l" cx="26" cy="36" rx="18" ry="11" fill="#E0F7FA" fill-opacity="0.9" stroke="#80DEEA" stroke-width="2"/>
      <ellipse class="bee-wing-r" cx="74" cy="36" rx="18" ry="11" fill="#E0F7FA" fill-opacity="0.9" stroke="#80DEEA" stroke-width="2"/>
      <!-- Antennae -->
      <path d="M42 24 Q36 12 30 14" stroke="#1F4B2C" stroke-width="3" stroke-linecap="round"/>
      <circle cx="29" cy="14" r="4" fill="#C3E956"/>
      <path d="M58 24 Q64 12 70 14" stroke="#1F4B2C" stroke-width="3" stroke-linecap="round"/>
      <circle cx="71" cy="14" r="4" fill="#C3E956"/>
      <!-- Bee Body -->
      <ellipse cx="50" cy="54" rx="26" ry="28" fill="#FFD54F" stroke="#13331E" stroke-width="3.5"/>
      <!-- Honey Stripes -->
      <path d="M26 60 Q50 66 74 60" stroke="#13331E" stroke-width="6" stroke-linecap="round"/>
      <path d="M31 71 Q50 76 69 71" stroke="#13331E" stroke-width="5.5" stroke-linecap="round"/>
      <!-- Stinger -->
      <path d="M47 82 L50 89 L53 82 Z" fill="#13331E"/>
      <!-- Face Expression & Emotion with Blinking Eyes -->
      ${faceSvg}
      <!-- Tab Specific Hat & Hobby Props -->
      {accessorySvg}
    `.replace('{accessorySvg}', accessorySvg) + `</svg>`;
  }
  /* 7-Step Full Video Guide Dataset (English, Tagalog, Ilocano) */
  const FULL_VIDEO_GUIDES = [
    {
      id: 1,
      tab: { en: '1. Welcome & Login', tl: '1. Pagbati at Log In', il: '1. Panangpasangbay ken Log In' },
      badge: 'VIDEO 1 OF 7 • PLATFORM OVERVIEW',
      title: {
        en: 'Welcome to AgriMatch NV: Direct Farm-to-Buyer Intelligence',
        tl: 'Maligayang Pagdating sa AgriMatch NV: Direktang Kalakalan',
        il: 'Naragsak nga Isasangbay iti AgriMatch NV: Direkta a Tiendaan'
      },
      narration: {
        en: 'Welcome to AgriMatch NV! I am AgriBee. Our platform connects all 15 municipalities of Nueva Vizcaya with live eNVAT Bambang prices, PAGASA weather radar, and Multi-Agent AI matching. Tap Log In at the top right or use 1-Tap Quick Sign-In to begin!',
        tl: 'Maligayang pagdating sa AgriMatch NV! Ako si AgriBee. Pinag-uugnay ng ating plataporma ang 15 bayan ng Nueva Vizcaya gamit ang live na presyo sa eNVAT Bambang, panahon mula sa PAGASA, at Multi-Agent AI. Pindutin ang Mag-Log In upang magsimula!',
        il: 'Naragsak nga isasangbay iti AgriMatch NV! Siak ni AgriBee. Pagkaysaen ti plataporma tayo dagiti 15 nga ili ti Nueva Vizcaya babaen ti presio idiay eNVAT Bambang, panawen ti PAGASA, ken Multi-Agent AI. Pinduten ti Sumrek tapno mangrugi!'
      },
      steps: {
        en: ['Check daily eNVAT Bambang crop benchmarks', 'Switch languages anytime: English, Tagalog, or Ilocano', 'Enable Talkback voice so AgriBee reads every card aloud'],
        tl: ['Tingnan ang presyo sa eNVAT Bambang araw-araw', 'Lumipat ng wika: Tagalog, Ilocano, o English', 'Buksan ang Talkback upang basahin ni AgriBee ang pahina'],
        il: ['Kitaen ti inaldaw a presio idiay eNVAT Bambang', 'Agpili ti pagsasao: Ilocano, Tagalog, wenno English', 'Luktan ti Talkback tapno ibasa ni AgriBee ti tunggal detalye']
      }
    },
    {
      id: 2,
      tab: { en: '2. Create Account', tl: '2. Paggawa ng Akawnt', il: '2. Panagaramid ti Akawnt' },
      badge: 'VIDEO 2 OF 7 • EASY ONBOARDING',
      title: {
        en: 'Register as Farmer, Buyer, Supplier, Cooperative, or DA',
        tl: 'Magrehistro bilang Magsasaka, Mamimili, Suplayer, o Kooperatiba',
        il: 'Agrehistro kas Mannalon, Gumatang, Suplayer, wenno Kooperatiba'
      },
      narration: {
        en: 'Creating an account is simple! Choose your stakeholder role, pick your Nueva Vizcaya municipality and barangay, and tap Pin My Farm GPS Location so buyers and logistics trucks can find your hub.',
        tl: 'Napakadaling gumawa ng akawnt! Piliin ang iyong tungkulin, piliin ang bayan at barangay sa Nueva Vizcaya, at pindutin ang My GPS upang makita sa mapa ang iyong sakahan o tindahan.',
        il: 'Nalaka laeng ti agaramid ti akawnt! Pilien ti akemmo, pilien ti ili ken barangay ditoy Nueva Vizcaya, ken pinduten ti My GPS tapno makita iti mapa ti talon wenno puestom.'
      },
      steps: {
        en: ['Sign in with Google Gmail, +63 Phone OTP, or 1-Tap Demo Role', 'Select from 15 Nueva Vizcaya municipalities', '100% registration accuracy verified in database testing'],
        tl: ['Gamitin ang Google Gmail, +63 Phone OTP, o 1-Tap Quick Role', 'Pumili mula sa 15 bayan ng Nueva Vizcaya', '100% katumpakan sa pag-record sa database'],
        il: ['Usaren ti Google Gmail, +63 Phone OTP, wenno 1-Tap Quick Role', 'Agpili kadagiti 15 nga ili ti Nueva Vizcaya', '100% husto a nairekord iti database']
      }
    },
    {
      id: 3,
      tab: { en: '3. Congrats & Dashboard', tl: '3. Tanggapan (Dashboard)', il: '3. Sentro (Dashboard)' },
      badge: 'VIDEO 3 OF 7 • COMMAND CENTER',
      title: {
        en: 'Your Stakeholder Command Center & Left Sidebar',
        tl: 'Ang Iyong Sentrong Tanggapan at Kaliwang Menu',
        il: 'Ti Sentro a Pagtarawidwidan ken Kanigid a Menu'
      },
      narration: {
        en: 'Congratulations! Once logged in, the left sidebar unlocks Dashboard, Market, Inventory, Supply, Map, News, Messages, Orders, AI Agent, and Profile. You can also switch between 25 pre-seeded Nueva Vizcaya accounts!',
        tl: 'Binabati kita! Pagkapasok, mabubuksan sa kaliwa ang Tanggapan, Pamilihan, Imbentaryo, Suplay, Mapa, Balita, Mensahe, at Mga Order. Maaari ding sumubok ng 25 iba\'t ibang akawnt!',
        il: 'Kablaawanka! No nakastrekkan, maluktan iti kanigid ti Sentro, Tiendaan, Imbentario, Suplay, Mapa, Damag, Mensahe, ken Dagiti Order. Mabalin met a padasen dagiti 25 nga akawnt!'
      },
      steps: {
        en: ['Track Total Volume Traded (12,700 kg) & Active Orders', 'Monitor PAGASA Municipal Weather & Crop Health Index', 'Switch roles instantly from the top bar'],
        tl: ['Subaybayan ang kabuuang benta at mga aktibong order', 'Tingnan ang panahon ng PAGASA sa iyong bayan', 'Lumipat ng role anumang oras sa itaas na bar'],
        il: ['Kitaen ti dagup ti nailako ken aktibo nga order', 'Bantayan ti panawen ti PAGASA iti ilim', 'Agbaliw ti akem iti ngato a bar']
      }
    },
    {
      id: 4,
      tab: { en: '4. Market Guide', tl: '4. Gabay sa Pamilihan', il: '4. Giya iti Tiendaan' },
      badge: 'VIDEO 4 OF 7 • SMART SUPPLY MATCHER',
      title: {
        en: 'Buyer Agent Smart Match & Direct Ordering',
        tl: 'Smart Match sa Pamilihan at Direktang Pag-order',
        il: 'Smart Match iti Tiendaan ken Direkta a Panag-order'
      },
      narration: {
        en: 'In the Marketplace, Buyer Agent ranks the Top 3 verified suppliers based on crop availability, road distance, and zero strikes. Tap Configure & Finalize Order to set quantity, negotiate price, and pick your delivery bay!',
        tl: 'Sa Pamilihan, pinipili ng Buyer Agent ang Top 3 na suplayer batay sa dami ng suplay at lapit ng lokasyon. Pindutin ang Umorder upang itakda ang kilo, presyo, at lugar ng hatiran!',
        il: 'Iti Tiendaan, pilien ti Buyer Agent dagiti Top 3 a suplayer maibatay iti kaadu ti apit ken kaasideg ti lokasion. Pinduten ti Ag-Order tapno ikeddeng ti kilo, presio, ken pagitulodan!'
      },
      steps: {
        en: ['Filter by Highland Vegetables, Lowland Vegetables, Citrus & Fruits', 'Compare farmer prices with prevailing eNVAT Bambang rates', 'Tap Listen on any crop card to hear details read aloud'],
        tl: ['Pumili sa Highland Vegetables, Lowland Vegetables, o Citrus', 'Ikumpara ang presyo sa opisyal na eNVAT Bambang', 'Pindutin ang Pakinggan sa bawat card para marinig ito'],
        il: ['Agpili iti Nateng ti Bantay, Nateng ti Tanap, wenno Citrus', 'Idilig ti presio iti opisial nga eNVAT Bambang', 'Pinduten ti Denggen iti tunggal card tapno mangngeg']
      }
    },
    {
      id: 5,
      tab: { en: '5. Inventory & Supply', tl: '5. Imbentaryo at Suplay', il: '5. Imbentario ken Suplay' },
      badge: 'VIDEO 5 OF 7 • STOCK & PRICE BENCHMARK',
      title: {
        en: 'Manage Crop Inventory & Regional Supply Trends',
        tl: 'Pamahalaan ang Imbentaryo at Daloy ng Suplay',
        il: 'Tarawidwidan ti Imbentario ken Suplay ti Apit'
      },
      narration: {
        en: 'Farmers and suppliers can update available stock in kilograms and selling prices in real time, or view the structured agricultural database table showing stock value, NVAT price difference, and sold quantities.',
        tl: 'Maaaring i-update ng mga magsasaka at suplayer ang kilo at presyo ng kanilang pananim, o tingnan ang talaan ng database na nagpapakita ng halaga ng imbentaryo at presyo sa NVAT.',
        il: 'Mabalin nga i-update dagiti mannalon ken suplayer ti kilo ken presio ti mulada, wenno kitaen ti listaan ti database a mangipakita iti gatad ti imbentario ken presio idiay NVAT.'
      },
      steps: {
        en: ['Toggle between Card View and Figure 11 Database Table View', 'Automatic eNVAT price comparison badge on every lot', 'Compile AI Demand & Supply Trends across 15 towns'],
        tl: ['Lumipat sa Card View o Database Table View (Figure 11)', 'Awtomatikong paghahambing sa presyo ng eNVAT', 'Tingnan ang AI Demand & Supply ulat sa 15 bayan'],
        il: ['Agbaliw iti Card View wenno Database Table View (Figure 11)', 'Automatiko a panangidilig iti presio ti eNVAT', 'Kitaen ti AI Demand & Supply report iti 15 nga ili']
      }
    },
    {
      id: 6,
      tab: { en: '6. Messages & Orders', tl: '6. Mensahe at Mga Order', il: '6. Mensahe ken Order' },
      badge: 'VIDEO 6 OF 7 • 2-STEP HANDSHAKE & RECEIPT',
      title: {
        en: 'Direct Chat, 2-Step Handshake & Official Receipt (#ord-8801)',
        tl: 'Direktang Mensahe, 2-Step Handshake at Opisyal na Resibo',
        il: 'Direkta a Mensahe, 2-Step Handshake ken Opisial a Resibo'
      },
      narration: {
        en: 'Every order creates a pinned card in Direct Messages and the Orders Ledger. When the seller marks Order Sent and the buyer marks Order Received, the deal completes with a celebratory chime and generates an official Transaction Receipt!',
        tl: 'Ang bawat order ay may nakadikit na card sa Mensahe at Mga Order. Kapag pinindot ng nagbenta ang Sent at ng bumili ang Received, kumpleto na ang transaksyon at may opisyal na resibo!',
        il: 'Tunggal order ket addaan card iti Mensahe ken Dagiti Order. No pinduten ti naglako ti Sent ken ti gimmatang ti Received, malpas ti transaksion ken addaan opisial a resibo!'
      },
      steps: {
        en: ['Step 1: Mark Order Sent (Seller dispatches crop lot)', 'Step 2: Mark Order Received (Buyer verifies weight & quality)', 'Open Official Transaction Receipt #ord-8801 with chat snapshot'],
        tl: ['Hakbang 1: Mark Order Sent (Ipinadala ng magsasaka/suplayer)', 'Hakbang 2: Mark Order Received (Tinanggap ng mamimili)', 'Buksan ang Transaction Receipt #ord-8801 na may chat archive'],
        il: ['Addang 1: Mark Order Sent (Impatulod ti mannalon/suplayer)', 'Addang 2: Mark Order Received (Inawat ti gimmatang)', 'Luktan ti Transaction Receipt #ord-8801 nga addaan chat archive']
      }
    },
    {
      id: 7,
      tab: { en: '7. Farm Map', tl: '7. GIS Mapa ng Sakahan', il: '7. GIS Mapa ti Talon' },
      badge: 'VIDEO 7 OF 7 • SPATIAL GIS & ROUTE ENGINE',
      title: {
        en: 'Interactive GIS Municipal Boundaries, Crop Hubs & Routing',
        tl: 'Interactive GIS Mapa ng 15 Bayan, Crop Hubs at Ruta',
        il: 'Interactive GIS Mapa dagiti 15 nga Ili, Crop Hubs ken Dalan'
      },
      narration: {
        en: 'Our GIS Map uses Leaflet, OpenStreetMap, and CARTO to display all 15 Nueva Vizcaya municipal boundaries, 25 verified crop hubs, search radius circles, and live road routing to NVAT Bambang!',
        tl: 'Gamit ang Leaflet, OpenStreetMap, at CARTO, ipinapakita ng ating GIS Mapa ang hangganan ng 15 bayan sa Nueva Vizcaya, mga crop hub, distansya, at ruta patungong NVAT Bambang!',
        il: 'Babaen ti Leaflet, OpenStreetMap, ken CARTO, ipakita ti GIS Mapa tayo dagiti beddeng ti 15 nga ili ti Nueva Vizcaya, dagiti crop hub, kaadayo, ken dalan nga agturong NVAT Bambang!'
      },
      steps: {
        en: ['Filter hubs by radius (10km, 50km, All NV) or crop category', 'Click any municipality polygon to view yield, elevation & drive time', 'Draw optimal delivery routes to NVAT Bambang in one click'],
        tl: ['Salain ayon sa distansya (10km, 50km, All NV) o uri ng pananim', 'Pindutin ang bayan sa mapa upang makita ang ani at oras ng biyahe', 'Ipakita ang pinakamabilis na ruta papuntang NVAT Bambang'],
        il: ['Pilien babaen ti kaadayo (10km, 50km, All NV) wenno mula', 'Pinduten ti ili iti mapa tapno makita ti apit ken oras ti biahe', 'Ipakita ti kapartakan a dalan nga agturong NVAT Bambang']
      }
    }
  ];

  /* ========================================================================
     REAL AUTONOMOUS MULTI-AGENT AI ENGINE (IAGMAIF v2)
     - Planner -> Specialized Tool Execution -> Optional Gemini 2.5 Flash /
       Tool-Grounded Synthesis -> Autonomous App Action Execution
     - Logs live agent handoffs to window.AgriStore.state.agentPackets
     ======================================================================== */
  const chatHistory = [];
  const agentMemory = { lastCrop: '', lastTown: '', lastUserId: '', lastPrice: 0 };

  const CROP_SYNONYMS = [
    { kw: 'cabbage', terms: ['cabbage', 'repolyo', 'repolio', 'scorpio'] },
    { kw: 'tomato', terms: ['tomato', 'tomatoes', 'kamatis', 'satsuki', 'diamante'] },
    { kw: 'onion', terms: ['onion', 'onions', 'sibuyas', 'creole'] },
    { kw: 'potato', terms: ['potato', 'potatoes', 'patatas', 'granola'] },
    { kw: 'carrot', terms: ['carrot', 'carrots', 'karot', 'chantenay'] },
    { kw: 'citrus', terms: ['citrus', 'orange', 'mandarin', 'ponkan', 'satsuma', 'dalandan', 'pomelo', 'calamansi'] },
    { kw: 'rice', terms: ['rice', 'palay', 'bigas', 'dinorado', 'nsic'] },
    { kw: 'corn', terms: ['corn', 'mais'] },
    { kw: 'eggplant', terms: ['eggplant', 'talong'] },
    { kw: 'ginger', terms: ['ginger', 'luya'] },
    { kw: 'pepper', terms: ['pepper', 'bell pepper', 'sili'] },
    { kw: 'beans', terms: ['beans', 'snap beans', 'sitaw', 'baguio beans'] },
    { kw: 'banana', terms: ['banana', 'saba', 'saging'] },
    { kw: 'squash', terms: ['squash', 'kalabasa'] },
    { kw: 'sayote', terms: ['sayote', 'chayote'] },
    { kw: 'garlic', terms: ['garlic', 'bawang'] },
    { kw: 'broccoli', terms: ['broccoli', 'cauliflower'] },
    { kw: 'ampalaya', terms: ['ampalaya', 'bitter gourd'] },
    { kw: 'lettuce', terms: ['lettuce', 'letsugas'] }
  ];

  function detectPromptLang(text) {
    const t = String(text || '').toLowerCase();
    const uiLang = (window.AgriI18n && window.AgriI18n.getLang) ? window.AgriI18n.getLang() : 'en';
    if (/\b(mano|iti|ti|ken|dagiti|mannalon|tiendaan|panawen|kasano|sadino|ag-order|gumatang)\b/.test(t)) return 'il';
    if (/\b(magkano|saan|paano|ano|anong|meron|mayroon|pinakamura|pinakamalapit|buksan|pumunta|tingnan|tulungan|magsasaka|pananim|panahon|ulan|presyo|kita|imbentaryo|balita|benta|bili|gumawa|plano|ko|mo|naman|dito|yung|ang|mga|po|ba)\b/.test(t)) return 'tl';
    return uiLang || 'en';
  }

  function logAgentPacket(from, to, intent, summary) {
    try {
      const st = window.AgriStore && window.AgriStore.state;
      if (!st) return;
      if (!Array.isArray(st.agentPackets)) st.agentPackets = [];
      const ts = new Date().toLocaleTimeString('en-GB', { hour12: false });
      st.agentPackets.unshift({
        id: 'pkt-' + Date.now().toString(36).slice(-5),
        ts,
        from,
        to,
        intent,
        summary: String(summary || '').slice(0, 140)
      });
      if (st.agentPackets.length > 40) st.agentPackets.length = 40;
    } catch (e) {}
  }

  function extractEntities(text) {
    const q = String(text || '').toLowerCase();
    const st = (window.AgriStore && window.AgriStore.state) ? window.AgriStore.state : {};
    const munis = (window.AgriStore && window.AgriStore.MUNICIPALITIES) ? window.AgriStore.MUNICIPALITIES : [];

    // Crop detection (with synonyms + live crop title match)
    let cropKw = '';
    for (const entry of CROP_SYNONYMS) {
      if (entry.terms.some((t) => q.includes(t))) {
        cropKw = entry.kw;
        break;
      }
    }
    if (!cropKw) {
      const directCrop = (st.crops || []).find((c) => Number(c.stockKg || 0) > 0 && String(c.title || '').toLowerCase().split(/\s+/).some((w) => w.length > 4 && q.includes(w)));
      if (directCrop) cropKw = String(directCrop.title).split(' ')[0].toLowerCase();
    }

    // Municipality detection
    const muniObj = munis.find((m) => q.includes(m.name.toLowerCase()) || (m.name === 'Santa Fe' && q.includes('sta fe')) || (m.name === 'Alfonso Castañeda' && q.includes('castaneda')));

    // Stakeholder detection
    const u = st.currentUser;
    const matchedUser = (st.stakeholders || []).find((s) => {
      if (!s || !s.name || (u && s.id === u.id)) return false;
      const parts = s.name.toLowerCase().split(/\s+/).filter((p) => p.length > 3 && !['mang', 'aling', 'corp', 'farm', 'coop'].includes(p));
      return q.includes(s.name.toLowerCase()) || (parts.length >= 2 && parts.filter((p) => q.includes(p)).length >= 2) || (parts.length === 1 && q.includes(parts[0]));
    });

    // Numeric qty / price / budget extraction
    const kgMatch = q.match(/(\d+(?:\.\d+)?)\s*(?:kg|kilo|kilos|kilogram)/i);
    const priceMatch = q.match(/(?:₱|php|at|@|presyo|price)\s*(\d+(?:\.\d+)?)/i) || q.match(/(\d+(?:\.\d+)?)\s*(?:\/kg|per\s*kg|pesos)/i);
    const budgetMatch = q.match(/(?:budget|badyet|capital|puhunan|worth)\s*(?:₱|php)?\s*(\d[\d,]*)/i);

    // Remember context for follow-ups
    if (cropKw) agentMemory.lastCrop = cropKw;
    if (muniObj) agentMemory.lastTown = muniObj.name;
    if (matchedUser) agentMemory.lastUserId = matchedUser.id;

    return {
      q,
      cropKw,
      muniObj,
      matchedUser,
      qtyKg: kgMatch ? Number(kgMatch[1]) : 0,
      priceKg: priceMatch ? Number(priceMatch[1]) : 0,
      budget: budgetMatch ? Number(budgetMatch[1].replace(/,/g, '')) : 0,
      wantsCheapest: /cheap|mura|pinakamura|lowest|affordable|best price|budget/.test(q),
      wantsNearest: /near|malapit|pinakamalapit|closest|distance|eta|route|ruta/.test(q),
      wantsAction: /\b(open|buksan|punta|pumunta|go to|take me|show me|dalhin|filter|hanapin sa|switch|ilipat|mag-?post|upload|post a|create)\b/.test(q)
    };
  }

  // --- REAL EXECUTABLE AGENT TOOLS ---
  function toolSearchMarketplace(entities) {
    const st = window.AgriStore.state;
    const u = st.currentUser;
    const allCrops = (st.crops || []).filter((c) => Number(c.stockKg || 0) > 0 && !c.isSoldOut);
    let matches = allCrops.slice();
    const targetCrop = entities.cropKw || '';
    if (targetCrop) {
      const syn = CROP_SYNONYMS.find((s) => s.kw === targetCrop);
      const terms = syn ? syn.terms : [targetCrop];
      matches = matches.filter((c) => {
        const hay = `${c.title || ''} ${c.name || ''} ${c.category || ''} ${c.variety || ''}`.toLowerCase();
        return terms.some((t) => hay.includes(t));
      });
    }
    if (entities.muniObj) {
      const townMatches = matches.filter((c) => String(c.town || '').toLowerCase() === entities.muniObj.name.toLowerCase());
      if (townMatches.length > 0) matches = townMatches;
    }

    // Compute road distance from active user's town
    const uMuni = (u && u.town) ? window.AgriStore.getMuni(u.town) : window.AgriStore.MUNICIPALITIES[1];
    const refLat = (u && u.lat) || (uMuni && uMuni.lat) || 16.4828;
    const refLng = (u && u.lng) || (uMuni && uMuni.lng) || 121.1497;
    const enriched = matches.map((c) => {
      const seller = (st.stakeholders || []).find((s) => s.id === c.sellerId);
      const cMuni = window.AgriStore.getMuni(c.town);
      const lat = (seller && seller.lat) || (cMuni && cMuni.lat) || 16.387;
      const lng = (seller && seller.lng) || (cMuni && cMuni.lng) || 121.108;
      const distKm = +(window.AgriStore.haversineKm(refLat, refLng, lat, lng) * 1.22).toFixed(1);
      return { ...c, _distKm: distKm };
    });

    if (entities.wantsNearest) {
      enriched.sort((a, b) => a._distKm - b._distKm);
    } else {
      enriched.sort((a, b) => (Number(a.priceKg) || 999) - (Number(b.priceKg) || 999));
    }

    const avgPrice = enriched.length ? Math.round(enriched.reduce((a, c) => a + (Number(c.priceKg) || 0), 0) / enriched.length) : 0;
    const totalKg = enriched.reduce((a, c) => a + (Number(c.stockKg) || 0), 0);
    const nvatHit = (st.nvatPrices || []).find((p) => targetCrop && String(p.name || '').toLowerCase().includes(targetCrop)) || (st.nvatPrices || [])[0];

    logAgentPacket('Market Agent', 'Buyer/Planner Agent', 'tool.search_marketplace', `Found ${enriched.length} lots (${targetCrop || 'All'}, avg ₱${avgPrice}/kg)`);
    return {
      tool: 'search_marketplace',
      agent: 'Market Agent',
      query: { crop: targetCrop || 'ALL', town: entities.muniObj ? entities.muniObj.name : 'All NV', sort: entities.wantsNearest ? 'nearest' : 'cheapest' },
      totalMatches: enriched.length,
      totalStockKg: totalKg,
      avgPriceKg: avgPrice,
      nvatBenchmark: nvatHit || null,
      topLots: enriched.slice(0, 3)
    };
  }

  function toolAuditInventory() {
    const st = window.AgriStore.state;
    const u = st.currentUser;
    if (!u) return { tool: 'audit_inventory', agent: 'Inventory Agent', loggedIn: false };
    const uName = (u.name || '').toLowerCase();
    const myCrops = (st.crops || []).filter((c) => Number(c.stockKg || 0) > 0 && !c.isSoldOut && (c.sellerId === u.id || (uName && String(c.sellerName || '').toLowerCase() === uName)));
    const myOrders = (st.orders || []).filter((o) => o && (o.sellerId === u.id || o.buyerId === u.id) && o.status !== 'ACTIVE CHAT' && o.status !== 'INQUIRY' && o.status !== 'CANCELLED');
    const sellerOrders = myOrders.filter((o) => o.sellerId === u.id);
    const buyerOrders = myOrders.filter((o) => o.buyerId === u.id);
    const totalKg = myCrops.reduce((a, c) => a + (Number(c.stockKg) || 0), 0);
    const totalVal = myCrops.reduce((a, c) => a + ((Number(c.stockKg) || 0) * (Number(c.priceKg) || 0)), 0);
    const lowStock = myCrops.filter((c) => Number(c.stockKg || 0) <= 350);
    const confirmedRev = sellerOrders.filter((o) => Number(o.trackStage || 0) >= 1).reduce((a, o) => a + (Number(o.total || o.totalAmount) || 0), 0);
    const pendingReqs = sellerOrders.filter((o) => Number(o.trackStage || 0) === 0).length;

    logAgentPacket('Inventory Agent', 'Planner Agent', 'tool.audit_inventory', `${u.name}: ${myCrops.length} lots, ${totalKg}kg (₱${totalVal.toLocaleString()}), ${pendingReqs} pending`);
    return {
      tool: 'audit_inventory',
      agent: 'Inventory & Yield Agent',
      loggedIn: true,
      user: { name: u.name, role: u.role, town: u.town },
      activeLots: myCrops.length,
      totalKg,
      totalVal,
      lowStockLots: lowStock.slice(0, 3),
      topLots: myCrops.slice(0, 3),
      confirmedRev,
      pendingReqs,
      sellerOrdersCount: sellerOrders.length,
      buyerOrdersCount: buyerOrders.length,
      latestOrder: myOrders[0] || null
    };
  }

  async function toolFetchLiveWeather(muniObj) {
    const m = muniObj || window.AgriStore.MUNICIPALITIES[3]; // Default Kayapa or requested town
    let live = null;
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 3200);
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${m.lat}&longitude=${m.lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=precipitation_probability_max&timezone=Asia%2FManila&forecast_days=1`;
      const resp = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
      clearTimeout(t);
      if (resp.ok) {
        const d = await resp.json();
        const cur = d && d.current;
        if (cur) {
          const rainProb = (d.daily && d.daily.precipitation_probability_max && d.daily.precipitation_probability_max[0] != null)
            ? d.daily.precipitation_probability_max[0] : 20;
          live = {
            tempC: Math.round(cur.temperature_2m),
            feelsC: Math.round(cur.apparent_temperature),
            humidity: Math.round(cur.relative_humidity_2m),
            windKph: Math.round(cur.wind_speed_10m),
            rainMm: Number(cur.precipitation || 0),
            rainProb,
            isLive: true
          };
        }
      }
    } catch (e) {}

    const w = live || { tempC: m.tempC || 24, feelsC: (m.tempC || 24) + 1, humidity: m.humidity || 78, windKph: m.windKph || 10, rainMm: 0, rainProb: 25, isLive: false };
    let advisory = 'Good window for harvesting, grading, and farm-to-NVAT dispatch.';
    if (w.rainMm > 0.5 || w.rainProb >= 65) {
      advisory = 'High rain risk — harvest leafy crops early, cover crates with tarpaulin, and delay foliar spraying.';
    } else if (w.tempC >= 32) {
      advisory = 'Warm valley heat — harvest at dawn (5–8 AM) and use shaded crates to minimize post-harvest wilting.';
    } else if (w.windKph >= 25) {
      advisory = 'Gusty winds — secure trellises/greenhouse netting and inspect highland access roads before truck dispatch.';
    }

    logAgentPacket('Climate Agent', 'Logistics Agent', 'tool.live_gps_weather', `${m.name}: ${w.tempC}°C, ${w.humidity}% RH, ${w.rainProb}% rain (${w.isLive ? 'Open-Meteo Live' : 'Cached'})`);
    return { tool: 'fetch_live_gps_weather', agent: 'Climate & Weather Agent', town: m.name, elev: m.elev, driveMins: m.nvatDriveMins, ...w, advisory };
  }

  function toolInspectOrders() {
    const st = window.AgriStore.state;
    const u = st.currentUser;
    const all = (st.orders || []).filter((o) => o && o.status !== 'ACTIVE CHAT' && o.status !== 'INQUIRY');
    const mine = u ? all.filter((o) => o.buyerId === u.id || o.sellerId === u.id) : all;
    const pending = mine.filter((o) => Number(o.trackStage || 0) === 0 && o.status !== 'CANCELLED');
    const transit = mine.filter((o) => Number(o.trackStage || 0) >= 1 && Number(o.trackStage || 0) < 4);
    const done = mine.filter((o) => Number(o.trackStage || 0) >= 4 || String(o.status || '').includes('COMPLETED'));

    logAgentPacket('Order Agent', 'Planner Agent', 'tool.inspect_orders', `${mine.length} orders (${pending.length} pending, ${transit.length} active, ${done.length} completed)`);
    return {
      tool: 'inspect_live_orders',
      agent: 'Order & Tracking Agent',
      total: mine.length,
      pendingCount: pending.length,
      transitCount: transit.length,
      completedCount: done.length,
      latest: mine[0] || null
    };
  }

  function toolCalculateProfit(entities, marketRes) {
    const qty = entities.qtyKg || (entities.budget ? 0 : 500);
    const refLot = marketRes && marketRes.topLots && marketRes.topLots[0];
    const refNvat = marketRes && marketRes.nvatBenchmark;
    const unitPrice = entities.priceKg || (refLot ? Number(refLot.priceKg) : (refNvat ? Number(refNvat.price) : 40));
    const nvatPrice = refNvat ? Number(refNvat.price) : (unitPrice + 4);
    const effectiveQty = entities.budget > 0 ? Math.floor(entities.budget / Math.max(1, unitPrice)) : qty;
    const gross = effectiveQty * unitPrice;
    const nvatGross = effectiveQty * nvatPrice;
    const diff = gross - nvatGross;
    const transportEst = Math.round(effectiveQty * 2.5);
    const netEst = Math.max(0, gross - transportEst);
    logAgentPacket('Market Agent', 'Planner Agent', 'tool.profit_calculator', `${effectiveQty}kg @ ₱${unitPrice}/kg = ₱${gross.toLocaleString()} (Net ~₱${netEst.toLocaleString()})`);
    return { tool: 'calculate_profit_benchmark', agent: 'Market & Profit Agent', qtyKg: effectiveQty, unitPrice, nvatPrice, gross, nvatGross, diff, transportEst, netEst, budget: entities.budget };
  }

  function toolSummarizeNews() {
    const items = (window.AgriApp && window.AgriApp.getLiveAgriNews) ? window.AgriApp.getLiveAgriNews() : [];
    logAgentPacket('News Agent', 'Planner Agent', 'tool.live_agri_news', `Synthesized ${items.length} live official agriculture news articles`);
    return { tool: 'summarize_live_agri_news', agent: 'Agri News Agent', count: items.length, top3: items.slice(0, 3) };
  }

  function toolExecuteAutonomousAction(entities) {
    const q = entities.q;
    if (!entities.wantsAction || !window.AgriApp) return null;

    if (/post.*commodit|upload.*commodit|mag-?post|bagong paninda|add crop/.test(q)) {
      setTimeout(() => { window.AgriBeeAI.toggleDrawer(false); window.AgriApp.openAddCropModal(); }, 450);
      return { tool: 'execute_app_action', agent: 'Action Executor', action: 'Opened 5-Step Post Commodity Wizard' };
    }
    if (/gis|map|mapa|pin dot/.test(q)) {
      setTimeout(() => {
        window.AgriBeeAI.toggleDrawer(false);
        window.AgriApp.openMarketplaceMapView('map');
        if (entities.muniObj && window.AgriApp.setMarketMuni) {
          setTimeout(() => window.AgriApp.setMarketMuni(entities.muniObj.name), 250);
        }
      }, 450);
      return { tool: 'execute_app_action', agent: 'Action Executor', action: `Opened GIS Pinpoint Map${entities.muniObj ? ' focused on ' + entities.muniObj.name : ''}` };
    }
    if (/inventory|imbentaryo|my stock|racks/.test(q)) {
      setTimeout(() => { window.AgriBeeAI.toggleDrawer(false); window.AgriApp.switchWorkspaceTab('inventory'); }, 450);
      return { tool: 'execute_app_action', agent: 'Action Executor', action: 'Navigated to Personal Inventory & Live Graphs' };
    }
    if (/market|pamilihan|supplies/.test(q)) {
      setTimeout(() => {
        window.AgriBeeAI.toggleDrawer(false);
        if (entities.cropKw && window.AgriApp.setMarketSearch) window.AgriApp.setMarketSearch(entities.cropKw);
        if (entities.muniObj && window.AgriApp.setMarketMuni) window.AgriApp.setMarketMuni(entities.muniObj.name);
        window.AgriApp.switchWorkspaceTab('market');
      }, 450);
      return { tool: 'execute_app_action', agent: 'Action Executor', action: `Opened Marketplace${entities.cropKw ? ' filtered by "' + entities.cropKw + '"' : ''}` };
    }
    if (/community|news|balita/.test(q)) {
      setTimeout(() => { window.AgriBeeAI.toggleDrawer(false); window.AgriApp.switchWorkspaceTab('community'); }, 450);
      return { tool: 'execute_app_action', agent: 'Action Executor', action: 'Opened Community Chat & Real-Time Website News' };
    }
    if (/order|message|chat|track/.test(q)) {
      setTimeout(() => { window.AgriBeeAI.toggleDrawer(false); window.AgriApp.switchWorkspaceTab('messages-orders'); }, 450);
      return { tool: 'execute_app_action', agent: 'Action Executor', action: 'Opened Messages & Live Order Tracker' };
    }
    if (/coop|kooperatiba/.test(q)) {
      setTimeout(() => { window.AgriBeeAI.toggleDrawer(false); window.AgriApp.switchWorkspaceTab('coop'); }, 450);
      return { tool: 'execute_app_action', agent: 'Action Executor', action: 'Opened Cooperative Hub' };
    }
    if (/profile/.test(q) && entities.matchedUser) {
      const target = entities.matchedUser;
      setTimeout(() => { window.AgriBeeAI.toggleDrawer(false); window.AgriApp.openUserProfilePage(target.id, target.name); }, 450);
      return { tool: 'execute_app_action', agent: 'Action Executor', action: `Opened ${target.name}'s Profile Page` };
    }
    if (/tagalog|filipino/.test(q) && /switch|palit|ilipat|change|language|wika/.test(q)) {
      setTimeout(() => { window.AgriApp.setLanguage('tl'); }, 250);
      return { tool: 'execute_app_action', agent: 'Action Executor', action: 'Switched interface language to Tagalog' };
    }
    if (/english/.test(q) && /switch|palit|ilipat|change|language|wika/.test(q)) {
      setTimeout(() => { window.AgriApp.setLanguage('en'); }, 250);
      return { tool: 'execute_app_action', agent: 'Action Executor', action: 'Switched interface language to English' };
    }
    return null;
  }

  function getSavedGeminiKey() {
    try { return localStorage.getItem('agrimatch_gemini_api_key') || ''; } catch (e) { return ''; }
  }

  function openGeminiKeyModal() {
    const existing = getSavedGeminiKey();
    const masked = existing ? (existing.slice(0, 6) + '••••••••' + existing.slice(-4)) : '';
    if (!window.AgriApp || !window.AgriApp.openModalHtml) {
      const k = prompt('Enter optional Google Gemini API Key (stored locally in your browser only) or leave blank to use built-in IAGMAIF Multi-Agent Engine:', existing);
      if (k !== null) {
        try {
          if (k.trim()) localStorage.setItem('agrimatch_gemini_api_key', k.trim());
          else localStorage.removeItem('agrimatch_gemini_api_key');
        } catch (e) {}
      }
      return;
    }
    window.AgriApp.openModalHtml(`
      <div style="max-width:460px;margin:0 auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <div>
            <h2 style="font-size:1.05rem;font-weight:900;margin:0;background:linear-gradient(135deg,#15803D,#0284C7);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">AgriBee AI Engine Settings</h2>
            <div style="font-size:0.72rem;color:var(--text-muted);">Hybrid IAGMAIF Multi-Agent Tool Engine + Optional Gemini 2.5 Flash</div>
          </div>
          <button class="btn-icon" style="width:28px;height:28px;" onclick="window.AgriApp.closeModal()">✕</button>
        </div>
        <div style="background:var(--bg-tint);border:1px solid var(--border-color);border-radius:10px;padding:10px 12px;font-size:0.74rem;color:var(--text-secondary);line-height:1.45;margin-bottom:12px;">
          <b>Built-in Multi-Agent Engine:</b> Active 24/7 with live Marketplace, Inventory, GIS, Order, Weather &amp; News tool execution.<br/>
          <b>Optional Google Gemini 2.5 Flash:</b> Paste a Gemini API key below (saved <i>only</i> in this browser's localStorage) to power natural generative reasoning on top of AgriBee's live tools.
        </div>
        <div class="form-group" style="margin-bottom:12px;">
          <label style="font-size:0.76rem;font-weight:800;">Google Gemini API Key ${masked ? `(Active: ${masked})` : '(Optional)'}</label>
          <input id="agribeeGeminiKeyInp" type="password" class="form-control" placeholder="AIza..." value="${escapeHtml(existing)}" autocomplete="off" />
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;">
          ${existing ? `<button type="button" class="btn btn-outline" style="color:#DC2626;" onclick="window.AgriBeeAI.saveGeminiKey('')">Disconnect</button>` : ''}
          <button type="button" class="btn btn-outline" onclick="window.AgriApp.closeModal()">Close</button>
          <button type="button" class="btn btn-primary" onclick="window.AgriBeeAI.saveGeminiKey(document.getElementById('agribeeGeminiKeyInp').value)">Save Engine</button>
        </div>
      </div>
    `);
  }

  function saveGeminiKey(rawKey) {
    const clean = String(rawKey || '').trim();
    try {
      if (clean) localStorage.setItem('agrimatch_gemini_api_key', clean);
      else localStorage.removeItem('agrimatch_gemini_api_key');
    } catch (e) {}
    if (window.AgriApp && window.AgriApp.closeModal) window.AgriApp.closeModal();
    if (window.AgriApp && window.AgriApp.showToast) {
      window.AgriApp.showToast(clean ? 'Gemini 2.5 Flash Live Brain connected to AgriBee Multi-Agent AI!' : 'Switched to Built-in IAGMAIF Multi-Agent Engine.');
    }
  }

  async function callGeminiLiveBrain(userText, liveCtx, toolOutputs, lang) {
    const apiKey = getSavedGeminiKey();
    if (!apiKey) return '';
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      const sysPrompt = `You are AgriBee AI, the autonomous Multi-Agent AI Assistant of AgriMatch NV in Nueva Vizcaya, Philippines. Reply concisely (2-5 sentences or crisp bullet points) in ${lang === 'tl' ? 'Tagalog/Taglish' : (lang === 'il' ? 'Ilocano' : 'English')}. Ground every figure in the REAL EXECUTED TOOL OUTPUTS below and never invent fake listings.\n`
        + `ACTIVE USER: ${liveCtx.user.name} (${liveCtx.user.role}, ${liveCtx.user.town})\n`
        + `TOOL OUTPUTS:\n${JSON.stringify(toolOutputs).slice(0, 3500)}`;
      const contents = [
        ...chatHistory.slice(-6).map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
        { role: 'user', parts: [{ text: userText }] }
      ];
      const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctrl.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sysPrompt }] },
          contents,
          generationConfig: { temperature: 0.45, maxOutputTokens: 450 }
        })
      });
      clearTimeout(timer);
      if (resp.ok) {
        const data = await resp.json();
        const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
        const txt = Array.isArray(parts) ? parts.map((p) => p.text || '').join('').trim() : '';
        if (txt) return txt;
      }
    } catch (e) {}
    return '';
  }

  function synthesizeGroundedAgentReply(text, entities, tools, lang) {
    const isTl = lang === 'tl';
    const isIl = lang === 'il';
    const st = window.AgriStore.state;
    const u = st.currentUser;
    const q = entities.q;
    const lines = [];
    const cardsHtml = [];

    // 1. Autonomous Action executed
    if (tools.action) {
      lines.push(isTl
        ? `**Executed Action:** ${tools.action.action} — ginawa ko na agad ito para sa iyo!`
        : `**Executed Action:** ${tools.action.action} — done automatically!`);
    }

    // 2. Inventory & Orders Audit
    if (tools.inventory) {
      const inv = tools.inventory;
      if (!inv.loggedIn) {
        lines.push(isTl
          ? `Mag-log in muna para ma-audit ko ang personal mong **Inventory, Live Graphs, at Orders**.`
          : `Please log in first so I can audit your live **Inventory, Graphs, and Orders**.`);
      } else {
        lines.push(isTl
          ? `**Live Account Audit (${inv.user.name} · ${inv.user.role}):** May **${inv.activeLots} aktibong paninda** (**${inv.totalKg.toLocaleString()} kg**, nagkakahalaga ng **₱${inv.totalVal.toLocaleString()}**), **₱${inv.confirmedRev.toLocaleString()} confirmed revenue**, at **${inv.pendingReqs} pending order request(s)**.`
          : `**Live Account Audit (${inv.user.name} · ${inv.user.role}):** You have **${inv.activeLots} active lots** (**${inv.totalKg.toLocaleString()} kg** valued at **₱${inv.totalVal.toLocaleString()}**), **₱${inv.confirmedRev.toLocaleString()} confirmed revenue**, and **${inv.pendingReqs} pending order request(s)**.`);
        if (inv.lowStockLots.length > 0) {
          lines.push(isTl
            ? `- **Low Stock Alert:** ${inv.lowStockLots.map((c) => `${c.title} (${c.stockKg} kg)`).join(', ')} — mag-restock o i-update sa Inventory (auto-delete kapag nag-0 kg).`
            : `- **Low Stock Alert:** ${inv.lowStockLots.map((c) => `${c.title} (${c.stockKg} kg)`).join(', ')} — consider restocking or updating stock (auto-deletes at 0 kg).`);
        } else if (inv.activeLots === 0 && inv.user.role !== 'Buyer') {
          lines.push(isTl
            ? `- **Agent Recommendation:** Wala ka pang naka-post na commodity lot ngayon. Mag-upload gamit ang **+ Post Commodity** para lumabas agad sa Marketplace at Live Graphs.`
            : `- **Agent Recommendation:** You have 0 active lots right now. Tap **+ Post Commodity** to list fresh harvest and activate your live analytics graphs.`);
        }
      }
    }

    // 3. Profit & NVAT Benchmark Calculator
    if (tools.profit) {
      const p = tools.profit;
      const cmp = p.diff >= 0 ? `+₱${p.diff.toLocaleString()} vs NVAT` : `-₱${Math.abs(p.diff).toLocaleString()} below NVAT (competitive!)`;
      lines.push(isTl
        ? `**Profit & NVAT Calculator (${p.qtyKg.toLocaleString()} kg @ ₱${p.unitPrice}/kg):**\n- Gross Sales: **₱${p.gross.toLocaleString()}** (${cmp} @ ₱${p.nvatPrice}/kg)\n- Est. Logistics (~₱2.50/kg): **₱${p.transportEst.toLocaleString()}** → **Est. Net Take-Home: ₱${p.netEst.toLocaleString()}**`
        : `**Profit & NVAT Calculator (${p.qtyKg.toLocaleString()} kg @ ₱${p.unitPrice}/kg):**\n- Gross Sales: **₱${p.gross.toLocaleString()}** (${cmp} @ ₱${p.nvatPrice}/kg)\n- Est. Logistics (~₱2.50/kg): **₱${p.transportEst.toLocaleString()}** → **Est. Net Take-Home: ₱${p.netEst.toLocaleString()}**`);
    }

    // 4. Live Marketplace Search & Visual Match Cards
    if (tools.market) {
      const m = tools.market;
      if (m.topLots.length > 0) {
        const best = m.topLots[0];
        lines.push(isTl
          ? `**Marketplace Scan (${m.totalMatches} live matches, ${m.totalStockKg.toLocaleString()} kg total):** Pinakamagandang match ang **${best.title}** ni **${best.sellerName}** (${best.town}, ${best._distKm} km) sa **₱${best.priceKg}/kg** (${Number(best.stockKg).toLocaleString()} kg avail; avg market ₱${m.avgPriceKg}/kg).`
          : (isIl
            ? `**Marketplace Scan (${m.totalMatches} a live matches):** Kangrunaan a match ti **${best.title}** ni **${best.sellerName}** (${best.town}, ${best._distKm} km) iti **₱${best.priceKg}/kg** (${Number(best.stockKg).toLocaleString()} kg).`
            : `**Marketplace Scan (${m.totalMatches} live matches, ${m.totalStockKg.toLocaleString()} kg total):** Best match is **${best.title}** by **${best.sellerName}** (${best.town}, ${best._distKm} km) at **₱${best.priceKg}/kg** (${Number(best.stockKg).toLocaleString()} kg available; avg ₱${m.avgPriceKg}/kg).`));

        cardsHtml.push(`
          <div class="agribee-live-cards">
            ${m.topLots.map((lot) => `
              <div class="agribee-mini-lot" onclick="window.AgriApp.goToMarketplaceCrop('${lot.id}');window.AgriBeeAI.toggleDrawer(false);">
                <img src="${lot.img || 'assets/img/crops/crop_000.jpg'}" alt="" />
                <div style="min-width:0;flex:1;">
                  <div style="font-weight:800;font-size:0.75rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(lot.title)}</div>
                  <div style="font-size:0.66rem;color:var(--text-muted);">${escapeHtml(lot.sellerName)} &bull; ${escapeHtml(lot.town)} (${lot._distKm} km)</div>
                </div>
                <div style="text-align:right;flex-shrink:0;">
                  <div style="font-weight:900;font-size:0.78rem;color:#15803D;">₱${lot.priceKg}/kg</div>
                  <div style="font-size:0.63rem;color:var(--text-muted);">${Number(lot.stockKg).toLocaleString()} kg</div>
                </div>
              </div>
            `).join('')}
          </div>
        `);
      } else {
        lines.push(isTl
          ? `Walang eksaktong in-stock match para sa "${m.query.crop}" sa ngayon. Puwede mong tingnan ang lahat ng **${(st.crops || []).length} aktibong paninda** sa Marketplace.`
          : `No exact in-stock match for "${m.query.crop}" right now. Browse all **${(st.crops || []).length} live listings** in Marketplace.`);
      }
    }

    // 5. Live Open-Meteo GPS Weather & Farming Advisory
    if (tools.weather) {
      const w = tools.weather;
      lines.push(isTl
        ? `**Live GPS Weather — ${w.town} (${w.elev}m ASL):** **${w.tempC}°C** (feels like ${w.feelsC}°C), Humidity **${w.humidity}%**, Wind **${w.windKph} km/h**, Rain chance **${w.rainProb}%** (${w.isLive ? 'Open-Meteo Live' : 'Cached'}).\n- **Farming Advice:** ${w.advisory}\n- **NVAT Corridor:** ~${w.driveMins} mins biyahe papuntang Bambang.`
        : `**Live GPS Weather — ${w.town} (${w.elev}m ASL):** **${w.tempC}°C** (feels ${w.feelsC}°C), Humidity **${w.humidity}%**, Wind **${w.windKph} km/h**, Rain chance **${w.rainProb}%** (${w.isLive ? 'Open-Meteo Live' : 'Cached'}).\n- **Agronomy Advisory:** ${w.advisory}\n- **NVAT Corridor:** ~${w.driveMins} mins transit to Bambang.`);
    }

    // 6. Live Orders & Tracking
    if (tools.orders) {
      const o = tools.orders;
      lines.push(isTl
        ? `**Live Order Tracker:** May **${o.total} orders** (**${o.pendingCount} Requesting/Pending**, **${o.transitCount} Active/In Transit**, **${o.completedCount} Completed**). ${o.latest ? `Pinakabago: **#${o.latest.id}** (${o.latest.commodity || o.latest.cropTitle}, ₱${Number(o.latest.total || o.latest.totalAmount || 0).toLocaleString()} — **${o.latest.status}**).` : ''}`
        : `**Live Order Tracker:** **${o.total} tracked orders** (**${o.pendingCount} Requesting**, **${o.transitCount} Active/In Transit**, **${o.completedCount} Completed**). ${o.latest ? `Latest: **#${o.latest.id}** (${o.latest.commodity || o.latest.cropTitle}, ₱${Number(o.latest.total || o.latest.totalAmount || 0).toLocaleString()} — **${o.latest.status}**).` : ''}`);
    }

    // 7. Live Website Agriculture News
    if (tools.news && tools.news.top3.length > 0) {
      lines.push(isTl
        ? `**Pinakabagong Live Agriculture News (${tools.news.count} articles mula sa websites):**\n` + tools.news.top3.map((n) => `- **${n.sourceTag}:** ${n.headline} (${n.date})`).join('\n')
        : `**Latest Live Website Agriculture News (${tools.news.count} articles):**\n` + tools.news.top3.map((n) => `- **${n.sourceTag}:** ${n.headline} (${n.date})`).join('\n'));
    }

    // 8. Agronomic / Crop Planning / Pest / Soil / Farming Advice
    if (/plant|tanim|harvest|ani|fertilizer|abono|pest|peste|soil|lupa|season|panahon ng|recommend|plano|plan|strategy|tips|grow|cultivat/.test(q)) {
      const townName = entities.muniObj ? entities.muniObj.name : (u && u.town ? u.town : 'Nueva Vizcaya');
      const isHighland = /kayapa|ambaguio|santa fe|kasibu/i.test(townName);
      lines.push(isTl
        ? `**Agronomy & Harvest Plan (${townName} — ${isHighland ? 'Highland Zone' : 'Valley/Lowland Zone'}):**\n- **Best Crops:** ${isHighland ? 'Scorpio Cabbage, Chantenay Carrots, Granola Potatoes, Satsuma Citrus, Bell Pepper' : 'Red Creole Onion, Satsuki Tomato, NSIC Palay, Hybrid Yellow Corn, Eggplant & Squash'}\n- **Pre-Harvest & Pricing:** I-schedule ang pag-ani nang 5–7 AM para presko; ikumpara muna sa NVAT Bambang benchmark at gamitin ang Cooperative consolidation para bawas-gastos sa biyahe.`
        : `**Agronomy & Harvest Plan (${townName} — ${isHighland ? 'Highland Zone' : 'Valley/Lowland Zone'}):**\n- **Recommended Crops:** ${isHighland ? 'Scorpio Cabbage, Chantenay Carrots, Granola Potatoes, Satsuma Citrus, Bell Pepper' : 'Red Creole Onion, Satsuki Tomato, NSIC Palay, Hybrid Yellow Corn, Eggplant & Squash'}\n- **Post-Harvest Strategy:** Harvest early (5–7 AM), grade into Class A crates, benchmark farmgate pricing against live NVAT Bambang rates, and pool truck loads via local Cooperatives.`);
    }

    // 9. Stakeholder / Account Match
    if (entities.matchedUser && !tools.action) {
      const s = entities.matchedUser;
      const sCrops = (st.crops || []).filter((c) => c.sellerId === s.id && Number(c.stockKg || 0) > 0);
      lines.push(isTl
        ? `**Account Found:** **${s.name}** (${s.role}, ${s.town}, Nueva Vizcaya) — may **${sCrops.length} aktibong paninda**. Pindutin ang button sa ibaba para buksan ang kanyang Profile o mag-PM.`
        : `**Account Found:** **${s.name}** (${s.role}, ${s.town}, Nueva Vizcaya) — **${sCrops.length} active listings**. Tap below to open their Profile or start a Direct PM.`);
    }

    // 10. Friendly Conversational / Capability Overview Fallback
    if (lines.length === 0) {
      const cropCount = (st.crops || []).filter((c) => Number(c.stockKg || 0) > 0).length;
      const userCount = (st.stakeholders || []).length;
      lines.push(isTl
        ? `Kumusta${u ? ' **' + u.name + '**' : ''}! Ako si **AgriBee Multi-Agent AI** (5 IAGMAIF Agents active). Real-time kong nache-check ang **${cropCount} paninda** at **${userCount} accounts** sa Nueva Vizcaya.\n- Subukan: *"Pinakamurang cabbage sa Kayapa"*, *"I-audit ang inventory ko"*, *"Magkano kita ng 500kg tomatoes @ 48/kg?"*, *"Weather sa Kasibu"*, o *"Buksan ang GIS map"*!`
        : `Hello${u ? ' **' + u.name + '**' : ''}! I'm **AgriBee Multi-Agent AI** with 5 active IAGMAIF agents connected live to **${cropCount} commodities** and **${userCount} accounts** across Nueva Vizcaya.\n- Try asking: *"Cheapest cabbage in Kayapa"*, *"Audit my inventory"*, *"Profit for 500kg tomatoes @ 48/kg"*, *"Live weather in Kasibu"*, or command me: *"Open GIS map"*!`);
    }

    return { text: lines.join('\n\n'), extraHtml: cardsHtml.join('') };
  }

  function buildLiveAgriContext() {
    const st = (window.AgriStore && window.AgriStore.state) ? window.AgriStore.state : {};
    const u = st.currentUser || {};
    const allCrops = (st.crops || []).filter((c) => Number(c.stockKg || 0) > 0);
    const prices = (st.nvatPrices || []).slice(0, 10).map((p) => `${p.name}: ₱${p.price}/kg (${p.change || '0'})`).join(', ');
    const cheapestCrops = allCrops.slice().sort((a, b) => (Number(a.priceKg) || 999) - (Number(b.priceKg) || 999)).slice(0, 8)
      .map((c) => `${c.title || c.name} by ${c.sellerName} (${c.town}) @ ₱${c.priceKg}/kg (${c.stockKg}kg)`).join('; ');
    const myOrders = u.id ? (st.orders || []).filter((o) => o && (o.buyerId === u.id || o.sellerId === u.id)) : [];
    const ordersSummary = myOrders.slice(0, 5).map((o) => `#${o.id} ${o.commodity || o.cropTitle || 'Order'} ${o.qtyKg || 0}kg ₱${o.total || 0} [${o.status}]`).join('; ');
    const myCrops = u.id ? allCrops.filter((c) => c.sellerId === u.id) : [];
    const myStockKg = myCrops.reduce((a, c) => a + (Number(c.stockKg) || 0), 0);
    const myStockVal = myCrops.reduce((a, c) => a + ((Number(c.stockKg) || 0) * (Number(c.priceKg) || 0)), 0);
    return {
      user: { id: u.id || '', name: u.name || 'Guest', role: u.role || 'Visitor', town: u.town || 'Nueva Vizcaya' },
      totals: { crops: allCrops.length, users: (st.stakeholders || []).length, coops: (st.cooperatives || []).length, myOrders: myOrders.length, myLots: myCrops.length, myStockKg, myStockVal },
      pricesSummary: prices,
      cropsSummary: cheapestCrops,
      ordersSummary
    };
  }

  function detectSmartActions(text, replyText, entities) {
    const q = (String(text || '') + ' ' + String(replyText || '')).toLowerCase();
    const st = (window.AgriStore && window.AgriStore.state) ? window.AgriStore.state : {};
    const u = st.currentUser;
    const acts = [];
    const seen = new Set();
    const pushAct = (label, fn) => {
      if (!seen.has(label) && acts.length < 4) {
        seen.add(label);
        acts.push({ label, fn });
      }
    };

    if (entities && entities.matchedUser && (!u || entities.matchedUser.id !== u.id)) {
      const sn = String(entities.matchedUser.name).replace(/'/g, "\\'");
      pushAct(`Open ${entities.matchedUser.name.split(' ')[0]}'s Profile →`, `window.AgriApp.openUserProfilePage('${entities.matchedUser.id}','${sn}');window.AgriBeeAI.toggleDrawer(false);`);
      if (u) pushAct(`PM ${entities.matchedUser.name.split(' ')[0]} →`, `window.AgriApp.createDirectChat('${entities.matchedUser.id}');window.AgriBeeAI.toggleDrawer(false);`);
    }

    if (entities && entities.cropKw) {
      const syn = CROP_SYNONYMS.find((s) => s.kw === entities.cropKw);
      const terms = syn ? syn.terms : [entities.cropKw];
      const best = (st.crops || []).filter((c) => Number(c.stockKg || 0) > 0 && terms.some((t) => (`${c.title || ''} ${c.category || ''}`).toLowerCase().includes(t)))
        .sort((a, b) => (Number(a.priceKg) || 999) - (Number(b.priceKg) || 999))[0];
      if (best) {
        pushAct(`Open ${String(best.title).slice(0, 16)} (₱${best.priceKg}/kg) →`, `window.AgriApp.goToMarketplaceCrop('${best.id}');window.AgriBeeAI.toggleDrawer(false);`);
      }
    }

    if (/order|deliver|track|bayad|tawad|escrow|chat|message|pm|receipt|resibo/.test(q)) {
      const myOrd = u ? (st.orders || []).find((o) => o && (o.buyerId === u.id || o.sellerId === u.id)) : null;
      if (myOrd) {
        pushAct(`Track #${myOrd.id} Live Map →`, `window.AgriApp.openOrderTracker('${myOrd.id}');window.AgriBeeAI.toggleDrawer(false);`);
      } else {
        pushAct('Open Messages & Orders →', "window.AgriApp.switchWorkspaceTab('messages-orders');window.AgriBeeAI.toggleDrawer(false);");
      }
    }

    if (/inventory|stock|imbentaryo|audit|revenue|sales|kita|stats|analytics|post.*commodit/.test(q)) {
      if (u && (u.role === 'Government' || u.role === 'Admin')) {
        pushAct('Open Supply Analytics →', "window.AgriApp.switchWorkspaceTab('supply');window.AgriBeeAI.toggleDrawer(false);");
      } else if (u && u.role !== 'Buyer') {
        pushAct('Open My Inventory →', "window.AgriApp.switchWorkspaceTab('inventory');window.AgriBeeAI.toggleDrawer(false);");
        pushAct('+ Post Commodity →', "window.AgriApp.openAddCropModal();window.AgriBeeAI.toggleDrawer(false);");
      }
    }

    if (/map|gis|pin|location|route|ruta|bambang|kayapa|bayombong|solano|aritao|kasibu|nearest|supplier/.test(q)) {
      pushAct('Open GIS Pinpoint Map →', "window.AgriApp.openMarketplaceMapView('map');window.AgriBeeAI.toggleDrawer(false);");
    }

    if (/weather|panahon|ulan|rain|bagyo|typhoon|heat|pagasa|news|balita/.test(q)) {
      pushAct('Open Live Weather & News →', "window.AgriApp.switchWorkspaceTab('community');window.AgriBeeAI.toggleDrawer(false);");
    }

    if (acts.length === 0) {
      pushAct('Open Marketplace →', "window.AgriApp.switchWorkspaceTab('market');window.AgriBeeAI.toggleDrawer(false);");
      pushAct('Open GIS Map →', "window.AgriApp.openMarketplaceMapView('map');window.AgriBeeAI.toggleDrawer(false);");
    }
    return acts;
  }

  function formatAiHtml(md) {
    return escapeHtml(md)
      .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
      .replace(/\*(.*?)\*/g, '<i>$1</i>')
      .replace(/\n- /g, '<br>&bull; ')
      .replace(/\n\* /g, '<br>&bull; ')
      .replace(/\n/g, '<br>');
  }

  function setHeaderBeeTalking(active) {
    const hdr = document.getElementById('agribeeHeaderMascot');
    if (hdr) hdr.classList.toggle('bee-talking', !!active);
  }

  async function sendChatMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;
    const box = document.getElementById('agribeeChatMessages');
    const input = document.getElementById('agribeeChatInput');
    if (input) input.value = '';
    if (!box) return;

    const t0 = performance.now();
    window.AgriAudio.playTap();
    setHeaderBeeTalking(true);
    box.insertAdjacentHTML('beforeend', `<div class="chat-bubble user">${escapeHtml(text)}</div>`);

    const typingId = 'beeTyping_' + Date.now();
    box.insertAdjacentHTML('beforeend', `
      <div id="${typingId}" class="agribee-ai-card animate-fade-up" style="opacity:0.95;">
        <div class="agribee-ai-card-head"><span class="agribee-grad-label">AgriBee Multi-Agent Planner</span></div>
        <div class="agribee-ai-card-body" style="font-size:0.76rem;color:var(--text-secondary);">Planning &amp; executing live AgriMatch NV agent tools...</div>
      </div>
    `);
    box.scrollTop = box.scrollHeight;

    const lang = detectPromptLang(text);
    const entities = extractEntities(text);
    const q = entities.q;
    const toolTrace = [];
    const toolOutputs = {};

    // STEP 1: Autonomous Action Execution (if user issued a command)
    const actionRes = toolExecuteAutonomousAction(entities);
    if (actionRes) {
      toolOutputs.action = actionRes;
      toolTrace.push(`Action Executor → ${actionRes.action}`);
    }

    // STEP 2: Dispatch Specialized Multi-Agent Tools based on Planner Intent
    const wantsMarket = Boolean(entities.cropKw || /price|presyo|presio|magkano|cheap|mura|market|pamilihan|buy|bili|supplier|suplayer|supply|commodity|pananim|paninda|nvat|budget|badyet/.test(q));
    const wantsInventory = /inventory|imbentaryo|audit|my stock|low stock|my summary|live summary|kita|revenue|sales|paninda ko|stock ko|my lots/.test(q);
    const wantsOrders = /order|purchase|track|deliver|status|receipt|resibo|tawad|escrow|my summary|live summary/.test(q);
    const wantsWeather = /weather|panahon|panawen|ulan|rain|bagyo|typhoon|heat|pagasa|temp|wind|forecast/.test(q);
    const wantsProfit = Boolean(entities.qtyKg > 0 || entities.budget > 0 || /profit|kita|kalkula|calculate|margin|earnings|net/.test(q));
    const wantsNews = /news|balita|headline|update|da region|gma/.test(q);

    if (wantsMarket) {
      toolOutputs.market = toolSearchMarketplace(entities);
      toolTrace.push(`Market Agent → search_marketplace(${toolOutputs.market.query.crop}, ${toolOutputs.market.query.town}) ⇒ ${toolOutputs.market.totalMatches} lots`);
    }
    if (wantsProfit) {
      toolOutputs.profit = toolCalculateProfit(entities, toolOutputs.market);
      toolTrace.push(`Market Agent → calculate_profit(${toolOutputs.profit.qtyKg}kg @ ₱${toolOutputs.profit.unitPrice}/kg) ⇒ ₱${toolOutputs.profit.gross.toLocaleString()}`);
    }
    if (wantsInventory) {
      toolOutputs.inventory = toolAuditInventory();
      toolTrace.push(`Inventory Agent → audit_producer_inventory() ⇒ ${toolOutputs.inventory.activeLots || 0} lots`);
    }
    if (wantsOrders) {
      toolOutputs.orders = toolInspectOrders();
      toolTrace.push(`Order Agent → inspect_live_orders() ⇒ ${toolOutputs.orders.total} orders`);
    }
    if (wantsWeather) {
      toolOutputs.weather = await toolFetchLiveWeather(entities.muniObj);
      toolTrace.push(`Climate Agent → fetch_live_gps_weather(${toolOutputs.weather.town}) ⇒ ${toolOutputs.weather.tempC}°C`);
    }
    if (wantsNews) {
      toolOutputs.news = toolSummarizeNews();
      toolTrace.push(`News Agent → summarize_live_agri_news() ⇒ ${toolOutputs.news.count} articles`);
    }

    // STEP 3: Optional Live Gemini 2.5 Flash Reasoning OR Instant Tool-Grounded Synthesis
    const liveCtx = buildLiveAgriContext();
    let replyText = '';
    let extraHtml = '';
    let engineBadge = 'IAGMAIF Multi-Agent AI';

    const grounded = synthesizeGroundedAgentReply(text, entities, toolOutputs, lang);
    extraHtml = grounded.extraHtml || '';

    const geminiText = await callGeminiLiveBrain(text, liveCtx, toolOutputs, lang);
    if (geminiText) {
      replyText = geminiText;
      engineBadge = 'AgriBee × Gemini 2.5 Flash';
    } else {
      replyText = grounded.text;
      const activeAgents = [...new Set(Object.values(toolOutputs).map((x) => x && x.agent).filter(Boolean))];
      if (activeAgents.length > 0) engineBadge = activeAgents.slice(0, 2).join(' + ');
    }

    const actions = detectSmartActions(text, replyText, entities);
    const elapsedMs = Math.max(12, Math.round(performance.now() - t0));

    chatHistory.push({ role: 'user', content: text });
    chatHistory.push({ role: 'assistant', content: replyText });
    if (chatHistory.length > 16) chatHistory.splice(0, chatHistory.length - 16);

    const typingEl = document.getElementById(typingId);
    if (typingEl) typingEl.remove();

    window.AgriAudio.playAgriBee();
    const cleanForSpeech = replyText.replace(/\*\*/g, '').replace(/[#*_`]/g, '');
    const traceHtml = toolTrace.length > 0 ? `
      <details class="agribee-trace-box">
        <summary>Agent Execution Plan (${toolTrace.length} ${toolTrace.length === 1 ? 'tool' : 'tools'} &bull; ${elapsedMs}ms)</summary>
        <div class="agribee-trace-list">
          ${toolTrace.map((step, i) => `<div class="agribee-trace-step"><span>${i + 1}.</span> <code>${escapeHtml(step)}</code></div>`).join('')}
        </div>
      </details>
    ` : '';
    const actionsHtml = (actions && actions.length)
      ? `<div class="agribee-action-row">${actions.map((a) => `<button type="button" class="agribee-nav-pill" onclick="${a.fn}">${a.label}</button>`).join('')}</div>`
      : '';
    const msgHtml = `
      <div class="agribee-ai-card animate-fade-up">
        <div class="agribee-ai-card-head">
          <span class="agribee-grad-label">${escapeHtml(engineBadge)}</span>
          <button class="speak-chip" type="button" onclick="window.AgriAudio.speak(${JSON.stringify(cleanForSpeech).replace(/"/g, '&quot;')}, true)" title="Listen">Listen</button>
        </div>
        ${traceHtml}
        <div class="agribee-ai-card-body">${formatAiHtml(replyText)}</div>
        ${extraHtml}
        ${actionsHtml}
      </div>`;
    box.insertAdjacentHTML('beforeend', msgHtml);
    box.scrollTop = box.scrollHeight;

    setTimeout(() => setHeaderBeeTalking(false), 2600);
    if (beeVoiceAuto || window.AgriAudio.isTalkbackOn()) {
      window.AgriAudio.speak(cleanForSpeech, true);
    }
  }

  /* ========================================================================
     CONSCIOUS ANIMATED AGRIBEE INTRO OVERLAY + FLY-TO-HIVE ANIMATION
     - Floats cleanly on top with ZERO dark/blurred background
     - Blinking eyes, animated talking mouth, fluttering wings, autonomous drift
     - Flies smoothly into bottom-right .agribee-fab hive on completion/skip
     ======================================================================== */
  function getConsciousBeeSvg(size = 112, talking = true) {
    return `<svg class="agribee-conscious-svg ${talking ? 'bee-talking' : ''}" width="${size}" height="${size}" viewBox="0 0 110 110" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <radialGradient id="beeGlowGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#4ADE80" stop-opacity="0.38"/>
          <stop offset="100%" stop-color="#4ADE80" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="beeBodyGrad" x1="25" y1="26" x2="85" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FEF08A"/>
          <stop offset="55%" stop-color="#FACC15"/>
          <stop offset="100%" stop-color="#EAB308"/>
        </linearGradient>
      </defs>
      <circle cx="55" cy="56" r="48" fill="url(#beeGlowGrad)"/>
      <g class="bee-wing-l-wrap"><ellipse class="bee-wing-l" cx="27" cy="40" rx="20" ry="12" fill="#E0F7FA" fill-opacity="0.92" stroke="#38BDF8" stroke-width="2"/></g>
      <g class="bee-wing-r-wrap"><ellipse class="bee-wing-r" cx="83" cy="40" rx="20" ry="12" fill="#E0F7FA" fill-opacity="0.92" stroke="#38BDF8" stroke-width="2"/></g>
      <path d="M46 27 Q39 14 32 16" stroke="#14532D" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="31" cy="16" r="4.5" fill="#4ADE80" stroke="#14532D" stroke-width="1.6"/>
      <path d="M64 27 Q71 14 78 16" stroke="#14532D" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="79" cy="16" r="4.5" fill="#4ADE80" stroke="#14532D" stroke-width="1.6"/>
      <ellipse cx="55" cy="58" rx="28" ry="29" fill="url(#beeBodyGrad)" stroke="#14532D" stroke-width="3.4"/>
      <path d="M30 35 Q55 18 80 35 Z" fill="#15803D" stroke="#14532D" stroke-width="2.6"/>
      <ellipse cx="55" cy="24" rx="7" ry="3.2" fill="#86EFAC"/>
      <g class="bee-blinking-eyes">
        <circle cx="44" cy="48" r="4.8" fill="#14532D"/>
        <circle cx="42.5" cy="46.2" r="1.7" fill="#FFFFFF"/>
        <circle cx="66" cy="48" r="4.8" fill="#14532D"/>
        <circle cx="64.5" cy="46.2" r="1.7" fill="#FFFFFF"/>
      </g>
      <ellipse cx="36" cy="54" rx="4.5" ry="2.4" fill="#FB7185" fill-opacity="0.72"/>
      <ellipse cx="74" cy="54" rx="4.5" ry="2.4" fill="#FB7185" fill-opacity="0.72"/>
      <ellipse class="bee-talk-mouth" cx="55" cy="56" rx="5.2" ry="3.4" fill="#14532D"/>
      <path d="M29 65 Q55 71 81 65" stroke="#14532D" stroke-width="6.2" stroke-linecap="round"/>
      <path d="M34 76 Q55 81 76 76" stroke="#14532D" stroke-width="5.4" stroke-linecap="round"/>
      <path d="M51 87 L55 95 L59 87 Z" fill="#14532D"/>
    </svg>`;
  }

  function showConsciousIntroOverlay(force = false) {
    try {
      if (!force && localStorage.getItem('agrimatch_agribee_intro_done') === '1') return;
    } catch (e) {}
    const existing = document.getElementById('agribeeConsciousIntro');
    if (existing) existing.remove();

    const lang = (window.AgriI18n && window.AgriI18n.getLang) ? window.AgriI18n.getLang() : 'en';
    const isTl = lang === 'tl';
    const wrap = document.createElement('div');
    wrap.id = 'agribeeConsciousIntro';
    wrap.className = 'agribee-intro-overlay';
    wrap.innerHTML = `
      <div class="agribee-intro-stage">
        <div id="agribeeIntroFloater" class="agribee-intro-floater">
          ${getConsciousBeeSvg(120, true)}
        </div>
        <div class="agribee-intro-hud animate-fade-up">
          <div class="agribee-intro-eyebrow">AUTONOMOUS AI COMPANION</div>
          <h2 class="agribee-intro-title">${isTl ? 'Kumusta! Ako si AgriBee AI' : "Hi! I'm AgriBee AI"}</h2>
          <p class="agribee-intro-sub">${isTl ? 'Ako ang matalinong gabay mo sa AgriMatch NV. Magsimula na tayo, tara?' : "I'm the smart brain of AgriMatch NV. Let's start, shall we?"}</p>
          <div class="agribee-intro-actions">
            <button type="button" class="btn btn-primary" style="padding:10px 20px;border-radius:999px;font-size:0.84rem;font-weight:800;" onclick="window.AgriBeeAI.startGuidedTourFromIntro()">
              ${isTl ? 'Tara, Buksan ang Guide →' : "Let's Start Guide →"}
            </button>
            <button type="button" class="btn btn-outline" style="padding:10px 16px;border-radius:999px;font-size:0.82rem;font-weight:700;background:rgba(255,255,255,0.92);" onclick="window.AgriBeeAI.dismissIntroToHive(true)">
              ${isTl ? 'Laktawan' : 'Skip'}
            </button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
    if (window.AgriAudio && window.AgriAudio.playAgriBee) window.AgriAudio.playAgriBee();
  }

  function startGuidedTourFromIntro() {
    try { localStorage.setItem('agrimatch_agribee_intro_done', '1'); } catch (e) {}
    const el = document.getElementById('agribeeConsciousIntro');
    if (el) el.remove();
    if (window.AgriApp && window.AgriApp.openVideoGuideModal) {
      window.AgriApp.openVideoGuideModal(0);
    }
  }

  function animateAgriBeeFlyToHive(celebrateText) {
    try { localStorage.setItem('agrimatch_agribee_intro_done', '1'); } catch (e) {}
    const oldIntro = document.getElementById('agribeeConsciousIntro');
    if (oldIntro) oldIntro.remove();
    const oldFly = document.getElementById('agribeeFlyStage');
    if (oldFly) oldFly.remove();

    const flyer = document.createElement('div');
    flyer.id = 'agribeeFlyStage';
    flyer.className = 'agribee-fly-stage';
    flyer.innerHTML = `
      ${celebrateText ? `<div class="agribee-hooray-toast animate-fade-up"><span class="agribee-intro-title" style="font-size:1.35rem;">${escapeHtml(celebrateText)}</span></div>` : ''}
      <div id="agribeeFlyingActor" class="agribee-flying-actor">${getConsciousBeeSvg(104, true)}</div>
    `;
    document.body.appendChild(flyer);
    if (window.AgriAudio && window.AgriAudio.playOrder) window.AgriAudio.playOrder();

    setTimeout(() => {
      const actor = document.getElementById('agribeeFlyingActor');
      const fab = document.querySelector('.agribee-fab');
      if (actor && fab) {
        const fabRect = fab.getBoundingClientRect();
        const tx = (fabRect.left + fabRect.width / 2) - (window.innerWidth / 2);
        const ty = (fabRect.top + fabRect.height / 2) - (window.innerHeight / 2);
        actor.style.transition = 'transform 1.05s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease 0.78s';
        actor.style.transform = `translate(${tx}px, ${ty}px) scale(0.45) rotate(-14deg)`;
        actor.style.opacity = '0';
        setTimeout(() => {
          fab.classList.add('agribee-hive-pulse');
          setTimeout(() => fab.classList.remove('agribee-hive-pulse'), 1400);
        }, 900);
      }
      setTimeout(() => {
        if (flyer && flyer.parentNode) flyer.remove();
      }, 1550);
    }, celebrateText ? 1100 : 180);
  }

  function dismissIntroToHive(withWelcome) {
    animateAgriBeeFlyToHive(withWelcome ? 'Hooray! Welcome to AgriMatch NV!' : '');
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /* ========================================================================
     MOVING ANIMATION CANVAS FOR INLINE & MODAL VIDEO DEMONSTRATIONS
     ======================================================================== */
  let animFrameId = null;
  function startVideoCanvasAnimation(canvasId) {
    if (animFrameId) cancelAnimationFrame(animFrameId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let t = 0;

    function draw() {
      if (!document.body.contains(canvas)) return;
      const w = (canvas.width = canvas.clientWidth || 360);
      const h = (canvas.height = canvas.clientHeight || 200);
      t += 0.035;

      // Sky & Cordillera Highland Gradient
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#123822');
      grad.addColorStop(1, '#081B10');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Animated Sun / Radar Glow
      const sunX = w * 0.82;
      const sunY = h * 0.24;
      const pulse = 22 + Math.sin(t * 2) * 5;
      ctx.beginPath();
      ctx.arc(sunX, sunY, pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(195, 233, 86, 0.22)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sunX, sunY, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#C3E956';
      ctx.fill();

      // Rolling Nueva Vizcaya Mountains (Kayapa, Kasibu, Sierra Madre)
      ctx.fillStyle = '#1B4D2E';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.68);
      for (let x = 0; x <= w; x += 20) {
        const y = h * 0.62 + Math.sin(x * 0.018 + t * 0.4) * 14;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();

      // Foreground Valley & Highway Corridor to NVAT Bambang
      ctx.fillStyle = '#25633B';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.8);
      for (let x = 0; x <= w; x += 20) {
        const y = h * 0.78 + Math.cos(x * 0.022 + t * 0.6) * 8;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();

      // Animated Multi-Agent Data Nodes (Farmer -> NVAT -> Buyer)
      const nodes = [
        { x: w * 0.18, y: h * 0.65, label: 'Kayapa Farm' },
        { x: w * 0.50, y: h * 0.52, label: 'NVAT Bambang' },
        { x: w * 0.82, y: h * 0.64, label: 'Direct Buyer' }
      ];

      ctx.strokeStyle = 'rgba(145, 234, 175, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(nodes[0].x, nodes[0].y);
      ctx.lineTo(nodes[1].x, nodes[1].y);
      ctx.lineTo(nodes[2].x, nodes[2].y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving AI Packet along the line
      const prog = (t * 0.35) % 2;
      const seg = prog < 1 ? 0 : 1;
      const frac = prog % 1;
      const px = nodes[seg].x + (nodes[seg + 1].x - nodes[seg].x) * frac;
      const py = nodes[seg].y + (nodes[seg + 1].y - nodes[seg].y) * frac;
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#C3E956';
      ctx.fill();

      nodes.forEach((n) => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, 9, 0, Math.PI * 2);
        ctx.fillStyle = '#91EAAF';
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 10px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(n.label, n.x, n.y + 22);
      });

      // Flying Animated AgriBee in the center sky
      const beeX = w * 0.45 + Math.cos(t * 1.3) * 38;
      const beeY = h * 0.28 + Math.sin(t * 2.4) * 9;

      // Wings
      ctx.save();
      ctx.translate(beeX, beeY);
      const wingOffset = Math.sin(t * 18) * 5;
      ctx.fillStyle = 'rgba(224, 247, 250, 0.85)';
      ctx.beginPath();
      ctx.ellipse(-10, -8 + wingOffset * 0.3, 9, 5, -0.4, 0, Math.PI * 2);
      ctx.ellipse(10, -8 + wingOffset * 0.3, 9, 5, 0.4, 0, Math.PI * 2);
      ctx.fill();

      // Body
      ctx.fillStyle = '#FFD54F';
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#13331E';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Stripes
      ctx.strokeStyle = '#13331E';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-3, -8);
      ctx.lineTo(-3, 8);
      ctx.moveTo(4, -8);
      ctx.lineTo(4, 8);
      ctx.stroke();
      ctx.restore();

      animFrameId = requestAnimationFrame(draw);
    }
    draw();
  }

  return {
    getBeeSvg,
    getConsciousBeeSvg,
    showConsciousIntroOverlay,
    startGuidedTourFromIntro,
    animateAgriBeeFlyToHive,
    dismissIntroToHive,
    FULL_VIDEO_GUIDES,
    sendChatMessage,
    openGeminiKeyModal,
    saveGeminiKey,
    startVideoCanvasAnimation,
    toggleDrawer(forceState) {
      isOpen = forceState !== undefined ? Boolean(forceState) : !isOpen;
      const d = document.getElementById('agribeeDrawer');
      if (d) {
        if (isOpen) {
          d.classList.remove('home-only-hidden');
          d.classList.add('open');
          window.AgriAudio.playAgriBee();
          const inp = document.getElementById('agribeeChatInput');
          if (inp) setTimeout(() => inp.focus(), 150);
        } else {
          d.classList.remove('open');
        }
      }
      return isOpen;
    },
    toggleBeeVoice() {
      beeVoiceAuto = !beeVoiceAuto;
      window.AgriAudio.playAgriBee();
      if (beeVoiceAuto) {
        const greet = window.AgriI18n.t('agribeeGreet');
        window.AgriAudio.speak(greet, true);
      } else {
        window.AgriAudio.stopSpeech();
      }
      return beeVoiceAuto;
    },
    isBeeVoiceOn: () => beeVoiceAuto,
    getInlineSceneIdx: () => inlineSceneIdx,
    setInlineSceneIdx(idx) {
      inlineSceneIdx = (idx + 3) % 3;
      return inlineSceneIdx;
    },
    isInlinePlaying: () => inlinePlaying,
    toggleInlinePlay() {
      inlinePlaying = !inlinePlaying;
      return inlinePlaying;
    },
    getModalGuideIdx: () => modalGuideIdx,
    setModalGuideIdx(idx) {
      modalGuideIdx = Math.max(0, Math.min(FULL_VIDEO_GUIDES.length - 1, idx));
      return modalGuideIdx;
    }
  };
})();
