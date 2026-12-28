/* ==========================================================================
 * 秦康民 · c176 — Personal Resume & Audio Portfolio Interactions
 * Apple-grade Motion & Audio Engine:
 * - Living multi-harmonic acoustic wave Hero canvas (reactive to pointer & real audio)
 * - Scroll-driven Hero depth parallax, Liquid Glass topbar morph, gliding nav pill
 * - Staggered scroll-reveals, metric count-ups, anodized card sheen, EQ560 3D tilt
 * - Performance-first audio: smart idle/hover Blob prefetch + HTTP Range full streaming
 * - Live Web Audio API AnalyserNode driving EQ bars & Hero waves (with smooth fallback)
 * ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const darkSchemeQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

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

  // Smooth GPU-only scroll choreography (topbar morph + hairline progress + Hero depth)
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
      if (y < 640) {
        const p = Math.min(1, Math.max(0, y / 520));
        const scale = 1 - p * 0.042;
        const shiftY = -p * 26;
        const opacity = 1 - p * 0.65;
        heroParallax.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        heroParallax.style.opacity = opacity.toFixed(3);
      } else {
        heroParallax.style.opacity = '0.35';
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

  /* ---------- 2. Apple-Style Scroll Reveals & Metric Count-Up ---------- */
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
      { rootMargin: '0px 0px -54px 0px', threshold: 0.06 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  }

  // Metric Count-up (55.6 万, 50 强, 1529)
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

  /* ---------- 3. Anodized Specular Card Sheen & EQ560 3D Tilt ---------- */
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
  const worksEmpty = document.getElementById('worksEmpty');

  function getVisibleCards() {
    return workCards.filter((c) => !c.classList.contains('is-hidden'));
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cat;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.setAttribute('aria-pressed', String(active));
        b.setAttribute('aria-selected', String(active));
      });

      let visibleCount = 0;
      workCards.forEach((card) => {
        const cats = (card.dataset.cat || '').split(' ');
        const show = cat === 'all' || cats.includes(cat);
        card.classList.toggle('is-hidden', !show);
        if (show) visibleCount += 1;
      });

      if (worksEmpty) {
        worksEmpty.hidden = visibleCount > 0;
      }
    });
  });

  /* ---------- 5. Performance-First Audio Engine + Live Web Audio Analyser ---------- */
  const audio = new Audio();
  audio.preload = 'metadata';

  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let webAudioReady = false;
  let audioEnergy = 0; // 0..1 smoothed real-time audio energy shared with Hero acoustic waves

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
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.78;
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
      webAudioReady = true;
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
    } catch (_) {
      webAudioReady = false;
    }
  }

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

  // In-memory Blob URL cache for 30s preview files (~470KB each) -> 0ms instant replay & switch
  const previewBlobCache = new Map();
  const inflightPrefetch = new Map();
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);

  let activeCard = null;
  let activeMode = 'preview'; // 'preview' | 'full'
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

  const worksSection = document.getElementById('works');
  if (worksSection && !saveData && 'IntersectionObserver' in window) {
    const warmObserver = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        warmObserver.disconnect();
        const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 300));
        idle(() => {
          const first = workCards[0];
          if (first?.dataset.preview) prefetchPreview(first.dataset.preview);
        });
      },
      { rootMargin: '320px 0px' }
    );
    warmObserver.observe(worksSection);
  }

  workCards.forEach((card) => {
    const previewUrl = card.dataset.preview;
    if (!previewUrl) return;
    const warm = () => prefetchPreview(previewUrl);
    card.addEventListener('pointerenter', warm, { passive: true, once: true });
    card.addEventListener('touchstart', warm, { passive: true, once: true });
    card.addEventListener('focusin', warm, { once: true });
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
        artist: '秦康民 · c176',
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
    }
  }

  function updateCardLabels() {
    workCards.forEach((card) => {
      const isCurrent = card === activeCard;
      card.classList.toggle('is-active', isCurrent);
      card.classList.toggle('is-playing', isCurrent && !audio.paused && !isLoading);
      card.classList.toggle('is-loading', isCurrent && isLoading);

      const modeBtn = card.querySelector('[data-action="toggle-mode"]');
      if (modeBtn) {
        const fullDurStr = formatTime(getKnownDuration(card, 'full'));
        if (isCurrent && activeMode === 'full') {
          modeBtn.textContent = '返回 30s 预览';
        } else {
          modeBtn.textContent = `切换完整版（${fullDurStr}）`;
        }
      }

      if (!isCurrent) {
        const sc = card.querySelector('.scrubber');
        const tr = card.querySelector('.scrubber-track');
        const tm = card.querySelector('.inline-player__time');
        if (sc) sc.value = 0;
        setTrackProgress(tr, 0, 0);
        if (tm) tm.textContent = `0:00 / ${formatTime(getKnownDuration(card, 'preview'))}`;
      }
    });

    if (dock) {
      dock.classList.toggle('is-playing', !audio.paused && !isLoading);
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
      const cardTrack = activeCard.querySelector('.scrubber-track');
      if (cardScrubber) cardScrubber.value = pct;
      setTrackProgress(cardTrack, pct, bufPct);
    } else {
      setTrackProgress(dockTrack, parseFloat(dockScrubber?.value || '0'), bufPct);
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

    if (changedTrack || changedMode || !audio.src) {
      stopRaf();
      isLoading = true;
      const knownDur = getKnownDuration(card, mode);
      if (dockScrubber) dockScrubber.value = 0;
      setTrackProgress(dockTrack, 0, 0);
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
    const cardTrack = card.querySelector('.scrubber-track');
    cardScrubber?.addEventListener('input', () => {
      if (activeCard !== card) {
        loadAndPlay(card, 'preview', false);
        return;
      }
      isSeeking = true;
      const val = parseFloat(cardScrubber.value);
      setTrackProgress(cardTrack, val);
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
      const cardTrack = activeCard.querySelector('.scrubber-track');
      if (cardScrubber) cardScrubber.value = val;
      setTrackProgress(cardTrack, val);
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

  /* ---------- 6. Living Acoustic Wave Hero Canvas (Auto-Pauses Offscreen) ---------- */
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

      const centerY = ch * 0.46 + (smoothY - 0.5) * 18;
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
          // Smooth bell-curve envelope peaking gently across center & cursor X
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

  /* ---------- 7. Dual-Purpose Contact Form Switcher & Submit ---------- */
  const inquiryBtns = document.querySelectorAll('[data-inquiry]');
  const inquiryIntent = document.getElementById('inquiryIntent');
  const labelMeta = document.getElementById('labelMeta');
  const inputMeta = document.getElementById('inputMeta');
  const inputType = document.getElementById('inputType');
  const inputMsg = document.getElementById('inputMsg');
  const formSubmitBtn = document.getElementById('formSubmitBtn');

  const inquiryPresets = {
    hire: {
      intent: '求职面试',
      metaLabel: '公司与城市 / 期望面试时间',
      metaPlaceholder: '例：北京 · 音频团队 / 下周',
      defaultType: '全职 / 实习岗位沟通（录音 / 混音 / 声音设计）',
      msgPlaceholder: '简单说明岗位职责、团队方向或面试安排，收到后我将尽快回复',
      submitText: '发送面试沟通信息',
    },
    project: {
      intent: '项目接单',
      metaLabel: '曲目数 / 期望交付日期',
      metaPlaceholder: '例：2 首 · 下周五前',
      defaultType: '混音 + 母带 (Mixing + Mastering)',
      msgPlaceholder: '简单描述曲风、参考曲目、轨道数量或特殊交付要求',
      submitText: '发送项目合作需求',
    },
  };

  inquiryBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.inquiry;
      const cfg = inquiryPresets[mode];
      if (!cfg) return;

      inquiryBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (inquiryIntent) inquiryIntent.value = cfg.intent;
      if (labelMeta) labelMeta.textContent = cfg.metaLabel;
      if (inputMeta) inputMeta.placeholder = cfg.metaPlaceholder;
      if (inputType) inputType.value = cfg.defaultType;
      if (inputMsg) inputMsg.placeholder = cfg.msgPlaceholder;
      if (formSubmitBtn) formSubmitBtn.textContent = cfg.submitText;
    });
  });

  const form = document.getElementById('contactForm');
  const contactModal = document.getElementById('contactModal');
  const contactClose = document.getElementById('contactClose');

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

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    openContactModal();

    try {
      const data = Object.fromEntries(new FormData(form).entries());
      const intentTag = data.intent || '求职或合作';
      const fd = new FormData();
      fd.append('_subject', `秦康民 · c176 | ${intentTag}`);
      fd.append('_template', 'table');
      fd.append('_captcha', 'false');
      fd.append('intent', intentTag);
      fd.append('name', data.name || '');
      fd.append('contact', data.contact || '');
      fd.append('type', data.type || '');
      fd.append('meta', data.deadline || '');
      fd.append('message', data.msg || '');
      fetch('https://formsubmit.co/ajax/914228146@qq.com', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: fd,
      }).catch(() => {});
    } catch (_) {}

    form.reset();
  });

  contactClose?.addEventListener('click', closeContactModal);
  contactModal?.addEventListener('click', (e) => {
    if (e.target === contactModal) closeContactModal();
  });

  /* ---------- 8. Keyboard Shortcuts ---------- */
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

  /* ---------- 9. Copy Email to Clipboard ---------- */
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
