/**
 * ==========================================================================
 * TECH SCROLL-REVEAL ENGINE (Dynamic Web-Component Friendly + Fail-Safe)
 * ==========================================================================
 * Automatically discovers static & asynchronously rendered content across all
 * public pages via MutationObserver + IntersectionObserver + scroll safety net
 * so no heading or card can ever stay hidden.
 */

const REVEAL_RULES = [
  {
    type: 'heading',
    selectors: [
      '.news-header-bar',
      '.student-heading',
      '.student-group-header',
      '.info-heading',
      '.stats-heading',
      '.stats-subheading',
      '.alumni-heading',
      '.alumni-subheading',
      '.gallery-heading',
      '.overview-badge-wrapper',
      '.overview-heading',
      '.overview-desc',
      '.timeline-heading',
      '.partners-heading',
      '.partners-desc',
      '.deans-heading',
      '.staff-banner-container',
      '.staff-group-title',
      '.res-section-heading',
      '.postgrad-main-heading',
      '.news-detail-header'
    ]
  },
  {
    type: 'card',
    selectors: [
      '.program-card',
      '.news-card',
      '.student-card',
      '.info-card',
      '.stats-section .stat-card',
      '.alumni-card',
      '.overview-card',
      '.dean-card-3d',
      '.staff-card-3d',
      '.res-direction-card-3d',
      '.res-topic-card-3d',
      '.res-coop-card-3d',
      '.res-contact-card-3d',
      '.curr-meta-card-3d',
      '.orient-card-3d',
      '.book-card-3d',
      '.supervision-card-3d'
    ]
  },
  {
    type: 'panel',
    selectors: [
      '.admission-callout',
      '.overview-photo-container',
      '.partners-marquee-wrapper',
      '.curr-card-3d',
      '.postgrad-admissions-card',
      '.phd-table-wrapper',
      '.profile-summary-card-3d',
      '.personal-info-card-3d',
      '.profile-section-card-3d',
      '.news-detail-image-wrapper',
      '.news-detail-content'
    ]
  },
  {
    type: 'timeline',
    selectors: [
      '.timeline-item',
      '.res-pub-card-3d'
    ]
  },
  {
    type: 'tile',
    selectors: [
      '.gallery-card',
      '.activity-card'
    ]
  }
];

let initialized = false;

export function initTechReveal() {
  if (initialized) return;
  initialized = true;

  // Never run on admin/lecturer portals
  if (
    window.location.pathname.includes('/admin') ||
    window.location.pathname.includes('/lecturer')
  ) {
    return;
  }

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const observed = new WeakSet();
  const revealed = new WeakSet();
  const pendingSet = new Set();

  const revealElement = (el, staggerIndex = 0) => {
    if (!el || revealed.has(el)) return;
    revealed.add(el);
    pendingSet.delete(el);

    const type = el.getAttribute('data-tech-reveal');
    const stepMs = type === 'tile' ? 40 : type === 'heading' ? 45 : 65;
    const delayMs = Math.min(staggerIndex * stepMs, 320);
    el.style.setProperty('--tr-delay', `${delayMs}ms`);

    requestAnimationFrame(() => {
      el.classList.add('is-revealed');
      setTimeout(() => {
        el.classList.add('tr-settled');
      }, delayMs + 950);
    });
  };

  let io = null;
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver(
      (entries) => {
        const visibleBatch = [];
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            visibleBatch.push(entry.target);
            io.unobserve(entry.target);
          }
        }
        visibleBatch.forEach((el, idx) => revealElement(el, idx));
      },
      {
        threshold: 0.01,
        rootMargin: '60px 0px 60px 0px'
      }
    );
  }

  const flushVisiblePending = () => {
    if (pendingSet.size === 0) return;
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    let batchIdx = 0;
    for (const el of Array.from(pendingSet)) {
      if (!document.body.contains(el)) {
        pendingSet.delete(el);
        continue;
      }
      const rect = el.getBoundingClientRect();
      // Reveal if inside or already scrolled above viewport
      if (rect.top < vh + 40) {
        if (io) io.unobserve(el);
        revealElement(el, batchIdx++);
      }
    }
  };

  const registerElement = (el, type, siblingIndex) => {
    if (!el || observed.has(el)) return;
    observed.add(el);

    if (type === 'card') {
      const style = window.getComputedStyle(el);
      if (style.position === 'static') el.style.position = 'relative';
      if (style.overflow === 'visible') el.style.overflow = 'hidden';
    }

    el.setAttribute('data-tech-reveal', type);

    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;

    // Reveal immediately if already inside or above the viewport
    if (rect.top < vh + 40) {
      revealElement(el, siblingIndex);
      return;
    }

    pendingSet.add(el);
    if (io) {
      io.observe(el);
    } else {
      revealElement(el, siblingIndex);
    }
  };

  const scanRoot = (root = document) => {
    if (!root || typeof root.querySelectorAll !== 'function') return;

    for (const rule of REVEAL_RULES) {
      const combined = rule.selectors.join(', ');
      const matches = root.querySelectorAll(combined);
      if (!matches.length) continue;

      const parentCounters = new WeakMap();
      matches.forEach((el) => {
        if (observed.has(el)) return;
        const parent = el.parentElement || document.body;
        const idx = parentCounters.get(parent) || 0;
        parentCounters.set(parent, idx + 1);
        registerElement(el, rule.type, idx);
      });
    }
  };

  let scanScheduled = false;
  const scheduleScan = () => {
    if (scanScheduled) return;
    scanScheduled = true;
    requestAnimationFrame(() => {
      scanScheduled = false;
      scanRoot(document);
      flushVisiblePending();
    });
  };

  let scrollScheduled = false;
  const onScroll = () => {
    if (scrollScheduled) return;
    scrollScheduled = true;
    requestAnimationFrame(() => {
      scrollScheduled = false;
      flushVisiblePending();
    });
  };

  const attachObserver = () => {
    scanRoot(document);
    flushVisiblePending();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    if (typeof MutationObserver !== 'undefined' && document.body) {
      const mo = new MutationObserver((mutations) => {
        for (const m of mutations) {
          if (m.addedNodes && m.addedNodes.length > 0) {
            scheduleScan();
            break;
          }
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachObserver, { once: true });
  } else {
    attachObserver();
  }
}
