/* ==========================================================================
 * c176 studio · 秦康民 — Personal Audio Portfolio Interactions (v5)
 * - Living multi-harmonic acoustic wave Hero canvas (reactive to pointer & audio)
 * - Asymmetric Hero Quick-Audition Console synced with Works & Floating Dock
 * - Real 56-bar pre-computed acoustic waveform scrubbers (preview & full modes)
 * - Web Audio API live EQ560 4-band BiquadFilter chain + SVG frequency curve
 * - Service tier card -> contact form pre-selection & Liquid Glass navigation
 * ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const darkSchemeQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  /* ---------- Real 56-Bar Pre-Computed Audio Waveforms (Extracted via ffmpeg) ---------- */
  const WAVEFORM_DATA = {
    'pop-guide': {
      preview: [0.68,0.46,0.3,0.26,0.26,0.29,0.24,0.44,0.31,0.19,0.18,0.39,0.78,0.49,0.5,0.55,0.89,0.88,0.9,0.88,0.84,0.78,0.9,0.92,0.8,0.97,0.97,0.93,0.82,0.84,0.91,0.83,0.84,1.0,0.92,0.78,0.89,0.91,0.88,0.86,0.92,0.93,0.86,0.86,0.91,0.95,0.9,0.93,0.96,0.87,0.85,0.95,0.9,0.9,0.96,1.0],
      full: [0.24,0.18,0.18,0.48,0.4,0.44,0.33,0.59,0.5,0.65,0.52,0.68,0.69,0.66,0.66,0.79,0.78,0.63,0.52,0.48,0.62,0.49,0.76,0.69,0.76,0.67,0.91,0.83,0.99,0.92,0.25,0.49,0.92,0.94,0.94,0.93,0.96,0.96,0.96,1.0,0.77,0.77,0.81,0.92,0.96,0.99,0.88,0.87,0.96,0.93,0.96,0.99,0.98,0.98,0.47,0.6],
    },
    xiadengma: {
      preview: [0.18,0.24,0.26,0.22,0.37,0.63,0.7,0.68,0.75,0.9,0.84,0.71,0.58,0.74,0.81,0.81,0.45,0.87,0.82,0.77,0.68,0.89,0.45,0.24,0.21,0.3,0.8,0.97,0.72,0.48,0.85,0.75,0.87,0.4,0.79,1.0,0.94,0.97,0.89,0.89,0.62,0.55,0.71,0.66,0.96,0.75,0.32,0.9,0.7,0.7,0.57,0.69,0.96,0.72,0.74,0.68],
      full: [0.71,0.88,0.86,0.92,0.88,0.97,0.92,0.95,0.93,0.97,0.94,0.97,0.96,0.91,0.97,0.94,0.97,0.94,0.96,0.96,0.94,0.91,0.94,0.9,0.85,0.51,0.93,0.93,0.86,0.87,0.87,0.56,0.51,0.57,0.63,0.57,0.57,0.6,0.81,0.96,0.97,0.85,0.97,1.0,0.96,0.94,0.97,0.94,0.97,0.96,0.93,0.94,0.92,0.93,0.9,0.18],
    },
    koishii: {
      preview: [0.19,0.57,0.59,0.78,0.71,0.69,0.42,0.55,0.67,0.33,0.59,0.84,0.86,0.67,0.63,0.31,0.49,0.61,0.28,0.74,0.82,0.82,0.62,0.8,0.56,0.51,0.51,0.94,1.0,0.27,0.81,0.69,0.74,0.57,0.26,0.6,0.85,0.78,0.41,0.53,0.57,0.88,0.75,0.76,0.5,0.82,0.69,0.84,0.66,0.76,0.73,0.74,0.91,0.79,0.57,0.18],
      full: [0.28,0.4,0.48,0.38,0.6,0.9,0.97,0.93,0.91,0.93,0.97,0.91,0.96,0.96,1.0,0.94,0.95,0.99,0.99,0.98,0.92,0.89,0.93,0.94,0.93,0.9,0.92,0.92,0.93,0.95,0.96,0.92,0.96,0.97,0.99,0.96,0.94,0.98,0.97,1.0,0.97,0.88,0.91,0.95,0.95,0.91,0.92,0.97,0.94,0.91,0.94,0.96,0.94,0.93,0.22,0.18],
    },
    lese: {
      preview: [0.51,0.56,0.57,0.27,0.68,0.62,0.27,0.53,0.59,0.31,0.56,0.54,0.42,0.6,0.55,0.53,0.63,0.84,0.85,0.81,0.67,0.91,0.18,0.46,0.59,0.33,0.43,0.59,0.5,0.73,0.5,0.29,0.63,0.45,0.42,0.47,0.67,0.63,0.38,0.35,0.62,0.53,0.56,0.92,0.71,1.0,0.73,0.74,0.41,0.54,0.64,0.45,0.48,0.53,0.4,0.61],
      full: [0.18,0.28,0.39,0.69,0.82,0.79,0.82,0.89,0.84,0.96,0.88,0.86,0.9,1.0,0.85,0.89,0.89,0.84,0.9,0.88,0.91,0.83,0.77,0.85,0.59,0.5,0.52,0.49,0.52,0.52,0.47,0.88,0.87,0.94,0.91,0.88,0.89,0.97,0.88,0.9,0.88,0.88,0.9,0.88,0.9,0.83,0.88,0.89,0.83,0.86,0.89,0.81,0.35,0.37,0.4,0.22],
    },
  };

  /* ---------- 1. Topbar Scroll Morph, Scroll Progress & Gliding Nav Pill ---------- */
  const topbar = document.getElementById('topbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const heroParallax = document.getElementById('heroParallax');
  const desktopNav = document.getElementById('desktopNav');
  const navIndicator = document.getElementById('navIndicator');
  const desktopNavLinks = Array.from(document.querySelectorAll('#desktopNav .nav__link'));
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const allNavLinks = document.querySelectorAll('.nav__link, .mobile-menu__link');

  function moveNavIndicator(targetLink) {
    if (!desktopNav || !navIndicator) return;
    if (!targetLink) {
      navIndicator.classList.remove('is-visible');
      return;
    }
    const navRect = desktopNav.getBoundingClientRect();
    const linkRect = targetLink.getBoundingClientRect();
    if (!linkRect.width) return;
    navIndicator.style.width = `${linkRect.width}px`;
    navIndicator.style.transform = `translate3d(${linkRect.left - navRect.left}px, -50%, 0)`;
    navIndicator.classList.add('is-visible');
  }

  let currentActiveNav = null;
  desktopNavLinks.forEach((link) => {
    link.addEventListener('pointerenter', () => moveNavIndicator(link));
  });
  desktopNav?.addEventListener('pointerleave', () => moveNavIndicator(currentActiveNav));

  window.addEventListener(
    'resize',
    () => {
      if (currentActiveNav) moveNavIndicator(currentActiveNav);
    },
    { passive: true }
  );

  function closeMobileMenu() {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', '打开导航菜单');
    mobileMenu.hidden = true;
  }

  navToggle?.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!isOpen));
    navToggle.setAttribute('aria-label', isOpen ? '打开导航菜单' : '关闭导航菜单');
    mobileMenu.hidden = isOpen;
  });

  allNavLinks.forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });

  const sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = '#' + entry.target.id;
          let matchedDesktop = null;
          allNavLinks.forEach((a) => {
            const match = a.getAttribute('href') === id;
            a.classList.toggle('is-active', match);
            if (match) {
              a.setAttribute('aria-current', 'location');
              if (a.classList.contains('nav__link')) matchedDesktop = a;
            } else {
              a.removeAttribute('aria-current');
            }
          });
          currentActiveNav = matchedDesktop;
          moveNavIndicator(matchedDesktop);
        });
      },
      { rootMargin: '-32% 0px -56% 0px' }
    );
    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  let scrollTicking = false;
  function updateScrollEffects() {
    scrollTicking = false;
    const y = window.scrollY || window.pageYOffset || 0;

    if (topbar) {
      topbar.classList.toggle('is-scrolled', y > 20);
    }

    if (scrollProgress) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, y / maxScroll));
      scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (heroParallax && !prefersReducedMotion) {
      if (y < 620) {
        const p = Math.min(1, Math.max(0, y / 520));
        const scale = 1 - p * 0.032;
        const shiftY = -p * 20;
        const opacity = 1 - p * 0.55;
        heroParallax.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        heroParallax.style.opacity = opacity.toFixed(3);
      } else {
        heroParallax.style.opacity = '0.45';
      }
    }
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollEffects);
      }
    },
    { passive: true }
  );
  updateScrollEffects();

  /* ---------- 2. Scroll Reveals & Metric Count-Up ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px 48px 0px', threshold: 0.01 }
    );
    const vh = window.innerHeight || 800;
    revealEls.forEach((el) => {
      if (el.getBoundingClientRect().top < vh + 48) {
        el.classList.add('is-revealed');
      } else {
        revealObserver.observe(el);
      }
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  }

  const metricEls = document.querySelectorAll('.metric-num[data-count-to]');
  if (!prefersReducedMotion && 'IntersectionObserver' in window && metricEls.length) {
    const metricObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          metricObserver.unobserve(el);
          const target = parseFloat(el.dataset.countTo || '0');
          const decimals = parseInt(el.dataset.decimals || '0', 10);
          const suffix = el.dataset.suffix || '';
          const duration = 680;
          const start = performance.now();

          function step(now) {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            const val = target * eased;
            el.textContent = (decimals > 0 ? val.toFixed(decimals) : Math.round(val).toString()) + suffix;
            if (t < 1) requestAnimationFrame(step);
            else el.textContent = (decimals > 0 ? target.toFixed(decimals) : Math.round(target).toString()) + suffix;
          }
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.35 }
    );
    metricEls.forEach((el) => metricObserver.observe(el));
  }

  /* ---------- 3. Anodized Card Sheen & EQ560 3D Tilt ---------- */
  const finePointer = Boolean(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  if (finePointer && !prefersReducedMotion) {
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener(
        'pointermove',
        (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
          card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
        },
        { passive: true }
      );
    });

    const pluginTilt = document.getElementById('pluginTilt');
    const pluginFrame = pluginTilt?.querySelector('.plugin-showcase__frame');
    if (pluginTilt && pluginFrame) {
      pluginTilt.addEventListener(
        'pointermove',
        (e) => {
          const rect = pluginTilt.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          pluginFrame.style.setProperty('--rx', `${(-ny * 6).toFixed(2)}deg`);
          pluginFrame.style.setProperty('--ry', `${(nx * 6).toFixed(2)}deg`);
          pluginFrame.style.setProperty('--gx', `${((nx + 0.5) * 100).toFixed(1)}%`);
          pluginFrame.style.setProperty('--gy', `${((ny + 0.5) * 100).toFixed(1)}%`);
        },
        { passive: true }
      );
      pluginTilt.addEventListener('pointerleave', () => {
        pluginFrame.style.setProperty('--rx', '0deg');
        pluginFrame.style.setProperty('--ry', '0deg');
      });
    }
  }

  /* ---------- 4. Works Category Segmented Filter ---------- */
  const filterBtns = document.querySelectorAll('#works .segmented__btn');
  const workCards = Array.from(document.querySelectorAll('.work-card'));
  const consoleTracks = Array.from(document.querySelectorAll('.console-track'));
  const heroPlayBtn = document.getElementById('heroPlayBtn');
  const heroPlayLabel = document.getElementById('heroPlayLabel');

  function getVisibleCards() {
    return workCards.filter((c) => !c.classList.contains('is-hidden'));
  }

  function findCardById(id) {
    return workCards.find((c) => c.dataset.id === id) || null;
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cat;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.setAttribute('aria-pressed', String(active));
        b.setAttribute('aria-selected', String(active));
      });

      workCards.forEach((card) => {
        const cats = (card.dataset.cat || '').split(' ');
        const show = cat === 'all' || cats.includes(cat);
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ---------- 5. Audio Engine + Real 56-Bar Waveforms + Live EQ560 Filter Chain ---------- */
  const audio = new Audio();
  audio.preload = 'metadata';

  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let hpfNode = null;
  let lowShelfNode = null;
  let midPeakNode = null;
  let highShelfNode = null;
  let masterGainNode = null;
  let webAudioReady = false;
  let audioEnergy = 0;

  const EQ_PRESETS = {
    bypass: {
      label: '直通 Bypass',
      shortLabel: 'Bypass',
      hint: '当前为原始混音直通，无额外滤波',
      hpf: 10,
      lowFreq: 65,
      lowGain: 0,
      midFreq: 3200,
      midQ: 1.0,
      midGain: 0,
      highFreq: 8500,
      highGain: 0,
      trim: 1.0,
    },
    pultec: {
      label: 'Pultec 低频',
      shortLabel: 'Pultec',
      hint: '模拟 65Hz 低频厚实提升 + 280Hz 浑浊微切',
      hpf: 25,
      lowFreq: 65,
      lowGain: 4.2,
      midFreq: 280,
      midQ: 1.1,
      midGain: -1.6,
      highFreq: 8000,
      highGain: 0.8,
      trim: 0.86,
    },
    vocal: {
      label: '8kHz 空气感',
      shortLabel: '8kHz 空气',
      hint: '75Hz 低切 + 3.2kHz 存在感 + 8.5kHz 高频空气搁架',
      hpf: 75,
      lowFreq: 120,
      lowGain: -1.0,
      midFreq: 3200,
      midQ: 1.1,
      midGain: 2.4,
      highFreq: 8500,
      highGain: 4.0,
      trim: 0.88,
    },
    master: {
      label: '总线清晰度',
      shortLabel: '总线清晰',
      hint: '32Hz 洁净低切 + 340Hz 减淤 + 9.5kHz 细腻延展',
      hpf: 32,
      lowFreq: 75,
      lowGain: 1.8,
      midFreq: 340,
      midQ: 1.3,
      midGain: -1.8,
      highFreq: 9500,
      highGain: 2.8,
      trim: 0.9,
    },
  };

  let currentEqPreset = 'bypass';

  function applyEqNodes(presetKey) {
    const p = EQ_PRESETS[presetKey] || EQ_PRESETS.bypass;
    if (!webAudioReady || !audioCtx || !hpfNode) return;
    const now = audioCtx.currentTime;
    const tc = 0.035;
    hpfNode.frequency.setTargetAtTime(p.hpf, now, tc);
    lowShelfNode.frequency.setTargetAtTime(p.lowFreq, now, tc);
    lowShelfNode.gain.setTargetAtTime(p.lowGain, now, tc);
    midPeakNode.frequency.setTargetAtTime(p.midFreq, now, tc);
    midPeakNode.Q.setTargetAtTime(p.midQ, now, tc);
    midPeakNode.gain.setTargetAtTime(p.midGain, now, tc);
    highShelfNode.frequency.setTargetAtTime(p.highFreq, now, tc);
    highShelfNode.gain.setTargetAtTime(p.highGain, now, tc);
    masterGainNode.gain.setTargetAtTime(p.trim, now, tc);
  }

  function ensureWebAudio() {
    if (webAudioReady) {
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      const source = audioCtx.createMediaElementSource(audio);

      hpfNode = audioCtx.createBiquadFilter();
      hpfNode.type = 'highpass';
      hpfNode.Q.value = 0.707;

      lowShelfNode = audioCtx.createBiquadFilter();
      lowShelfNode.type = 'lowshelf';

      midPeakNode = audioCtx.createBiquadFilter();
      midPeakNode.type = 'peaking';

      highShelfNode = audioCtx.createBiquadFilter();
      highShelfNode.type = 'highshelf';

      masterGainNode = audioCtx.createGain();
      masterGainNode.gain.value = 1.0;

      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.78;

      source.connect(hpfNode);
      hpfNode.connect(lowShelfNode);
      lowShelfNode.connect(midPeakNode);
      midPeakNode.connect(highShelfNode);
      highShelfNode.connect(masterGainNode);
      masterGainNode.connect(analyser);
      analyser.connect(audioCtx.destination);

      freqData = new Uint8Array(analyser.frequencyBinCount);
      webAudioReady = true;
      applyEqNodes(currentEqPreset);
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
    } catch (_) {
      webAudioReady = false;
    }
  }

  // Render smooth SVG frequency response curve (20Hz .. 20kHz log scale)
  const eqCurveLine = document.getElementById('eqCurveLine');
  const eqCurveArea = document.getElementById('eqCurveArea');
  const eqAuditionStatus = document.getElementById('eqAuditionStatus');
  const eqPresetBtns = Array.from(document.querySelectorAll('[data-eq-preset]'));
  const dockEqBadge = document.getElementById('dockEqBadge');

  function evalAnalyticDb(freq, p) {
    let db = 0;
    // 2nd-order Butterworth HPF approximation
    if (p.hpf > 15) {
      const r = freq / p.hpf;
      const mag2 = (r * r * r * r) / (1 + r * r * r * r);
      db += 10 * Math.log10(Math.max(mag2, 1e-6));
    }
    // Smooth shelf & bell approximations in log-frequency space
    if (p.lowGain !== 0) {
      const x = Math.log2(freq / p.lowFreq);
      db += p.lowGain / (1 + Math.exp(x * 2.1));
    }
    if (p.midGain !== 0) {
      const x = Math.log2(freq / p.midFreq);
      const bw = 0.9 / Math.max(0.4, p.midQ);
      db += p.midGain * Math.exp(-(x * x) / (2 * bw * bw));
    }
    if (p.highGain !== 0) {
      const x = Math.log2(freq / p.highFreq);
      db += p.highGain / (1 + Math.exp(-x * 2.1));
    }
    return db;
  }

  function renderEqCurve(presetKey) {
    if (!eqCurveLine || !eqCurveArea) return;
    const p = EQ_PRESETS[presetKey] || EQ_PRESETS.bypass;
    const nPts = 64;
    const minF = 20;
    const maxF = 20000;
    const freqs = new Float32Array(nPts);
    for (let i = 0; i < nPts; i++) {
      freqs[i] = minF * Math.pow(maxF / minF, i / (nPts - 1));
    }

    const dbVals = new Array(nPts).fill(0);
    if (webAudioReady && hpfNode && lowShelfNode && midPeakNode && highShelfNode) {
      const mag = new Float32Array(nPts);
      const ph = new Float32Array(nPts);
      [hpfNode, lowShelfNode, midPeakNode, highShelfNode].forEach((node) => {
        node.getFrequencyResponse(freqs, mag, ph);
        for (let i = 0; i < nPts; i++) {
          dbVals[i] += 20 * Math.log10(Math.max(mag[i], 1e-4));
        }
      });
    } else {
      for (let i = 0; i < nPts; i++) {
        dbVals[i] = evalAnalyticDb(freqs[i], p);
      }
    }

    const W = 360;
    const midY = 42;
    const scaleY = 4.6; // ~ +/- 8dB full range
    const pts = dbVals.map((db, i) => {
      const x = (i / (nPts - 1)) * W;
      const clamped = Math.max(-7.5, Math.min(7.5, db));
      const y = midY - clamped * scaleY;
      return `${x.toFixed(1)} ${y.toFixed(1)}`;
    });

    const lineD = `M ${pts.join(' L ')}`;
    const areaD = `${lineD} L ${W} ${midY} L 0 ${midY} Z`;
    eqCurveLine.setAttribute('d', lineD);
    eqCurveArea.setAttribute('d', areaD);
  }

  function setEqPreset(presetKey, autoAudition = false) {
    if (!EQ_PRESETS[presetKey]) return;
    currentEqPreset = presetKey;
    const p = EQ_PRESETS[presetKey];

    eqPresetBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.eqPreset === presetKey));
    });

    if (eqAuditionStatus) {
      eqAuditionStatus.textContent = p.hint;
    }

    if (dockEqBadge) {
      if (presetKey === 'bypass') {
        dockEqBadge.hidden = true;
      } else {
        dockEqBadge.hidden = false;
        dockEqBadge.textContent = `EQ · ${p.shortLabel || p.label} ×`;
      }
    }

    if (autoAudition && presetKey !== 'bypass') {
      ensureWebAudio();
      applyEqNodes(presetKey);
      if (audio.paused) {
        const target = activeCard || workCards[0];
        if (target) loadAndPlay(target, activeCard ? activeMode : 'preview', true);
      }
    } else if (webAudioReady) {
      applyEqNodes(presetKey);
    }

    // Slight delay if nodes just updated so getFrequencyResponse reflects target or use analytic
    setTimeout(() => renderEqCurve(presetKey), 60);
    renderEqCurve(presetKey);
  }

  eqPresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setEqPreset(btn.dataset.eqPreset || 'bypass', true);
    });
  });

  dockEqBadge?.addEventListener('click', () => {
    setEqPreset('bypass', false);
  });

  renderEqCurve('bypass');

  /* ---------- Build 56-Bar Waveforms Inside Each Work Card ---------- */
  function renderCardWaveformBars(card, mode) {
    const container = card.querySelector('.waveform-bars');
    if (!container) return;
    const id = card.dataset.id;
    const data = (WAVEFORM_DATA[id] && WAVEFORM_DATA[id][mode]) || (WAVEFORM_DATA[id] && WAVEFORM_DATA[id].preview) || [];
    const count = data.length || 56;
    if (container.children.length !== count) {
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i++) {
        const bar = document.createElement('i');
        bar.style.setProperty('--amp', String(data[i] ?? 0.35));
        frag.appendChild(bar);
      }
      container.innerHTML = '';
      container.appendChild(frag);
    } else {
      for (let i = 0; i < count; i++) {
        container.children[i].style.setProperty('--amp', String(data[i] ?? 0.35));
      }
    }
  }

  function setWaveformProgress(card, playedPct, bufferedPct) {
    if (!card) return;
    const bars = card.querySelectorAll('.waveform-bars i');
    if (!bars.length) return;
    const total = bars.length;
    const playedCount = Math.round((Math.max(0, Math.min(100, playedPct)) / 100) * total);
    const bufCount = bufferedPct !== undefined ? Math.round((Math.max(0, Math.min(100, bufferedPct)) / 100) * total) : -1;
    for (let i = 0; i < total; i++) {
      bars[i].classList.toggle('is-played', i < playedCount);
      if (bufCount >= 0) {
        bars[i].classList.toggle('is-buffered', i < bufCount);
      }
    }
  }

  workCards.forEach((card) => renderCardWaveformBars(card, 'preview'));

  /* ---------- Dock & Playback State ---------- */
  const dock = document.getElementById('playerDock');
  const dockCover = document.getElementById('dockCover');
  const dockTitle = document.getElementById('dockTitle');
  const dockSub = document.getElementById('dockSub');
  const dockEqBars = document.getElementById('dockEqBars');
  const dockPlayBtn = document.getElementById('dockPlayBtn');
  const dockPrevBtn = document.getElementById('dockPrevBtn');
  const dockNextBtn = document.getElementById('dockNextBtn');
  const dockMuteBtn = document.getElementById('dockMuteBtn');
  const dockTrack = document.getElementById('dockTrack');
  const dockScrubber = document.getElementById('dockScrubber');
  const dockCurrent = document.getElementById('dockCurrent');
  const dockDuration = document.getElementById('dockDuration');
  const dockModePreview = document.getElementById('dockModePreview');
  const dockModeFull = document.getElementById('dockModeFull');
  const dockClose = document.getElementById('dockClose');

  const previewBlobCache = new Map();
  const inflightPrefetch = new Map();
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);

  let activeCard = null;
  let activeMode = 'preview';
  let isSeeking = false;
  let isLoading = false;
  let loadError = false;
  let loadRequestId = 0;
  let rafId = 0;

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function getKnownDuration(card, mode) {
    const raw = mode === 'full' ? card.dataset.fullDur : card.dataset.previewDur;
    const parsed = parseFloat(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : (mode === 'preview' ? 30 : 0);
  }

  function prefetchPreview(url) {
    if (!url || saveData || previewBlobCache.has(url) || inflightPrefetch.has(url)) {
      return inflightPrefetch.get(url) || Promise.resolve(previewBlobCache.get(url) || null);
    }
    const promise = fetch(url, { credentials: 'same-origin' })
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.blob();
      })
      .then((blob) => {
        const objUrl = URL.createObjectURL(blob);
        previewBlobCache.set(url, objUrl);
        return objUrl;
      })
      .catch(() => null)
      .finally(() => {
        inflightPrefetch.delete(url);
      });

    inflightPrefetch.set(url, promise);
    return promise;
  }

  // Warm first track preview during idle time for instant Hero console playback
  if (!saveData && workCards[0]?.dataset.preview) {
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 350));
    idle(() => prefetchPreview(workCards[0].dataset.preview));
  }

  workCards.forEach((card) => {
    const previewUrl = card.dataset.preview;
    if (!previewUrl) return;
    const warm = () => prefetchPreview(previewUrl);
    card.addEventListener('pointerenter', warm, { passive: true, once: true });
    card.addEventListener('touchstart', warm, { passive: true, once: true });
    card.addEventListener('focusin', warm, { once: true });
  });

  consoleTracks.forEach((btn) => {
    const card = findCardById(btn.dataset.trackTarget);
    if (card?.dataset.preview) {
      btn.addEventListener('pointerenter', () => prefetchPreview(card.dataset.preview), { passive: true, once: true });
    }
  });

  function setTrackProgress(trackEl, playedPct, bufferedPct) {
    if (!trackEl) return;
    trackEl.style.setProperty('--progress', `${Math.max(0, Math.min(100, playedPct)).toFixed(2)}%`);
    if (bufferedPct !== undefined) {
      trackEl.style.setProperty('--buffered', `${Math.max(0, Math.min(100, bufferedPct)).toFixed(2)}%`);
    }
  }

  function getBufferedPct(dur) {
    if (!dur || !audio.buffered || audio.buffered.length === 0) return 0;
    try {
      const end = audio.buffered.end(audio.buffered.length - 1);
      return Math.min(100, (end / dur) * 100);
    } catch (_) {
      return 0;
    }
  }

  function updateMediaSession() {
    if (!('mediaSession' in navigator) || !activeCard) return;
    try {
      const coverAbs = new URL(activeCard.dataset.cover || '', window.location.href).href;
      navigator.mediaSession.metadata = new MediaMetadata({
        title: activeCard.dataset.title || '',
        artist: 'c176 studio · 秦康民',
        album: activeMode === 'full' ? '完整版 · 音频作品集' : '30s 预览 · 音频作品集',
        artwork: coverAbs ? [{ src: coverAbs, sizes: '512x512', type: 'image/webp' }] : [],
      });
      navigator.mediaSession.playbackState = audio.paused ? 'paused' : 'playing';
    } catch (_) {}
  }

  function updateLiveEqBars(now) {
    if (audio.paused || isLoading || prefersReducedMotion) {
      audioEnergy *= 0.88;
      return;
    }

    let levels = [0.35, 0.65, 0.5, 0.4];
    if (analyser && freqData) {
      analyser.getByteFrequencyData(freqData);
      const b0 = (freqData[1] + freqData[2]) / 510;
      const b1 = (freqData[4] + freqData[6]) / 510;
      const b2 = (freqData[9] + freqData[12]) / 510;
      const b3 = (freqData[15] + freqData[18]) / 510;
      const sum = b0 + b1 + b2 + b3;
      if (sum > 0.02) {
        levels = [
          Math.max(0.22, Math.min(1, b0 * 1.25)),
          Math.max(0.22, Math.min(1, b1 * 1.35)),
          Math.max(0.22, Math.min(1, b2 * 1.45)),
          Math.max(0.22, Math.min(1, b3 * 1.6)),
        ];
        audioEnergy += (Math.min(1, sum / 2.2) - audioEnergy) * 0.22;
      } else {
        const t = now * 0.006;
        levels = [
          0.32 + 0.45 * Math.abs(Math.sin(t * 1.1)),
          0.38 + 0.52 * Math.abs(Math.sin(t * 1.45 + 1.2)),
          0.30 + 0.50 * Math.abs(Math.sin(t * 1.85 + 2.4)),
          0.25 + 0.42 * Math.abs(Math.sin(t * 1.25 + 3.6)),
        ];
        audioEnergy += (0.45 - audioEnergy) * 0.1;
      }
    } else {
      const t = now * 0.006;
      levels = [
        0.32 + 0.45 * Math.abs(Math.sin(t * 1.1)),
        0.38 + 0.52 * Math.abs(Math.sin(t * 1.45 + 1.2)),
        0.30 + 0.50 * Math.abs(Math.sin(t * 1.85 + 2.4)),
        0.25 + 0.42 * Math.abs(Math.sin(t * 1.25 + 3.6)),
      ];
      audioEnergy += (0.45 - audioEnergy) * 0.1;
    }

    const applyBars = (container) => {
      if (!container) return;
      const bars = container.children;
      for (let i = 0; i < bars.length && i < levels.length; i++) {
        bars[i].style.transform = `scaleY(${levels[i].toFixed(3)})`;
      }
    };

    applyBars(dockEqBars);
    if (activeCard) {
      applyBars(activeCard.querySelector('.eq-bars'));
      const activeConsole = consoleTracks.find((b) => b.dataset.trackTarget === activeCard.dataset.id);
      if (activeConsole) applyBars(activeConsole.querySelector('.eq-bars'));
    }
  }

  function updateCardLabels() {
    const isPlayingNow = Boolean(activeCard && !audio.paused && !isLoading);

    workCards.forEach((card) => {
      const isCurrent = card === activeCard;
      card.classList.toggle('is-active', isCurrent);
      card.classList.toggle('is-playing', isCurrent && isPlayingNow);
      card.classList.toggle('is-loading', isCurrent && isLoading);

      const modeBtn = card.querySelector('[data-action="toggle-mode"]');
      if (modeBtn) {
        const fullDurStr = formatTime(getKnownDuration(card, 'full'));
        modeBtn.textContent = isCurrent && activeMode === 'full' ? '返回 30s 预览' : `切换完整版（${fullDurStr}）`;
      }

      if (!isCurrent) {
        const sc = card.querySelector('.scrubber');
        const tm = card.querySelector('.inline-player__time');
        if (sc) sc.value = 0;
        renderCardWaveformBars(card, 'preview');
        setWaveformProgress(card, 0, 0);
        if (tm) tm.textContent = `0:00 / ${formatTime(getKnownDuration(card, 'preview'))}`;
      }
    });

    consoleTracks.forEach((btn) => {
      const isCurrent = Boolean(activeCard && btn.dataset.trackTarget === activeCard.dataset.id);
      btn.classList.toggle('is-active', isCurrent);
      btn.classList.toggle('is-playing', isCurrent && isPlayingNow);
    });

    if (heroPlayBtn && heroPlayLabel) {
      heroPlayBtn.classList.toggle('is-playing', isPlayingNow);
      heroPlayLabel.textContent = isPlayingNow ? `暂停 · ${activeCard.dataset.title}` : '试听精选代表作';
    }

    if (dock) {
      dock.classList.toggle('is-playing', isPlayingNow);
      dock.classList.toggle('is-loading', isLoading);
    }
    if (dockModePreview && dockModeFull) {
      dockModePreview.setAttribute('aria-pressed', String(activeMode === 'preview'));
      dockModeFull.setAttribute('aria-pressed', String(activeMode === 'full'));
    }
    if (activeCard && dockSub) {
      if (loadError) {
        dockSub.textContent = '加载失败，请点击播放重试';
      } else if (isLoading) {
        dockSub.textContent = `缓冲中… · ${activeMode === 'full' ? '完整版' : '30s 预览'}`;
      } else {
        const modeText = activeMode === 'full' ? '完整版' : '30s 预览';
        dockSub.textContent = `${modeText} · ${activeCard.dataset.artist || ''}`;
      }
    }
    updateMediaSession();
  }

  function showDock(card) {
    if (!dock) return;
    dockCover.src = card.dataset.cover || '';
    dockCover.alt = card.dataset.title || '';
    dockTitle.textContent = card.dataset.title || '';
    dock.hidden = false;
    document.body.classList.add('has-player');
  }

  function syncTimeUI() {
    if (!activeCard) return;
    const knownDur = getKnownDuration(activeCard, activeMode);
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : knownDur;
    const cur = audio.currentTime || 0;
    const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
    const bufPct =
      previewBlobCache.has(activeCard.dataset.preview) && activeMode === 'preview'
        ? 100
        : getBufferedPct(dur);

    if (!isSeeking) {
      if (dockScrubber) dockScrubber.value = pct;
      setTrackProgress(dockTrack, pct, bufPct);
      const cardScrubber = activeCard.querySelector('.scrubber');
      if (cardScrubber) cardScrubber.value = pct;
      setWaveformProgress(activeCard, pct, bufPct);
    } else {
      const seekVal = parseFloat(dockScrubber?.value || '0');
      setTrackProgress(dockTrack, seekVal, bufPct);
      setWaveformProgress(activeCard, seekVal, bufPct);
    }

    if (dockCurrent) dockCurrent.textContent = formatTime(cur);
    if (dockDuration) dockDuration.textContent = dur > 0 ? formatTime(dur) : '--:--';

    const cardTime = activeCard.querySelector('.inline-player__time');
    if (cardTime) cardTime.textContent = `${formatTime(cur)} / ${dur > 0 ? formatTime(dur) : '--:--'}`;
  }

  function stopRaf() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    audioEnergy = 0;
  }

  function startRaf() {
    if (rafId || audio.paused || document.hidden) return;
    const tick = (now) => {
      syncTimeUI();
      updateLiveEqBars(now);
      if (!audio.paused && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };
    rafId = requestAnimationFrame(tick);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopRaf();
    else if (!audio.paused) startRaf();
  });

  async function loadAndPlay(card, mode, autoPlay = true) {
    const rawSrc = mode === 'full' ? card.dataset.full : card.dataset.preview;
    if (!rawSrc) return;

    if (autoPlay) ensureWebAudio();

    const reqId = ++loadRequestId;
    const changedTrack = activeCard !== card;
    const changedMode = activeMode !== mode;

    activeCard = card;
    activeMode = mode;
    loadError = false;
    showDock(card);
    renderCardWaveformBars(card, mode);

    if (changedTrack || changedMode || !audio.src) {
      stopRaf();
      isLoading = true;
      const knownDur = getKnownDuration(card, mode);
      if (dockScrubber) dockScrubber.value = 0;
      setTrackProgress(dockTrack, 0, 0);
      setWaveformProgress(card, 0, 0);
      if (dockCurrent) dockCurrent.textContent = '0:00';
      if (dockDuration) dockDuration.textContent = knownDur > 0 ? formatTime(knownDur) : '--:--';
      updateCardLabels();

      let resolvedSrc = rawSrc;
      if (mode === 'preview') {
        if (previewBlobCache.has(rawSrc)) {
          resolvedSrc = previewBlobCache.get(rawSrc);
        } else if (!saveData) {
          prefetchPreview(rawSrc);
        }
      }

      if (reqId !== loadRequestId) return;
      audio.src = resolvedSrc;
      audio.load();
    }

    if (autoPlay) {
      try {
        await audio.play();
        if (reqId === loadRequestId) {
          isLoading = false;
          loadError = false;
          updateCardLabels();
          startRaf();
          warmAdjacentPreview(card);
        }
      } catch (err) {
        if (reqId === loadRequestId && err?.name !== 'AbortError') {
          isLoading = false;
          updateCardLabels();
        }
      }
    } else {
      isLoading = false;
      updateCardLabels();
    }
  }

  function warmAdjacentPreview(currentCard) {
    if (saveData) return;
    const list = getVisibleCards();
    const idx = list.indexOf(currentCard);
    if (idx === -1 || list.length < 2) return;
    const nextCard = list[(idx + 1) % list.length];
    if (nextCard?.dataset.preview) {
      setTimeout(() => prefetchPreview(nextCard.dataset.preview), 600);
    }
  }

  function togglePlayForCard(card) {
    if (activeCard === card && audio.src && !loadError) {
      if (audio.paused) {
        ensureWebAudio();
        audio
          .play()
          .then(() => {
            isLoading = false;
            updateCardLabels();
            startRaf();
          })
          .catch(() => {});
      } else {
        audio.pause();
        stopRaf();
        updateCardLabels();
      }
    } else {
      loadAndPlay(card, activeCard === card ? activeMode : 'preview', true);
    }
  }

  function stepTrack(delta) {
    const list = getVisibleCards();
    if (!list.length) return;
    const idx = activeCard ? list.indexOf(activeCard) : -1;
    const nextIdx = idx === -1 ? 0 : (idx + delta + list.length) % list.length;
    loadAndPlay(list[nextIdx], activeMode, true);
  }

  heroPlayBtn?.addEventListener('click', () => {
    const target = activeCard || workCards[0];
    if (target) togglePlayForCard(target);
  });

  consoleTracks.forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = findCardById(btn.dataset.trackTarget);
      if (card) togglePlayForCard(card);
    });
  });

  workCards.forEach((card) => {
    card.querySelectorAll('[data-action="play"]').forEach((btn) => {
      btn.addEventListener('click', () => togglePlayForCard(card));
    });

    const modeBtn = card.querySelector('[data-action="toggle-mode"]');
    modeBtn?.addEventListener('click', () => {
      const nextMode = activeCard === card && activeMode === 'full' ? 'preview' : 'full';
      loadAndPlay(card, nextMode, true);
    });

    const cardScrubber = card.querySelector('.scrubber');
    cardScrubber?.addEventListener('input', () => {
      if (activeCard !== card) {
        loadAndPlay(card, 'preview', false);
        return;
      }
      isSeeking = true;
      const val = parseFloat(cardScrubber.value);
      setWaveformProgress(card, val);
      setTrackProgress(dockTrack, val);
      if (dockScrubber) dockScrubber.value = val;
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = (val / 100) * audio.duration;
      }
    });
    cardScrubber?.addEventListener('change', () => {
      isSeeking = false;
      syncTimeUI();
    });
  });

  dockPlayBtn?.addEventListener('click', () => {
    if (!activeCard) return;
    togglePlayForCard(activeCard);
  });

  dockPrevBtn?.addEventListener('click', () => stepTrack(-1));
  dockNextBtn?.addEventListener('click', () => stepTrack(1));

  dockMuteBtn?.addEventListener('click', () => {
    audio.muted = !audio.muted;
    dockMuteBtn.setAttribute('aria-pressed', String(audio.muted));
    dockMuteBtn.setAttribute('aria-label', audio.muted ? '取消静音' : '静音');
  });

  dockModePreview?.addEventListener('click', () => {
    if (activeCard && activeMode !== 'preview') loadAndPlay(activeCard, 'preview', true);
  });

  dockModeFull?.addEventListener('click', () => {
    if (activeCard && activeMode !== 'full') loadAndPlay(activeCard, 'full', true);
  });

  dockScrubber?.addEventListener('input', () => {
    isSeeking = true;
    const val = parseFloat(dockScrubber.value);
    setTrackProgress(dockTrack, val);
    if (activeCard) {
      const cardScrubber = activeCard.querySelector('.scrubber');
      if (cardScrubber) cardScrubber.value = val;
      setWaveformProgress(activeCard, val);
    }
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (val / 100) * audio.duration;
    }
  });
  dockScrubber?.addEventListener('change', () => {
    isSeeking = false;
    syncTimeUI();
  });

  dockClose?.addEventListener('click', () => {
    stopRaf();
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    activeCard = null;
    isLoading = false;
    loadError = false;
    if (dock) dock.hidden = true;
    document.body.classList.remove('has-player');
    updateCardLabels();
  });

  audio.addEventListener('waiting', () => {
    if (!activeCard) return;
    isLoading = true;
    updateCardLabels();
  });

  audio.addEventListener('canplay', () => {
    isLoading = false;
    syncTimeUI();
    updateCardLabels();
  });

  audio.addEventListener('playing', () => {
    isLoading = false;
    loadError = false;
    updateCardLabels();
    startRaf();
  });

  audio.addEventListener('pause', () => {
    stopRaf();
    syncTimeUI();
    updateCardLabels();
  });

  audio.addEventListener('progress', syncTimeUI);
  audio.addEventListener('loadedmetadata', syncTimeUI);
  audio.addEventListener('timeupdate', () => {
    if (!rafId) syncTimeUI();
  });

  audio.addEventListener('ended', () => {
    stopRaf();
    syncTimeUI();
    updateCardLabels();
  });

  audio.addEventListener('error', () => {
    if (!activeCard) return;
    stopRaf();
    isLoading = false;
    loadError = true;
    updateCardLabels();
  });

  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.setActionHandler('play', () => {
        if (activeCard) togglePlayForCard(activeCard);
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        if (activeCard && !audio.paused) audio.pause();
      });
      navigator.mediaSession.setActionHandler('previoustrack', () => stepTrack(-1));
      navigator.mediaSession.setActionHandler('nexttrack', () => stepTrack(1));
      navigator.mediaSession.setActionHandler('seekbackward', () => {
        if (Number.isFinite(audio.currentTime)) audio.currentTime = Math.max(0, audio.currentTime - 5);
      });
      navigator.mediaSession.setActionHandler('seekforward', () => {
        if (Number.isFinite(audio.duration)) audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
      });
    } catch (_) {}
  }

  /* ---------- 6. Living Acoustic Wave Hero Canvas ---------- */
  const heroSection = document.getElementById('home');
  const heroCanvas = document.getElementById('heroCanvas');
  if (heroCanvas && heroSection) {
    const ctx = heroCanvas.getContext('2d');
    let heroVisible = true;
    let waveRaf = 0;
    let cw = 0;
    let ch = 0;
    let pointerX = 0.5;
    let pointerY = 0.5;
    let smoothX = 0.5;
    let smoothY = 0.5;
    let phase = 0;

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = heroSection.getBoundingClientRect();
      cw = rect.width;
      ch = rect.height;
      heroCanvas.width = Math.max(1, Math.floor(cw * dpr));
      heroCanvas.height = Math.max(1, Math.floor(ch * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawAcousticWaves(staticFrame = false) {
      if (!ctx || !cw || !ch) return;
      ctx.clearRect(0, 0, cw, ch);

      const isDark = Boolean(darkSchemeQuery && darkSchemeQuery.matches);
      smoothX += (pointerX - smoothX) * 0.05;
      smoothY += (pointerY - smoothY) * 0.05;
      if (!staticFrame) {
        phase += 0.011 + audioEnergy * 0.024;
      }

      const centerY = ch * 0.5 + (smoothY - 0.5) * 18;
      const waves = [
        { amp: 24, freq: 0.0046, speed: 1.0, width: 1.5, alpha: isDark ? 0.28 : 0.16, color: isDark ? '10,132,255' : '0,113,227' },
        { amp: 17, freq: 0.0068, speed: -0.78, width: 1.2, alpha: isDark ? 0.22 : 0.12, color: isDark ? '100,210,255' : '45,125,235' },
        { amp: 32, freq: 0.0032, speed: 0.56, width: 1.1, alpha: isDark ? 0.16 : 0.09, color: isDark ? '94,92,230' : '88,86,214' },
        { amp: 12, freq: 0.0092, speed: 1.35, width: 1.0, alpha: isDark ? 0.14 : 0.08, color: isDark ? '180,218,255' : '0,91,193' },
      ];

      const step = cw < 640 ? 10 : 8;
      const boost = 1 + audioEnergy * 1.15;

      waves.forEach((w, idx) => {
        ctx.beginPath();
        const grad = ctx.createLinearGradient(0, 0, cw, 0);
        grad.addColorStop(0, `rgba(${w.color}, 0)`);
        grad.addColorStop(0.22, `rgba(${w.color}, ${w.alpha})`);
        grad.addColorStop(0.5, `rgba(${w.color}, ${(w.alpha * 1.25).toFixed(3)})`);
        grad.addColorStop(0.78, `rgba(${w.color}, ${w.alpha})`);
        grad.addColorStop(1, `rgba(${w.color}, 0)`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = w.width;

        for (let x = 0; x <= cw; x += step) {
          const normX = x / cw;
          const distCenter = (normX - 0.5) * 2;
          const envelope = Math.exp(-distCenter * distCenter * 2.2);
          const pointerPull = Math.exp(-Math.pow((normX - smoothX) * 3.5, 2)) * 8;
          const y =
            centerY +
            Math.sin(x * w.freq + phase * w.speed + idx * 1.4) * (w.amp * boost + pointerPull) * envelope +
            Math.sin(x * w.freq * 2.1 - phase * 0.65) * (w.amp * 0.28 * boost) * envelope;

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
    }

    function loopWave() {
      if (!heroVisible || document.hidden || prefersReducedMotion) {
        waveRaf = 0;
        return;
      }
      drawAcousticWaves(false);
      waveRaf = requestAnimationFrame(loopWave);
    }

    function startWave() {
      if (prefersReducedMotion) {
        drawAcousticWaves(true);
        return;
      }
      if (!waveRaf && heroVisible && !document.hidden) {
        waveRaf = requestAnimationFrame(loopWave);
      }
    }

    resizeCanvas();
    startWave();

    window.addEventListener(
      'resize',
      () => {
        resizeCanvas();
        if (prefersReducedMotion) drawAcousticWaves(true);
      },
      { passive: true }
    );

    if (finePointer) {
      heroSection.addEventListener(
        'pointermove',
        (e) => {
          const rect = heroSection.getBoundingClientRect();
          pointerX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          pointerY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        },
        { passive: true }
      );
    }

    if ('IntersectionObserver' in window) {
      const heroVisObs = new IntersectionObserver(
        (entries) => {
          heroVisible = entries.some((e) => e.isIntersecting);
          if (heroVisible) startWave();
        },
        { threshold: 0.02 }
      );
      heroVisObs.observe(heroSection);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && heroVisible) startWave();
    });
  }

  /* ---------- 7. Service Tier Card -> Contact Form Pre-Selection ---------- */
  const inputType = document.getElementById('inputType');
  const inputName = document.getElementById('inputName');

  document.querySelectorAll('[data-select-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const serviceVal = btn.getAttribute('data-select-service');
      if (inputType && serviceVal) {
        const hasOption = Array.from(inputType.options).some((opt) => opt.value === serviceVal);
        if (hasOption) inputType.value = serviceVal;
      }
      setTimeout(() => {
        inputName?.focus({ preventScroll: true });
      }, 450);
    });
  });

  /* ---------- 8. Contact Form Submit (Real Async Delivery + Honest Fallback) ---------- */
  const form = document.getElementById('contactForm');
  const formSubmitBtn = document.getElementById('formSubmitBtn');
  const contactModal = document.getElementById('contactModal');
  const contactClose = document.getElementById('contactClose');
  const modalTitle = document.getElementById('modalTitle');
  const modalSub = document.getElementById('modalSub');

  function openContactModal() {
    if (!contactModal) return;
    contactModal.classList.add('is-open');
    contactModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    contactClose?.focus();
  }

  function closeContactModal() {
    if (!contactModal) return;
    contactModal.classList.remove('is-open');
    contactModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (formSubmitBtn) {
      formSubmitBtn.disabled = true;
      formSubmitBtn.textContent = '正在发送…';
    }

    let delivered = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8500);

    try {
      const data = Object.fromEntries(new FormData(form).entries());
      const typeLabel = data.type || '网站留言';
      const fd = new FormData();
      fd.append('_subject', `c176 studio · 秦康民 | 项目合作咨询 (${typeLabel})`);
      fd.append('_template', 'table');
      fd.append('_captcha', 'false');
      fd.append('name', data.name || '');
      fd.append('contact', data.contact || '');
      fd.append('type', typeLabel);
      fd.append('meta', data.deadline || '');
      fd.append('message', data.msg || '');

      const res = await fetch('https://formsubmit.co/ajax/914228146@qq.com', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: fd,
        signal: controller.signal,
      });
      const resJson = await res.json().catch(() => ({}));
      delivered = Boolean(res.ok && (resJson.success === true || resJson.success === 'true'));
    } catch (_) {
      delivered = false;
    } finally {
      clearTimeout(timeoutId);
      if (formSubmitBtn) {
        formSubmitBtn.disabled = false;
        formSubmitBtn.textContent = '发送合作咨询';
      }
    }

    if (delivered) {
      contactModal?.classList.remove('is-fallback');
      if (modalTitle) modalTitle.textContent = '咨询已发送至邮箱';
      if (modalSub) modalSub.textContent = '你也可以扫码添加微信，沟通项目细节与互传文件会更快。';
      form.reset();
    } else {
      contactModal?.classList.add('is-fallback');
      if (modalTitle) modalTitle.textContent = '请直接通过微信或邮箱联系';
      if (modalSub) {
        modalSub.textContent = '在线邮件通道当前未能直达（已为你保留填写内容），请直接扫码加微信或复制邮箱联系，确保第一时间收到。';
      }
    }

    openContactModal();
  });

  contactClose?.addEventListener('click', closeContactModal);
  contactModal?.addEventListener('click', (e) => {
    if (e.target === contactModal) closeContactModal();
  });

  /* ---------- 9. Keyboard Shortcuts ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeContactModal();
      closeMobileMenu();
      return;
    }

    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
      return;
    }

    if (!activeCard) return;

    if (e.code === 'Space') {
      e.preventDefault();
      togglePlayForCard(activeCard);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (Number.isFinite(audio.currentTime)) {
        audio.currentTime = Math.max(0, audio.currentTime - 5);
        syncTimeUI();
      }
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
        syncTimeUI();
      }
    }
  });

  /* ---------- 10. Copy Email to Clipboard ---------- */
  document.querySelectorAll('.copyable').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy || btn.textContent.trim();
      const hint = btn.querySelector('.copy-hint');
      try {
        await navigator.clipboard.writeText(text);
        if (hint) {
          const prev = hint.textContent;
          hint.textContent = '已复制';
          setTimeout(() => {
            hint.textContent = prev;
          }, 2000);
        }
      } catch (_) {
        window.location.href = 'mailto:' + text;
      }
    });
  });
})();
