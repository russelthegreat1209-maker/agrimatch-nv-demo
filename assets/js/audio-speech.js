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
  let lastSfxTime = 0;

  function canPlaySfx(windowMs = 75) {
    if (!sfxEnabled) return false;
    const nowMs = Date.now();
    if (nowMs - lastSfxTime < windowMs) return false;
    lastSfxTime = nowMs;
    return true;
  }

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

  /* Shared Natural Acoustic Helpers (Physical Tactile Clicks + Warm Marimba/Glass Chimes) */
  let noiseBuf = null;
  function getNoiseBuffer(c) {
    if (noiseBuf && noiseBuf.sampleRate === c.sampleRate) return noiseBuf;
    const len = Math.floor(c.sampleRate * 0.06);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.22));
    }
    noiseBuf = buf;
    return buf;
  }

  function playTactileClick(c, when, freq, q, vol, dur) {
    const src = c.createBufferSource();
    src.buffer = getNoiseBuffer(c);
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, when);
    filter.Q.setValueAtTime(q, when);
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(when);
    src.stop(when + dur + 0.005);
  }

  function playAcousticChimeNote(c, freq, when, dur, vol) {
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(3400, freq * 3.2), when);
    lp.frequency.exponentialRampToValueAtTime(Math.max(600, freq * 1.15), when + dur);

    const master = c.createGain();
    master.gain.setValueAtTime(0.0001, when);
    master.gain.linearRampToValueAtTime(vol, when + 0.007);
    master.gain.exponentialRampToValueAtTime(0.0001, when + dur);

    // Warm fundamental + subtle acoustic 2nd harmonic (marimba/kalimba feel)
    const osc1 = c.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, when);

    const osc2 = c.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, when);
    const g2 = c.createGain();
    g2.gain.setValueAtTime(0.18, when);
    g2.gain.exponentialRampToValueAtTime(0.001, when + dur * 0.45);

    osc1.connect(lp);
    osc2.connect(g2);
    g2.connect(lp);
    lp.connect(master);
    master.connect(c.destination);

    osc1.start(when);
    osc2.start(when);
    osc1.stop(when + dur + 0.02);
    osc2.stop(when + dur + 0.02);
  }

  /* 1. Natural Tactile Button Tap (Soft Physical Key / Wooden Micro-Tap) */
  function playTap() {
    if (!canPlaySfx(85)) return;
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    playTactileClick(c, now, 1350, 2.2, 0.14, 0.022);
    playAcousticChimeNote(c, 290, now, 0.032, 0.045);
  }

  /* 2. Smooth Navigation / Tab Switch (Subtle Crisp Mechanical Tick + Soft Air) */
  function playNav() {
    if (!canPlaySfx(85)) return;
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    playTactileClick(c, now, 1650, 2.8, 0.11, 0.02);
    playAcousticChimeNote(c, 523.25, now + 0.012, 0.075, 0.055);
  }

  /* 3. Modern Success Transaction / Order Sent Chime (Apple Pay / GCash-Style Warm Acoustic Double Chime) */
  function playOrder() {
    if (!canPlaySfx(120)) return;
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    playTactileClick(c, now, 1900, 3.0, 0.07, 0.018);
    playAcousticChimeNote(c, 587.33, now, 0.24, 0.13);        // D5 warm chime
    playAcousticChimeNote(c, 880.00, now + 0.095, 0.42, 0.15); // A5 clear acoustic resolution
  }

  /* 4. Natural AgriBee Pop (Warm Organic Kalimba Double Pluck — Zero Robotic Buzz) */
  function playAgriBee() {
    if (!canPlaySfx(100)) return;
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    playTactileClick(c, now, 1500, 2.4, 0.08, 0.018);
    playAcousticChimeNote(c, 659.25, now, 0.14, 0.10);        // E5
    playAcousticChimeNote(c, 987.77, now + 0.075, 0.22, 0.11); // B5
  }

  /* 5. Soft Muted Double-Knock Alert (Non-Robotic Gentle Warning) */
  function playAlert() {
    if (!canPlaySfx(100)) return;
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    playTactileClick(c, now, 750, 1.8, 0.12, 0.03);
    playAcousticChimeNote(c, 330.00, now, 0.09, 0.09);
    playTactileClick(c, now + 0.09, 620, 1.8, 0.12, 0.035);
    playAcousticChimeNote(c, 261.63, now + 0.09, 0.13, 0.09);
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
  let listenersBound = false;
  function initGlobalListeners() {
    if (listenersBound) return;
    listenersBound = true;
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('button, a, .hub-item-card, .pill-tab-btn, .ws-nav-btn, .agribee-chip');
      if (!btn) return;

      // Skip delegated SFX if the button's own onclick handler already played a sound (< 140ms ago)
      if (Date.now() - lastSfxTime >= 140) {
        if (btn.classList.contains('agribee-fab') || btn.dataset.sound === 'bee') {
          playAgriBee();
        } else if (btn.dataset.sound === 'order') {
          playOrder();
        } else if (btn.classList.contains('ws-nav-btn') || btn.classList.contains('pill-tab-btn')) {
          playNav();
        } else {
          playTap();
        }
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
