/* ==========================================================================
   ŞÜKRÜ TAN PORTFOLIO — INTERACTIVE MOTION & SCROLL ENGINE
   Adapting portresearch.co's drawer, horizontal scroll story, animated bars,
   parallax bands, FAQ accordion & interactive mascot gate
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Fullscreen Bubblegum Menu Overlay (#prhd) */
  const menuOpenBtn = document.getElementById('menuOpenBtn');
  const menuCloseBtn = document.getElementById('menuCloseBtn');
  const menuDrawer = document.getElementById('menuDrawer');
  const drawerLinks = document.querySelectorAll('.drawer-link');

  function setMenuOpen(isOpen) {
    if (!menuDrawer || !menuOpenBtn) return;
    menuDrawer.classList.toggle('open', isOpen);
    menuOpenBtn.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (menuOpenBtn) {
    menuOpenBtn.addEventListener('click', () => setMenuOpen(true));
  }
  if (menuCloseBtn) {
    menuCloseBtn.addEventListener('click', () => setMenuOpen(false));
  }
  drawerLinks.forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuDrawer && menuDrawer.classList.contains('open')) {
      setMenuOpen(false);
    }
  });

  /* 2. Interactive Decision Gate (Slide 1: HAYIR /Mascot / EVET) */
  const gateNoBtn = document.getElementById('gateNoBtn');
  const gateYesBtn = document.getElementById('gateYesBtn');
  const gateMascotBtn = document.getElementById('gateMascotBtn');
  const gateToast = document.getElementById('gateToast');
  const hstoryWrap = document.getElementById('hakkimda');
  let toastTimer = null;

  function showGateMessage(msg) {
    if (!gateToast) return;
    gateToast.textContent = msg;
    gateToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      gateToast.classList.remove('show');
    }, 3400);
  }

  if (gateNoBtn) {
    gateNoBtn.addEventListener('click', () => {
      showGateMessage('Fikriniz değişirse aşağı kaydırmanız yeterli — sağlam kod her zaman lazım!');
    });
  }

  if (gateMascotBtn) {
    gateMascotBtn.addEventListener('click', () => {
      showGateMessage('Gurk! Merhaba, ben Carry — Şükrü’nün projelerini taşımaya hazırım.');
    });
  }

  if (gateYesBtn && hstoryWrap) {
    gateYesBtn.addEventListener('click', () => {
      if (window.innerWidth > 900) {
        const targetY = hstoryWrap.offsetTop + hstoryWrap.offsetHeight * 0.36;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      } else {
        const bioSlide = document.querySelector('.hslide-bio');
        if (bioSlide) bioSlide.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  /* 3. Vertical-to-Horizontal Scroll Mapping (#hakkimda) + Parallax Photo Bands */
  const hstoryTrack = document.getElementById('hstoryTrack');
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  let ticking = false;

  function updateScrollEffects() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Horizontal Story Translation on Desktop (> 900px)
    if (hstoryWrap && hstoryTrack && vw > 900) {
      const rect = hstoryWrap.getBoundingClientRect();
      const scrollable = hstoryWrap.offsetHeight - vh;
      if (scrollable > 0) {
        const rawProgress = -rect.top / scrollable;
        const progress = Math.max(0, Math.min(1, rawProgress));
        const maxShift = Math.max(0, hstoryTrack.scrollWidth - vw);
        hstoryTrack.style.transform = `translate3d(${-progress * maxShift}px, 0, 0)`;
      }
    } else if (hstoryTrack) {
      hstoryTrack.style.transform = '';
    }

    // Parallax Editorial Photo Backgrounds
    parallaxEls.forEach((el) => {
      const parent = el.parentElement;
      if (!parent) return;
      const r = parent.getBoundingClientRect();
      if (r.bottom >= -100 && r.top <= vh + 100) {
        const speed = parseFloat(el.getAttribute('data-parallax') || '0.15');
        const centerOffset = (r.top + r.height * 0.5) - vh * 0.5;
        el.style.transform = `translate3d(0, ${-centerOffset * speed}px, 0)`;
      }
    });

    ticking = false;
  }

  function onScrollOrResize() {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollEffects);
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize);
  updateScrollEffects();

  /* 4. Scroll Reveal Observer (.reveal) */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  /* 5. Animated 5-Column Vertical Bar Chart + Percentage Count-Up (#skillsBarsGrid) */
  const barsGrid = document.getElementById('skillsBarsGrid');
  let barsAnimated = false;

  function animatePercentages() {
    if (!barsGrid || barsAnimated) return;
    barsAnimated = true;
    barsGrid.classList.add('in-view');

    const pctNodes = barsGrid.querySelectorAll('.bar-pct[data-target]');
    pctNodes.forEach((node, idx) => {
      const target = parseInt(node.getAttribute('data-target') || '0', 10);
      const duration = 1100;
      const delay = idx * 90;

      setTimeout(() => {
        const start = performance.now();
        function frame(now) {
          const elapsed = now - start;
          const t = Math.min(1, elapsed / duration);
          // Ease out cubic
          const eased = 1 - Math.pow(1 - t, 3);
          node.textContent = `${Math.round(eased * target)}%`;
          if (t < 1) {
            requestAnimationFrame(frame);
          } else {
            node.textContent = `${target}%`;
          }
        }
        requestAnimationFrame(frame);
      }, delay);
    });
  }

  if (barsGrid && 'IntersectionObserver' in window) {
    const barsObs = new IntersectionObserver(
      (entries) => {
        if (entries[0] && entries[0].isIntersecting) {
          animatePercentages();
          barsObs.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    barsObs.observe(barsGrid);
  } else {
    animatePercentages();
  }

  /* 6. Smooth Height-Interpolated FAQ Accordion (#sss) */
  const faqRows = document.querySelectorAll('.faq-row:not(.faq-framework)');

  faqRows.forEach((row) => {
    const trigger = row.querySelector('.faq-trigger');
    const panel = row.querySelector('.faq-panel');
    if (!trigger || !panel) return;

    trigger.addEventListener('click', () => {
      const isOpen = row.classList.contains('open');

      // Close sibling rows smoothly
      faqRows.forEach((other) => {
        if (other !== row && other.classList.contains('open')) {
          other.classList.remove('open');
          const otherBtn = other.querySelector('.faq-trigger');
          const otherPanel = other.querySelector('.faq-panel');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          if (otherPanel) otherPanel.style.maxHeight = '0px';
        }
      });

      if (isOpen) {
        row.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
        panel.style.maxHeight = '0px';
      } else {
        row.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = `${panel.scrollHeight + 32}px`;
      }
    });
  });

  /* 7. One-Click Email Copy Feedback in Footer */
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    const labelSpan = copyEmailBtn.querySelector('span');
    const originalLabel = labelSpan ? labelSpan.innerHTML : '';
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-email') || 'sukrutan1@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        if (labelSpan) labelSpan.textContent = '✓ Kopyalandı: ' + email;
        setTimeout(() => {
          if (labelSpan) labelSpan.innerHTML = originalLabel;
        }, 2400);
      } catch (_) {
        window.location.href = 'mailto:' + email;
      }
    });
  }
})();
