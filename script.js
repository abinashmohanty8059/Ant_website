/**
 * AntBox — script.js
 * Vanilla JavaScript: Parallax · Nav · Scroll Reveal · Counter · Mobile Menu
 */

(function () {
  'use strict';

  /* ── Utility ───────────────────────────────────────────── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Navbar scroll effect ──────────────────────────────── */
  const navbar = $('#navbar');

  function updateNavbar() {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', updateNavbar, { passive: true });
  updateNavbar();

  /* ── Mobile menu ───────────────────────────────────────── */
  const hamburger   = $('#hamburger');
  const mobileMenu  = $('#mobileMenu');
  let menuOpen = false;

  function openMobileMenu() {
    menuOpen = true;
    mobileMenu.classList.add('open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  window.closeMobileMenu = function () {
    menuOpen = false;
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', () => {
    if (menuOpen) { closeMobileMenu(); } else { openMobileMenu(); }
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) closeMobileMenu();
  });

  /* ── Hero Parallax ─────────────────────────────────────── */
  const heroBg   = $('#heroBg');
  const heroWrap = $('#hero');

  if (heroBg && !prefersReducedMotion()) {
    let mouseX = 0, mouseY = 0;
    let curX   = 0, curY   = 0;
    let targetScrollY = 0;
    let curScrollY    = 0;

    // Mouse parallax (desktop only)
    const isPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (isPointer) {
      heroWrap.addEventListener('mousemove', (e) => {
        const rect = heroWrap.getBoundingClientRect();
        mouseX = ((e.clientX - rect.left) / rect.width  - 0.5) * 35; // Sensitivity
        mouseY = ((e.clientY - rect.top ) / rect.height - 0.5) * 22;
      }, { passive: true });

      heroWrap.addEventListener('mouseleave', () => {
        mouseX = 0;
        mouseY = 0;
      });
    }

    // Scroll tracking
    window.addEventListener('scroll', () => {
      targetScrollY = window.scrollY;
    }, { passive: true });

    const ctaBg   = $('#ctaBg');
    const ctaWrap = $('#cta');

    function updateParallax() {
      // Smoothly interpolate mouse target
      curX += (mouseX - curX) * 0.08;
      curY += (mouseY - curY) * 0.08;

      // Smoothly interpolate scroll target
      curScrollY += (targetScrollY - curScrollY) * 0.12;

      // Positive multiplier (0.4) shifts background down relative to container as we scroll down.
      // This means the background scrolls up slower than the text, creating a strong parallax depth.
      const yScrollShift = curScrollY * 0.45;

      if (curScrollY < window.innerHeight + 150) {
        heroBg.style.transform = `translate3d(${curX}px, ${curY + yScrollShift}px, 0) scale(1.15)`;
      }

      // Parallax for CTA background video
      if (ctaBg && ctaWrap) {
        const rect = ctaWrap.getBoundingClientRect();
        // Run only when the section is visible in the viewport
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          const diff = (window.innerHeight / 2) - (rect.top + rect.height / 2);
          const ctaShift = diff * 0.18; // Adjust parallax intensity
          ctaBg.style.transform = `translate3d(0, ${ctaShift}px, 0) scale(1.15)`;
        }
      }

      requestAnimationFrame(updateParallax);
    }
    updateParallax();
  }

  /* ── Scroll Reveal (IntersectionObserver) ──────────────── */
  const revealEls = $$('.reveal, .reveal-left, .reveal-right');

  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = el.dataset.delay ? parseInt(el.dataset.delay, 10) : 0;
          setTimeout(() => el.classList.add('visible'), delay);
          revealObs.unobserve(el);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => revealObs.observe(el));
  } else {
    // Fallback: show everything
    revealEls.forEach(el => el.classList.add('visible'));
  }

  /* ── Counter animation ─────────────────────────────────── */
  const counters = $$('.stat-count');

  function animateCounter(el, target, duration = 1600) {
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      // ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = current >= 1000
        ? (current / 1000).toFixed(current >= 10000 ? 0 : 1).replace('.0', '') + (target >= 1000 ? ',000' : 'k')
        : current;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target >= 10000
        ? '10,000'
        : target >= 1000
          ? target.toLocaleString()
          : target;
    };
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    const counterObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.target, 10);
          animateCounter(el, target);
          counterObs.unobserve(el);
        }
      });
    }, { threshold: 0.4 });

    counters.forEach(el => counterObs.observe(el));
  }

  /* ── Skill bar animation ───────────────────────────────── */
  const skillBars = $$('.skill-bar-fill');

  if ('IntersectionObserver' in window && !prefersReducedMotion()) {
    const skillObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.style.width = el.dataset.width + '%';
          skillObs.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    skillBars.forEach(el => skillObs.observe(el));
  } else {
    skillBars.forEach(el => { el.style.width = el.dataset.width + '%'; });
  }

  /* ── Smooth anchor scrolling ────────────────────────────── */
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#') return;
      const target = $(href);
      if (target) {
        e.preventDefault();
        const navH = navbar ? navbar.offsetHeight : 0;
        const top  = target.getBoundingClientRect().top + window.scrollY - navH - 16;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ── Feature card hover depth ─────────────────────────── */
  $$('.feature-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'translateY(-3px)';
      card.style.transition = 'transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  /* ── Why-card subtle tilt on hover (desktop) ─────────────── */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReducedMotion()) {
    $$('.why-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 4;
        const y = ((e.clientY - rect.top ) / rect.height - 0.5) * 4;
        card.style.transform = `perspective(600px) rotateY(${x}deg) rotateX(${-y}deg) translateZ(4px)`;
        card.style.transition = 'transform 0.1s ease';
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.transition = 'transform 0.35s ease, background 0.35s ease';
      });
    });
  }

  /* ── Marquee pause on hover ──────────────────────────────── */
  const marquee = $('#marqueeTrack');
  if (marquee) {
    const wrap = marquee.parentElement;
    wrap.addEventListener('mouseenter', () => { marquee.style.animationPlayState = 'paused'; });
    wrap.addEventListener('mouseleave', () => { marquee.style.animationPlayState = 'running'; });
  }

  /* ── Floating badge parallax on mouse ──────────────────── */
  const floatBadge = $('.float-badge');
  const dashWrap   = $('.students-dash');

  if (floatBadge && dashWrap && !prefersReducedMotion() &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    dashWrap.addEventListener('mousemove', (e) => {
      const rect = dashWrap.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 10;
      const y = ((e.clientY - rect.top ) / rect.height - 0.5) * 8;
      floatBadge.style.transform = `translate(${x}px, ${y}px)`;
      floatBadge.style.transition = 'transform 0.2s ease';
    });
    dashWrap.addEventListener('mouseleave', () => {
      floatBadge.style.transform = '';
      floatBadge.style.transition = 'transform 0.5s ease';
    });
  }

  /* ── CTA button pulse ────────────────────────────────────── */
  const ctaBtn = $('#cta-main-btn');
  if (ctaBtn) {
    setInterval(() => {
      ctaBtn.animate([
        { boxShadow: '0 0 0 0 rgba(124, 58, 237, 0.4)' },
        { boxShadow: '0 0 0 12px rgba(124, 58, 237, 0)' }
      ], { duration: 1800, easing: 'ease-out' });
    }, 3000);
  }

  /* ── Init complete ───────────────────────────────────────── */
  console.log('%c🐜 AntBox loaded', 'color:#7c3aed;font-weight:bold;font-size:14px;');

})();
