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

  /* Intelligent Multi-Agent Response Generator in EN, TL, IL */
  function generateAgentReply(query) {
    const q = String(query || '').toLowerCase();
    const lang = window.AgriI18n.getLang();
    const st = window.AgriStore.state;
    const prices = st.nvatPrices;
    const crops = st.crops;
    const orders = st.orders || [];
    const munis = window.AgriStore.MUNICIPALITIES;
    const u = st.currentUser;

    // 0. Live Order Status / My Purchases queries
    if (/order|purchase|track|to pay|to ship|to receive|to rate|receipt|resibo|deliver|status/.test(q)) {
      const pending = orders.filter((o) => o.status === 'Pending').length;
      const dispatched = orders.filter((o) => o.status === 'ORDER DISPATCHED').length;
      const completed = orders.filter((o) => o.status === 'COMPLETED').length;
      const latest = orders[0];
      return {
        agent: 'Order & Tracking Agent 🧾',
        text: u
          ? `Hi **${u.name}**! You currently have **${orders.length} tracked orders** (${pending} To Pay/Pending, ${dispatched} In Transit, ${completed} Completed). ${latest ? `Latest: **#${latest.id}** (${latest.commodity}, ₱${latest.total.toLocaleString()} — **${latest.status}**).` : ''}`
          : `There are **${orders.length} active tracked orders** on AgriMatch NV. Log in to view your personalized My Purchases tracker!`,
        actions: [
          { label: '🧾 Open Orders', fn: `window.AgriApp.switchWorkspaceTab('orders');window.AgriBeeAI.toggleDrawer(false);` },
          { label: '💬 Open Messenger', fn: `window.AgriApp.switchWorkspaceTab('messages');window.AgriBeeAI.toggleDrawer(false);` }
        ]
      };
    }

    // 1. Live Crop & eNVAT Price queries (searches all 180 commodities + NVAT board)
    const cropMatch = crops.find((c) => q.split(/\s+/).some((w) => w.length > 3 && c.title.toLowerCase().includes(w)));
    if (cropMatch || /price|presyo|presio|magkano|mano|cabbage|repolyo|repolio|onion|sibuyas|tomato|kamatis|citrus|mandarin|corn|mais|banana|saba|ginger|luya|potato|patatas|eggplant|talong|carrot|radish|sayote|chayote|mango|papaya|rice|palay/.test(q)) {
      let matched = prices[0];
      if (/onion|sibuyas/.test(q)) matched = prices[1];
      else if (/tomato|kamatis/.test(q)) matched = prices[2];
      else if (/citrus|mandarin|ponkan/.test(q)) matched = prices[3];
      else if (/ginger|luya/.test(q)) matched = prices[4];
      else if (/broccoli/.test(q)) matched = prices[5];
      else if (/potato|patatas/.test(q)) matched = prices[6];
      else if (/banana|saba/.test(q)) matched = prices[7];
      else if (/corn|mais/.test(q)) matched = prices[8];

      const liveNote = cropMatch
        ? `Live Marketplace Match: **${cropMatch.title}** from **${cropMatch.sellerName}** (${cropMatch.town}) — **${cropMatch.stockKg.toLocaleString()} kg** available at **₱${cropMatch.priceKg}/kg**.`
        : `eNVAT Bambang Benchmark: **${matched.name}** at **₱${matched.price}/kg** (${matched.status}, ${matched.change}) in ${matched.bay}.`;

      const searchTerm = cropMatch ? cropMatch.title.split(' ')[0] : '';
      const actions = [
        { label: '🏪 View in Market', fn: `window.AgriApp.setMarketSearch('${searchTerm}');window.AgriApp.switchWorkspaceTab('market');window.AgriBeeAI.toggleDrawer(false);` },
        { label: '📈 NVAT Prices', fn: `window.AgriApp.openNvatModal();` }
      ];

      if (lang === 'tl') {
        return { agent: 'Market Agent 📈', text: `Batay sa live na datos: ${liveNote} Mayroon tayong **${crops.length} beripikadong pananim** sa Pamilihan!`, actions };
      }
      if (lang === 'il') {
        return { agent: 'Market Agent 📈', text: `Maibatay iti live a datos: ${liveNote} Adda **${crops.length} a napatalgedan a mula** iti Tiendaan!`, actions };
      }
      return { agent: 'Market Agent 📈', text: `${liveNote} We currently have **${crops.length} verified crop listings** ready for direct ordering.`, actions };
    }

    // 2. Weather / Climate / Rain / Kayapa / PAGASA queries
    if (/weather|panahon|panawen|rain|ulan|tudo|agelleng|kayapa|bagyo|climate|pagasa|temp/.test(q)) {
      const m = munis.find((x) => q.includes(x.name.toLowerCase())) || munis[3];
      const actions = [{ label: `📍 Open ${m.name} on Map`, fn: `window.AgriApp.openMarketplaceMapView('map');window.AgriBeeAI.toggleDrawer(false);` }];
      if (lang === 'tl') {
        return {
          agent: 'Climate Agent ⛈️',
          text: `Ulat Panahon ng DOST-PAGASA para sa **${m.name} (${m.elev}m ASL)**: Kasalukuyang **${m.tempC}°C** (${m.condition}), Humidity **${m.humidity}%**, Hangin **${m.windKph} km/h**. Ligtas at bukas ang kalsada patungong NVAT Bambang (${m.nvatDriveMins} minuto).`,
          actions
        };
      }
      if (lang === 'il') {
        return {
          agent: 'Climate Agent ⛈️',
          text: `Report ti Panawen manipud DOST-PAGASA para iti **${m.name} (${m.elev}m ASL)**: Agdama a **${m.tempC}°C** (${m.condition}), Humidity **${m.humidity}%**, Angin **${m.windKph} km/h**. Natalged ti kalsada nga agturong NVAT Bambang (${m.nvatDriveMins} minutos).`,
          actions
        };
      }
      return {
        agent: 'Climate Agent ⛈️',
        text: `DOST-PAGASA Telemetry for **${m.name} (${m.elev}m ASL)**: Currently **${m.tempC}°C** (${m.condition}), Humidity **${m.humidity}%**, Wind **${m.windKph} km/h**. Highland-to-Bambang corridors are passable (~${m.nvatDriveMins} mins drive to NVAT).`,
        actions
      };
    }

    // 3. Nearest Suppliers / Smart Match queries
    if (/supplier|suplayer|farmer|magsasaka|mannalon|near|malapit|kaasitgan|match|buy|bili|gatang/.test(q)) {
      const top3 = crops.slice(0, 3).map((c) => `${c.title} (${c.stockKg} kg @ ₱${c.priceKg}/kg — ${c.town})`).join('; ');
      const actions = [{ label: '✨ Open Smart Match', fn: `window.AgriApp.switchWorkspaceTab('market');window.AgriBeeAI.toggleDrawer(false);` }];
      if (lang === 'tl') {
        return { agent: 'Supplier & Buyer Agent 🤝', text: `Narito ang mga nangungunang beripikadong suplayer: ${top3}. Buksan ang **Pamilihan** upang umorder!`, actions };
      }
      if (lang === 'il') {
        return { agent: 'Supplier & Buyer Agent 🤝', text: `Adtoy dagiti kangrunaan a suplayer: ${top3}. Luktan ti **Tiendaan** tapno ag-order!`, actions };
      }
      return { agent: 'Supplier & Buyer Agent 🤝', text: `Top Verified Suppliers across 246 accounts (100% RSBSA Verified): ${top3}. Open **Marketplace** to order directly and auto-send the receipt in Messenger!`, actions };
    }

    // 4. Route / Map / NVAT Bambang logistics queries
    if (/route|ruta|dalan|map|mapa|nvat|bambang|drive|logistics|truck|biyahe/.test(q)) {
      const actions = [{ label: '📍 Open GIS Farm Map', fn: `window.AgriApp.openMarketplaceMapView('map');window.AgriBeeAI.toggleDrawer(false);` }];
      return {
        agent: 'Logistics Agent 🚚',
        text: `Optimal Routes to **NVAT Bambang**: Bayombong (~20 mins, 11 km), Solano (~28 mins, 16 km), Aritao (~18 mins, 10 km), and Kayapa (~45 mins, 24 km). Open the **GIS Map** to inspect municipal hubs and road corridors!`,
        actions
      };
    }

    // 5. Help / Support / Account / Profile guidance
    if (/help|support|tulong|tulung|profile|avatar|account|how|paano|kasano|service/.test(q)) {
      return {
        agent: 'Admin & Support Agent 🛡️',
        text: `I can guide you anytime! You can customize your **Avatar & Cover Photo** in your Home Profile card, track purchases in **My Purchases**, or open the **Help Centre** & **Customer Service** right from your Home page.`,
        actions: [
          { label: '📖 Help Centre', fn: `window.AgriApp.openHelpCentreModal();window.AgriBeeAI.toggleDrawer(false);` },
          { label: '🎧 Customer Service', fn: `window.AgriApp.openCustomerServiceModal();window.AgriBeeAI.toggleDrawer(false);` }
        ]
      };
    }

    // Default helpful interactive multi-agent overview
    const defaultActions = [
      { label: '🏪 Marketplace (180)', fn: `window.AgriApp.switchWorkspaceTab('market');window.AgriBeeAI.toggleDrawer(false);` },
      { label: '📍 GIS Map', fn: `window.AgriApp.openMarketplaceMapView('map');window.AgriBeeAI.toggleDrawer(false);` },
      { label: '💬 Messenger', fn: `window.AgriApp.switchWorkspaceTab('messages');window.AgriBeeAI.toggleDrawer(false);` }
    ];
    if (lang === 'tl') {
      return { agent: 'AgriBee Multi-Agent Router 🐝', text: `Nandito ang 5 AI Agents ng AgriMatch NV! Magtanong tungkol sa presyo ng pananim, status ng order, panahon sa Kayapa, o ruta papuntang NVAT Bambang.`, actions: defaultActions };
    }
    if (lang === 'il') {
      return { agent: 'AgriBee Multi-Agent Router 🐝', text: `Sisagana dagiti 5 nga AI Agents ti AgriMatch NV! Agsaludsod maipapan iti presio ti apit, kasasaad ti order, panawen idiay Kayapa, wenno dalan nga agturong NVAT.`, actions: defaultActions };
    }
    return {
      agent: 'AgriBee Multi-Agent Router 🐝',
      text: `All 5 IAGMAIF Agents are active! Ask me about any of the **180 commodities** (e.g. *"eggplant price"*, *"potatoes"*), **your orders** (*"track my orders"*), **Kayapa weather**, or **NVAT routes** — or tap a shortcut below:`,
      actions: defaultActions
    };
  }

  const chatHistory = [];

  function buildLiveAgriContext() {
    const st = (window.AgriStore && window.AgriStore.state) ? window.AgriStore.state : {};
    const u = st.currentUser || {};
    const prices = (st.nvatPrices || []).slice(0, 8).map((p) => `${p.name}: ₱${p.price}/kg (${p.change})`).join(', ');
    const crops = (st.crops || []).slice(0, 8).map((c) => `${c.name} in ${c.town} @ ₱${c.priceKg}/kg (${c.stockKg}kg)`).join('; ');
    const myOrders = u.id ? (st.orders || []).filter((o) => o.buyerId === u.id || o.sellerId === u.id).slice(0, 4).map((o) => `${o.cropName || o.commodity || 'Order'} ${o.qtyKg}kg (${o.status})`).join('; ') : '';
    const degEl = document.querySelector('.pagasa-current-degrees');
    const condEl = document.querySelector('.pagasa-condition-label');
    const townEl = document.querySelector('.pagasa-town-select');
    const weatherSummary = degEl ? `${townEl ? townEl.value : 'Nueva Vizcaya'}: ${degEl.textContent} ${condEl ? condEl.textContent : ''}` : '';
    return {
      user: { name: u.name || 'Guest', role: u.role || 'Visitor', town: u.town || 'Nueva Vizcaya' },
      pricesSummary: prices,
      cropsSummary: crops,
      weatherSummary,
      ordersSummary: myOrders
    };
  }

  function detectSmartActions(text, replyText) {
    const q = (text + ' ' + replyText).toLowerCase();
    const acts = [];
    if (/price|presyo|bili|buy|cabbage|repolyo|carrot|tomato|kamatis|citrus|market|supplier/.test(q)) {
      acts.push({ label: 'Open Marketplace', fn: "window.AgriApp.switchWorkspaceTab('market');window.AgriBeeAI.toggleDrawer(false);" });
    }
    if (/weather|panahon|ulan|rain|bagyo|typhoon|heat|pagasa|msn|forecast/.test(q)) {
      acts.push({ label: 'Live Weather & News', fn: "window.AgriApp.setNewsCommunityMode('news');window.AgriBeeAI.toggleDrawer(false);" });
    }
    if (/order|deliver|track|bayad|tawad|escrow/.test(q)) {
      acts.push({ label: 'My Orders', fn: "window.AgriApp.switchWorkspaceTab('messages-orders');window.AgriBeeAI.toggleDrawer(false);" });
    }
    if (/post|community|my day|balita|news/.test(q)) {
      acts.push({ label: 'Community Chat', fn: "window.AgriApp.switchWorkspaceTab('community');window.AgriBeeAI.toggleDrawer(false);" });
    }
    return acts.slice(0, 2);
  }

  function formatAiHtml(md) {
    return escapeHtml(md)
      .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
      .replace(/\n- /g, '<br>&bull; ')
      .replace(/\n\* /g, '<br>&bull; ')
      .replace(/\n/g, '<br>');
  }

  async function sendChatMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;
    const box = document.getElementById('agribeeChatMessages');
    const input = document.getElementById('agribeeChatInput');
    if (input) input.value = '';
    if (!box) return;

    window.AgriAudio.playTap();
    box.insertAdjacentHTML('beforeend', `<div class="chat-bubble user">${escapeHtml(text)}</div>`);

    const typingId = 'beeTyping_' + Date.now();
    box.insertAdjacentHTML('beforeend', `
      <div id="${typingId}" class="chat-bubble bee animate-fade-up" style="opacity:0.85;">
        <div style="font-size:0.72rem;font-weight:800;color:var(--primary);margin-bottom:3px;">AgriBee Live AI</div>
        <div style="font-size:0.78rem;color:var(--text-secondary);">Nag-iisip si AgriBee...</div>
      </div>
    `);
    box.scrollTop = box.scrollHeight;

    let agentLabel = 'AgriBee Live AI';
    let replyText = '';
    let actions = [];

    const liveCtx = buildLiveAgriContext();
    try {
      const resp = await fetch('/api/agribee-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: chatHistory.slice(-8),
          context: liveCtx
        })
      });
      const data = resp.ok ? await resp.json() : null;
      if (data && data.ok && data.reply) {
        replyText = data.reply;
        agentLabel = data.provider || 'AgriBee Live AI';
        actions = detectSmartActions(text, replyText);
      }
    } catch (e) {
      // Try direct live cloud AI when running on static hosting (Firebase / GitHub Pages)
    }

    if (!replyText) {
      try {
        const sysPrompt = `You are AgriBee, the official live AI agricultural assistant of AgriMatch NV Demo in Nueva Vizcaya, Philippines. Respond concisely and warmly in Taglish, Tagalog, or English matching the user. Use live context when relevant: User=${liveCtx.user.name} (${liveCtx.user.role}, ${liveCtx.user.town}); Weather=${liveCtx.weatherSummary || 'Nueva Vizcaya'}; NVAT=${liveCtx.pricesSummary || 'N/A'}; Crops=${liveCtx.cropsSummary || 'N/A'}.`;
        const cloudResp = await fetch('https://text.pollinations.ai/openai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: 'openai',
            messages: [
              { role: 'system', content: sysPrompt },
              ...chatHistory.slice(-6),
              { role: 'user', content: text }
            ]
          })
        });
        if (cloudResp.ok) {
          const cloudData = await cloudResp.json();
          const cText = cloudData && cloudData.choices && cloudData.choices[0] && cloudData.choices[0].message && cloudData.choices[0].message.content;
          if (cText && cText.trim()) {
            replyText = cText.trim();
            agentLabel = 'AgriBee Live AI';
            actions = detectSmartActions(text, replyText);
          }
        }
      } catch (e2) {}
    }

    if (!replyText) {
      const fallback = generateAgentReply(text);
      replyText = fallback.text;
      agentLabel = fallback.agent + ' (Offline)';
      actions = fallback.actions || [];
    }

    chatHistory.push({ role: 'user', content: text });
    chatHistory.push({ role: 'assistant', content: replyText });
    if (chatHistory.length > 16) chatHistory.splice(0, chatHistory.length - 16);

    const typingEl = document.getElementById(typingId);
    if (typingEl) typingEl.remove();

    window.AgriAudio.playAgriBee();
    const cleanForSpeech = replyText.replace(/\*\*/g, '').replace(/[#*_`]/g, '');
    const actionsHtml = (actions && actions.length)
      ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">${actions.map((a) => `<button type="button" class="speak-chip" style="background:var(--primary);color:#FFF;border:none;padding:4px 10px;font-size:0.72rem;cursor:pointer;" onclick="${a.fn}">${a.label}</button>`).join('')}</div>`
      : '';
    const msgHtml = `
      <div class="chat-bubble bee animate-fade-up">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
          <span style="font-size:0.7rem;font-weight:800;color:var(--primary);background:var(--bg-tint-2);padding:2px 8px;border-radius:999px;">${escapeHtml(agentLabel)}</span>
          <button class="speak-chip" type="button" onclick="window.AgriAudio.speak(${JSON.stringify(cleanForSpeech).replace(/"/g, '&quot;')}, true)" title="Listen">🔊</button>
        </div>
        <div style="line-height:1.45;">${formatAiHtml(replyText)}</div>
        ${actionsHtml}
      </div>`;
    box.insertAdjacentHTML('beforeend', msgHtml);
    box.scrollTop = box.scrollHeight;

    if (beeVoiceAuto || window.AgriAudio.isTalkbackOn()) {
      window.AgriAudio.speak(cleanForSpeech, true);
    }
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
    FULL_VIDEO_GUIDES,
    sendChatMessage,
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
