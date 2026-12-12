/* ==========================================================================
   AGRIMATCH NV — Universal Bilingual Dictionary & Dynamic Translation Engine
   Supports Complete Real-time Switching for All Texts, Cards, Tables, Modals,
   Navigation, and Controls inside and outside the platform (English & Tagalog).
   ========================================================================== */
'use strict';

window.AgriI18n = (function () {
  const dict = {
    en: {
      langName: 'English',
      navHome: 'Home',
      navLive: 'Live',
      navRoles: 'About & Features',
      navVideos: 'Videos',
      navTeam: 'Team',
      login: 'Log In',
      register: 'Register',
      guide: 'Guide',
      logout: 'Log Out',
      heroTitle: 'The Perfect Match for Every Patch',
      heroSlogan: 'The Perfect Match for Every Patch',
      heroCaption: 'Nueva Vizcaya · 15 Towns',
      openMarketplace: 'Open Marketplace',
      viewGisMap: 'View GIS Map',
      quickRoleSwitcher: 'Quick Role Switcher',

      /* Sidebar Navigation */
      sbHome: 'Home',
      sbDashboard: 'Home',
      sbMarket: 'Market',
      sbMarketplaceMap: 'Marketplace-Map',
      sbInventory: 'Inventory',
      sbSupply: 'Supply & Trends',
      sbSupplyTrends: 'Supply & Trends',
      sbMap: 'Map',
      sbNews: 'Community Chat',
      sbCommunity: 'Community Chat',
      sbCommunityChat: 'Community Chat',
      sbMessages: 'Messages',
      sbOrders: 'Orders',
      sbMessagesOrders: 'Messages-Orders',
      sbAiAgent: 'AgriBee AI',
      sbAdmin: 'Admin',
      sbProfile: 'Profile',
      sbLanguage: 'Language',
      sbSwitchAcc: 'Switch Account',
      sbVideoGuide: 'Video Guide',
      sbTalkback: 'Talkback',
      sbDarkMode: 'Dark',

      /* Marketplace */
      mktTitle: 'Marketplace',
      btnNvatPrices: '📈 NVAT Price Updates',
      btnAddCrop: '➕ Add Crop',
      smartMatch: '✨ Smart Match',
      show: 'Show',
      hide: 'Hide',
      searchPlaceholder: 'Search crops, varieties, or towns...',
      catAll: 'All',
      dblClickExpand: 'Double-click / tap to expand',
      btnOrderNow: 'Order Now',
      btnSpeakCard: '🔊 Listen',
      talkbackOnMsg: 'Talkback ON. Double-click or tap any item to hear it.',
      talkbackOffMsg: 'Talkback OFF.',
      agribeeGreet: 'Hello! 🐝 I am AgriBee. Ask me about NVAT crop prices, suppliers, or routes in English or Tagalog!',
      agribeePlaceholder: 'Ask in English or Tagalog...',

      /* Photo Slideshow Showcase (Trilingual) */
      slide1_title: 'TONS OF VEGETABLES DUMPED IN NUEVA VIZCAYA',
      slide1_desc: 'During peak harvest, prices at the Bambang trading post crash to 3 to 5 pesos per kilo. Farmers lose 20 to 40 percent of their harvest because transporting them costs more than the selling price.',
      slide2_title: 'FARMERS LOSE MONEY WHILE TRADERS PROFIT',
      slide2_desc: 'Tomatoes bought from local growers at 5 pesos per kilo are sold in city markets for 60 to 100 pesos. Up to four layers of middlemen take the profit while farmers carry all the debt.',
      slide3_title: 'SAME CROPS PLANTED AT THE SAME TIME',
      slide3_desc: 'Without shared planting data across towns, hundreds of farmers harvest tomatoes and cabbage on the same week. This floods the trading post and destroys farmgate prices.',
      slide4_title: 'COORDINATING CROPS ACROSS 15 TOWNS',
      slide4_desc: 'AgriMatch maps out harvest schedules across all 15 towns of Nueva Vizcaya. Farmers see real-time supply so they can schedule their plantings and avoid sudden market gluts.',
      slide5_title: 'SELLING DIRECT TO BUYERS BEFORE HARVEST',
      slide5_desc: 'Connect local cooperatives directly with institutional buyers, hotels, and bulk retailers. Selling crops early locks in fair prices and stops tons of food from rotting in Bambang.',
      slide6_title: 'LESS SPOILAGE AND HIGHER TAKE-HOME INCOME',
      slide6_desc: 'By matching shared trucks and live buyer requests, farmers cut post-harvest spoilage from 40 percent down to safe levels and take home the honest income they deserve.',

      /* Team & Media */
      team_main_title: 'PLATFORM & RESEARCH INITIATIVE',
      team_fb_title: 'OFFICIAL FACEBOOK COMMUNITY',
      team_research_title: 'NV RESEARCH & INNOVATION TEAM',
      team_scan_badge: 'SCAN HERE',
      team_scan_sub: 'Official Facebook Page',
      photosLabel: 'PHOTOS',

      /* Inspirational Videos Section */
      inspire_section_title: 'INSPIRATIONAL VIDEOS',
      inspire_section_sub: 'The real-world stories of farmers that inspired our team to build AgriMatch NV.',
      inspire_v1_title: "MAGTANIM AY 'DI BIRO",
      inspire_v1_why: 'Small farmers drown in fertilizer debt only to be bought out at a loss. AgriMatch NV guarantees direct trade so producers never sell below their true cost.',
      inspire_v2_title: 'TOMATO OVERSUPPLY IN NUEVA VIZCAYA',
      inspire_v2_why: 'Tons of fresh tomatoes dumped on Vizcaya roads due to oversupply and zero coordination. AgriMatch NV maps harvest schedules so crops head straight to buyers instead of rotting.',

      /* Live Marketplace Preview */
      mktLiveBadge: 'LIVE',
      mktLiveTrack: 'Platform Activity',
      mktLiveBuyers: 'Buyers',
      mktLiveFarmers: 'Farmers & Suppliers',
      mktLiveCoops: 'Cooperatives',
      mktLiveCommodities: 'Commodities',
      mktLiveTx: 'Transactions',

      /* User Guide & Actions */
      userGuide: 'User Guide',
      playVideo: 'Play Video',
      exploreAllCrops: 'Explore All Crops',
      instantScan: 'Instant Scan with Camera',
      dstfMemories: 'SNAPSHOTS: DSTF MEMORIES',
      dstfBadge: 'Division Champion · NSEF 2027'
    },

    tl: {
      langName: 'Tagalog',
      navHome: 'Tahanan',
      navLive: 'Live',
      navRoles: 'Tungkol at Tampok',
      navVideos: 'Mga Video',
      navTeam: 'Koponan',
      login: 'Mag-Log In',
      register: 'Magrehistro',
      guide: 'Gabay',
      logout: 'Mag-Log Out',
      heroTitle: 'Ang Tamang Katambal Para sa Bawat Sakahan',
      heroSlogan: 'Ang Tamang Katambal Para sa Bawat Sakahan',
      heroCaption: 'Nueva Vizcaya · 15 Bayan',
      openMarketplace: 'Buksan ang Pamilihan',
      viewGisMap: 'Tingnan ang Mapa ng NV',
      quickRoleSwitcher: 'Mabilisang Pagpalit ng Papel',

      /* Sidebar Navigation */
      sbHome: 'Tahanan',
      sbDashboard: 'Tahanan',
      sbMarket: 'Pamilihan',
      sbMarketplaceMap: 'Pamilihan at Mapa',
      sbInventory: 'Imbentaryo',
      sbSupply: 'Suplay at Kalakaran',
      sbSupplyTrends: 'Suplay at Kalakaran',
      sbMap: 'Mapa',
      sbNews: 'Usapan sa Komunidad',
      sbCommunity: 'Usapan sa Komunidad',
      sbCommunityChat: 'Usapan sa Komunidad',
      sbMessages: 'Mensahe',
      sbOrders: 'Mga Order',
      sbMessagesOrders: 'Mensahe at Order',
      sbAiAgent: 'AgriBee AI',
      sbAdmin: 'Pangangasiwa',
      sbProfile: 'Profile at Akawnt',
      sbLanguage: 'Wika',
      sbSwitchAcc: 'Palit Akawnt',
      sbVideoGuide: 'Gabay Video',
      sbTalkback: 'Talkback (Tinig)',
      sbDarkMode: 'Madilim',

      /* Marketplace */
      mktTitle: 'Pamilihan',
      btnNvatPrices: '📈 Presyo sa NVAT',
      btnAddCrop: '➕ Magdagdag ng Ani',
      smartMatch: '✨ Smart Match',
      show: 'Ipakita',
      hide: 'Itago',
      searchPlaceholder: 'Maghanap ng pananim, uri, o bayan...',
      catAll: 'Lahat',
      dblClickExpand: 'I-double click / tap para makita',
      btnOrderNow: 'Umorder Na',
      btnSpeakCard: '🔊 Pakinggan',
      talkbackOnMsg: 'Bukas ang Talkback. Pindutin ang kahit ano upang marinig.',
      talkbackOffMsg: 'Patay ang Talkback.',
      agribeeGreet: 'Kumusta po! 🐝 Ako si AgriBee. Magtanong tungkol sa presyo sa NVAT, suplayer, o ruta sa Tagalog o English!',
      agribeePlaceholder: 'Magtanong sa Tagalog o English...',

      /* Photo Slideshow Showcase (Trilingual) */
      slide1_title: 'TONE-TONELADANG GULAY ITINATAPON SA NUEVA VIZCAYA',
      slide1_desc: 'Tuwing peak harvest, bumabagsak sa 3 hanggang 5 piso kada kilo ang presyo sa NVAT Bambang. Umaabot sa 20 hanggang 40 porsyento ng gulay ang nasasayang dahil mas mahal pa ang pamasahe kaysa sa benta.',
      slide2_title: 'LUGI ANG MAGSASAKA HABANG TUBO ANG BIYAHERO',
      slide2_desc: 'Ang kamatis na binili sa bukid ng 5 piso kada kilo ay binibenta sa Maynila ng 60 hanggang 100 piso. Apat na patong ng biyahero ang kumikita habang ang nagtanim ay baon sa utang.',
      slide3_title: 'SABAY-SABAY NA PAGTATANIM AT SOBRANG SUPLAY',
      slide3_desc: 'Dahil walang maayos na talaan sa pagitan ng mga bayan, sabay-sabay nag-aani ng repolyo at kamatis ang daan-daang magsasaka. Napupuno tuloy ang pamilihan at bumabagsak ang presyo.',
      slide4_title: 'PAG-UGNAYIN ANG MGA SAKAHAN SA 15 BAYAN',
      slide4_desc: 'Itinatala ng AgriMatch ang iskedyul ng ani sa 15 bayan ng Nueva Vizcaya. Nakikita ng magsasaka ang kabuuang suplay upang maiwasan ang sabay-sabay na pagbaha ng gulay sa merkado.',
      slide5_title: 'DIREKTA SA BUYER BAGO PA MAN UMANI',
      slide5_desc: 'Direktang ikinakabit ang mga kooperatiba sa malalaking buyer, hotel, at pamilihan. Naipagbibili ang ani nang maaga sa tamang presyo bago pa ito mabulok sa trading post.',
      slide6_title: 'BUMABA ANG TAPON AT TUMAAS ANG KITA',
      slide6_desc: 'Sa pamamagitan ng pinagsamang biyahe ng trak at direktang order ng buyer, nababawasan ang 40 porsyentong nasasayang na gulay at buong natatanggap ng magsasaka ang kanilang kita.',

      /* Team & Media */
      team_main_title: 'PLATAPORMA AT INITIATIVE SA PANANALIKSIK',
      team_fb_title: 'OPISYAL NA KOMUNIDAD SA FACEBOOK',
      team_research_title: 'NV RESEARCH AT INNOVATION TEAM',
      team_scan_badge: 'I-SCAN DITO',
      team_scan_sub: 'Opisyal na Facebook Page',
      photosLabel: 'LITRATO',

      /* Inspirational Videos Section */
      inspire_section_title: 'MGA INSPIRASYON NA VIDEO',
      inspire_section_sub: 'Ang mga totoong kwento ng magsasaka na nagbigay inspirasyon sa paggawa ng AgriMatch NV.',
      inspire_v1_title: "MAGTANIM AY 'DI BIRO",
      inspire_v1_why: 'Baon sa utang ang magsasaka sa mahal ng pataba ngunit binabarat ang ani. Binuo ang AgriMatch NV para sa direktang pamilihan na may patas na kita.',
      inspire_v2_title: 'PAGTATAPON NG KAMATIS SA NUEVA VIZCAYA',
      inspire_v2_why: 'Tone-toneladang kamatis ang itinapon sa kalsada ng Vizcaya dahil sa sobrang suplay at kawalan ng ugnayan. Binuo ang AgriMatch NV upang direktang ihatid ang ani sa mga bibili bago mabulok.',

      /* Live Marketplace Preview */
      mktLiveBadge: 'LIVE',
      mktLiveTrack: 'Talaan ng Gumagamit',
      mktLiveBuyers: 'Mamimili',
      mktLiveFarmers: 'Magsasaka & Supplier',
      mktLiveCoops: 'Kooperatiba',
      mktLiveCommodities: 'Mga Ani',
      mktLiveTx: 'Transaksyon',

      /* User Guide & Actions */
      userGuide: 'Gabay sa Paggamit',
      playVideo: 'I-play ang Video',
      exploreAllCrops: 'Tingnan Lahat ng Ani',
      instantScan: 'Mabilisang I-scan Gamit ang Kamera',
      dstfMemories: 'MGA LITRATO: ALAALA SA DSTF',
      dstfBadge: 'Kampeon sa Dibisyon · NSEF 2027'
    }
  };

  /* ========================================================================
     COMPREHENSIVE PHRASE TRANSLATION DICTIONARY (EN -> TL)
     Translates full sentences, buttons, headers, statuses, and field labels.
     ======================================================================== */
  const PHRASE_EN_TO_TL = {
    // Navigation & Global UI
    'Home': 'Home',
    'Live': 'Live',
    'About & Features': 'Suliranin & Solusyon',
    'Videos': 'Mga Video',
    'Team': 'Koponan',
    'Log In': 'Mag-log in',
    'Register': 'Magrehistro',
    'Guide': 'Gabay',
    'User Guide': 'Gabay sa Paggamit',
    'Log Out': 'Lumabas',
    'Language': 'Wika',
    'Language & Dialect': 'Wika at Diyalekto',
    'Switch Account': 'Palit Akawnt',
    'Switch User': 'Magpalit ng Gumagamit',
    'Switch Active Account': 'Palitan ang Aktibong Akawnt',
    'Talkback': 'Talkback (Tinig)',
    'Accessibility Talkback Audio': 'Accessibility Talkback (Tinig)',
    'Dark Mode Theme': 'Madilim na Tema',
    'Preferences': 'Mga Kagustuhan',
    'Notifications': 'Mga Abiso',
    'No notifications': 'Walang mga bagong abiso',
    'Talkback Active — Tap or hover any item to hear it': 'Bukas ang Talkback — Pindutin o itapat ang cursor upang marinig',
    'Stop': 'Ihinto',
    'Ask AgriBee AI!': 'Magtanong kay AgriBee AI!',
    'English • Tagalog • Ilocano + Voice': 'Ingles • Tagalog + Boses',
    'AI': 'AI',
    'AGRIBEE AI Companion': 'AGRIBEE Katulong sa AI',
    'Autonomous Multi-Agent Router • NV': 'Awtomatikong Ugnayan ng Ahente • NV',
    'AgriBee Multi-Agent AI': 'AgriBee Multi-Agent AI',
    'Listen': 'Pakinggan',
    'Cabbage price today?': 'Presyo ng repolyo ngayon?',
    'Rain forecast in Kayapa?': 'Ulat-panahon ng ulan sa Kayapa?',
    'Nearest suppliers': 'Pinakamalapit na mga suplayer',
    'Route to NVAT Bambang': 'Ruta papuntang NVAT Bambang',
    'Send': 'Ipadala',

    // Hero Section
    'The Perfect Match for Every Patch': 'Ang Tamang Katambal Para sa Bawat Sakahan',
    'Adaptive Geospatial & Resilient Intelligence for Multi-Agent Tracking in Crop Hubs Across Nueva Vizcaya': 'Matalinong Sistema ng Ugnayan at Pagtunton sa mga Sentro ng Ani sa Buong Nueva Vizcaya',
    'Nueva Vizcaya · 15 Towns': 'Nueva Vizcaya · 15 Bayan',
    'Open Marketplace': 'Buksan ang Pamilihan',
    'View GIS Map': 'Tingnan ang Mapa ng NV',
    'Quick Role Switcher': 'Mabilisang Pagpalit ng Papel',
    '15 Towns': '15 Bayan',
    '180 Verified Crops': '180 Beripikadong Pananim',
    '442 MT/day': '442 MT/araw',

    // Marketplace & Live Track
    'Marketplace Preview': 'Silip sa Pamilihan',
    'Platform Activity': 'Talaan ng Gumagamit',
    'Buyers': 'Mamimili',
    'Farmers & Suppliers': 'Magsasaka & Supplier',
    'Cooperatives': 'Kooperatiba',
    'Commodities': 'Mga Ani',
    'Transactions': 'Transaksyon',
    'Explore All Crops': 'Tingnan Lahat ng Ani',
    'All': 'Lahat',
    'All Products': 'Lahat ng Produkto',
    'Highland Vegetables': 'Gulay sa Kabundukan',
    'Lowland Vegetables': 'Gulay sa Kapatagan',
    'Citrus & Fruits': 'Citrus at Prutas',
    'Root Crops & Tubers': 'Mga Lamang-lupa',
    'Grains & Cereals': 'Butil at Palay/Mais',
    'Spices & Herbs': 'Pampalasa at Damo',
    'Order': 'Umorder',
    'Order Now': 'Umorder Na',
    'Order Received': 'Natanggap ang Order',
    'My Purchases': 'Mga Binili Ko',
    'Requesting': 'Humihiling',
    'To Ship': 'Ipapadala',
    'Cooperative Hub': 'Sentro ng Kooperatiba',
    'Members & Barangays': 'Mga Miyembro & Barangay',
    'Cooperative Chat': 'Chat ng Kooperatiba',
    'Warning Signs': 'Babala sa Panahon',
    'No Active Weather Warning': 'Walang Aktibong Babala sa Panahon',
    'Share My Contact': 'Ibahagi ang Aking Contact',
    'Track Order': 'Sundan ang Order',
    'Track': 'Sundan',
    'Chat': 'Chat',
    'Chats': 'Mga Chat',
    'Hidden for privacy': 'Nakatago para sa privacy',
    'Contact Info Protected': 'Protektado ang Impormasyon ng Contact',
    'Request Contact in PM': 'Humingi ng Contact sa PM',
    'Message in PM': 'Mag-message sa PM',
    'Active Commodities': 'Aktibong Pananim',
    'Confirmed Revenue': 'Kumpirmadong Kita',
    'Dispatched / Sold': 'Naipadala / Naibenta',
    'Pending Order Requests': 'Naghihintay na Order',
    'Map Legend:': 'Gabay sa Mapa:',
    'View Profile Account →': 'Tingnan ang Profile →',
    'Latest Online Agriculture News': 'Pinakabagong Balitang Agrikultura Online',
    'Personal Inventory & Storage Racks': 'Personal na Imbentaryo at Imbakan',
    'Post New Commodity': 'Mag-post ng Bagong Pananim',
    'Edit Profile': 'I-edit ang Profile',
    'Save Profile': 'I-save ang Profile',
    'Update Delivery Location & Status': 'I-update ang Lokasyon at Estado ng Delivery',
    'Post Location & Update': 'I-post ang Lokasyon at Update',
    'Directions ↗': 'Direksyon ↗',
    'Center': 'Isentro',
    'View Receipt': 'Tingnan ang Resibo',
    'Specific Municipality': 'Partikular na Bayan',
    'Assigned Municipality Only:': 'Naka-assign na Bayan Lamang:',
    'To Receive': 'Tatanggapin',
    'To Rate': 'I-rate',
    'Cancelled': 'Kanselado',
    'Return / Refund': 'Ibabalik / Refund',
    'Confirm & Send Order': 'Kumpirmahin at Ipadala ang Order',
    'Order Update': 'Ulat sa Order',
    'Order Partner': 'Kasosyo sa Order',
    'Order Details': 'Detalye ng Order',
    'Order Receipt': 'Resibo ng Order',
    'Order Quantity (kg)': 'Dami ng Order (kg)',
    'Selling Price (₱/kg)': 'Presyo ng Benta (₱/kilo)',
    'Available Kilograms': 'Magagamit na Kilo',
    'Estimated Total Amount': 'Tinatayang Halaga',
    'Direct Farm Price': 'Presyong Diretso sa Sakahan',
    'Fresh Lot': 'Bagong Ani',
    'In Stock': 'May Stock',
    'Low Stock': 'Paubos Na',
    'Sold Out': 'Ubos Na',
    'Active': 'Aktibo',
    'Verified': 'Beripikado',
    '100% RSBSA & Municipal Verified': '100% RSBSA at Munisipal na Beripikado',
    '100% Verified Transactions': '100% Beripikadong Transaksyon',
    'RSBSA Registered': 'Rehistrado sa RSBSA',
    'NVAT Price Updates': 'Presyo sa NVAT',
    'Add Crop': 'Magdagdag ng Ani',
    'Smart Match': 'Matalinong Pagtatambal',
    'Search Radius:': 'Distansya ng Paghahanap:',
    'Filter Product:': 'Salain ang Produkto:',
    'Near Me': 'Malapit sa Akin',
    'All NV (16 Towns)': 'Buong NV (15 Bayan)',
    'All NV (15 Towns)': 'Buong NV (15 Bayan)',
    'All NV': 'Buong NV',
    'Town': 'Bayan',
    'Municipality': 'Munisipalidad',
    'Barangay': 'Barangay',
    'Location': 'Lokasyon',

    // Team & Media
    'PLATFORM & RESEARCH INITIATIVE': 'PLATAPORMA AT INITIATIVE SA PANANALIKSIK',
    'OFFICIAL FACEBOOK COMMUNITY': 'OPISYAL NA KOMUNIDAD SA FACEBOOK',
    'NV RESEARCH & INNOVATION TEAM': 'KOPONAN SA PANANALIKSIK AT INOBASYON NG NV',
    'SCAN HERE': 'I-SCAN DITO',
    'Official Facebook Page': 'Opisyal na Pahina sa Facebook',
    'Instant Scan with Camera': 'Mabilisang I-scan Gamit ang Kamera',
    'SNAPSHOTS: DSTF MEMORIES': 'MGA LITRATO: ALAALA SA DSTF',
    'Division Champion · NSEF 2027': 'Kampeon sa Dibisyon · NSEF 2027',
    'Play Video': 'I-play ang Video',

    // Workspace Navigation & Ribbon
    'Marketplace-Map': 'Pamilihan at Mapa',
    'Supply & Trends': 'Suplay at Kalakaran',
    'Community Chat': 'Usapan sa Komunidad',
    'Messages-Orders': 'Mensahe at Order',
    'Admin Access': 'Pangangasiwa (Admin)',
    'GIS-Enabled Agricultural Marketplace — Nueva Vizcaya': 'GIS-Enabled Pamilihang Pang-agrikultura — Nueva Vizcaya',
    'Direct Farmgate Trading & Real-Time GIS Harvest Mapping Across All 15 Municipalities': 'Direktang Pangangalakal Mula sa Bukid at Real-Time GIS Mapa ng Ani sa Lahat ng 15 Bayan',

    // Home / Dashboard Tab
    'My Purchases': 'Aking mga Binili',
    'Active Orders': 'Aktibong mga Order',
    'Total Sales': 'Kabuuang Benta',
    'Active Posted Supply': 'Aktibong Nakatalang Suplay',
    'To Pay': 'Babayaran',
    'To Ship': 'Ipapadala',
    'To Receive': 'Tatanggapin',
    'To Rate': 'Bibigyan ng Rating',
    'Cancelled': 'Kinansela',
    'Return / Refund': 'Isasauli / Refund',
    'Recent Activity': 'Kamakailang Aktibidad',
    'NVAT Daily Prevailing Price Alerts': 'Pang-araw-araw na Presyo sa NVAT',
    'No Active Order': 'Walang Aktibong Order',
    'No Orders': 'Walang mga Order',
    'Check back tomorrow morning for new harvest updates from this farm!': 'Bumalik bukas ng umaga para sa bagong ulat ng ani mula sa sakahang ito!',

    // Inventory Tab
    'INVENTORY STOCK VALUE': 'HALAGA NG IMBENTARYO',
    'COMMODITIES UPLOADED': 'MGA PANANIM NA NAITALA',
    'CONSOLIDATED STOCK (KG)': 'KABUUANG STOCK (KG)',
    'Inventory Stock Value': 'Halaga ng Imbentaryo',
    'Commodities Uploaded': 'Mga Pananim na Naitala',
    'Consolidated Stock (kg)': 'Kabuuang Stock (kg)',
    'Save Commodity': 'I-save ang Pananim',
    'Add': 'Magdagdag',
    '+ Add': '+ Magdagdag',
    '+ Add Crop': '+ Magdagdag ng Ani',
    'Edit': 'I-edit',
    'Delete': 'Burahin',
    'Quantity': 'Dami',
    'Quantity:': 'Dami:',
    'Price:': 'Presyo:',
    'Unit Price': 'Presyo kada Kilo',
    'Status': 'Katayuan',
    'Actions': 'Aksyon',

    // Supply & Trends Tab
    'TOTAL ACTIVE PROVINCIAL SUPPLY': 'KABUUANG AKTIBONG SUPLAY NG PROBINSYA',
    'Total Active Provincial Supply': 'Kabuuang Aktibong Suplay ng Probinsya',
    'Leading Corridor:': 'Pangunahing Koridor:',
    'Municipal Supply Contribution': 'Suplay Bawat Bayan',
    'Category Supply Breakdown & Weighted Farmgate Prices': 'Paghahati ng Suplay sa Kategorya at Presyo sa Bukid',
    '7-Day Volume:': 'Dami sa 7 Araw:',
    'NVAT DAILY INFLOW RUN-RATE': 'PANG-ARAW-ARAW NA DATING SA NVAT',
    'NVAT Bambang 7-Day Inflow Trend': 'Kalakaran ng Dating sa NVAT Bambang sa 7 Araw',

    // Community & Messages
    'Community Feed': 'Feed ng Komunidad',
    'Chats': 'Mga Usapan',
    'Chat': 'Usapan',
    'Select a chat': 'Pumili ng usapan',
    'No active chats': 'Walang aktibong usapan',
    'Type a message...': 'Mag-type ng mensahe...',
    'Send': 'Ipadala',
    'Post': 'I-post',
    'Reply': 'Sumagot',
    'Comments': 'Mga Komento',
    'Official Headline / Title': 'Opisyal na Pamagat / Ulat',
    'What is your crop update or trading bulletin?': 'Ano ang balita sa iyong pananim o kalakalan?',

    // Order Tracking Stages
    'Awaiting Seller Dispatch': 'Hinihintay ang Pagpapadala ng Nagbenta',
    'Seller Dispatched': 'Ipinadala ng Nagbenta',
    'In Transit': 'Bumabyahe Na',
    'Arrived at Hub': 'Nasa Terminal/Hub Na',
    'Delivered & Received': 'Naihatid at Natanggap Na',
    'Confirm Delivery': 'Kumpirmahin ang Pagtanggap',
    'Track': 'Sundan',
    'Track Order': 'Sundan ang Order',
    'Drop-Off Destination:': 'Bagsakan / Patutunguhan:',
    'Origin Farm / Depot:': 'Pinagmulang Sakahan / Kamalig:',
    'Confirm schedule': 'Kumpirmahin ang Iskedyul',

    // Modals & Forms
    'Account Verification Required': 'Kailangan ng Pagpapatunay ng Akawnt',
    'Verify Your Account': 'Patunayan ang Iyong Akawnt',
    'Admin approves or rejects ID submissions before users can post produce or place orders.': 'Inaaprubahan o tinatanggihan ng Admin ang mga isinumiteng ID bago makapag-post ng ani o umorder.',
    'Accepted Credentials:': 'Tinatanggap na mga ID at Dokumento:',
    'Barangay Certificate of Farming / Trading': 'Sertipikasyon ng Pagsasaka/Pangangalakal mula sa Barangay',
    'DTI / SEC Business Permit (Suppliers & Buyers)': 'Permiso sa Negosyo mula sa DTI / SEC (Suplayer at Mamimili)',
    'Driver\'s License (LTO)': 'Lisensya sa Pagmamaneho (LTO)',
    'PhilSys National ID (Philippine Identification System)': 'PhilSys Pambansang ID',
    'RSBSA Farmer Registration Card (DA-R02)': 'RSBSA Kard sa Pagpaparehistro ng Magsasaka (DA-R02)',
    'UMID / SSS / GSIS ID': 'UMID / SSS / GSIS ID',
    'Select ID / Certification Type': 'Pumili ng Uri ng ID / Sertipikasyon',
    'ID / Registration Number': 'Numero ng ID / Rehistro',
    'ID Card Photo / Document Proof': 'Litrato ng ID / Katibayan',
    'JPG, PNG or PDF Document Format': 'Format na JPG, PNG o PDF',
    'Browse...': 'Pumili...',
    'Applicant Notes / Farm Info:': 'Tala ng Aplikante / Impormasyon sa Sakahan:',
    'Submit for Review': 'Isumite para sa Pagsusuri',
    'Cancel': 'Kanselahin',
    'Confirm': 'Kumpirmahin',
    'Close': 'Isara',
    'Reset': 'I-reset',
    'Reset Filters': 'I-reset ang mga Filter',
    'Full Name': 'Buong Pangalan',
    'Password': 'Password',
    'Email': 'Email',
    'Role': 'Gampanin (Papel)',
    'Farmer': 'Magsasaka',
    'Buyer': 'Mamimili',
    'Supplier': 'Suplayer',
    'Cooperative': 'Kooperatiba',
    'Government': 'Gobyerno',
    'Admin': 'Admin',

    // Descriptions & Subtitles
    'Trilingual English, Tagalog, and Ilocano translation': 'Pagsasalin sa Ingles at Tagalog',
    'Use simplified rural phrasing for non-tech users': 'Gamitin ang simpleng pananalita para sa magsasaka',
    'Read crop prices, orders, and advisories aloud': 'Basahin nang malakas ang presyo, order, at abiso',
    'Sign out and return to the public landing page': 'Mag-sign out at bumalik sa pampublikong pahina',
    'Switch between Buyer & Seller accounts to test live order tracking & completion': 'Magpalit sa pagitan ng Mamimili at Nagbenta upang subukan ang pagtunton sa order',
    'Full governance: View user activity, toggle verification, login as user, or delete accounts.': 'Buong pamamahala: Tingnan ang aktibidad, aprubahan ang verification, o i-manage ang akawnt.',
    'Admin has master control to inspect, edit, or permanently DELETE fraudulent or spam listings with 1 click.': 'May kapangyarihan ang Admin na suriin, i-edit, o burahin ang pekeng listahan sa 1-click.',
    'Inventory Management is for Farmers & Suppliers': 'Ang Pamamahala ng Imbentaryo ay para sa mga Magsasaka at Suplayer',
    'Supply Analytics is for Farmers & Suppliers': 'Ang Pagsusuri ng Suplay ay para sa mga Magsasaka at Suplayer',
    // Registration Wizard & Verification Additions
    'Create an Account': 'Gumawa ng Akawnt',
    'Account & Role': 'Akawnt at Gampanin',
    'Profile & Location': 'Profile at Lokasyon',
    'Verification Docs': 'Katibayan at Dokumento',
    'Select Your Role in AgriMatch NV *': 'Pumili ng Iyong Gampanin sa AgriMatch NV *',
    'Wholesale or retail purchaser': 'Pakyawan o tingiang mamimili',
    'Agricultural crop producer': 'Magsasaka ng pananim',
    'Consolidator or input vendor': 'Tagapagsama ng ani o nagbebenta ng gamit',
    "Farmers' registered association": 'Rehistradong samahan ng mga magsasaka',
    'Farm / Business / Cooperative Name *': 'Pangalan ng Sakahan / Negosyo / Kooperatiba *',
    'Official trading name displayed on public commodity cards.': 'Opisyal na pangalang ipapakita sa mga card ng ani.',
    'Already have account? Log In': 'May akawnt na? Mag-log in',
    'Proceed to Profile & Location →': 'Pumunta sa Profile & Lokasyon →',
    'Full Name *': 'Buong Pangalan *',
    'First Name *': 'Pangalan *',
    'Middle Name (Opt.)': 'Gitnang Pangalan (Opsyonal)',
    'Last Name *': 'Apelyido *',
    'Mobile Number (Philippine +63) *': 'Numero ng Telepono (+63) *',
    'Required for SMS OTP authentication and order hauling alerts.': 'Kailangan para sa SMS OTP at mga abiso sa biyahe ng ani.',
    'Town / Municipality *': 'Bayan / Munisipalidad *',
    'Barangay *': 'Barangay *',
    'Specific Location of Farm / Business / Place *': 'Eksaktong Lokasyon ng Sakahan / Negosyo / Lugar *',
    'Exact Street, Purok, Sitio, or landmark for consolidated hauling and drop-off (No GPS coordinates required).': 'Eksaktong Kalye, Purok, Sitio, o palatandaan para sa hakutan at bagsakan (Hindi kailangan ng GPS).',
    '← Back to Account & Role': '← Bumalik sa Akawnt & Gampanin',
    'Proceed to Verification Docs →': 'Pumunta sa mga Dokumento →',
    '1. Valid Government ID (Front) *': '1. Valid Government ID (Harap) *',
    "National ID (PhilSys), Driver's License, Voter's ID, UMID, PRC, or Senior Citizen ID.": "National ID (PhilSys), Lisensya sa Pagmamaneho, Voter's ID, UMID, PRC, o Senior ID.",
    '2. Selfie Holding Your Valid ID *': '2. Selfie na Hawak ang Valid ID *',
    'Photo holding your ID next to your face to verify genuine account ownership.': 'Litrato habang hawak ang ID katabi ng mukha upang mapatunayan ang pagkakakilanlan.',
    "3. Business Permit, Mayor's Permit, RSBSA Certificate, or Cooperative Accreditation *": "3. Business Permit, Mayor's Permit, Sertipiko ng RSBSA, o Akreditasyon ng Kooperatiba *",
    "Proof of legitimate farming or trading operation (DA RSBSA Registration, Barangay Farming Cert, Mayor's Permit, or CDA).": "Katibayan ng lehitimong pagsasaka o pangangalakal (DA RSBSA, Barangay Cert, Mayor's Permit, o CDA).",
    '📷 Choose Photo': '📷 Pumili ng Litrato',
    '📷 Take / Choose Selfie': '📷 Kumuha ng Selfie',
    '📄 Upload Document': '📄 Mag-upload ng Dokumento',
    '⚡ Use Sample ID (Demo)': '⚡ Gamitin ang Sample ID (Demo)',
    '⚡ Use Sample Selfie (Demo)': '⚡ Gamitin ang Sample Selfie (Demo)',
    '⚡ Use Sample Permit (Demo)': '⚡ Gamitin ang Sample Permit (Demo)',
    'Submit Registration ✓': 'Isumite ang Rehistrasyon ✓',
    '← Back to Profile': '← Bumalik sa Profile',
    "YOU'RE DONE INPUTTING YOUR INFORMATIONS!": "TAPOS NA ANG PAGLALAGAY NG IYONG MGA IMPORMASYON!",
    '✉ Open Simulated Gmail Web Inbox (Demo) →': '✉ Buksan ang Simulated Gmail Web Inbox (Demo) →',
    'SIMULATED WEB INBOX': 'SIMULATED NA GMAIL INBOX',
    'Search in mail': 'Maghanap sa email',
    'Compose': 'Sumulat',
    'Verify your AgriMatch NV Account — Action Required': 'I-verify ang iyong AgriMatch NV Akawnt — Kailangan ng Aksyon',
    'Verify Email Address': 'I-verify ang Email Address',
    '✓ Verify Email Address': '✓ I-verify ang Email Address',
    'CONGRATS, YOUR EMAIL HAS BEEN VERIFIED!': 'BINABATI KITA, NA-VERIFY NA ANG IYONG EMAIL!',
    'Enter 6-Digit One-Time PIN (OTP):': 'Ipasok ang 6-Digit One-Time PIN (OTP):',
    'Verify Phone Number ✓': 'I-verify ang Numero ng Telepono ✓',
    '📋 1-Tap Auto Fill': '📋 1-Tap Auto Fill',
    'Copy Code': 'Kopyahin ang Code',
    'Under Review': 'Sinusuri Pa',
    'View Submitted ID': 'Tingnan ang Isinumiteng ID',
    '⚡ Demo: Quick Approve': '⚡ Demo: Mabilisang Pag-apruba',
    '⚡ Demo: Quick Approve Now': '⚡ Demo: Aprubahan Na Ngayon',
    'Order (Locked)': 'Umorder (Naka-lock)',
    'Add Crop (Locked)': 'Magdagdag ng Ani (Naka-lock)',
    '+ Add Commodity (Locked)': '+ Magdagdag ng Pananim (Naka-lock)',
    'Pass words match': 'Tugma ang password',
    'Passwords match': 'Tugma ang password',
    'Passwords do not match': 'Hindi tugma ang password',
    '✓ Passwords match': '✓ Tugma ang password',
    '⚠ Passwords do not match': '⚠ Hindi tugma ang password',

    /* Front Page, Login & Quick Role Access */
    '“The Perfect Match for Every Patch”': '“Ang Tamang Katambal Para sa Bawat Sakahan”',
    'The Perfect Match for Every Patch': 'Ang Tamang Katambal Para sa Bawat Sakahan',
    'Log In': 'Mag-Log In',
    'Register': 'Magrehistro',
    'Guide': 'Gabay',
    'User Guide': 'Gabay ng Gumagamit',
    'Log Out': 'Mag-Log Out',
    'Log In to AgriMatch NV': 'Mag-Log In sa AgriMatch NV',
    'Log In to Workspace →': 'Pumasok sa Workspace →',
    'Email, Name, or Mobile Number *': 'Email, Pangalan, o Numero ng Telepono *',
    'Email or +63 Mobile Number *': 'Email o +63 Numero ng Telepono *',
    'Password *': 'Password *',
    'Enter your password': 'Ilagay ang iyong password',
    'Remember Me / Save Account on this device': 'Tandaan Ako / I-save ang Akawnt sa device na ito',
    'Forgot Password?': 'Nakalimutan ang Password?',
    'Quick Role Access': 'Mabilisang Pagpili ng Papel',
    '▼ Tap to Expand': '▼ Pindutin para Buksan',
    '▲ Hide': '▲ Itago',
    '1-Tap Demo Accounts across 15 Nueva Vizcaya Municipalities': '1-Tap Demo na Akawnt sa 15 Bayan ng Nueva Vizcaya',
    '+ Use Another Account': '+ Gumamit ng Ibang Akawnt',
    'Fill': 'Punan',
    'Create Account': 'Gumawa ng Akawnt',
    'Sign Up': 'Magrehistro',
    'Already have an account?': 'May akawnt ka na ba?',
    "Don't have an account?": 'Wala pang akawnt?',

    /* Sidebar & Global Controls */
    'Home': 'Tahanan',
    'Admin': 'Pangangasiwa',
    'Marketplace-Map': 'Pamilihan at Mapa',
    'Community Chat': 'Usapan sa Komunidad',
    'News Updates': 'Mga Balita at Update',
    'Cooperative Hub': 'Sentro ng Kooperatiba',
    'Messages-Orders': 'Mensahe at Order',
    'Inventory': 'Imbentaryo',
    'Supply & Trends': 'Suplay at Kalakaran',
    'Settings': 'Mga Setting',
    'Help & Support': 'Tulong at Suporta',
    'Profile & RSBSA': 'Profile at RSBSA',
    'Help Centre': 'Sentro ng Tulong',
    'Customer Service': 'Serbisyo sa Kustomer',
    'Video Guide': 'Gabay na Video',
    'Hotlines': 'Mga Hotline',
    'Language': 'Wika',
    'Talkback': 'Talkback (Tinig)',
    'Offline Mode — Viewing Cached AgriMatch NV Demo Data': 'Offline Mode — Tinitingnan ang Naka-cache na Datos ng AgriMatch NV Demo',

    /* Live Weather, Disaster & News */
    'Overcast Clouds': 'Maulap na Kalangitan',
    'Partly Cloudy': 'Bahagyang Maulap',
    'Mostly Clear': 'Halos Maaliwalas',
    'Mostly Clear Night': 'Halos Maaliwalas na Gabi',
    'Clear & Sunny': 'Maaliwalas at Maaraw',
    'Clear Sky': 'Maaliwalas na Langit',
    'Misty / Foggy': 'Maulap / Mahamog',
    'Light Drizzle': 'Mahinang Ambon',
    'Light Rain': 'Mahinang Ulan',
    'Moderate Rain': 'Katamtamang Ulan',
    'Heavy Rain': 'Malakas na Ulan',
    'Rain Showers': 'Pag-ulan',
    'Heavy Rain Showers': 'Malakas na Pag-ulan',
    'Thunderstorm': 'Pagkulog at Pagkidlat',
    'Cloudy': 'Maulap',
    'Live GPS ↗': 'Live GPS ↗',
    'LATEST NEWS': 'PINAKABAGONG BALITA',
    'Weather': 'Panahon',
    'NVAT Price': 'Presyo sa NVAT',
    'Announcements': 'Mga Anunsyo',
    'Clear Farm Weather': 'Maaliwalas na Panahon sa Bukid',
    'No Active Typhoon': 'Walang Aktibong Bagyo',

    /* Marketplace, Orders, Profile & Community */
    'Order Now': 'Umorder Ngayon',
    '+ Cart': '+ Kariton',
    'Add Commodity': 'Magdagdag ng Pananim',
    'Post Commodity': 'Mag-post ng Pananim',
    'Direct PM': 'Direktang Mensahe',
    'Track': 'Subaybayan',
    'Receipt': 'Resibo',
    'Accept': 'Tanggapin',
    'Decline': 'Tanggihan',
    'Cancel': 'Kanselahin',
    'Order Received': 'Natanggap ang Order',
    'My Purchases': 'Mga Binili Ko',
    'Requesting': 'Humihiling',
    'To Ship': 'Ipapadala',
    'Cooperative Hub': 'Sentro ng Kooperatiba',
    'Members & Barangays': 'Mga Miyembro & Barangay',
    'Cooperative Chat': 'Chat ng Kooperatiba',
    'Warning Signs': 'Babala sa Panahon',
    'No Active Weather Warning': 'Walang Aktibong Babala sa Panahon',
    'Share My Contact': 'Ibahagi ang Aking Contact',
    'Track Order': 'Sundan ang Order',
    'Track': 'Sundan',
    'Chat': 'Chat',
    'Chats': 'Mga Chat',
    'Hidden for privacy': 'Nakatago para sa privacy',
    'Contact Info Protected': 'Protektado ang Impormasyon ng Contact',
    'Request Contact in PM': 'Humingi ng Contact sa PM',
    'Message in PM': 'Mag-message sa PM',
    'Active Commodities': 'Aktibong Pananim',
    'Confirmed Revenue': 'Kumpirmadong Kita',
    'Dispatched / Sold': 'Naipadala / Naibenta',
    'Pending Order Requests': 'Naghihintay na Order',
    'Map Legend:': 'Gabay sa Mapa:',
    'View Profile Account →': 'Tingnan ang Profile →',
    'Latest Online Agriculture News': 'Pinakabagong Balitang Agrikultura Online',
    'Personal Inventory & Storage Racks': 'Personal na Imbentaryo at Imbakan',
    'Post New Commodity': 'Mag-post ng Bagong Pananim',
    'Edit Profile': 'I-edit ang Profile',
    'Save Profile': 'I-save ang Profile',
    'Update Delivery Location & Status': 'I-update ang Lokasyon at Estado ng Delivery',
    'Post Location & Update': 'I-post ang Lokasyon at Update',
    'Directions ↗': 'Direksyon ↗',
    'Center': 'Isentro',
    'View Receipt': 'Tingnan ang Resibo',
    'Specific Municipality': 'Partikular na Bayan',
    'Assigned Municipality Only:': 'Naka-assign na Bayan Lamang:',
    'To Receive': 'Tatanggapin',
    'To Rate': 'I-rate',
    'Cancelled': 'Kanselado',
    'Return / Refund': 'Ibabalik / Refund',
    'Confirm & Send Order': 'Kumpirmahin at Ipadala ang Order',
    'Rate': 'Mag-rate',
    'Refund': 'I-refund',
    'Delete': 'Burahin',
    'Edit': 'I-edit',
    'Report': 'I-report',
    'Add Friend': 'Idagdag na Kaibigan',
    'Friends': 'Magkaibigan',
    'Message': 'Mensahe',
    'Edit Profile': 'I-edit ang Profile',
    'Delete Photo': 'Burahin ang Larawan',
    'Delete Cover': 'Burahin ang Cover',
    'Posts': 'Mga Post',
    'Commodities': 'Mga Pananim',
    'About': 'Tungkol',
    'My Day': 'Aking Araw',
    'Add to My Day': 'Idagdag sa Aking Araw',
    'Share Update': 'Magbahagi ng Update',
    'Like': 'Gusto',
    'Comment': 'Komento',
    'Share': 'Ibahagi',
    '← Back': '← Bumalik',
    'Back': 'Bumalik',

    /* Executive Admin Console */
    'PROVINCIAL COMMAND CENTER · SUPERUSER ACTIVE': 'SENTRONG PANGANGASIWA NG LALAWIGAN · AKTIBO ANG SUPERUSER',
    'Master Database Governance · Real-Time Telemetry · Content Moderation': 'Pamamahala ng Master Database · Live na Telemetriya · Moderasyon',
    'Sync Firebase': 'I-sync sa Firebase',
    'Pull Cloud': 'Kunin sa Cloud',
    'JSON Backup': 'Backup na JSON',
    'Security Vault': 'Vault ng Seguridad',
    'STAKEHOLDER DISTRIBUTION': 'DISTRIBUSYON NG MGA MIYEMBRO',
    'Network Composition': 'Komposisyon ng Network',
    'Farmers': 'Mga Magsasaka',
    'Buyers & Traders': 'Mga Mamimili at Mangangalakal',
    'Cooperatives': 'Mga Kooperatiba',
    'Government / LGU': 'Gobyerno / LGU',
    'LOGISTICS & ESCROW': 'LOHISTIKA AT ESCROW',
    'Order Fulfillment': 'Katuparan ng mga Order',
    'View Orders →': 'Tingnan ang mga Order →',
    'Completed': 'Nakumpleto',
    'In-Transit': 'Nasa Biyahe',
    'Pending': 'Nakabinbin',
    'TRUST & SAFETY': 'TIWALA AT KALIGTASAN',
    'System Health': 'Kalusugan ng Sistema',
    'Verified Accounts': 'Mga Beripikadong Akawnt',
    'Pending ID Queue': 'Nakabinbing Beripikasyon ng ID',
    'Open User Reports': 'Mga Bukas na Report',
    'ACTIVE SESSIONS': 'MGA AKTIBONG SESYON',
    'Online right now': 'Online ngayon',
    'IN TRANSIT': 'NASA BIYAHE',
    'Live dispatches': 'Live na paghahatid',
    'VERIFICATIONS': 'MGA BERIPIKASYON',
    'Pending ID review': 'Naghihintay ng pagsusuri',
    'COMMODITIES': 'MGA PANANIM',
    'Active harvest lots': 'Aktibong pananim',
    'REPORTS & BANS': 'MGA REPORT AT BAN',
    'Moderation queue': 'Pila ng moderasyon',
    'Live Overview': 'Live na Buod',
    'Verifications': 'Beripikasyon',
    'Accounts': 'Mga Akawnt',
    'Orders & Escrow': 'Mga Order at Escrow',
    'Reports & Bans': 'Mga Report at Ban',
    'Users': 'Mga User',
    'Orders': 'Mga Order',
    'Coops': 'Kooperatiba',

    /* AgriBee AI */
    'AgriBee Multi-Agent AI': 'AgriBee Multi-Agent AI',
    'Listen': 'Pakinggan',
    'Ask in English, Tagalog, or Ilocano...': 'Magtanong sa Tagalog, English, o Ilocano...',
    'Send': 'Ipadala',
    'Cabbage price today?': 'Presyo ng repolyo ngayon?',
    'Rain forecast in Kayapa?': 'Uulan ba sa Kayapa?',
    'Nearest suppliers': 'Pinakamalapit na suplayer',
    'Route to NVAT Bambang': 'Ruta papuntang NVAT Bambang',
  };

  /* Build Reverse Map (TL -> EN) for complete bidirectional switching */
  const PHRASE_TL_TO_EN = {
    '← Bumalik': '← Back',
    'Bumalik': 'Back',
    'Magsasaka (Farmer)': 'Farmer',
    'Mamimili (Buyer)': 'Buyer',
    'Kooperatiba (Cooperative)': 'Cooperative',
    'Gobyerno (Government Moderator)': 'Government Moderator',
    'Mga Abiso (Notifications)': 'Notifications',
    'Mga Abiso': 'Notifications',
    'Usapan sa Komunidad': 'Community Chat',
    'Pamilihan at Mapa': 'Marketplace-Map',
    'Mensahe at Order': 'Messages-Orders',
    'Imbentaryo': 'Inventory',
    'Tahanan': 'Home',
    'Pangangasiwa': 'Admin',
    'Mag-Log In': 'Log In',
    'Mag-Log Out': 'Log Out',
    'Magrehistro': 'Register',
    'Gabay': 'Guide'
  };
  for (const [en, tl] of Object.entries(PHRASE_EN_TO_TL)) {
    if (en && tl && en !== tl && !PHRASE_TL_TO_EN[tl]) {
      PHRASE_TL_TO_EN[tl] = en;
    }
  }

  /* Dynamic Pattern Translators (handles numbers & interpolated values cleanly) */
  const DYNAMIC_EN_TO_TL = [
    [/^Feels\s+(-?\d+°?)$/i, 'Ramdam $1'],
    [/^Hum(?:idity)?\s+(\d+%)$/i, 'Halumigmig $1'],
    [/^Rain\s+(\d+%)$/i, 'Ulan $1'],
    [/^Wind\s+(.+)$/i, 'Hangin $1'],
    [/^(\d+)\s+waiting$/i, '$1 naghihintay'],
    [/^(\d+)\s+open$/i, '$1 bukas'],
    [/^Posts\s*\((\d+)\)$/i, 'Mga Post ($1)'],
    [/^Commodities\s*\((\d+)\)$/i, 'Mga Pananim ($1)'],
    [/^Saved Accounts on this Device\s*\((\d+)\)$/i, 'Mga Naka-save na Akawnt sa Device na Ito ($1)'],
    [/^Master Stakeholder Accounts Database\s*\((\d+)\)$/i, 'Master Database ng mga Akawnt ($1)'],
    [/^User Reports & Moderation Queue\s*\((\d+)\)$/i, 'Mga Report ng User at Moderasyon ($1)'],
    [/^Synced\s+(.+)$/i, 'Na-sync $1']
  ];
  const DYNAMIC_TL_TO_EN = [
    [/^Ramdam\s+(-?\d+°?)$/i, 'Feels $1'],
    [/^Halumigmig\s+(\d+%)$/i, 'Hum $1'],
    [/^Ulan\s+(\d+%)$/i, 'Rain $1'],
    [/^Hangin\s+(.+)$/i, 'Wind $1'],
    [/^(\d+)\s+naghihintay$/i, '$1 waiting'],
    [/^(\d+)\s+bukas$/i, '$1 open'],
    [/^Mga Post\s*\((\d+)\)$/i, 'Posts ($1)'],
    [/^Mga Pananim\s*\((\d+)\)$/i, 'Commodities ($1)'],
    [/^Mga Naka-save na Akawnt sa Device na Ito\s*\((\d+)\)$/i, 'Saved Accounts on this Device ($1)'],
    [/^Master Database ng mga Akawnt\s*\((\d+)\)$/i, 'Master Stakeholder Accounts Database ($1)'],
    [/^Mga Report ng User at Moderasyon\s*\((\d+)\)$/i, 'User Reports & Moderation Queue ($1)'],
    [/^Na-sync\s+(.+)$/i, 'Synced $1']
  ];

  // Build lowercase index once for O(1) instant lookups
  const LOWER_EN_TO_TL = {};
  const LOWER_TL_TO_EN = {};
  for (const [k, v] of Object.entries(PHRASE_EN_TO_TL)) LOWER_EN_TO_TL[k.toLowerCase()] = v;
  for (const [k, v] of Object.entries(PHRASE_TL_TO_EN)) LOWER_TL_TO_EN[k.toLowerCase()] = v;

  let currentLang = localStorage.getItem('agrimatch_lang') || 'en';
  let isTranslatingDom = false;
  let observerTimer = null;

  function translateTextString(trimmed, isTagalog) {
    const map = isTagalog ? PHRASE_EN_TO_TL : PHRASE_TL_TO_EN;
    const lowerMap = isTagalog ? LOWER_EN_TO_TL : LOWER_TL_TO_EN;
    if (map[trimmed]) return map[trimmed];
    const low = trimmed.toLowerCase();
    if (lowerMap[low]) return lowerMap[low];
    const rules = isTagalog ? DYNAMIC_EN_TO_TL : DYNAMIC_TL_TO_EN;
    for (let i = 0; i < rules.length; i++) {
      if (rules[i][0].test(trimmed)) {
        return trimmed.replace(rules[i][0], rules[i][1]);
      }
    }
    return null;
  }

  /* ========================================================================
     DOM WALKING TRANSLATION ENGINE
     Deeply scans and translates text nodes, placeholders, buttons, and titles.
     ======================================================================== */
  function translateDom(container, targetLang) {
    if (isTranslatingDom) return;
    const root = container || document.getElementById('appRoot') || document.body;
    if (!root) return;

    isTranslatingDom = true;
    try {
      const lang = targetLang || currentLang;
      const isTagalog = (lang === 'tl');

      // 1. Walk All Text Nodes
      const walker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_TEXT,
        {
          acceptNode: function (node) {
            if (!node || !node.parentNode) return NodeFilter.FILTER_REJECT;
            const tag = node.parentNode.tagName;
            if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'CODE' || tag === 'SVG' || tag === 'PATH') {
              return NodeFilter.FILTER_REJECT;
            }
            if (node.parentNode.classList && node.parentNode.classList.contains('lang-select-pill')) {
              return NodeFilter.FILTER_REJECT;
            }
            const val = node.nodeValue.trim();
            return val.length > 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
          }
        },
        false
      );

      const nodesToReplace = [];
      while (walker.nextNode()) {
        nodesToReplace.push(walker.currentNode);
      }

      nodesToReplace.forEach((node) => {
        const raw = node.nodeValue;
        const trimmed = raw.trim();
        if (!trimmed) return;
        const translated = translateTextString(trimmed, isTagalog);
        if (translated && translated !== trimmed) {
          node.nodeValue = raw.replace(trimmed, translated);
        }
      });

      // 2. Translate Form Placeholders, Titles, Aria-Labels & Select Options
      const interactiveElements = root.querySelectorAll('input, textarea, button, select, [title], [aria-label]');
      interactiveElements.forEach((el) => {
        if (el.classList && el.classList.contains('lang-select-pill')) return;

        if (el.placeholder) {
          const tPh = translateTextString(el.placeholder.trim(), isTagalog);
          if (tPh) el.placeholder = tPh;
        }
        if (el.title) {
          const tTitle = translateTextString(el.title.trim(), isTagalog);
          if (tTitle) el.title = tTitle;
        }
        const aria = el.getAttribute('aria-label');
        if (aria) {
          const tAria = translateTextString(aria.trim(), isTagalog);
          if (tAria) el.setAttribute('aria-label', tAria);
        }
        if (el.tagName === 'SELECT') {
          Array.from(el.options).forEach((opt) => {
            const tOpt = translateTextString(opt.textContent.trim(), isTagalog);
            if (tOpt) opt.textContent = tOpt;
          });
        }
      });

      // Keep all language selector dropdowns & toggle pills synced
      document.querySelectorAll('.lang-select-pill').forEach((sel) => {
        if (sel.tagName === 'SELECT' && sel.value !== lang) sel.value = lang;
      });
      document.documentElement.lang = isTagalog ? 'tl' : 'en';
    } finally {
      isTranslatingDom = false;
    }
  }

  // Auto-translate any asynchronously updated DOM (weather updates, modals, toasts, tabs)
  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => {
      const obs = new MutationObserver(() => {
        if (isTranslatingDom) return;
        if (observerTimer) clearTimeout(observerTimer);
        observerTimer = setTimeout(() => {
          translateDom(document.body, currentLang);
        }, 45);
      });
      if (document.body) {
        obs.observe(document.body, { childList: true, subtree: true });
      }
    });
  }

  return {
    getLang: () => currentLang,
    setLang(lang) {
      if (dict[lang] || lang === 'en' || lang === 'tl') {
        currentLang = lang;
        localStorage.setItem('agrimatch_lang', lang);
        translateDom(document.body, lang);
      }
      return currentLang;
    },
    t(key) {
      const pack = dict[currentLang] || dict.en;
      if (pack[key] !== undefined) return pack[key];

      // Check phrase dictionary
      if (currentLang === 'tl' && PHRASE_EN_TO_TL[key]) {
        return PHRASE_EN_TO_TL[key];
      }
      if (currentLang === 'en' && PHRASE_TL_TO_EN[key]) {
        return PHRASE_TL_TO_EN[key];
      }

      return (dict.en && dict.en[key] !== undefined) ? dict.en[key] : key;
    },
    translateDom,
    dict,
    PHRASE_EN_TO_TL,
    PHRASE_TL_TO_EN
  };
})();
