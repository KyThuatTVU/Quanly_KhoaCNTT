/**
 * ==========================================================================
 * IT SQUARE TECH GRID BACKGROUND (HTML5 Canvas 60fps, Vanilla JS)
 * ==========================================================================
 * - Sharp responsive square grid (48px desktop / 38px mobile, Retina DPR <= 2)
 * - Technical crosshair (+) markers at periodic intersections + scroll parallax (0.25)
 * - Continuous Left <-> Right scanner wave illuminating random grid cells
 * - Horizontal & vertical data pulse beams with fading trails & boundary bounce
 * - Desktop pointer interaction: highlighted hovered cell & 4 neighboring cells
 * - Brand-synced Light/Dark palettes (data-theme="dark" on <html>)
 * - Performance-optimized: pauses on hidden tab (visibilitychange) & respects prefers-reduced-motion
 */

const PALETTES = {
  light: {
    // Synced with FIT-TVU brand palette: #0f6fff (Electric Blue), #1b4d89 (Deep Navy), #00b4d8 (Tech Cyan)
    gridLine: 'rgba(27, 77, 137, 0.115)',
    crosshair: 'rgba(15, 111, 255, 0.34)',
    scanBandInner: 'rgba(15, 111, 255, 0.12)',
    scanBandMid: 'rgba(0, 180, 216, 0.055)',
    scanLine: 'rgba(15, 111, 255, 0.42)',
    cellPrimary: [15, 111, 255],
    cellSecondary: [0, 180, 216],
    beamPrimary: [15, 111, 255],
    beamSecondary: [0, 150, 199],
    beamHead: 'rgba(11, 86, 195, 0.96)',
    cursorCellFill: 'rgba(15, 111, 255, 0.095)',
    cursorCellStroke: 'rgba(15, 111, 255, 0.42)',
    cursorNeighborFill: 'rgba(0, 180, 216, 0.055)'
  },
  dark: {
    gridLine: 'rgba(125, 180, 245, 0.13)',
    crosshair: 'rgba(56, 189, 248, 0.38)',
    scanBandInner: 'rgba(56, 189, 248, 0.15)',
    scanBandMid: 'rgba(59, 130, 246, 0.065)',
    scanLine: 'rgba(56, 189, 248, 0.50)',
    cellPrimary: [59, 130, 246],
    cellSecondary: [56, 189, 248],
    beamPrimary: [56, 189, 248],
    beamSecondary: [96, 165, 250],
    beamHead: 'rgba(186, 230, 253, 0.98)',
    cursorCellFill: 'rgba(56, 189, 248, 0.14)',
    cursorCellStroke: 'rgba(56, 189, 248, 0.52)',
    cursorNeighborFill: 'rgba(96, 165, 250, 0.065)'
  }
};

export class TechGridBackground {
  constructor(canvasId = 'techGridCanvas') {
    this.canvasId = canvasId;
    this.canvas = null;
    this.ctx = null;
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.cellSize = 48;
    this.rafId = null;
    this.isRunning = false;
    this.reducedMotion = false;
    this.lastTime = 0;
    this.resizeTimer = null;

    this.scanner = { x: 0, dir: 1, speed: 115, bandWidth: 220, lastCol: -1 };
    this.beams = [];
    this.activeCells = new Map();
    this.pointer = { x: -9999, y: -9999, active: false, alpha: 0 };

    this.themeObserver = null;
    this.reducedMotionQuery = null;

    // Bound event handlers for clean teardown
    this._onResize = this._handleResize.bind(this);
    this._onVisibilityChange = this._handleVisibilityChange.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerLeave = this._handlePointerLeave.bind(this);
    this._onReducedMotionChange = this._handleReducedMotionChange.bind(this);
    this._loop = this._tick.bind(this);
  }

  getPalette() {
    return document.documentElement.getAttribute('data-theme') === 'dark'
      ? PALETTES.dark
      : PALETTES.light;
  }

  getScrollOffset() {
    return (window.scrollY || window.pageYOffset || 0) * 0.25;
  }

  snap(val) {
    return Math.floor(val) + 0.5;
  }

  activateCell(col, row, maxAlpha, useSecondary) {
    const key = `${col},${row}`;
    const existing = this.activeCells.get(key);
    if (existing) {
      existing.target = Math.max(existing.target, maxAlpha);
      existing.life = 0;
      return;
    }
    if (this.activeCells.size > 42) return;
    this.activeCells.set(key, {
      col,
      row,
      alpha: 0.01,
      target: maxAlpha,
      life: 0,
      duration: 1.4 + Math.random() * 1.4,
      secondary: Boolean(useSecondary)
    });
  }

  createBeam(orientation) {
    const cols = Math.max(4, Math.ceil(this.width / this.cellSize));
    const rows = Math.max(4, Math.ceil(this.height / this.cellSize));
    const horizontal = orientation ? orientation === 'h' : Math.random() < 0.72;
    const dir = Math.random() < 0.5 ? 1 : -1;

    if (horizontal) {
      const length = this.cellSize * (2.6 + Math.random() * 3.2);
      return {
        axis: 'h',
        lineIndex: Math.floor(Math.random() * (rows + 1)),
        pos: dir === 1 ? -length * Math.random() : this.width + length * Math.random(),
        dir,
        speed: 95 + Math.random() * 115,
        length,
        secondary: Math.random() < 0.42,
        bouncesLeft: 1 + Math.floor(Math.random() * 3)
      };
    }

    const length = this.cellSize * (2.2 + Math.random() * 2.8);
    return {
      axis: 'v',
      lineIndex: Math.floor(Math.random() * (cols + 1)),
      pos: dir === 1 ? -length * Math.random() : this.height + length * Math.random(),
      dir,
      speed: 85 + Math.random() * 95,
      length,
      secondary: Math.random() < 0.45,
      bouncesLeft: 1 + Math.floor(Math.random() * 2)
    };
  }

  initBeams() {
    const isMobile = this.width < 640;
    const hCount = isMobile ? 5 : 9;
    const vCount = isMobile ? 2 : 4;
    this.beams = [];

    for (let i = 0; i < hCount; i += 1) {
      const b = this.createBeam('h');
      b.pos = Math.random() * this.width;
      this.beams.push(b);
    }
    for (let i = 0; i < vCount; i += 1) {
      const b = this.createBeam('v');
      b.pos = Math.random() * this.height;
      this.beams.push(b);
    }
  }

  resize() {
    if (!this.canvas || !this.ctx) return;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.cellSize = this.width < 640 ? 38 : 48;

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    this.scanner.bandWidth = Math.min(260, Math.max(150, this.width * 0.2));
    if (this.scanner.x > this.width || this.scanner.x < 0) {
      this.scanner.x = this.width * 0.25;
    }

    this.initBeams();
    if (this.reducedMotion) this.renderFrame(0);
  }

  update(dt) {
    const rows = Math.ceil(this.height / this.cellSize) + 2;
    const cols = Math.ceil(this.width / this.cellSize) + 2;
    const rowShift = Math.floor(this.getScrollOffset() / this.cellSize);

    // 1. Continuous Left <-> Right scanner wave
    this.scanner.x += this.scanner.dir * this.scanner.speed * dt;
    const margin = this.scanner.bandWidth * 0.35;
    if (this.scanner.x > this.width + margin) {
      this.scanner.x = this.width + margin;
      this.scanner.dir = -1;
    } else if (this.scanner.x < -margin) {
      this.scanner.x = -margin;
      this.scanner.dir = 1;
    }

    const currentCol = Math.floor(this.scanner.x / this.cellSize);
    if (currentCol !== this.scanner.lastCol && currentCol >= 0 && currentCol < cols) {
      this.scanner.lastCol = currentCol;
      const sparks = this.width < 640 ? 1 : 2;
      for (let s = 0; s < sparks; s += 1) {
        if (Math.random() < 0.72) {
          const r = rowShift + Math.floor(Math.random() * rows);
          this.activateCell(currentCol, r, 0.11 + Math.random() * 0.06, Math.random() < 0.45);
        }
      }
    }

    // 2. Horizontal & vertical data pulses with edge bounce
    for (let i = 0; i < this.beams.length; i += 1) {
      const b = this.beams[i];
      b.pos += b.dir * b.speed * dt;

      if (b.axis === 'h') {
        const out =
          (b.dir === 1 && b.pos - b.length > this.width + this.cellSize) ||
          (b.dir === -1 && b.pos + b.length < -this.cellSize);
        if (out) {
          if (b.bouncesLeft > 0) {
            b.dir *= -1;
            b.bouncesLeft -= 1;
            const delta = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 3));
            b.lineIndex = Math.max(1, Math.min(rows - 1, b.lineIndex + delta));
            b.pos = b.dir === 1 ? -10 : this.width + 10;
          } else {
            this.beams[i] = this.createBeam('h');
            this.beams[i].pos = this.beams[i].dir === 1 ? -12 : this.width + 12;
          }
        }
      } else {
        const out =
          (b.dir === 1 && b.pos - b.length > this.height + this.cellSize) ||
          (b.dir === -1 && b.pos + b.length < -this.cellSize);
        if (out) {
          if (b.bouncesLeft > 0) {
            b.dir *= -1;
            b.bouncesLeft -= 1;
            const delta = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 3));
            b.lineIndex = Math.max(1, Math.min(cols - 1, b.lineIndex + delta));
            b.pos = b.dir === 1 ? -10 : this.height + 10;
          } else {
            this.beams[i] = this.createBeam('v');
            this.beams[i].pos = this.beams[i].dir === 1 ? -12 : this.height + 12;
          }
        }
      }
    }

    // 3. Illuminated cell lifecycle
    this.activeCells.forEach((cell, key) => {
      cell.life += dt;
      const p = cell.life / cell.duration;
      if (p >= 1) {
        this.activeCells.delete(key);
      } else {
        const env = p < 0.25 ? p / 0.25 : 1 - (p - 0.25) / 0.75;
        cell.alpha = cell.target * Math.max(0, env);
      }
    });

    this.pointer.alpha += ((this.pointer.active ? 1 : 0) - this.pointer.alpha) * Math.min(1, dt * 8);
  }

  renderFrame(dt) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const palette = this.getPalette();
    const scrollOffset = this.getScrollOffset();
    const offsetY = -(scrollOffset % this.cellSize);
    const rowShift = Math.floor(scrollOffset / this.cellSize);

    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Scanner background band
    if (!this.reducedMotion) {
      const grad = ctx.createLinearGradient(
        this.scanner.x - this.scanner.bandWidth,
        0,
        this.scanner.x + this.scanner.bandWidth,
        0
      );
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.35, palette.scanBandMid);
      grad.addColorStop(0.5, palette.scanBandInner);
      grad.addColorStop(0.65, palette.scanBandMid);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(
        this.scanner.x - this.scanner.bandWidth,
        0,
        this.scanner.bandWidth * 2,
        this.height
      );
    }

    // 2. Softly illuminated grid cells
    this.activeCells.forEach((cell) => {
      const x = cell.col * this.cellSize;
      const y = (cell.row - rowShift) * this.cellSize + offsetY;
      if (y + this.cellSize < 0 || y > this.height || x + this.cellSize < 0 || x > this.width) return;

      const rgb = cell.secondary ? palette.cellSecondary : palette.cellPrimary;
      ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${cell.alpha.toFixed(4)})`;
      ctx.fillRect(x + 1, y + 1, this.cellSize - 2, this.cellSize - 2);
      ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(cell.alpha * 2.1).toFixed(4)})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(this.snap(x), this.snap(y), this.cellSize, this.cellSize);
    });

    // 3. Desktop pointer cell + 4 orthogonal neighbors
    if (this.pointer.alpha > 0.02) {
      const hoverCol = Math.floor(this.pointer.x / this.cellSize);
      const hoverRow = Math.floor((this.pointer.y - offsetY) / this.cellSize);
      const hx = hoverCol * this.cellSize;
      const hy = hoverRow * this.cellSize + offsetY;

      ctx.save();
      ctx.globalAlpha = this.pointer.alpha;
      ctx.fillStyle = palette.cursorNeighborFill;
      [
        [hoverCol - 1, hoverRow],
        [hoverCol + 1, hoverRow],
        [hoverCol, hoverRow - 1],
        [hoverCol, hoverRow + 1]
      ].forEach(([c, r]) => {
        ctx.fillRect(
          c * this.cellSize + 1,
          r * this.cellSize + offsetY + 1,
          this.cellSize - 2,
          this.cellSize - 2
        );
      });

      ctx.fillStyle = palette.cursorCellFill;
      ctx.fillRect(hx + 1, hy + 1, this.cellSize - 2, this.cellSize - 2);
      ctx.strokeStyle = palette.cursorCellStroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(this.snap(hx), this.snap(hy), this.cellSize, this.cellSize);
      ctx.restore();
    }

    // 4. Crisp square grid lines
    ctx.beginPath();
    ctx.strokeStyle = palette.gridLine;
    ctx.lineWidth = 1;
    for (let x = 0; x <= this.width; x += this.cellSize) {
      const sx = this.snap(x);
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, this.height);
    }
    for (let y = offsetY; y <= this.height; y += this.cellSize) {
      const sy = this.snap(y);
      ctx.moveTo(0, sy);
      ctx.lineTo(this.width, sy);
    }
    ctx.stroke();

    // Scanner crest line highlight
    if (!this.reducedMotion) {
      const scanGridX = Math.round(this.scanner.x / this.cellSize) * this.cellSize;
      const dist = Math.abs(this.scanner.x - scanGridX);
      if (dist < this.cellSize * 0.45) {
        ctx.save();
        ctx.globalAlpha = 0.25 + (1 - dist / (this.cellSize * 0.45)) * 0.55;
        ctx.strokeStyle = palette.scanLine;
        ctx.lineWidth = 1;
        ctx.beginPath();
        const sx = this.snap(scanGridX);
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, this.height);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 5. Technical (+) crosshairs at periodic intersections
    const step = 3;
    const arm = 3;
    ctx.beginPath();
    ctx.strokeStyle = palette.crosshair;
    ctx.lineWidth = 1;
    for (let col = 1; col * this.cellSize < this.width; col += step) {
      const cx = this.snap(col * this.cellSize);
      for (let row = 0; row * this.cellSize + offsetY < this.height; row += 1) {
        if ((row + rowShift) % step !== 0) continue;
        const cy = this.snap(row * this.cellSize + offsetY);
        if (cy < 0) continue;
        ctx.moveTo(cx - arm, cy);
        ctx.lineTo(cx + arm, cy);
        ctx.moveTo(cx, cy - arm);
        ctx.lineTo(cx, cy + arm);
      }
    }
    ctx.stroke();

    // 6. Horizontal & vertical data pulses
    if (!this.reducedMotion) {
      for (let i = 0; i < this.beams.length; i += 1) {
        const b = this.beams[i];
        const rgb = b.secondary ? palette.beamSecondary : palette.beamPrimary;
        if (b.axis === 'h') {
          const y = this.snap(b.lineIndex * this.cellSize + offsetY);
          if (y < -4 || y > this.height + 4) continue;
          const tailX = b.pos - b.dir * b.length;
          const grad = ctx.createLinearGradient(tailX, y, b.pos, y);
          grad.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
          grad.addColorStop(0.65, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.34)`);
          grad.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.82)`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(tailX, y);
          ctx.lineTo(b.pos, y);
          ctx.stroke();
          ctx.fillStyle = palette.beamHead;
          ctx.fillRect(b.pos - 1.5, y - 1.5, 3, 3);
        } else {
          const x = this.snap(b.lineIndex * this.cellSize);
          if (x < -4 || x > this.width + 4) continue;
          const tailY = b.pos - b.dir * b.length;
          const grad = ctx.createLinearGradient(x, tailY, x, b.pos);
          grad.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
          grad.addColorStop(0.65, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.30)`);
          grad.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.75)`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x, tailY);
          ctx.lineTo(x, b.pos);
          ctx.stroke();
          ctx.fillStyle = palette.beamHead;
          ctx.fillRect(x - 1.5, b.pos - 1.5, 3, 3);
        }
      }
    }

    if (dt > 0 && !this.reducedMotion) {
      this.update(dt);
    }
  }

  _tick(ts) {
    if (!this.isRunning) return;
    if (!this.lastTime) this.lastTime = ts;
    const dt = Math.min(0.05, (ts - this.lastTime) / 1000);
    this.lastTime = ts;
    this.renderFrame(dt);
    this.rafId = requestAnimationFrame(this._loop);
  }

  start() {
    if (this.reducedMotion || this.isRunning) return;
    this.isRunning = true;
    this.lastTime = 0;
    this.rafId = requestAnimationFrame(this._loop);
  }

  stop() {
    this.isRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _handleResize() {
    clearTimeout(this.resizeTimer);
    this.resizeTimer = setTimeout(() => this.resize(), 120);
  }

  _handleVisibilityChange() {
    if (document.hidden) this.stop();
    else if (!this.reducedMotion) this.start();
  }

  _handlePointerMove(e) {
    this.pointer.x = e.clientX;
    this.pointer.y = e.clientY;
    this.pointer.active = true;
  }

  _handlePointerLeave() {
    this.pointer.active = false;
  }

  _handleReducedMotionChange(e) {
    this.reducedMotion = e.matches;
    if (this.reducedMotion) {
      this.stop();
      this.activeCells.clear();
      this.pointer.active = false;
      this.pointer.alpha = 0;
      this.renderFrame(0);
    } else if (!document.hidden) {
      this.start();
    }
  }

  init() {
    this.canvas = document.getElementById(this.canvasId);
    if (!this.canvas && document.body) {
      this.canvas = document.createElement('canvas');
      this.canvas.id = this.canvasId;
      this.canvas.className = 'tech-grid-canvas';
      this.canvas.setAttribute('aria-hidden', 'true');
      document.body.prepend(this.canvas);
    }
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    if (!this.ctx) return;

    document.body.classList.add('has-tech-grid');

    this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.reducedMotion = this.reducedMotionQuery.matches;

    this.resize();

    window.addEventListener('resize', this._onResize, { passive: true });
    document.addEventListener('visibilitychange', this._onVisibilityChange);

    if (window.matchMedia('(pointer: fine)').matches) {
      window.addEventListener('pointermove', this._onPointerMove, { passive: true });
      document.addEventListener('pointerleave', this._onPointerLeave);
    }

    if (this.reducedMotionQuery.addEventListener) {
      this.reducedMotionQuery.addEventListener('change', this._onReducedMotionChange);
    }

    this.themeObserver = new MutationObserver(() => {
      if (this.reducedMotion) this.renderFrame(0);
    });
    this.themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    if (this.reducedMotion) this.renderFrame(0);
    else this.start();
  }

  destroy() {
    this.stop();
    clearTimeout(this.resizeTimer);
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);
    window.removeEventListener('pointermove', this._onPointerMove);
    document.removeEventListener('pointerleave', this._onPointerLeave);
    if (this.reducedMotionQuery && this.reducedMotionQuery.removeEventListener) {
      this.reducedMotionQuery.removeEventListener('change', this._onReducedMotionChange);
    }
    if (this.themeObserver) {
      this.themeObserver.disconnect();
      this.themeObserver = null;
    }
  }
}

let techGridInstance = null;

export function initTechGrid() {
  if (techGridInstance) return techGridInstance;
  techGridInstance = new TechGridBackground('techGridCanvas');
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => techGridInstance.init(), { once: true });
  } else {
    techGridInstance.init();
  }
  return techGridInstance;
}
