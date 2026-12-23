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

  /* 1.5. Theatrical Opening Match-Pigeons & Curtain Burn/Part Engine (#prcur SB1-SB7) */
  const heroRunway = document.getElementById('top');
  const prHeader = document.getElementById('prhd');
  const openingOverlay = document.getElementById('openingOverlay');
  const curtainLeft = document.getElementById('curtainLeft');
  const curtainRight = document.getElementById('curtainRight');
  const seamFireLeft = document.getElementById('seamFireLeft');
  const seamFireRight = document.getElementById('seamFireRight');
  const swagLeft = document.getElementById('swagLeft');
  const swagRight = document.getElementById('swagRight');
  const stageFloor = document.getElementById('stageFloor');
  const openingValance = document.getElementById('openingValance');
  const openingSunWrap = document.getElementById('openingSunWrap');
  const fuseCordSvg = document.getElementById('fuseCordSvg');
  const pigeonLeft = document.getElementById('pigeonLeft');
  const pigeonRight = document.getElementById('pigeonRight');
  const pgHeadL = document.getElementById('pgHeadL');
  const pgHeadR = document.getElementById('pgHeadR');
  const pgHeldMatchL = document.getElementById('pgHeldMatchL');
  const pgHeldMatchR = document.getElementById('pgHeldMatchR');
  const liveFlameL = document.getElementById('liveFlameL');
  const liveFlameR = document.getElementById('liveFlameR');
  const burntTipL = document.getElementById('burntTipL');
  const burntTipR = document.getElementById('burntTipR');
  const droppedMatchL = document.getElementById('droppedMatchL');
  const droppedMatchR = document.getElementById('droppedMatchR');
  const pgWingsL = document.getElementById('pgWingsL');
  const pgWingsR = document.getElementById('pgWingsR');
  const pgFoldedL = document.getElementById('pgFoldedL');
  const pgFoldedR = document.getElementById('pgFoldedR');
  const curtainFlamesSvg = document.getElementById('curtainFlamesSvg');
  const sparkLeft = document.getElementById('sparkLeft');
  const sparkRight = document.getElementById('sparkRight');
  const openingScrollBtn = document.getElementById('openingScrollBtn');
  const carryFlyingWrap = document.getElementById('carryFlyingWrap');

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function seg(p, a, b) {
    return clamp01((p - a) / (b - a));
  }

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  let targetP = 0;
  let smoothP = 0;
  let curtainRaf = null;

  function computeTargetOpeningP() {
    if (!heroRunway) return 0;
    const rect = heroRunway.getBoundingClientRect();
    const run = Math.max(1, heroRunway.offsetHeight - window.innerHeight);
    return clamp01(-rect.top / run);
  }

  function renderOpeningFrame(P) {
    if (!openingOverlay) return;

    // A) Head & Match Tilt: Pigeons lean down (0.01 -> 0.12) to ignite the fuse & curtains, then pull upright (0.12 -> 0.19)
    let headTilt = 0;
    if (P >= 0.008 && P < 0.13) {
      headTilt = easeInOut(seg(P, 0.008, 0.11)) * 24;
    } else if (P >= 0.13 && P < 0.20) {
      headTilt = (1 - easeInOut(seg(P, 0.13, 0.20))) * 24 - 4;
    } else if (P >= 0.20) {
      headTilt = -4;
    }
    if (pgHeadL) pgHeadL.style.transform = `rotate(${headTilt}deg)`;
    if (pgHeadR) pgHeadR.style.transform = `rotate(${headTilt}deg)`;

    // B) Live Flame -> Ignition Sparks & Curtain Fire -> Charred Black Tip -> Dropped Match on Floor
    const isExtinguished = P >= 0.145;
    const isDropped = P >= 0.19;

    if (liveFlameL) liveFlameL.style.opacity = isExtinguished ? '0' : '1';
    if (liveFlameR) liveFlameR.style.opacity = isExtinguished ? '0' : '1';
    if (burntTipL) burntTipL.setAttribute('opacity', isExtinguished && !isDropped ? '1' : '0');
    if (burntTipR) burntTipR.setAttribute('opacity', isExtinguished && !isDropped ? '1' : '0');
    if (pgHeldMatchL) pgHeldMatchL.style.opacity = isDropped ? '0' : '1';
    if (pgHeldMatchR) pgHeldMatchR.style.opacity = isDropped ? '0' : '1';
    if (droppedMatchL) droppedMatchL.setAttribute('opacity', isDropped && P < 0.42 ? '1' : '0');
    if (droppedMatchR) droppedMatchR.setAttribute('opacity', isDropped && P < 0.42 ? '1' : '0');

    // Wings spread wide when curtains ignite/part (P >= 0.17, matching step_37_shot_7.png)
    const wingsOpen = P >= 0.17;
    if (pgWingsL) pgWingsL.style.opacity = wingsOpen ? '1' : '0';
    if (pgWingsR) pgWingsR.style.opacity = wingsOpen ? '1' : '0';
    if (pgFoldedL) pgFoldedL.style.opacity = wingsOpen ? '0' : '1';
    if (pgFoldedR) pgFoldedR.style.opacity = wingsOpen ? '0' : '1';

    // C) Dual White Comic Starbursts & Curtain Seam Fire/Flames (P = 0.045 -> 0.30)
    if (P >= 0.045 && P < 0.28) {
      const spIn = seg(P, 0.045, 0.11);
      const spMerge = seg(P, 0.15, 0.21);
      const spOut = 1 - seg(P, 0.22, 0.28);
      const scaleL = (0.45 + 0.75 * spIn + 0.45 * spMerge) * spOut;
      const shiftX = spMerge * 72;
      const rot = P * 220;

      if (sparkLeft) {
        sparkLeft.style.opacity = String(spOut);
        sparkLeft.style.transform = `translate3d(${shiftX}px, 0, 0) scale(${scaleL}) rotate(${rot}deg)`;
      }
      if (sparkRight) {
        const rOpacity = spMerge > 0.75 ? (1 - seg(spMerge, 0.75, 1)) * spOut : spOut;
        sparkRight.style.opacity = String(rOpacity);
        sparkRight.style.transform = `translate3d(${-shiftX}px, 0, 0) scale(${scaleL}) rotate(${-rot}deg)`;
      }
    } else {
      if (sparkLeft) sparkLeft.style.opacity = '0';
      if (sparkRight) sparkRight.style.opacity = '0';
    }

    // Curtain Seam Fire Burst (flames licking up the curtain seam as matches light it!)
    if (curtainFlamesSvg) {
      if (P >= 0.055 && P < 0.32) {
        const fireGrow = easeInOut(seg(P, 0.055, 0.15));
        const fireFade = 1 - easeInOut(seg(P, 0.20, 0.32));
        curtainFlamesSvg.style.opacity = String(fireGrow * fireFade);
        curtainFlamesSvg.style.transform = `translateX(-50%) scale(${0.35 + 0.95 * fireGrow})`;
      } else {
        curtainFlamesSvg.style.opacity = '0';
      }
    }

    // Glowing Burning Inner Curtain Edges
    const seamGlow = P >= 0.07 && P < 0.36 ? Math.sin(seg(P, 0.07, 0.36) * Math.PI) : 0;
    if (seamFireLeft) seamFireLeft.style.opacity = String(seamGlow);
    if (seamFireRight) seamFireRight.style.opacity = String(seamGlow);

    // Fuse cord fades as it burns & floor drops
    if (fuseCordSvg) {
      const fuseFade = 1 - seg(P, 0.14, 0.24);
      fuseCordSvg.style.opacity = String(fuseFade);
    }

    // D) Stage Curtains & Side Swags Part Horizontally (P = 0.12 -> 0.44)
    const partProg = easeInOut(seg(P, 0.12, 0.44));
    const swagProg = easeInOut(seg(P, 0.14, 0.42));
    if (curtainLeft) curtainLeft.style.transform = `translate3d(${-partProg * 108}%, 0, 0)`;
    if (curtainRight) curtainRight.style.transform = `translate3d(${partProg * 108}%, 0, 0)`;
    if (swagLeft) swagLeft.style.transform = `translate3d(${-swagProg * 120}%, 0, 0)`;
    if (swagRight) swagRight.style.transform = `translate3d(${swagProg * 120}%, 0, 0)`;

    // E) Pigeons Spread Wings & Takeoff Flying Outward Left/Right (P = 0.16 -> 0.50)
    const stepOut = easeInOut(seg(P, 0.14, 0.34)) * 14;
    const flyExit = Math.pow(seg(P, 0.24, 0.50), 2);
    const pgOpacity = 1 - seg(P, 0.44, 0.52);
    if (pigeonLeft) {
      pigeonLeft.style.transform = `translate3d(${-(stepOut + flyExit * 125)}vw, ${-flyExit * 38}vh, 0)`;
      pigeonLeft.style.opacity = String(pgOpacity);
    }
    if (pigeonRight) {
      pigeonRight.style.transform = `translate3d(${stepOut + flyExit * 125}vw, ${-flyExit * 38}vh, 0)`;
      pigeonRight.style.opacity = String(pgOpacity);
    }

    // F) Floorboards Drop Down & Top Blush Valance Lifts Away (P = 0.26 -> 0.52)
    const floorDrop = easeInOut(seg(P, 0.26, 0.48));
    const valanceLift = easeInOut(seg(P, 0.30, 0.54));
    if (stageFloor) stageFloor.style.transform = `translate3d(0, ${floorDrop * 120}%, 0)`;
    if (openingValance) openingValance.style.transform = `translate3d(0, ${-valanceLift * 125}%, 0)`;

    // Hand off Ş.T.A.N. valance logo to top-left ŞÜKRÜ TAN header chip
    if (prHeader) {
      prHeader.classList.toggle('curtain-cleared', P >= 0.48);
    }

    // G) Giant Spiky Pink/Coral Sun Rises From Explosion & Exits Top Cleanly on ALL Aspect Ratios (P = 0.10 -> 0.66)
    if (openingSunWrap) {
      if (P >= 0.10 && P < 0.68) {
        const sunTravel = easeInOut(seg(P, 0.10, 0.66));
        // Viewport-relative travel: +95vh (below floor) through 0vh (center screen) to -110vh (completely above top edge)
        const sunOffsetVh = 95 - sunTravel * 205;
        const sunOpacity = P < 0.14 ? seg(P, 0.10, 0.14) : (1 - seg(P, 0.60, 0.68));
        openingSunWrap.style.opacity = String(sunOpacity);
        openingSunWrap.style.transform = `translate3d(-50%, calc(-50% + ${sunOffsetVh}vh), 0)`;
      } else {
        openingSunWrap.style.opacity = '0';
      }
    }

    // H) Bottom-Left KAYDIR ↓ Pill Fade & Overlay Pointer-Events Release
    if (openingScrollBtn) {
      const btnFade = 1 - seg(P, 0.32, 0.46);
      openingScrollBtn.style.opacity = String(btnFade);
      openingScrollBtn.style.pointerEvents = btnFade > 0.1 ? 'auto' : 'none';
    }

    openingOverlay.classList.toggle('interactive-done', P >= 0.46);
  }

  function tickOpening() {
    targetP = computeTargetOpeningP();
    const diff = targetP - smoothP;
    if (Math.abs(diff) > 0.0006) {
      smoothP += diff * 0.14;
      renderOpeningFrame(smoothP);
      curtainRaf = requestAnimationFrame(tickOpening);
    } else {
      smoothP = targetP;
      renderOpeningFrame(smoothP);
      curtainRaf = null;
    }
  }

  function scheduleOpeningTick() {
    if (!curtainRaf) {
      curtainRaf = requestAnimationFrame(tickOpening);
    }
  }

  // Initial synchronous render so t=0ms shows closed curtains & waiting match-pigeons immediately
  smoothP = computeTargetOpeningP();
  renderOpeningFrame(smoothP);

  window.addEventListener('scroll', scheduleOpeningTick, { passive: true });
  window.addEventListener('resize', scheduleOpeningTick);

  // Clicking KAYDIR ↓ or either Match-Pigeon smoothly triggers the ignition & curtain-opening sequence!
  function triggerCurtainOpening() {
    if (!heroRunway) return;
    const run = Math.max(1, heroRunway.offsetHeight - window.innerHeight);
    window.scrollTo({ top: heroRunway.offsetTop + run * 0.92, behavior: 'smooth' });
  }

  if (openingScrollBtn) {
    openingScrollBtn.addEventListener('click', triggerCurtainOpening);
  }
  if (pigeonLeft) {
    pigeonLeft.addEventListener('click', triggerCurtainOpening);
  }
  if (pigeonRight) {
    pigeonRight.addEventListener('click', triggerCurtainOpening);
  }

  // Mouse Parallax on Flying Carry Pigeon in Revealed Hero (matching #prdv63z2)
  window.addEventListener('mousemove', (e) => {
    if (!carryFlyingWrap || smoothP < 0.35 || window.innerWidth < 900) return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    carryFlyingWrap.style.transform = `translate3d(${nx * 20}px, ${ny * 14}px, 0) rotate(${nx * 2.5}deg)`;
  }, { passive: true });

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
