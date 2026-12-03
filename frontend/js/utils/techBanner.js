/**
 * ==========================================================================
 * QUANTUM-AI TECH BANNER CANVAS ENGINE
 * ==========================================================================
 * Reusable 60fps interactive Neural Constellation + Holographic Data-Wave
 * canvas for subpage hero banners (.res-banner, .curr-banner, .coop-banner).
 * Visually distinct from the dark midnight cyan/teal PCB circuit footer:
 * uses luminous Deep Indigo -> Electric Cobalt -> Holographic Violet tones.
 */

export function mountTechBanner(bannerEl) {
  if (!bannerEl) return () => {};

  // Clean up any existing canvas/aurora layers before mounting
  bannerEl.querySelectorAll('.tech-banner-canvas, .tech-banner-aurora, .tech-banner-edge').forEach((n) => n.remove());

  const aurora = document.createElement('div');
  aurora.className = 'tech-banner-aurora';
  aurora.setAttribute('aria-hidden', 'true');

  const canvas = document.createElement('canvas');
  canvas.className = 'tech-banner-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  const edge = document.createElement('div');
  edge.className = 'tech-banner-edge';
  edge.setAttribute('aria-hidden', 'true');

  bannerEl.prepend(edge);
  bannerEl.prepend(canvas);
  bannerEl.prepend(aurora);

  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = null;
  let isVisible = false;
  let time = 0;

  const mouse = { x: -9999, y: -9999, active: false };
  const particles = [];

  const NODE_COLORS = [
    'rgba(165, 180, 252, 0.92)', // Electric Lavender-Indigo
    'rgba(125, 211, 252, 0.92)', // Holographic Ice Cyan
    'rgba(196, 181, 253, 0.88)', // Soft Quantum Violet
    'rgba(224, 242, 254, 0.95)'  // Bright Core White-Blue
  ];

  const seedParticles = () => {
    particles.length = 0;
    const count = Math.min(54, Math.max(22, Math.floor((width * height) / 11500)));
    for (let i = 0; i < count; i++) {
      const speed = 0.22 + Math.random() * 0.42;
      const angle = Math.random() * Math.PI * 2;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 1.5 + Math.random() * 1.9,
        phase: Math.random() * Math.PI * 2,
        color: NODE_COLORS[i % NODE_COLORS.length]
      });
    }
  };

  const resize = () => {
    const rect = bannerEl.getBoundingClientRect();
    width = Math.max(rect.width, 300);
    height = Math.max(rect.height, 200);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedParticles();
    if (prefersReduced) drawFrame(true);
  };

  const drawDotMatrix = () => {
    const step = 36;
    ctx.fillStyle = 'rgba(199, 210, 254, 0.10)';
    for (let x = step / 2; x < width; x += step) {
      for (let y = step / 2; y < height; y += step) {
        ctx.fillRect(x, y, 1.3, 1.3);
      }
    }
  };

  const drawEnergyWaves = () => {
    const waves = [
      { amp: 14, freq: 0.0055, speed: 0.018, yBase: height * 0.78, color: 'rgba(129, 140, 248, 0.24)', width: 1.5 },
      { amp: 10, freq: 0.0082, speed: -0.022, yBase: height * 0.84, color: 'rgba(56, 189, 248, 0.26)', width: 1.2 },
      { amp: 18, freq: 0.0038, speed: 0.011, yBase: height * 0.72, color: 'rgba(167, 139, 250, 0.14)', width: 1.0 }
    ];

    for (const w of waves) {
      ctx.beginPath();
      for (let x = 0; x <= width; x += 12) {
        const y =
          w.yBase +
          Math.sin(x * w.freq + time * w.speed) * w.amp +
          Math.cos(x * w.freq * 0.5 - time * w.speed * 0.7) * (w.amp * 0.45);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = w.color;
      ctx.lineWidth = w.width;
      ctx.stroke();
    }
  };

  const drawFrame = (isStatic = false) => {
    ctx.clearRect(0, 0, width, height);
    if (!isStatic) time += 1;

    drawDotMatrix();
    drawEnergyWaves();

    // Soft interactive cursor spotlight
    if (mouse.active) {
      const aura = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 190);
      aura.addColorStop(0, 'rgba(129, 140, 248, 0.22)');
      aura.addColorStop(0.5, 'rgba(56, 189, 248, 0.08)');
      aura.addColorStop(1, 'rgba(129, 140, 248, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);
    }

    // Update particles
    if (!isStatic) {
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += 0.025;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;
      }
    }

    // Draw neural synaptic connections
    const maxDist = 135;
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.30;
          ctx.strokeStyle = `rgba(165, 180, 252, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Connect to mouse pointer
      if (mouse.active) {
        const mDist = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (mDist < 170) {
          const alpha = (1 - mDist / 170) * 0.55;
          ctx.strokeStyle = `rgba(125, 211, 252, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    }

    // Draw luminous neural nodes
    for (const p of particles) {
      const pulse = 0.65 + 0.35 * Math.sin(p.phase);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = p.color;
      ctx.shadowColor = 'rgba(129, 140, 248, 0.75)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

  const tick = () => {
    if (!isVisible) {
      rafId = null;
      return;
    }
    drawFrame(false);
    rafId = requestAnimationFrame(tick);
  };

  const onMouseMove = (e) => {
    const rect = bannerEl.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.active = true;
  };

  const onMouseLeave = () => {
    mouse.active = false;
  };

  bannerEl.addEventListener('mousemove', onMouseMove, { passive: true });
  bannerEl.addEventListener('mouseleave', onMouseLeave);

  resize();

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(bannerEl);
  }

  let intersectionObserver = null;
  if (!prefersReduced) {
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          isVisible = entries.some((entry) => entry.isIntersecting);
          if (isVisible && !rafId) {
            rafId = requestAnimationFrame(tick);
          } else if (!isVisible && rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
        },
        { threshold: 0.02 }
      );
      intersectionObserver.observe(bannerEl);
    } else {
      isVisible = true;
      rafId = requestAnimationFrame(tick);
    }
  } else {
    drawFrame(true);
  }

  return function destroy() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    isVisible = false;
    bannerEl.removeEventListener('mousemove', onMouseMove);
    bannerEl.removeEventListener('mouseleave', onMouseLeave);
    if (resizeObserver) resizeObserver.disconnect();
    if (intersectionObserver) intersectionObserver.disconnect();
  };
}
