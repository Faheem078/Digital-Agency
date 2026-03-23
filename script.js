/* ═══════════════════════════════════════════════
   GROWTHSPARK AGENCY — script.js
   Interactions, Animations, UI Logic
═══════════════════════════════════════════════ */

'use strict';

// ─── Utility ───
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

// ═══ 1. HEADER SCROLL BEHAVIOR ═══
(function initHeader() {
  const header = $('#header');
  let lastScroll = 0;

  function onScroll() {
    const y = window.scrollY;
    // Add scrolled class
    header.classList.toggle('scrolled', y > 30);
    // Hide on scroll down, show on scroll up (only after 200px)
    if (y > 200) {
      if (y > lastScroll + 5) {
        header.style.transform = 'translateY(-100%)';
      } else if (y < lastScroll - 5) {
        header.style.transform = 'translateY(0)';
      }
    } else {
      header.style.transform = 'translateY(0)';
    }
    lastScroll = y;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
})();

// ═══ 2. MOBILE MENU ═══
(function initMobileMenu() {
  const toggle = $('#mobileToggle');
  const menu = $('#mobileMenu');

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    toggle.classList.toggle('active', isOpen);
    toggle.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on nav link click
  $$('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      toggle.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!toggle.contains(e.target) && !menu.contains(e.target)) {
      if (menu.classList.contains('open')) {
        menu.classList.remove('open');
        toggle.classList.remove('active');
        document.body.style.overflow = '';
      }
    }
  });
})();

// ═══ 3. SMOOTH SCROLL for anchor links ═══
(function initSmoothScroll() {
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    const id = anchor.getAttribute('href');
    if (id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const headerH = 80;
    const y = target.getBoundingClientRect().top + window.scrollY - headerH;
    window.scrollTo({ top: y, behavior: 'smooth' });
  });
})();

// ═══ 4. SCROLL REVEAL ANIMATION ═══
(function initReveal() {
  const elements = $$('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach((el, i) => {
    // Stagger siblings by index within parent
    const delay = el.style.animationDelay || '0s';
    const ms = parseFloat(delay) * 1000;
    if (ms) {
      el.style.transitionDelay = delay;
    }
    observer.observe(el);
  });
})();

// ═══ 5. COUNTER ANIMATION ═══
(function initCounters() {
  const counters = $$('.counter');
  if (!counters.length) return;

  function animateCount(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const start = performance.now();
    const suffix = el.nextSibling?.textContent?.includes('%') ? '' : '+';

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();

// ═══ 6. BACK TO TOP BUTTON ═══
(function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

// ═══ 7. CONTACT FORM ═══
(function initContactForm() {
  const form = $('#contactForm');
  const success = $('#formSuccess');
  const submitBtn = $('#submitBtn');
  const submitText = $('#submitText');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validate required fields
    const inputs = $$('input[required], textarea[required]', form);
    let valid = true;
    inputs.forEach(input => {
      if (!input.value.trim()) {
        valid = false;
        input.style.borderColor = 'rgba(239,68,68,0.6)';
        input.addEventListener('input', () => {
          input.style.borderColor = '';
        }, { once: true });
      }
    });
    if (!valid) {
      shakeForm(form);
      return;
    }

    // Simulate submission
    submitBtn.disabled = true;
    submitText.textContent = 'Sending...';
    submitBtn.style.opacity = '0.7';

    await new Promise(r => setTimeout(r, 1500));

    form.style.opacity = '0';
    form.style.transform = 'translateY(-10px)';
    form.style.transition = 'all 0.4s ease';

    setTimeout(() => {
      form.style.display = 'none';
      success.classList.remove('hidden');
      success.style.opacity = '0';
      success.style.transform = 'translateY(10px)';
      success.style.transition = 'all 0.4s ease';
      requestAnimationFrame(() => {
        success.style.opacity = '1';
        success.style.transform = 'translateY(0)';
      });
    }, 400);
  });

  function shakeForm(el) {
    el.style.animation = 'none';
    el.offsetHeight; // reflow
    el.style.animation = 'shake 0.4s ease';
    setTimeout(() => el.style.animation = '', 400);
  }
})();

// ═══ 8. NEWSLETTER FORM ═══
(function initNewsletter() {
  const form = $('.newsletter-form');
  if (!form) return;
  const btn = $('.newsletter-btn', form);
  const input = $('.newsletter-input', form);

  btn.addEventListener('click', () => {
    if (!input.value.includes('@')) {
      input.style.outline = '2px solid rgba(239,68,68,0.5)';
      setTimeout(() => input.style.outline = '', 1500);
      return;
    }
    btn.textContent = '✓';
    btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
    input.value = '';
    input.placeholder = 'You\'re in! 🎉';
    setTimeout(() => {
      btn.textContent = '→';
      btn.style.background = '';
      input.placeholder = 'your@email.com';
    }, 3000);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') btn.click();
  });
})();

// ═══ 9. ACTIVE NAV LINK on scroll ═══
(function initActiveNav() {
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link, .mobile-nav-link');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          const href = link.getAttribute('href');
          link.style.color = href === `#${id}` ? 'white' : '';
          if (href === `#${id}`) {
            link.style.background = 'rgba(249,115,22,0.08)';
          } else {
            link.style.background = '';
          }
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
})();

// ═══ 10. PARALLAX HERO ORBS ═══
(function initParallax() {
  const orbs = $$('.hero-orb');
  if (!orbs.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let rafId;
  document.addEventListener('mousemove', (e) => {
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      const dx = (e.clientX - cx) / cx;
      const dy = (e.clientY - cy) / cy;

      orbs.forEach((orb, i) => {
        const strength = (i + 1) * 12;
        orb.style.transform = `translate(${dx * strength}px, ${dy * strength}px)`;
      });
    });
  });
})();

// ═══ 11. SERVICE CARD TILT ═══
(function initCardTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  $$('.service-card, .testimonial-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `translateY(-4px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.4s ease';
    });
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.1s ease, background 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease';
    });
  });
})();

// ═══ 12. TICKER PAUSE ON HOVER ─ already in CSS, but add click ═══
(function initTicker() {
  const track = $('.ticker-track');
  if (!track) return;
  // Speed control on hover handled by CSS animation-play-state
})();

// ═══ 13. CSS SHAKE KEYFRAME ═══
(function injectKeyframes() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20% { transform: translateX(-8px); }
      40% { transform: translateX(8px); }
      60% { transform: translateX(-5px); }
      80% { transform: translateX(5px); }
    }
  `;
  document.head.appendChild(style);
})();

// ═══ 14. HERO ROCKET CURSOR SPARK ═══
(function initSparkCursor() {
  const hero = $('.hero-section');
  if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  hero.addEventListener('click', (e) => {
    const spark = document.createElement('div');
    spark.style.cssText = `
      position: fixed;
      left: ${e.clientX}px;
      top: ${e.clientY}px;
      width: 6px; height: 6px;
      border-radius: 50%;
      background: #f97316;
      pointer-events: none;
      z-index: 9999;
      transform: translate(-50%, -50%);
      animation: sparkBurst 0.6s ease-out forwards;
    `;
    document.body.appendChild(spark);

    // Ring effect
    const ring = document.createElement('div');
    ring.style.cssText = `
      position: fixed;
      left: ${e.clientX}px;
      top: ${e.clientY}px;
      width: 10px; height: 10px;
      border-radius: 50%;
      border: 2px solid rgba(249,115,22,0.6);
      pointer-events: none;
      z-index: 9999;
      transform: translate(-50%, -50%);
      animation: sparkRing 0.6s ease-out forwards;
    `;
    document.body.appendChild(ring);

    setTimeout(() => { spark.remove(); ring.remove(); }, 600);
  });

  const s = document.createElement('style');
  s.textContent = `
    @keyframes sparkBurst {
      to { transform: translate(-50%, -50%) scale(4); opacity: 0; }
    }
    @keyframes sparkRing {
      to { transform: translate(-50%, -50%) scale(5); opacity: 0; }
    }
  `;
  document.head.appendChild(s);
})();

// ═══ 15. PREFERS REDUCED MOTION CHECK ═══
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.style.setProperty('--transition', '0.01s');
}

// ═══ 16. PAGE LOAD COMPLETE ═══
window.addEventListener('load', () => {
  document.body.classList.add('loaded');
  // Trigger first-visible reveals without waiting for scroll
  $$('.reveal').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      el.classList.add('visible');
    }
  });
});

console.log(
  '%c🚀 GrowthSpark Agency',
  'background: linear-gradient(135deg,#f97316,#ea580c); color: white; padding: 8px 16px; border-radius: 6px; font-weight: bold; font-size: 14px;'
);
console.log('%cIgniting digital growth, one campaign at a time.', 'color: #f97316; font-size: 12px;');
