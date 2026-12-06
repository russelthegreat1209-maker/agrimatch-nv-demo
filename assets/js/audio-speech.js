/* ==========================================================================
   AGRIMATCH NV — Web Audio Synthesizer & Accessibility Talkback Engine
   1. Satisfying Tactile Audio for Tapping, Navigating, Ordering & Cute AgriBee
   2. Web Speech API Talkback for Farmers & Users Who Cannot Read (EN/TL/IL)
   ========================================================================== */
'use strict';

window.AgriAudio = (function () {
  let ctx = null;
  let sfxEnabled = localStorage.getItem('agrimatch_sfx') !== 'off';
  let talkbackEnabled = localStorage.getItem('agrimatch_talkback') === 'on';
  let lastHoverSpoken = '';
  let lastHoverTime = 0;

  function getCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  /* 1. Satisfying Tap Sound (Warm Woodblock / Marimba Pop) */
  function playTap() {
    if (!sfxEnabled) return;
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.055);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  /* 2. Satisfying Navigation / Tab Switch Sound (Soft Airy Chime) */
  function playNav() {
    if (!sfxEnabled) return;
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    const notes = [440, 587.33]; // A4 -> D5
    notes.forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      const start = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.03, start + 0.14);
      gain.gain.setValueAtTime(0.13, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(start);
      osc.stop(start + 0.17);
    });
  }

  /* 3. Satisfying Ordering / Deal Completed Sound (Harvest Cash Register Arpeggio) */
  function playOrder() {
    if (!sfxEnabled) return;
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // C5 E5 G5 C6 E6
    chord.forEach((freq, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = idx === chord.length - 1 ? 'sine' : 'triangle';
      const t = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  /* 4. The Cute Sound of AgriBee (Gentle Bzz-Flutter + Cheerful Melodic Chirp!) */
  function playAgriBee() {
    if (!sfxEnabled) return;
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;

    // Gentle cute bee wing hum (FM modulated soft buzz)
    const carrier = c.createOscillator();
    const mod = c.createOscillator();
    const modGain = c.createGain();
    const humGain = c.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(235, now);
    carrier.frequency.linearRampToValueAtTime(285, now + 0.11);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(38, now);
    modGain.gain.setValueAtTime(45, now);

    humGain.gain.setValueAtTime(0.09, now);
    humGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(humGain);
    humGain.connect(c.destination);

    carrier.start(now);
    mod.start(now);
    carrier.stop(now + 0.13);
    mod.stop(now + 0.13);

    // Cute melodic bee chirp-boop (G5 -> B5 -> D6 -> G6)
    const chirps = [
      { f1: 783.99, f2: 987.77, delay: 0.09, dur: 0.08 },
      { f1: 1174.66, f2: 1567.98, delay: 0.18, dur: 0.13 }
    ];
    chirps.forEach((ch) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      const st = now + ch.delay;
      osc.frequency.setValueAtTime(ch.f1, st);
      osc.frequency.exponentialRampToValueAtTime(ch.f2, st + ch.dur);
      g.gain.setValueAtTime(0.16, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + ch.dur + 0.02);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(st);
      osc.stop(st + ch.dur + 0.03);
    });
  }

  /* 5. Gentle Notification / Alert Bell */
  function playAlert() {
    if (!sfxEnabled) return;
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    [880, 1174.66].forEach((freq, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      const st = now + idx * 0.1;
      osc.frequency.setValueAtTime(freq, st);
      g.gain.setValueAtTime(0.14, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.25);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(st);
      osc.stop(st + 0.27);
    });
  }

  /* ========================================================================
     TALKBACK SPEECH ENGINE (For Farmers & Users Who Cannot Read)
     ======================================================================== */
  function speak(text, force = false) {
    if (!text) return;
    if (!talkbackEnabled && !force) return;
    if (!('speechSynthesis' in window)) return;

    const clean = String(text)
      .replace(/[✨🏪📈➕🔒🔊🌙☀️🐝🌾🥬🍅🍊🥕🫑🫛🍠🫚🥭🍌🐟🧪✓⚠]/g, '')
      .replace(/₱\s*(\d+)/g, '$1 pesos ')
      .replace(/\/kg/gi, ' per kilogram')
      .replace(/\bkg\b/gi, ' kilograms')
      .replace(/\s+/g, ' ')
      .trim();

    if (!clean) return;

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(clean);
      const lang = window.AgriI18n ? window.AgriI18n.getLang() : 'en';
      const voices = window.speechSynthesis.getVoices() || [];

      if (lang === 'tl' || lang === 'il') {
        const filVoice = voices.find((v) => /fil|tl|ph|id/i.test(v.lang) || /filipino|tagalog/i.test(v.name));
        if (filVoice) utter.voice = filVoice;
        utter.lang = filVoice ? filVoice.lang : 'fil-PH';
        utter.rate = 0.96;
      } else {
        const enVoice = voices.find((v) => /en-PH|en-US|en-GB/i.test(v.lang) && /natural|google|microsoft/i.test(v.name)) ||
                        voices.find((v) => /^en/i.test(v.lang));
        if (enVoice) utter.voice = enVoice;
        utter.lang = 'en-PH';
        utter.rate = 1.0;
      }
      utter.pitch = 1.05;

      const indicator = document.getElementById('talkbackIndicator');
      const indicatorText = document.getElementById('talkbackIndicatorText');
      utter.onstart = () => {
        if (indicator) indicator.classList.add('active');
        if (indicatorText) indicatorText.textContent = clean.length > 52 ? clean.slice(0, 50) + '…' : clean;
      };
      utter.onend = () => {
        if (indicator && !talkbackEnabled) indicator.classList.remove('active');
        else if (indicatorText) indicatorText.textContent = 'Talkback Ready — Tap or hover any item';
      };

      window.speechSynthesis.speak(utter);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
    }
  }

  function stopSpeech() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function toggleSfx() {
    sfxEnabled = !sfxEnabled;
    localStorage.setItem('agrimatch_sfx', sfxEnabled ? 'on' : 'off');
    if (sfxEnabled) playAgriBee();
    return sfxEnabled;
  }

  function toggleTalkback() {
    talkbackEnabled = !talkbackEnabled;
    localStorage.setItem('agrimatch_talkback', talkbackEnabled ? 'on' : 'off');
    const indicator = document.getElementById('talkbackIndicator');
    if (talkbackEnabled) {
      playAgriBee();
      if (indicator) indicator.classList.add('active');
      const msg = window.AgriI18n ? window.AgriI18n.t('talkbackOnMsg') : 'Talkback mode is now ON.';
      speak(msg, true);
    } else {
      playTap();
      const msg = window.AgriI18n ? window.AgriI18n.t('talkbackOffMsg') : 'Talkback mode is now OFF.';
      speak(msg, true);
      setTimeout(() => {
        if (indicator) indicator.classList.remove('active');
      }, 1800);
    }
    return talkbackEnabled;
  }

  /* Global Delegated Listeners for Tactile Audio & Auto-Talkback */
  function initGlobalListeners() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('button, a, .hub-item-card, .pill-tab-btn, .ws-nav-btn, .agribee-chip');
      if (!btn) return;

      if (btn.classList.contains('agribee-fab') || btn.dataset.sound === 'bee') {
        playAgriBee();
      } else if (btn.dataset.sound === 'order') {
        playOrder();
      } else if (btn.classList.contains('ws-nav-btn') || btn.classList.contains('pill-tab-btn')) {
        playNav();
      } else {
        playTap();
      }

      if (talkbackEnabled && !btn.dataset.noAutoSpeak) {
        const label = btn.getAttribute('data-talkback') || btn.getAttribute('aria-label') || btn.innerText || btn.textContent;
        if (label && label.trim().length > 0 && label.trim().length < 220) {
          speak(label.trim(), true);
        }
      }
    });

    // Hover talkback when Talkback Mode is active (helps users explore with mouse/touch-drag)
    document.addEventListener('mouseover', (e) => {
      if (!talkbackEnabled) return;
      const target = e.target.closest('[data-talkback], .crop-card, .kpi-card, .ws-nav-btn, .btn');
      if (!target) return;
      const text = target.getAttribute('data-talkback') || target.getAttribute('aria-label') || target.innerText;
      if (!text) return;
      const clean = text.replace(/\s+/g, ' ').trim();
      const now = Date.now();
      if (clean && clean !== lastHoverSpoken && now - lastHoverTime > 900) {
        lastHoverSpoken = clean;
        lastHoverTime = now;
        speak(clean.slice(0, 180), true);
      }
    });
  }

  /* 5b. Celebratory Order Completed Fanfare (Harmonic Shimmer + Warm Finale Chord) */
  function playOrderCompletedFanfare() {
    if (!sfxEnabled) return;
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    const fanfare = [523.25, 659.25, 783.99, 987.77, 1046.50, 1318.51, 1567.98]; // Cmaj9 sparkle
    fanfare.forEach((freq, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = idx >= 4 ? 'sine' : 'triangle';
      const start = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.16, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(start);
      osc.stop(start + 0.58);
    });
  }

  /* 5c. Satisfying Registration Hooray Celebration Fanfare (Triumphant Upbeat Horns & Shimmer Chimes) */
  function playHoorayFanfare() {
    if (!sfxEnabled) return;
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;

    // Upbeat celebratory trumpet/arpeggio notes: C5, E5, G5, C6, E6, G6, C7
    const fanfareNotes = [
      { f: 523.25, t: 0.00, dur: 0.18, vol: 0.24 }, // C5
      { f: 659.25, t: 0.10, dur: 0.18, vol: 0.26 }, // E5
      { f: 783.99, t: 0.20, dur: 0.22, vol: 0.28 }, // G5
      { f: 1046.50, t: 0.32, dur: 0.36, vol: 0.34 }, // C6
      { f: 1318.51, t: 0.44, dur: 0.42, vol: 0.36 }, // E6
      { f: 1567.98, t: 0.56, dur: 0.65, vol: 0.38 }, // G6
      { f: 2093.00, t: 0.68, dur: 0.95, vol: 0.40 }  // C7 Grand finale bell chime
    ];

    fanfareNotes.forEach(n => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = n.f > 1200 ? 'sine' : 'triangle';
      const st = now + n.t;
      osc.frequency.setValueAtTime(n.f, st);
      gain.gain.setValueAtTime(n.vol, st);
      gain.gain.exponentialRampToValueAtTime(0.0001, st + n.dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(st);
      osc.stop(st + n.dur + 0.06);
    });

    // Warm resonant major chord accompaniment underneath (C4, E4, G4, C5)
    [261.63, 329.63, 392.00, 523.25].forEach((bf) => {
      const bOsc = c.createOscillator();
      const bGain = c.createGain();
      bOsc.type = 'triangle';
      const bStart = now + 0.32;
      bOsc.frequency.setValueAtTime(bf, bStart);
      bGain.gain.setValueAtTime(0.14, bStart);
      bGain.gain.exponentialRampToValueAtTime(0.0001, bStart + 1.25);
      bOsc.connect(bGain);
      bGain.connect(c.destination);
      bOsc.start(bStart);
      bOsc.stop(bStart + 1.30);
    });
  }

  return {
    playTap,
    playNav,
    playOrder,
    playConfirm: playOrder,
    playOrderCompletedFanfare,
    playHoorayFanfare,
    playAgriBee,
    playAlert,
    playError: playAlert,
    speak,
    stopSpeech,
    toggleSfx,
    toggleTalkback,
    isSfxOn: () => sfxEnabled,
    isTalkbackOn: () => talkbackEnabled,
    initGlobalListeners
  };
})();
