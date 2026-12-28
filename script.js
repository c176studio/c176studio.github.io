/* ==========================================================================
 * 秦康民 · c176 — Personal Resume & Audio Portfolio Interactions
 * Performance-First Audio Engine:
 * - Smart idle & pointerenter prefetch + in-memory Blob cache for 30s previews
 * - Progressive HTTP Range streaming for full tracks (zero waiting for full file)
 * - 60fps requestAnimationFrame scrubber + live buffered range indicator
 * - Explicit buffering spinner + error recovery + Media Session API + shortcuts
 * - Dual-purpose (求职面试 / 项目接单) contact form switcher
 * ========================================================================== */

(() => {
  'use strict';

  /* ---------- 1. Navigation Active State & Mobile Menu ---------- */
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const allNavLinks = document.querySelectorAll('.nav__link, .mobile-menu__link');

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
          allNavLinks.forEach((a) => {
            const match = a.getAttribute('href') === id;
            a.classList.toggle('is-active', match);
            if (match) a.setAttribute('aria-current', 'location');
            else a.removeAttribute('aria-current');
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  /* ---------- 2. Works Category Segmented Filter ---------- */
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

  /* ---------- 3. Performance-First Audio Engine ---------- */
  const audio = new Audio();
  audio.preload = 'metadata';

  const dock = document.getElementById('playerDock');
  const dockCover = document.getElementById('dockCover');
  const dockTitle = document.getElementById('dockTitle');
  const dockSub = document.getElementById('dockSub');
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

  // Warm the first preview silently when #works approaches the viewport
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

  // Prefetch a card's 30s preview on pointer hover / focus / touchstart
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
    const bufPct = previewBlobCache.has(activeCard.dataset.preview) && activeMode === 'preview'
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
  }

  function startRaf() {
    if (rafId || audio.paused || document.hidden) return;
    const tick = () => {
      syncTimeUI();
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

      // Use cached Blob URL immediately for 30s previews when available; otherwise stream progressively
      let resolvedSrc = rawSrc;
      if (mode === 'preview') {
        if (previewBlobCache.has(rawSrc)) {
          resolvedSrc = previewBlobCache.get(rawSrc);
        } else if (!saveData) {
          // Kick off background cache while letting audio stream directly without delay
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
          // Opportunistically pre-warm the next track's preview after current track starts playing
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
        audio.play().then(() => {
          isLoading = false;
          updateCardLabels();
          startRaf();
        }).catch(() => {});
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

  // Audio lifecycle events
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

  // Wire OS Media Session controls (macOS Now Playing / iOS Lock Screen / media keys)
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

  /* ---------- 4. Dual-Purpose Contact Form Switcher & Submit ---------- */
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

  /* ---------- 5. Keyboard Shortcuts ---------- */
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

  /* ---------- 6. Copy Email to Clipboard ---------- */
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
