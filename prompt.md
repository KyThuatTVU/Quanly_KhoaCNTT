Conversation Log
tôi muốn dung cái phần hiệu ứng lưới đó, bây giờ bạn hãy cho tôi prompt và code mẫu để tôi dán vào dự án khác nhờ AI nó làm nhé 

Dưới đây là Prompt mẫu (có thể dán trực tiếp cho AI ở bất kỳ dự án Web nào: HTML/CSS/JS, React, Next.js, Vue, Tailwind...) kèm Code mẫu hoàn chỉnh lấy từ tech-grid.js để AI tích hợp đúng chuẩn ngay từ lần đầu.

1. Prompt mẫu để dán cho AI ở dự án khác
text
Hãy bổ sung hiệu ứng nền "Tấm lưới hình vuông công nghệ chạy qua lại (IT Tech Grid)" toàn màn hình bằng HTML5 Canvas (60fps, không dùng thư viện ngoài) vào dự án hiện tại của tôi, dựa theo code mẫu tôi đính kèm bên dưới.
Yêu cầu chi tiết:
1. Hiệu ứng hình ảnh:
   - Lưới ô vuông sắc nét (48px trên desktop, 38px trên mobile, hỗ trợ Retina/DPR tối đa 2) có dấu cộng (+) kỹ thuật tại các giao điểm định kỳ và trượt nhẹ theo cuộn trang (parallax 0.25).
   - Làn sóng quét (scanner wave) chạy qua lại trái ↔ phải liên tục trên mặt lưới, đồng thời làm sáng nhẹ ngẫu nhiên các ô vuông khi đi qua.
   - Các tia tín hiệu (data pulses) chạy qua lại theo đường ngang và dọc của lưới, có điểm sáng dẫn đầu và đuôi mờ dần, tự đảo chiều khi chạm biên.
   - Tương tác chuột trên desktop: ô vuông dưới con trỏ và 4 ô lân cận sáng viền nhẹ.
2. Tích hợp an toàn với giao diện hiện tại:
   - Đặt <canvas> cố định ở lớp nền (position: fixed; inset: 0; z-index: 0; pointer-events: none;).
   - Đảm bảo nội dung chính (<main>, header, footer, modal...) nằm ở lớp trên (position: relative; z-index >= 1) và không bị cản click.
   - Điều chỉnh nhẹ độ trong mờ (rgba / backdrop-filter) cho các section/banner có nền đặc để tấm lưới hiện rõ hài hòa nhưng vẫn giữ chữ và thẻ nội dung (card) sắc nét, dễ đọc.
   - Đồng bộ màu sắc của lưới (PALETTES) theo bộ màu thương hiệu của dự án này (cả Light Mode và Dark Mode nếu dự án có chuyển theme).
   - Tối ưu hiệu năng: tự tạm dừng khi ẩn tab trình duyệt (visibilitychange) và tôn trọng prefers-reduced-motion (chỉ vẽ lưới tĩnh nếu người dùng tắt chuyển động).
   - Nếu dự án dùng React/Next.js/Vue, hãy bọc logic Canvas vào một component riêng (dọn sạch event listener, MutationObserver và cancelAnimationFrame khi unmount).
Dưới đây là code mẫu chuẩn để tham khảo và chuyển đổi cho phù hợp cấu trúc dự án:
[Dán đoạn code mẫu bên dưới vào đây]
2. Code mẫu hoàn chỉnh (HTML + CSS + JS)
A. HTML (đặt ngay đầu <body>)
html
<canvas class="tech-grid-canvas" id="techGridCanvas" aria-hidden="true"></canvas>
B. CSS
css
/* Lớp nền lưới ô vuông công nghệ */
.tech-grid-canvas {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
  display: block;
}
/* Đảm bảo nội dung trang luôn nằm trên lớp lưới */
main,
header,
footer {
  position: relative;
  z-index: 1;
}
/* Gợi ý làm nền section trong mờ nhẹ để thấy rõ lưới phía sau */
.section-alt {
  background-color: rgba(244, 247, 251, 0.48); /* Dark mode: rgba(15, 25, 41, 0.46) */
}
C. JavaScript (tech-grid.js)
js
/**
 * IT Square Tech Grid Background (Canvas 60fps)
 * - Lưới ô vuông + dấu cộng (+) giao điểm
 * - Làn sóng quét chạy qua lại (Trái <-> Phải)
 * - Tia tín hiệu chạy dọc/ngang theo đường lưới + đảo chiều
 * - Ô vuông sáng nhẹ & tương tác theo con trỏ chuột
 * - Hỗ trợ Light/Dark (qua thuộc tính data-theme="dark" trên <html>) & prefers-reduced-motion
 */
(() => {
  // Tùy chỉnh bảng màu tại đây cho hợp màu thương hiệu dự án
  const PALETTES = {
    light: {
      gridLine: 'rgba(40, 82, 122, 0.125)',
      crosshair: 'rgba(21, 115, 89, 0.32)',
      scanBandInner: 'rgba(21, 115, 89, 0.14)',
      scanBandMid: 'rgba(40, 82, 122, 0.06)',
      scanLine: 'rgba(21, 115, 89, 0.42)',
      cellPrimary: [21, 115, 89],
      cellSecondary: [40, 82, 122],
      beamPrimary: [21, 115, 89],
      beamSecondary: [40, 82, 122],
      beamHead: 'rgba(17, 94, 73, 0.96)',
      cursorCellFill: 'rgba(21, 115, 89, 0.10)',
      cursorCellStroke: 'rgba(21, 115, 89, 0.42)',
      cursorNeighborFill: 'rgba(40, 82, 122, 0.05)'
    },
    dark: {
      gridLine: 'rgba(143, 184, 222, 0.13)',
      crosshair: 'rgba(94, 218, 180, 0.36)',
      scanBandInner: 'rgba(74, 208, 167, 0.16)',
      scanBandMid: 'rgba(143, 184, 222, 0.065)',
      scanLine: 'rgba(94, 218, 180, 0.50)',
      cellPrimary: [74, 208, 167],
      cellSecondary: [124, 183, 235],
      beamPrimary: [74, 208, 167],
      beamSecondary: [124, 183, 235],
      beamHead: 'rgba(144, 243, 213, 0.98)',
      cursorCellFill: 'rgba(74, 208, 167, 0.15)',
      cursorCellStroke: 'rgba(94, 218, 180, 0.52)',
      cursorNeighborFill: 'rgba(124, 183, 235, 0.065)'
    }
  };
  let canvas = null;
  let ctx = null;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let cellSize = 48;
  let rafId = null;
  let isRunning = false;
  let reducedMotion = false;
  let lastTime = 0;
  const scanner = { x: 0, dir: 1, speed: 115, bandWidth: 220, lastCol: -1 };
  let beams = [];
  const activeCells = new Map();
  const pointer = { x: -9999, y: -9999, active: false, alpha: 0 };
  const getPalette = () =>
    document.documentElement.getAttribute('data-theme') === 'dark'
      ? PALETTES.dark
      : PALETTES.light;
  const getScrollOffset = () => (window.scrollY || window.pageYOffset || 0) * 0.25;
  const snap = (val) => Math.floor(val) + 0.5;
  function activateCell(col, row, maxAlpha, useSecondary) {
    const key = `${col},${row}`;
    const existing = activeCells.get(key);
    if (existing) {
      existing.target = Math.max(existing.target, maxAlpha);
      existing.life = 0;
      return;
    }
    if (activeCells.size > 42) return;
    activeCells.set(key, {
      col,
      row,
      alpha: 0.01,
      target: maxAlpha,
      life: 0,
      duration: 1.4 + Math.random() * 1.4,
      secondary: Boolean(useSecondary)
    });
  }
  function createBeam(orientation) {
    const cols = Math.max(4, Math.ceil(width / cellSize));
    const rows = Math.max(4, Math.ceil(height / cellSize));
    const horizontal = orientation ? orientation === 'h' : Math.random() < 0.72;
    const dir = Math.random() < 0.5 ? 1 : -1;
    if (horizontal) {
      const length = cellSize * (2.6 + Math.random() * 3.2);
      return {
        axis: 'h',
        lineIndex: Math.floor(Math.random() * (rows + 1)),
        pos: dir === 1 ? -length * Math.random() : width + length * Math.random(),
        dir,
        speed: 95 + Math.random() * 115,
        length,
        secondary: Math.random() < 0.42,
        bouncesLeft: 1 + Math.floor(Math.random() * 3)
      };
    }
    const length = cellSize * (2.2 + Math.random() * 2.8);
    return {
      axis: 'v',
      lineIndex: Math.floor(Math.random() * (cols + 1)),
      pos: dir === 1 ? -length * Math.random() : height + length * Math.random(),
      dir,
      speed: 85 + Math.random() * 95,
      length,
      secondary: Math.random() < 0.45,
      bouncesLeft: 1 + Math.floor(Math.random() * 2)
    };
  }
  function initBeams() {
    const isMobile = width < 640;
    const hCount = isMobile ? 5 : 9;
    const vCount = isMobile ? 2 : 4;
    beams = [];
    for (let i = 0; i < hCount; i += 1) {
      const b = createBeam('h');
      b.pos = Math.random() * width;
      beams.push(b);
    }
    for (let i = 0; i < vCount; i += 1) {
      const b = createBeam('v');
      b.pos = Math.random() * height;
      beams.push(b);
    }
  }
  function resize() {
    if (!canvas || !ctx) return;
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cellSize = width < 640 ? 38 : 48;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scanner.bandWidth = Math.min(260, Math.max(150, width * 0.2));
    if (scanner.x > width || scanner.x < 0) scanner.x = width * 0.25;
    initBeams();
    if (reducedMotion) renderFrame(0);
  }
  function update(dt) {
    const rows = Math.ceil(height / cellSize) + 2;
    const cols = Math.ceil(width / cellSize) + 2;
    const rowShift = Math.floor(getScrollOffset() / cellSize);
    // 1. Sóng quét chạy qua lại trái <-> phải
    scanner.x += scanner.dir * scanner.speed * dt;
    const margin = scanner.bandWidth * 0.35;
    if (scanner.x > width + margin) {
      scanner.x = width + margin;
      scanner.dir = -1;
    } else if (scanner.x < -margin) {
      scanner.x = -margin;
      scanner.dir = 1;
    }
    const currentCol = Math.floor(scanner.x / cellSize);
    if (currentCol !== scanner.lastCol && currentCol >= 0 && currentCol < cols) {
      scanner.lastCol = currentCol;
      const sparks = width < 640 ? 1 : 2;
      for (let s = 0; s < sparks; s += 1) {
        if (Math.random() < 0.72) {
          const r = rowShift + Math.floor(Math.random() * rows);
          activateCell(currentCol, r, 0.11 + Math.random() * 0.06, Math.random() < 0.45);
        }
      }
    }
    // 2. Tia tín hiệu chạy dọc/ngang & đảo chiều
    for (let i = 0; i < beams.length; i += 1) {
      const b = beams[i];
      b.pos += b.dir * b.speed * dt;
      if (b.axis === 'h') {
        const out = (b.dir === 1 && b.pos - b.length > width + cellSize)
          || (b.dir === -1 && b.pos + b.length < -cellSize);
        if (out) {
          if (b.bouncesLeft > 0) {
            b.dir *= -1;
            b.bouncesLeft -= 1;
            const delta = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 3));
            b.lineIndex = Math.max(1, Math.min(rows - 1, b.lineIndex + delta));
            b.pos = b.dir === 1 ? -10 : width + 10;
          } else {
            beams[i] = createBeam('h');
            beams[i].pos = beams[i].dir === 1 ? -12 : width + 12;
          }
        }
      } else {
        const out = (b.dir === 1 && b.pos - b.length > height + cellSize)
          || (b.dir === -1 && b.pos + b.length < -cellSize);
        if (out) {
          if (b.bouncesLeft > 0) {
            b.dir *= -1;
            b.bouncesLeft -= 1;
            const delta = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 3));
            b.lineIndex = Math.max(1, Math.min(cols - 1, b.lineIndex + delta));
            b.pos = b.dir === 1 ? -10 : height + 10;
          } else {
            beams[i] = createBeam('v');
            beams[i].pos = beams[i].dir === 1 ? -12 : height + 12;
          }
        }
      }
    }
    // 3. Vòng đời ô vuông sáng
    activeCells.forEach((cell, key) => {
      cell.life += dt;
      const p = cell.life / cell.duration;
      if (p >= 1) {
        activeCells.delete(key);
      } else {
        const env = p < 0.25 ? p / 0.25 : 1 - (p - 0.25) / 0.75;
        cell.alpha = cell.target * Math.max(0, env);
      }
    });
    pointer.alpha += ((pointer.active ? 1 : 0) - pointer.alpha) * Math.min(1, dt * 8);
  }
  function renderFrame(dt) {
    if (!ctx) return;
    const palette = getPalette();
    const scrollOffset = getScrollOffset();
    const offsetY = -(scrollOffset % cellSize);
    const rowShift = Math.floor(scrollOffset / cellSize);
    ctx.clearRect(0, 0, width, height);
    // 1. Làn sóng quét nền
    if (!reducedMotion) {
      const grad = ctx.createLinearGradient(
        scanner.x - scanner.bandWidth, 0, scanner.x + scanner.bandWidth, 0
      );
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.35, palette.scanBandMid);
      grad.addColorStop(0.5, palette.scanBandInner);
      grad.addColorStop(0.65, palette.scanBandMid);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(scanner.x - scanner.bandWidth, 0, scanner.bandWidth * 2, height);
    }
    // 2. Các ô vuông sáng nhẹ
    activeCells.forEach((cell) => {
      const x = cell.col * cellSize;
      const y = (cell.row - rowShift) * cellSize + offsetY;
      if (y + cellSize < 0 || y > height || x + cellSize < 0 || x > width) return;
      const rgb = cell.secondary ? palette.cellSecondary : palette.cellPrimary;
      ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${cell.alpha.toFixed(4)})`;
      ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
      ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(cell.alpha * 2.1).toFixed(4)})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(snap(x), snap(y), cellSize, cellSize);
    });
    // 3. Ô vuông tương tác chuột
    if (pointer.alpha > 0.02) {
      const hoverCol = Math.floor(pointer.x / cellSize);
      const hoverRow = Math.floor((pointer.y - offsetY) / cellSize);
      const hx = hoverCol * cellSize;
      const hy = hoverRow * cellSize + offsetY;
      ctx.save();
      ctx.globalAlpha = pointer.alpha;
      ctx.fillStyle = palette.cursorNeighborFill;
      [[hoverCol - 1, hoverRow], [hoverCol + 1, hoverRow], [hoverCol, hoverRow - 1], [hoverCol, hoverRow + 1]]
        .forEach(([c, r]) => ctx.fillRect(c * cellSize + 1, r * cellSize + offsetY + 1, cellSize - 2, cellSize - 2));
      ctx.fillStyle = palette.cursorCellFill;
      ctx.fillRect(hx + 1, hy + 1, cellSize - 2, cellSize - 2);
      ctx.strokeStyle = palette.cursorCellStroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(snap(hx), snap(hy), cellSize, cellSize);
      ctx.restore();
    }
    // 4. Lưới ô vuông
    ctx.beginPath();
    ctx.strokeStyle = palette.gridLine;
    ctx.lineWidth = 1;
    for (let x = 0; x <= width; x += cellSize) {
      const sx = snap(x);
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, height);
    }
    for (let y = offsetY; y <= height; y += cellSize) {
      const sy = snap(y);
      ctx.moveTo(0, sy);
      ctx.lineTo(width, sy);
    }
    ctx.stroke();
    // Đường sáng đỉnh sóng quét
    if (!reducedMotion) {
      const scanGridX = Math.round(scanner.x / cellSize) * cellSize;
      const dist = Math.abs(scanner.x - scanGridX);
      if (dist < cellSize * 0.45) {
        ctx.save();
        ctx.globalAlpha = 0.25 + (1 - dist / (cellSize * 0.45)) * 0.55;
        ctx.strokeStyle = palette.scanLine;
        ctx.lineWidth = 1;
        ctx.beginPath();
        const sx = snap(scanGridX);
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, height);
        ctx.stroke();
        ctx.restore();
      }
    }
    // 5. Dấu cộng (+) tại giao điểm định kỳ
    const step = 3;
    const arm = 3;
    ctx.beginPath();
    ctx.strokeStyle = palette.crosshair;
    ctx.lineWidth = 1;
    for (let col = 1; col * cellSize < width; col += step) {
      const cx = snap(col * cellSize);
      for (let row = 0; row * cellSize + offsetY < height; row += 1) {
        if ((row + rowShift) % step !== 0) continue;
        const cy = snap(row * cellSize + offsetY);
        if (cy < 0) continue;
        ctx.moveTo(cx - arm, cy);
        ctx.lineTo(cx + arm, cy);
        ctx.moveTo(cx, cy - arm);
        ctx.lineTo(cx, cy + arm);
      }
    }
    ctx.stroke();
    // 6. Tia tín hiệu chạy dọc/ngang
    if (!reducedMotion) {
      for (let i = 0; i < beams.length; i += 1) {
        const b = beams[i];
        const rgb = b.secondary ? palette.beamSecondary : palette.beamPrimary;
        if (b.axis === 'h') {
          const y = snap(b.lineIndex * cellSize + offsetY);
          if (y < -4 || y > height + 4) continue;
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
          const x = snap(b.lineIndex * cellSize);
          if (x < -4 || x > width + 4) continue;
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
    if (dt > 0 && !reducedMotion) update(dt);
  }
  function loop(ts) {
    if (!isRunning) return;
    if (!lastTime) lastTime = ts;
    const dt = Math.min(0.05, (ts - lastTime) / 1000);
    lastTime = ts;
    renderFrame(dt);
    rafId = requestAnimationFrame(loop);
  }
  function start() {
    if (reducedMotion || isRunning) return;
    isRunning = true;
    lastTime = 0;
    rafId = requestAnimationFrame(loop);
  }
  function stop() {
    isRunning = false;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }
  document.addEventListener('DOMContentLoaded', () => {
    canvas = document.getElementById('techGridCanvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    if (!ctx) return;
    reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    resize();
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 120);
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else if (!reducedMotion) start();
    });
    if (window.matchMedia('(pointer: fine)').matches) {
      window.addEventListener('pointermove', (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      }, { passive: true });
      document.addEventListener('pointerleave', () => { pointer.active = false; });
    }
    new MutationObserver(() => {
      if (reducedMotion) renderFrame(0);
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if (reducedMotion) renderFrame(0);
    else start();
  });
})();
Mẹo tùy chỉnh nhanh khi đưa sang dự án khác
Đổi kích thước ô vuông: sửa cellSize = width < 640 ? 38 : 48;.
Đổi tốc độ quét qua lại: sửa scanner.speed (mặc định 115 px/s) và speed của beams.
Đổi màu chủ đạo: thay bộ RGB trong PALETTES.light và PALETTES.dark.
(Lưu ý nhỏ): Trong dự án Portfolio hiện tại, bản sửa lỗi hiển thị nội dung ở animations.css và animations.js đã được lưu sẵn — bạn chỉ cần mở index.html và nhấn Ctrl + F5 là toàn bộ nội dung cùng hiệu ứng xuất hiện sẽ chạy mượt mà trở lại!
code và prompt chung 1 file md đi cho dễ

Tôi đã gộp toàn bộ Prompt + Code mẫu (HTML, CSS, JS) + Bảng tùy chỉnh nhanh vào chung 1 file Markdown tại:

tech-grid-prompt.md

Bạn chỉ cần copy nội dung hoặc gửi thẳng file tech-grid-prompt.md cho AI ở dự án khác là dùng được ngay.

# Prompt & Code mẫu — Hiệu ứng nền Lưới Vuông Công Nghệ (IT Tech Grid)
> **Cách dùng:** Copy toàn bộ nội dung file này (hoặc đính kèm thẳng file `.md` này) vào dự án khác và gửi cho AI để tích hợp hiệu ứng nền lưới vuông công nghệ chạy qua lại 60fps.
---
## 1. Prompt gửi AI
Hãy bổ sung hiệu ứng nền **"Tấm lưới hình vuông công nghệ chạy qua lại (IT Tech Grid)"** toàn màn hình bằng **HTML5 Canvas (60fps, thuần JS, không dùng thư viện ngoài)** vào dự án hiện tại của tôi, dựa theo code mẫu bên dưới.
### Yêu cầu chi tiết
1. **Hiệu ứng hình ảnh:**
   - Lưới ô vuông sắc nét (`48px` trên desktop, `38px` trên mobile, hỗ trợ màn hình Retina/HiDPI với DPR tối đa 2) có dấu cộng (`+`) kỹ thuật tại các giao điểm định kỳ và trượt nhẹ theo cuộn trang (parallax `0.25`).
   - Làn sóng quét (scanner wave) chạy qua lại **Trái ↔ Phải** liên tục trên mặt lưới, đồng thời làm sáng nhẹ các ô vuông khi đi qua.
   - Các tia tín hiệu (data pulses) chạy qua lại theo đường ngang và dọc của lưới, có điểm sáng dẫn đầu và đuôi mờ dần, tự đảo chiều khi chạm biên.
   - Tương tác chuột trên desktop (`pointer: fine`): ô vuông dưới con trỏ và 4 ô lân cận sáng viền nhẹ.
2. **Tích hợp an toàn với giao diện hiện tại:**
   - Đặt `<canvas>` cố định ở lớp nền (`position: fixed; inset: 0; z-index: 0; pointer-events: none;`).
   - Đảm bảo toàn bộ nội dung chính (`header`, `main`, `footer`, `modal`...) nằm ở lớp trên (`position: relative; z-index >= 1`) và không bị cản click.
   - Điều chỉnh nhẹ độ trong mờ (`rgba` / `backdrop-filter`) cho các section hoặc banner nền đặc để tấm lưới hiện rõ hài hòa nhưng vẫn giữ chữ và thẻ nội dung (card) sắc nét, dễ đọc.
   - Đồng bộ màu sắc trong `PALETTES` theo bộ màu thương hiệu của dự án này (cả **Light Mode** và **Dark Mode** nếu dự án có chuyển theme).
   - Tối ưu hiệu năng: tự tạm dừng khi ẩn tab trình duyệt (`visibilitychange`) và tôn trọng `prefers-reduced-motion` (chỉ vẽ lưới tĩnh nếu người dùng tắt chuyển động).
   - Nếu dự án dùng **React / Next.js / Vue**, hãy chuyển đoạn code mẫu bên dưới thành một component riêng và dọn sạch `requestAnimationFrame`, `event listener`, `MutationObserver` khi unmount.
---
## 2. Code mẫu tham khảo
### 2.1. HTML (đặt ngay đầu `<body>`)
```html
<canvas class="tech-grid-canvas" id="techGridCanvas" aria-hidden="true"></canvas>
```
### 2.2. CSS
```css
/* Lớp nền lưới ô vuông công nghệ */
.tech-grid-canvas {
  position: fixed;
  inset: 0;
  width: 100%;