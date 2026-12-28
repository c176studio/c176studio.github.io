/* ==========================================================================
 * c176 — Personal Audio Portfolio Interactions
 * - Single-instance audio engine synced across cards & Liquid Glass player dock
 * - Preview (30s) <-> Full track seamless switch
 * - Segmented category filter, mobile navigation drawer, contact sheet + clipboard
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
    link.addEventListener('click', () => {
      closeMobileMenu();
    });
  });

  const sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(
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
    sections.forEach((sec) => observer.observe(sec));
  }

  /* ---------- 2. Works Category Segmented Filter ---------- */
  const filterBtns = document.querySelectorAll('#works .segmented__btn');
  const workCards = Array.from(document.querySelectorAll('.work-card'));
  const worksEmpty = document.getElementById('worksEmpty');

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

  /* ---------- 3. Unified Audio Player Engine ---------- */
  const audio = new Audio();
  audio.preload = 'none';

  const dock = document.getElementById('playerDock');
  const dockCover = document.getElementById('dockCover');
  const dockTitle = document.getElementById('dockTitle');
  const dockSub = document.getElementById('dockSub');
  const dockPlayBtn = document.getElementById('dockPlayBtn');
  const dockScrubber = document.getElementById('dockScrubber');
  const dockCurrent = document.getElementById('dockCurrent');
  const dockDuration = document.getElementById('dockDuration');
  const dockModePreview = document.getElementById('dockModePreview');
  const dockModeFull = document.getElementById('dockModeFull');
  const dockClose = document.getElementById('dockClose');

  let activeCard = null;
  let activeMode = 'preview'; // 'preview' | 'full'
  let isSeeking = false;

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function updateCardLabels() {
    workCards.forEach((card) => {
      const isCurrent = card === activeCard;
      card.classList.toggle('is-active', isCurrent);
      card.classList.toggle('is-playing', isCurrent && !audio.paused);

      const modeBtn = card.querySelector('[data-action="toggle-mode"]');
      if (modeBtn) {
        if (isCurrent && activeMode === 'full') {
          modeBtn.textContent = '返回 30s 预览';
        } else {
          modeBtn.textContent = '切换完整版';
        }
      }

      if (!isCurrent) {
        const sc = card.querySelector('.scrubber');
        const tm = card.querySelector('.inline-player__time');
        if (sc) sc.value = 0;
        if (tm) tm.textContent = '0:00 / 0:30';
      }
    });

    if (dock) {
      dock.classList.toggle('is-playing', !audio.paused);
    }
    if (dockModePreview && dockModeFull) {
      dockModePreview.setAttribute('aria-pressed', String(activeMode === 'preview'));
      dockModeFull.setAttribute('aria-pressed', String(activeMode === 'full'));
    }
    if (activeCard && dockSub) {
      const modeText = activeMode === 'full' ? '完整版' : '30s 预览';
      dockSub.textContent = `${modeText} · ${activeCard.dataset.artist || ''}`;
    }
  }

  function showDock(card) {
    if (!dock) return;
    dockCover.src = card.dataset.cover || '';
    dockCover.alt = card.dataset.title || '';
    dockTitle.textContent = card.dataset.title || '';
    dock.hidden = false;
    document.body.classList.add('has-player');
  }

  function loadAndPlay(card, mode, autoPlay = true) {
    const src = mode === 'full' ? card.dataset.full : card.dataset.preview;
    if (!src) return;

    const changedTrack = activeCard !== card;
    const changedMode = activeMode !== mode;

    activeCard = card;
    activeMode = mode;
    showDock(card);

    if (changedTrack || changedMode || !audio.src) {
      audio.src = src;
      audio.load();
      if (dockScrubber) dockScrubber.value = 0;
      if (dockCurrent) dockCurrent.textContent = '0:00';
      if (dockDuration) dockDuration.textContent = mode === 'preview' ? '0:30' : '--:--';
    }

    if (autoPlay) {
      audio.play().catch(() => {});
    }
    updateCardLabels();
  }

  function togglePlayForCard(card) {
    if (activeCard === card && audio.src) {
      if (audio.paused) {
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
      updateCardLabels();
    } else {
      loadAndPlay(card, 'preview', true);
    }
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
    cardScrubber?.addEventListener('input', () => {
      if (activeCard !== card) {
        loadAndPlay(card, 'preview', false);
        return;
      }
      isSeeking = true;
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = (parseFloat(cardScrubber.value) / 100) * audio.duration;
      }
    });
    cardScrubber?.addEventListener('change', () => {
      isSeeking = false;
    });
  });

  dockPlayBtn?.addEventListener('click', () => {
    if (!activeCard) return;
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
    updateCardLabels();
  });

  dockModePreview?.addEventListener('click', () => {
    if (activeCard && activeMode !== 'preview') loadAndPlay(activeCard, 'preview', true);
  });

  dockModeFull?.addEventListener('click', () => {
    if (activeCard && activeMode !== 'full') loadAndPlay(activeCard, 'full', true);
  });

  dockScrubber?.addEventListener('input', () => {
    isSeeking = true;
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (parseFloat(dockScrubber.value) / 100) * audio.duration;
    }
  });
  dockScrubber?.addEventListener('change', () => {
    isSeeking = false;
  });

  dockClose?.addEventListener('click', () => {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    activeCard = null;
    if (dock) dock.hidden = true;
    document.body.classList.remove('has-player');
    updateCardLabels();
  });

  function syncTimeUI() {
    if (!activeCard || isSeeking) return;
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (activeMode === 'preview' ? 30 : 0);
    const cur = audio.currentTime || 0;
    const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;

    if (dockScrubber) dockScrubber.value = pct;
    if (dockCurrent) dockCurrent.textContent = formatTime(cur);
    if (dockDuration) dockDuration.textContent = dur > 0 ? formatTime(dur) : '--:--';

    const cardScrubber = activeCard.querySelector('.scrubber');
    const cardTime = activeCard.querySelector('.inline-player__time');
    if (cardScrubber) cardScrubber.value = pct;
    if (cardTime) cardTime.textContent = `${formatTime(cur)} / ${dur > 0 ? formatTime(dur) : '--:--'}`;
  }

  audio.addEventListener('timeupdate', syncTimeUI);
  audio.addEventListener('loadedmetadata', syncTimeUI);
  audio.addEventListener('play', updateCardLabels);
  audio.addEventListener('pause', updateCardLabels);
  audio.addEventListener('ended', () => {
    updateCardLabels();
  });

  /* ---------- 4. Contact Form & Modal Sheet ---------- */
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
      const fd = new FormData();
      fd.append('_subject', 'c176 · 新项目合作咨询');
      fd.append('_template', 'table');
      fd.append('_captcha', 'false');
      fd.append('name', data.name || '');
      fd.append('contact', data.contact || '');
      fd.append('project_type', data.type || '');
      fd.append('deadline', data.deadline || '');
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
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeContactModal();
      closeMobileMenu();
    }
  });

  /* ---------- 5. Copy Email to Clipboard ---------- */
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
