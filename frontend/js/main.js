import './utils/silenceConsole.js';
// import './anti-devtools.js';
import { IdleWatcher } from './utils/idleWatcher.js';
import { RealtimeClient } from './utils/realtimeClient.js';
import { initTechGrid } from './utils/techGrid.js';
import { initTechReveal } from './utils/techReveal.js';
import './components/navbar.js';
import './components/slider.js';
import './components/stats.js';
import './components/alumni.js';
import './components/news.js';
import './components/student.js';
import './components/infographic.js';
import './components/gallery.js';
import './components/footer.js';
import './components/overview.js';
import './components/timeline.js';
import './components/partner.js';
import './components/contact.js';
import './components/cooperateCta.js';
import './components/staff.js';
import './components/research.js';
import './components/curriculum.js';
import './components/postgraduate.js';
import './components/scrollTop.js';

// Expose IdleWatcher globally on window for easy developer testing
window.IdleWatcher = IdleWatcher;

// Clean up URL to hide .html and index.html for a cleaner, professional look
try {
  const path = window.location.pathname;
  if (path.endsWith('/index.html')) {
    const cleanPath = path.substring(0, path.lastIndexOf('/index.html') + 1);
    window.history.replaceState(null, '', cleanPath + window.location.search + window.location.hash);
  } else if (path.endsWith('.html')) {
    const cleanPath = path.substring(0, path.length - 5);
    window.history.replaceState(null, '', cleanPath + window.location.search + window.location.hash);
  }
} catch (e) {
  console.warn('Không thể định dạng lại URL trong môi trường này:', e);
}

// Favicon Manager class to dynamically apply sit.jpg as favicon across all pages
class FaviconManager {
  static apply() {
    try {
      const folders = ['home', 'undergraduate', 'about', 'staff', 'research', 'postgraduate'];
      const currentPath = window.location.pathname;
      let prefix = './';

      for (const folder of folders) {
        if (currentPath.includes('/' + folder)) {
          prefix = '../';
          break;
        }
      }

      const faviconPath = `${prefix}assets/images/sit.jpg`;

      // Find or create favicon element in the document head
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.type = 'image/jpeg';
      link.href = faviconPath;
      console.log('Đã thiết lập logo trình duyệt (favicon):', faviconPath);
    } catch (e) {
      console.error('Lỗi khi thiết lập favicon:', e);
    }
  }
}

// Initialize IT Square Tech Grid background & Tech Scroll-Reveal immediately
initTechGrid();
initTechReveal();

// Global application logic
document.addEventListener('DOMContentLoaded', () => {
  console.log('Ứng dụng Khoa CNTT TVU đã sẵn sàng.');
  FaviconManager.apply();
  IdleWatcher.init();      // 3-minute idle watcher
  RealtimeClient.init();   // Real-Time SSE listener
});

// Khi hết 3 phút rảnh rỗi: Tự động ngắt kết nối thời gian thực để không giữ tài nguyên máy chủ
window.addEventListener('sit-idle-expired', () => {
  RealtimeClient.disconnect();
  console.log('🧹 [System] Đã ngắt luồng thời gian thực và giải phóng tài nguyên người dùng rảnh rỗi.');
});
