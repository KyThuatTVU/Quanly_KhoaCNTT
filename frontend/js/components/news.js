/**
 * ==========================================================================
 * NEWS & EVENTS WEB COMPONENT
 * ==========================================================================
 * Refined editorial card carousel connecting to /api/news (tin_tuc).
 */

import { NewsService } from '../services/newsService.js';
import { I18n } from '../i18n.js';
import { escapeHtml, sanitizeUrl } from '../utils/sanitize.js';

const ACRONYMS = new Set([
  'TVU', 'CNTT', 'AI', 'IT', 'ICT', 'STEM', 'NCKH', 'ĐHTV', 'SV', 'GV',
  'HTML', 'CSS', 'JS', 'PHP', 'SQL', 'API', 'UI', 'UX', 'IOT', 'VR', 'AR', 'HCM', 'TP'
]);

const PROPER_PHRASES = [
  [/(?<![\p{L}0-9])trường đại học trà vinh(?![\p{L}0-9])/giu, 'Trường Đại học Trà Vinh'],
  [/(?<![\p{L}0-9])đại học trà vinh(?![\p{L}0-9])/giu, 'Đại học Trà Vinh'],
  [/(?<![\p{L}0-9])khoa công nghệ thông tin(?![\p{L}0-9])/giu, 'Khoa Công nghệ Thông tin'],
  [/(?<![\p{L}0-9])công nghệ thông tin(?![\p{L}0-9])/giu, 'Công nghệ Thông tin'],
  [/(?<![\p{L}0-9])trường kỹ thuật và công nghệ(?![\p{L}0-9])/giu, 'Trường Kỹ thuật và Công nghệ'],
  [/(?<![\p{L}0-9])olympic tin học(?![\p{L}0-9])/giu, 'Olympic Tin học'],
  [/(?<![\p{L}0-9])trí tuệ nhân tạo(?![\p{L}0-9])/giu, 'Trí tuệ Nhân tạo'],
  [/(?<![\p{L}0-9])trà vinh(?![\p{L}0-9])/giu, 'Trà Vinh'],
  [/(?<![\p{L}0-9])việt nam(?![\p{L}0-9])/giu, 'Việt Nam']
];

/**
 * Strip raw Markdown tokens (**bold**, __italic__, # headings), HTML tags,
 * and noisy leading decorative emojis so card previews stay clean and editorial.
 */
function cleanCardText(raw) {
  if (!raw) return '';
  let text = String(raw)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/[`*_#]+/g, '')
    // Strip leading emojis / pictographs / variation selectors
    .replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s•·\-–—]+/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Gently soften shouting ALL-CAPS strings into readable Vietnamese sentence case
  const letters = text.match(/\p{L}/gu) || [];
  const upperLetters = text.match(/\p{Lu}/gu) || [];
  if (letters.length >= 12 && upperLetters.length / letters.length > 0.85) {
    text = text.toLocaleLowerCase('vi-VN');
    text = text.charAt(0).toLocaleUpperCase('vi-VN') + text.slice(1);

    // Restore proper Vietnamese institution / program names
    for (const [pattern, replacement] of PROPER_PHRASES) {
      text = text.replace(pattern, replacement);
    }

    // Restore known acronyms & cohort codes (e.g. TVU, CNTT, AI, K2026)
    text = text.replace(/(?<![\p{L}0-9])[\p{L}0-9]+(?![\p{L}0-9])/gu, (word) => {
      const upper = word.toLocaleUpperCase('vi-VN');
      if (ACRONYMS.has(upper) || /^K\d{2,4}$/.test(upper)) {
        return upper;
      }
      return word;
    });
  }

  return text;
}

/**
 * Determine semantic visual tone for category badge.
 */
function getCategoryTone(categoryLabel) {
  const norm = String(categoryLabel || '').toLowerCase();
  if (norm.includes('sự kiện') || norm.includes('hội thảo') || norm.includes('cuộc thi')) {
    return 'is-event';
  }
  if (norm.includes('thông báo') || norm.includes('tuyển sinh')) {
    return 'is-notice';
  }
  return 'is-news';
}

class NewsEventsComponent extends HTMLElement {
  constructor() {
    super();
    this.newsData = [];
    this.assetPrefix = './';
  }

  connectedCallback() {
    this.resolveAssetPrefix();
    try {
      this.init();
    } catch (e) {
      this.innerHTML = `
        <div style="background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c; padding: 20px; text-align: center; font-family: sans-serif; border-radius: 14px; margin: 32px auto; max-width: 960px;">
          <h3 style="margin: 0 0 8px; font-weight: 700;">Không thể hiển thị mục Tin tức & Sự kiện</h3>
          <p style="margin: 0; font-size: 14px;">Vui lòng tải lại trang sau ít phút.</p>
        </div>
      `;
      console.error('Lỗi khởi chạy News Component:', e);
    }
  }

  resolveAssetPrefix() {
    const folders = ['home', 'undergraduate', 'about', 'staff', 'research', 'postgraduate'];
    const currentPath = window.location.pathname;
    this.assetPrefix = './';

    for (const folder of folders) {
      if (currentPath.includes('/' + folder)) {
        this.assetPrefix = '../';
        break;
      }
    }
  }

  async init() {
    await this.fetchData();
  }

  async fetchData() {
    const data = await NewsService.getNews();
    this.newsData = data || [];
    this.render();
  }

  render() {
    if (!this.newsData || this.newsData.length === 0) return;

    let cardsHtml = '';

    this.newsData.forEach((item) => {
      const rawImg = item.anh_chinh ? String(item.anh_chinh).trim() : '';
      const resolvedImg =
        rawImg.startsWith('http://') || rawImg.startsWith('https://') || rawImg.startsWith('/')
          ? rawImg
          : `${this.assetPrefix}${rawImg}`;
      const imgPath = escapeHtml(sanitizeUrl(resolvedImg, { allowDataImage: true, fallback: '' }));

      let detailUrl = `${this.assetPrefix}news/?slug=${encodeURIComponent(item.slug || '')}`;
      if (item.redirect_url && item.redirect_url.trim()) {
        const safeRedirect = sanitizeUrl(item.redirect_url.trim(), { fallback: '' });
        if (safeRedirect) {
          if (
            safeRedirect.startsWith('http://') ||
            safeRedirect.startsWith('https://') ||
            safeRedirect.startsWith('//')
          ) {
            detailUrl = safeRedirect;
          } else if (
            safeRedirect.startsWith('./') ||
            safeRedirect.startsWith('../') ||
            safeRedirect.startsWith('/')
          ) {
            detailUrl = `${this.assetPrefix}${safeRedirect.replace(/^\//, '')}`;
          } else if (
            safeRedirect.includes('.') &&
            (!safeRedirect.includes('/') || safeRedirect.indexOf('.') < safeRedirect.indexOf('/'))
          ) {
            detailUrl = `https://${safeRedirect}`;
          } else {
            detailUrl = `${this.assetPrefix}${safeRedirect}`;
          }
        }
      }

      const safeDetailUrl = escapeHtml(sanitizeUrl(detailUrl, { fallback: '#' }));
      const cleanedTitle = cleanCardText(item.tieu_de || '');
      let cleanedSummary = cleanCardText(item.tom_tat || '');

      // Avoid repeating the exact headline verbatim in the summary if body content exists
      const normTitle = cleanedTitle.toLowerCase().replace(/[^\p{L}0-9]+/gu, '');
      const normSummary = cleanedSummary.toLowerCase().replace(/[^\p{L}0-9]+/gu, '');
      if ((!cleanedSummary || (normTitle && normSummary.startsWith(normTitle.slice(0, 32)))) && item.noi_dung) {
        const bodySnippet = cleanCardText(item.noi_dung);
        if (bodySnippet.length > 24) {
          cleanedSummary = bodySnippet.slice(0, 180);
        }
      }

      const safeTitle = escapeHtml(cleanedTitle);
      const safeSummary = escapeHtml(cleanedSummary);

      let formattedDate = item.nhan_lon || '';
      if (item.ngay_dang) {
        try {
          const d = new Date(item.ngay_dang);
          if (!isNaN(d.getTime())) {
            const day = String(d.getDate()).padStart(2, '0');
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const year = d.getFullYear();
            formattedDate = `${day}/${month}/${year}`;
          }
        } catch (_) {}
      }

      const safeFormattedDate = escapeHtml(formattedDate);
      const rawCategory = item.nhan_nho || 'Tin tức';
      const categoryTone = getCategoryTone(rawCategory);
      const safeCategory = escapeHtml(rawCategory);

      cardsHtml += `
        <article class="news-card">
          <div class="news-media-frame">
            <a href="${safeDetailUrl}" class="news-img-link" title="${safeTitle}">
              <img
                class="news-image"
                src="${imgPath}"
                alt="${safeTitle}"
                loading="lazy"
                onerror="this.onerror=null; this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 360 225%22><rect width=%22360%22 height=%22225%22 fill=%22%23eef4fa%22/><text x=%2250%25%22 y=%2250%25%22 font-family=%22sans-serif%22 font-size=%2215%22 font-weight=%22600%22 text-anchor=%22middle%22 fill=%22%2364748b%22>Khoa CNTT — TVU</text></svg>'"
              >
            </a>
          </div>

          <div class="news-card-body">
            <div class="news-meta-row">
              <span class="news-category-badge ${categoryTone}">
                <span class="news-category-dot" aria-hidden="true"></span>
                <span>${safeCategory}</span>
              </span>
              ${safeFormattedDate ? `
                <time class="news-date-meta" datetime="${safeFormattedDate}">
                  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                  </svg>
                  <span>${safeFormattedDate}</span>
                </time>
              ` : ''}
            </div>

            <h3 class="news-card-title" title="${safeTitle}">
              <a href="${safeDetailUrl}">${safeTitle}</a>
            </h3>

            ${safeSummary ? `<p class="news-card-summary">${safeSummary}</p>` : ''}

            <div class="news-card-footer">
              <a href="${safeDetailUrl}" class="news-card-link" title="Xem chi tiết: ${safeTitle}">
                <span>Đọc tiếp</span>
                <span class="news-link-arrow" aria-hidden="true">
                  <svg viewBox="0 0 24 24" class="arrow-icon" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </span>
              </a>
            </div>
          </div>
        </article>
      `;
    });

    this.innerHTML = `
      <section class="news-section" id="news">
        <div class="news-container">
          <div class="news-header-bar">
            <div class="news-header-copy">
              <span class="news-eyebrow">Cập nhật mới nhất</span>
              <h2 class="news-heading" data-i18n="news.heading">${I18n.t('news.heading')}</h2>
              <p class="news-subheading">Hoạt động học thuật, hội thảo công nghệ và các sự kiện nổi bật của Khoa Công nghệ Thông tin.</p>
            </div>
            <div class="news-header-controls">
              <button type="button" class="news-nav-btn prev-btn" id="newsPrevBtn" aria-label="Tin trước" title="Tin trước">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="15 18 9 12 15 6"></polyline>
                </svg>
              </button>
              <button type="button" class="news-nav-btn next-btn" id="newsNextBtn" aria-label="Tin tiếp theo" title="Tin tiếp theo">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </button>
            </div>
          </div>

          <div class="news-carousel-wrapper">
            <div class="news-track" id="newsTrack">
              ${cardsHtml}
            </div>
          </div>
        </div>
      </section>
    `;

    this.initCarousel();
  }

  initCarousel() {
    const track = this.querySelector('#newsTrack');
    const prevBtn = this.querySelector('#newsPrevBtn');
    const nextBtn = this.querySelector('#newsNextBtn');
    if (!track || !prevBtn || !nextBtn) return;

    const getScrollStep = () => {
      const card = track.querySelector('.news-card');
      return card ? card.offsetWidth + 24 : 320;
    };

    prevBtn.addEventListener('click', () => {
      track.scrollBy({ left: -getScrollStep(), behavior: 'smooth' });
    });

    nextBtn.addEventListener('click', () => {
      track.scrollBy({ left: getScrollStep(), behavior: 'smooth' });
    });

    const updateNavButtons = () => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 5) {
        prevBtn.style.display = 'none';
        nextBtn.style.display = 'none';
        return;
      }
      prevBtn.style.display = 'inline-flex';
      nextBtn.style.display = 'inline-flex';
      const atStart = track.scrollLeft <= 10;
      const atEnd = track.scrollLeft >= maxScroll - 10;
      prevBtn.disabled = atStart;
      nextBtn.disabled = atEnd;
    };

    track.addEventListener('scroll', updateNavButtons, { passive: true });
    window.addEventListener('resize', updateNavButtons, { passive: true });
    setTimeout(updateNavButtons, 250);
  }
}

if (!customElements.get('news-events-component')) {
  customElements.define('news-events-component', NewsEventsComponent);
}
