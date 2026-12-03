/**
 * ==========================================================================
 * FOOTER WEB COMPONENT — ANIMATED CYBER-TECH CIRCUIT EDITION
 * ==========================================================================
 * Reusable Web Component for Faculty of Information Technology (TVU) footer.
 * Features an IntersectionObserver-gated 60fps HTML5 Canvas circuit/data-stream
 * animation with subtle interactive cursor glow and reduced-motion support.
 */

class FooterComponent extends HTMLElement {
  constructor() {
    super();
    this.assetPrefix = './';
    this._rafId = null;
    this._observer = null;
    this._resizeObserver = null;
    this._isVisible = false;
  }

  connectedCallback() {
    this.resolveAssetPrefix();
    this.render();
    this.initTechCanvas();
  }

  disconnectedCallback() {
    this.stopAnimation();
    if (this._observer) this._observer.disconnect();
    if (this._resizeObserver) this._resizeObserver.disconnect();
  }

  /**
   * Resolve relative prefix path based on the current page's location
   */
  resolveAssetPrefix() {
    const folders = ['home', 'undergraduate', 'about', 'staff', 'research', 'postgraduate', 'news'];
    const currentPath = window.location.pathname;
    this.assetPrefix = './';

    for (const folder of folders) {
      if (currentPath.includes('/' + folder)) {
        this.assetPrefix = '../';
        break;
      }
    }
  }

  /**
   * Render the HTML structure of the footer
   */
  render() {
    const logoPath = `${this.assetPrefix}assets/images/sit.jpg`;
    const homeLink = `${this.assetPrefix}`;
    const gioiThieuLink = `${this.assetPrefix}about/`;
    const nhanSuLink = `${this.assetPrefix}staff/`;
    const nghienCuuLink = `${this.assetPrefix}research/`;
    const daiHocLink = `${this.assetPrefix}undergraduate/`;
    const sauDaiHocLink = `${this.assetPrefix}postgraduate/`;

    this.innerHTML = `
      <footer class="main-footer">
        <!-- Animated Tech Background Layers -->
        <div class="footer-tech-scanline" aria-hidden="true"></div>
        <div class="footer-tech-aurora" aria-hidden="true"></div>
        <canvas class="footer-tech-canvas" aria-hidden="true"></canvas>

        <div class="footer-container">
          <!-- Column 1: Brand Info -->
          <div class="footer-col brand-col">
            <div class="footer-logo-row">
              <div class="footer-logo-container">
                <img src="${logoPath}" alt="FIT Logo" class="footer-logo" onerror="this.onerror=null; this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><circle cx=%2250%22 cy=%2250%22 r=%2245%22 fill=%22%23ffffff%22 stroke=%22%2338bdf8%22 stroke-width=%225%22/><text x=%2250%25%22 y=%2255%25%22 font-family=%22sans-serif%22 font-size=%2222%22 font-weight=%22bold%22 text-anchor=%22middle%22 fill=%22%230e2a4d%22>SIT</text></svg>'">
              </div>
              <div class="footer-brand-text">
                <h3 class="footer-brand-title" data-i18n="footer.brand.title">KHOA CÔNG NGHỆ THÔNG TIN</h3>
                <h4 class="footer-brand-subtitle" data-i18n="footer.brand.subtitle">Trường Đại học Trà Vinh</h4>
              </div>
            </div>
            <p class="footer-brand-desc" data-i18n="footer.brand.desc">
              Đào tạo nguồn nhân lực công nghệ thông tin chất lượng cao, nghiên cứu khoa học chuyên sâu và chuyển giao công nghệ tiên tiến phục vụ sự phát triển của cộng đồng.
            </p>
            <div class="footer-tech-badge">
              <span class="footer-pulse-dot" aria-hidden="true"></span>
              <span>SIT • Digital Innovation &amp; AI Hub</span>
            </div>
          </div>

          <!-- Column 2: Quick Links -->
          <div class="footer-col links-col">
            <h3 class="footer-col-title" data-i18n="footer.links.title">Liên kết nhanh</h3>
            <ul class="footer-links">
              <li><a href="${homeLink}" data-i18n="footer.links.home">Trang chủ</a></li>
              <li><a href="${gioiThieuLink}" data-i18n="footer.links.about">Giới thiệu</a></li>
              <li><a href="${nhanSuLink}" data-i18n="footer.links.staff">Đội ngũ nhân sự</a></li>
              <li><a href="${nghienCuuLink}" data-i18n="footer.links.research">Nghiên cứu khoa học</a></li>
              <li><a href="${daiHocLink}" data-i18n="footer.links.undergrad">Đại học</a></li>
              <li><a href="${sauDaiHocLink}" data-i18n="footer.links.postgrad">Sau đại học</a></li>
            </ul>
          </div>

          <!-- Column 3: Contact Details -->
          <div class="footer-col contact-col">
            <h3 class="footer-col-title" data-i18n="footer.contact.title">Thông tin liên hệ</h3>
            <ul class="footer-contact">
              <li>
                <span class="contact-icon-box" aria-hidden="true">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="contact-icon">
                    <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                </span>
                <span data-i18n="footer.contact.address">Số 126 Nguyễn Thiện Thành, Phường 5, Thành phố Trà Vinh, Tỉnh Trà Vinh.</span>
              </li>
              <li>
                <span class="contact-icon-box" aria-hidden="true">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="contact-icon">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                  </svg>
                </span>
                <a href="tel:+842943855246" class="footer-contact-link" data-i18n="footer.contact.phone">Điện thoại: (+84) 294 3855 246</a>
              </li>
              <li>
                <span class="contact-icon-box" aria-hidden="true">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="contact-icon">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                    <polyline points="22,6 12,13 2,6"></polyline>
                  </svg>
                </span>
                <a href="mailto:CNTT@tvu.edu.vn" class="footer-contact-link" data-i18n="footer.contact.email">Email: CNTT@tvu.edu.vn</a>
              </li>
            </ul>
          </div>
        </div>

        <!-- Copyright Bar -->
        <div class="footer-bottom">
          <div class="footer-bottom-container">
            <p class="copyright-text" data-i18n="footer.copyright">© 2026 School of Information Technology - Tra Vinh University. All rights reserved.</p>
            <p class="footer-note" data-i18n="footer.note">Được nâng cấp đồng bộ chất lượng hoạt động Khoa Công nghệ Thông tin.</p>
          </div>
        </div>
      </footer>
    `;
  }

  stopAnimation() {
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  /**
   * 60fps Cyber Circuit & Data-Stream Canvas Animation inside Footer
   */
  initTechCanvas() {
    const footer = this.querySelector('.main-footer');
    const canvas = this.querySelector('.footer-tech-canvas');
    if (!footer || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const CELL = 44;
    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const mouse = { x: -9999, y: -9999, active: false };
    const pulses = [];
    const nodes = [];

    const PALETTE = [
      { head: 'rgba(56, 189, 248, 0.95)', tail: 'rgba(56, 189, 248, 0)', glow: 'rgba(56, 189, 248, 0.55)' },   // Electric Cyan
      { head: 'rgba(45, 212, 191, 0.92)', tail: 'rgba(45, 212, 191, 0)', glow: 'rgba(45, 212, 191, 0.50)' },   // Cyber Teal
      { head: 'rgba(96, 165, 250, 0.92)', tail: 'rgba(96, 165, 250, 0)', glow: 'rgba(96, 165, 250, 0.50)' }    // Sapphire Neon
    ];

    const DIRS = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 }
    ];

    const spawnPulse = () => {
      const col = Math.floor(Math.random() * Math.max(cols, 1));
      const row = Math.floor(Math.random() * Math.max(rows, 1));
      const dir = DIRS[Math.floor(Math.random() * DIRS.length)];
      const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      return {
        x: col * CELL,
        y: row * CELL,
        dx: dir.dx,
        dy: dir.dy,
        speed: 0.9 + Math.random() * 1.15,
        tailLen: 48 + Math.random() * 68,
        color,
        life: 0,
        maxLife: 180 + Math.random() * 220,
        trail: []
      };
    };

    const seedScene = () => {
      nodes.length = 0;
      const nodeCount = Math.min(32, Math.max(12, Math.floor((cols * rows) / 9)));
      for (let i = 0; i < nodeCount; i++) {
        nodes.push({
          x: Math.floor(Math.random() * Math.max(cols, 1)) * CELL,
          y: Math.floor(Math.random() * Math.max(rows, 1)) * CELL,
          phase: Math.random() * Math.PI * 2,
          speed: 0.018 + Math.random() * 0.025,
          radius: 1.6 + Math.random() * 1.4
        });
      }

      pulses.length = 0;
      const pulseCount = Math.min(18, Math.max(8, Math.floor(width / 95)));
      for (let i = 0; i < pulseCount; i++) {
        pulses.push(spawnPulse());
      }
    };

    const resize = () => {
      const rect = footer.getBoundingClientRect();
      width = Math.max(rect.width, 300);
      height = Math.max(rect.height, 260);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / CELL) + 1;
      rows = Math.ceil(height / CELL) + 1;
      seedScene();
      if (prefersReduced) drawFrame(true);
    };

    const drawGrid = () => {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.065)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += CELL) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = 0; y <= height; y += CELL) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      // Subtle crosshair ticks at alternating intersections
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.beginPath();
      for (let x = CELL; x < width; x += CELL * 2) {
        for (let y = CELL; y < height; y += CELL * 2) {
          ctx.moveTo(x - 3, y + 0.5);
          ctx.lineTo(x + 4, y + 0.5);
          ctx.moveTo(x + 0.5, y - 3);
          ctx.lineTo(x + 0.5, y + 4);
        }
      }
      ctx.stroke();
    };

    const drawFrame = (isStatic = false) => {
      ctx.clearRect(0, 0, width, height);
      drawGrid();

      // Soft mouse spotlight on grid
      if (mouse.active) {
        const spot = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 175);
        spot.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
        spot.addColorStop(0.55, 'rgba(45, 212, 191, 0.05)');
        spot.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = spot;
        ctx.fillRect(0, 0, width, height);
      }

      // Breathing glowing circuit nodes + mouse proximity beams
      for (const node of nodes) {
        if (!isStatic) node.phase += node.speed;
        const pulseAlpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(node.phase));

        let boost = 0;
        if (mouse.active) {
          const dist = Math.hypot(node.x - mouse.x, node.y - mouse.y);
          if (dist < 150) {
            boost = (1 - dist / 150) * 0.65;
            ctx.strokeStyle = `rgba(56, 189, 248, ${(boost * 0.42).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + boost * 1.4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(56, 189, 248, ${Math.min(1, pulseAlpha + boost).toFixed(3)})`;
        ctx.fill();
      }

      if (isStatic) return;

      // Orthogonal data-stream light pulses traveling along grid lines
      for (let i = 0; i < pulses.length; i++) {
        const p = pulses[i];
        p.life += 1;

        p.trail.push({ x: p.x, y: p.y });
        const maxPoints = Math.max(8, Math.floor(p.tailLen / Math.max(p.speed, 0.5)));
        if (p.trail.length > maxPoints) p.trail.shift();

        p.x += p.dx * p.speed;
        p.y += p.dy * p.speed;

        // Randomly turn 90 degrees when crossing a grid intersection
        const nearGridX = Math.abs(p.x % CELL) < p.speed;
        const nearGridY = Math.abs(p.y % CELL) < p.speed;
        if (nearGridX && nearGridY && Math.random() < 0.16) {
          p.x = Math.round(p.x / CELL) * CELL;
          p.y = Math.round(p.y / CELL) * CELL;
          if (p.dx !== 0) {
            p.dx = 0;
            p.dy = Math.random() < 0.5 ? 1 : -1;
          } else {
            p.dy = 0;
            p.dx = Math.random() < 0.5 ? 1 : -1;
          }
        }

        // Respawn when expired or off-bounds
        if (
          p.life > p.maxLife ||
          p.x < -CELL ||
          p.x > width + CELL ||
          p.y < -CELL ||
          p.y > height + CELL
        ) {
          pulses[i] = spawnPulse();
          continue;
        }

        // Fade in/out envelope
        const fadeIn = Math.min(1, p.life / 25);
        const fadeOut = Math.min(1, (p.maxLife - p.life) / 35);
        const alpha = Math.max(0, Math.min(fadeIn, fadeOut));

        if (p.trail.length >= 2) {
          const start = p.trail[0];
          const grad = ctx.createLinearGradient(start.x, start.y, p.x, p.y);
          grad.addColorStop(0, p.color.tail);
          grad.addColorStop(1, p.color.head);

          ctx.save();
          ctx.globalAlpha = alpha * 0.85;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let j = 1; j < p.trail.length; j++) {
            ctx.lineTo(p.trail[j].x, p.trail[j].y);
          }
          ctx.lineTo(p.x, p.y);
          ctx.stroke();

          // Bright glowing head spark
          ctx.shadowColor = p.color.glow;
          ctx.shadowBlur = 10;
          ctx.fillStyle = p.color.head;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    };

    const tick = () => {
      if (!this._isVisible) {
        this._rafId = null;
        return;
      }
      drawFrame(false);
      this._rafId = requestAnimationFrame(tick);
    };

    footer.addEventListener('mousemove', (e) => {
      const rect = footer.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    }, { passive: true });

    footer.addEventListener('mouseleave', () => {
      mouse.active = false;
    });

    resize();

    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => resize());
      this._resizeObserver.observe(footer);
    }

    if (prefersReduced) {
      drawFrame(true);
      return;
    }

    // Only run animation when footer enters viewport (saves CPU/GPU)
    if (typeof IntersectionObserver !== 'undefined') {
      this._observer = new IntersectionObserver(
        (entries) => {
          this._isVisible = entries.some((entry) => entry.isIntersecting);
          if (this._isVisible && !this._rafId) {
            this._rafId = requestAnimationFrame(tick);
          } else if (!this._isVisible) {
            this.stopAnimation();
          }
        },
        { threshold: 0.02 }
      );
      this._observer.observe(footer);
    } else {
      this._isVisible = true;
      this._rafId = requestAnimationFrame(tick);
    }
  }
}

if (!customElements.get('footer-component')) {
  customElements.define('footer-component', FooterComponent);
}
