/**
 * ==========================================================================
 * FACULTY LEADERSHIP CONTACT WEB COMPONENT
 * ==========================================================================
 * Renders the Ban Lãnh Đạo Khoa contact section (5 leadership cards).
 * Statically coded for speed and reliability, preserving TVU identity.
 */

import { StaffService } from '../services/staffService.js';
import { sanitizeUrl } from '../utils/sanitize.js';

class CooperationContactComponent extends HTMLElement {
  constructor() {
    super();
    this.assetPrefix = './';
  }

  connectedCallback() {
    this.resolveAssetPrefix();
    this.render();
    this.syncDetailLinksFromDatabase();

    window.addEventListener('sit-data-updated', (e) => {
      if (e.detail && (e.detail.entity.includes('staff') || e.detail.entity.includes('dean') || e.detail.entity.includes('lecturer'))) {
        this.syncDetailLinksFromDatabase();
      }
    });
  }

  /**
   * Synchronize detail button hrefs with `link_chi_tiet` from database if updated in Admin
   */
  async syncDetailLinksFromDatabase() {
    try {
      const staffList = await StaffService.getStaffList();
      if (!Array.isArray(staffList) || staffList.length === 0) return;

      const links = this.querySelectorAll('.dean-detail-btn-3d[data-staff-name]');
      links.forEach(linkEl => {
        const expectedEmail = (linkEl.dataset.staffEmail || '').toLowerCase().trim();
        const expectedName  = (linkEl.dataset.staffName  || '').toLowerCase().trim();

        const matched = staffList.find(s =>
          (expectedEmail && (s.email || '').toLowerCase().trim() === expectedEmail) ||
          (expectedName && (s.ho_ten || '').toLowerCase().includes(expectedName))
        );

        if (!matched || !Object.prototype.hasOwnProperty.call(matched, 'link_chi_tiet')) return;

        const raw = typeof matched.link_chi_tiet === 'string' ? matched.link_chi_tiet.trim() : '';
        const safe = raw && raw !== '#' ? sanitizeUrl(raw, { fallback: '' }) : '';
        if (safe) {
          const href = /^https?:\/\//i.test(safe) ? safe : `https://${safe}`;
          linkEl.setAttribute('href', href);
          linkEl.setAttribute('target', '_blank');
          linkEl.setAttribute('rel', 'noopener noreferrer');
        } else if (matched.id) {
          // Admin đã xóa link TMS -> fallback về hồ sơ nội bộ
          linkEl.setAttribute('href', `${this.assetPrefix}staff/?id=${matched.id}`);
          linkEl.removeAttribute('target');
          linkEl.removeAttribute('rel');
        }
      });
    } catch (err) {
      console.warn('[ContactComponent] Không thể đồng bộ link_chi_tiet từ CSDL, giữ link mặc định CET/TMS:', err);
    }
  }

  /**
   * Resolve the correct relative path prefix based on current URL depth
   */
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

  /**
   * Helper to render the circular avatar SVG
   */
  getAvatarSvg() {
    return `
      <svg viewBox="0 0 100 100" class="dean-avatar-svg">
        <circle cx="50" cy="50" r="45" fill="#f0f7ff" stroke="#00b4d8" stroke-width="2.5"/>
        <!-- Graduation cap silhouette -->
        <path d="M50 16 L80 28 L50 40 L20 28 Z" fill="#005691"/>
        <path d="M35 33 L35 50 C35 57, 65 57, 65 50 L65 33" fill="#005691"/>
        <rect x="73" y="27" width="2.5" height="16" rx="1" fill="#f37021"/>
        <circle cx="74.25" cy="43" r="3" fill="#f37021"/>
        <!-- Academic robe & tie silhouette -->
        <path d="M22 80 C22 66, 30 61, 50 61 C70 61, 78 66, 78 80 Z" fill="#0077b6"/>
        <path d="M50 61 L44 73 L50 85 L56 73 Z" fill="#ffffff"/>
        <path d="M48 73 L50 79 L52 73 Z" fill="#005691"/>
        <rect x="49" y="79" width="2" height="11" fill="#005691"/>
      </svg>
    `;
  }

  render() {
    const avatar = this.getAvatarSvg();

    this.innerHTML = `
      <!-- Deans/Leadership Contact Cards Section (Full Width background, content centered) -->
      <div class="deans-section">
        <div class="deans-container">
          <!-- Heading -->
          <h2 class="deans-heading">Lãnh đạo khoa</h2>
          
          <!-- Leadership Cards Grid -->
          <div class="deans-grid">
            
            <!-- Card 1: TS. Nguyễn Nhứt Lam -->
            <div class="dean-card-3d-wrap">
              <div class="dean-card-3d dean-boss">
                <div class="dean-info">
                  <!-- Centered Avatar -->
                  <div class="dean-avatar-container">
                    <div class="dean-avatar-ring">${avatar}</div>
                  </div>

                  <!-- Centered Fields -->
                  <div class="dean-field">
                    <span class="field-label">Họ tên:</span>
                    <span class="field-val dean-name-highlight">TS. Nguyễn Nhứt Lam</span>
                  </div>
                  
                  <div class="dean-field">
                    <span class="field-label">Chức vụ:</span>
                    <span class="field-val">Trưởng khoa</span>
                  </div>

                  <div class="dean-field">
                    <span class="field-label">Số nội bộ:</span>
                    <span class="field-val">123</span>
                  </div>

                  <div class="dean-field">
                    <span class="field-label">Điện thoại:</span>
                    <span class="field-val">0919556441</span>
                  </div>

                  <div class="dean-field">
                    <span class="field-label">Email:</span>
                    <span class="field-val">
                      <a href="mailto:lamnn@tvu.edu.vn" class="dean-email-link-center">lamnn@tvu.edu.vn</a>
                    </span>
                  </div>
                </div>
                
                <div class="dean-card-footer-center">
                  <a href="https://tms.tvu.edu.vn/Info?id=lamnn" target="_blank" rel="noopener noreferrer" data-staff-email="lamnn@tvu.edu.vn" data-staff-name="nguyễn nhứt lam" class="dean-detail-btn-3d">
                    <span>Xem chi tiết</span>
                  </a>
                </div>
              </div>
            </div>

            <!-- Card 2: TS. Thạch Kọng Saoane -->
            <div class="dean-card-3d-wrap">
              <div class="dean-card-3d dean-sub">
                <div class="dean-info">
                  <!-- Centered Avatar -->
                  <div class="dean-avatar-container">
                    <div class="dean-avatar-ring">${avatar}</div>
                  </div>

                  <!-- Centered Fields -->
                  <div class="dean-field">
                    <span class="field-label">Họ tên:</span>
                    <span class="field-val dean-name-highlight">TS. Thạch Kọng Saoane</span>
                  </div>
                  
                  <div class="dean-field">
                    <span class="field-label">Chức vụ:</span>
                    <span class="field-val">Phó Trưởng khoa</span>
                  </div>

                  <div class="dean-field">
                    <span class="field-label">Số nội bộ:</span>
                    <span class="field-val">123</span>
                  </div>

                  <div class="dean-field">
                    <span class="field-label">Điện thoại:</span>
                    <span class="field-val">0869847017</span>
                  </div>

                  <div class="dean-field">
                    <span class="field-label">Email:</span>
                    <span class="field-val">
                      <a href="mailto:oane@tvu.edu.vn" class="dean-email-link-center">oane@tvu.edu.vn</a>
                    </span>
                  </div>
                </div>
                
                <div class="dean-card-footer-center">
                  <a href="https://tms.tvu.edu.vn/Info?id=oane" target="_blank" rel="noopener noreferrer" data-staff-email="oane@tvu.edu.vn" data-staff-name="thạch kọng saoane" class="dean-detail-btn-3d">
                    <span>Xem chi tiết</span>
                  </a>
                </div>
              </div>
            </div>

            <!-- Card 3: TS. Nguyễn Trần Diễm Hạnh -->
            <div class="dean-card-3d-wrap">
              <div class="dean-card-3d dean-sub">
                <div class="dean-info">
                  <!-- Centered Avatar -->
                  <div class="dean-avatar-container">
                    <div class="dean-avatar-ring">${avatar}</div>
                  </div>

                  <!-- Centered Fields -->
                  <div class="dean-field">
                    <span class="field-label">Họ tên:</span>
                    <span class="field-val dean-name-highlight">TS. Nguyễn Trần Diễm Hạnh</span>
                  </div>
                  
                  <div class="dean-field">
                    <span class="field-label">Chức vụ:</span>
                    <span class="field-val">Phó Trưởng khoa</span>
                  </div>

                  <div class="dean-field">
                    <span class="field-label">Số nội bộ:</span>
                    <span class="field-val">123</span>
                  </div>

                  <div class="dean-field">
                    <span class="field-label">Điện thoại:</span>
                    <span class="field-val">0842250996</span>
                  </div>

                  <div class="dean-field">
                    <span class="field-label">Email:</span>
                    <span class="field-val">
                      <a href="mailto:diemhanh_tvu@tvu.edu.vn" class="dean-email-link-center">diemhanh_tvu@tvu.edu.vn</a>
                    </span>
                  </div>
                </div>
                
                <div class="dean-card-footer-center">
                  <a href="https://tms.tvu.edu.vn/Info?id=diemhanh_tvu" target="_blank" rel="noopener noreferrer" data-staff-email="diemhanh_tvu@tvu.edu.vn" data-staff-name="nguyễn trần diễm hạnh" class="dean-detail-btn-3d">
                    <span>Xem chi tiết</span>
                  </a>
                </div>
              </div>
            </div>

            <!-- Card 4: Ths. Nguyễn Bá Nhiệm -->
            <div class="dean-card-3d-wrap">
              <div class="dean-card-3d dean-sub">
                <div class="dean-info">
                  <!-- Centered Avatar -->
                  <div class="dean-avatar-container">
                    <div class="dean-avatar-ring">${avatar}</div>
                  </div>

                  <!-- Centered Fields -->
                  <div class="dean-field">
                    <span class="field-label">Họ tên:</span>
                    <span class="field-val dean-name-highlight">Ths. Nguyễn Bá Nhiệm</span>
                  </div>
                  
                  <div class="dean-field">
                    <span class="field-label">Chức vụ:</span>
                    <span class="field-val">Phó Trưởng khoa</span>
                  </div>

                  <div class="dean-field">
                    <span class="field-label">Số nội bộ:</span>
                    <span class="field-val">168</span>
                  </div>

                  <div class="dean-field">
                    <span class="field-label">Điện thoại:</span>
                    <span class="field-val">0983303609</span>
                  </div>

                  <div class="dean-field">
                    <span class="field-label">Email:</span>
                    <span class="field-val">
                      <a href="mailto:nhiemnb@tvu.edu.vn" class="dean-email-link-center">nhiemnb@tvu.edu.vn</a>
                    </span>
                  </div>
                </div>
                
                <div class="dean-card-footer-center">
                  <a href="https://tms.tvu.edu.vn/Info?id=nhiemnb" target="_blank" rel="noopener noreferrer" data-staff-email="nhiemnb@tvu.edu.vn" data-staff-name="nguyễn bá nhiệm" class="dean-detail-btn-3d">
                    <span>Xem chi tiết</span>
                  </a>
                </div>
              </div>
            </div>

            <!-- Card 5: Ths. Lê Phong Dũ -->
            <div class="dean-card-3d-wrap">
              <div class="dean-card-3d dean-sub">
                <div class="dean-info">
                  <!-- Centered Avatar -->
                  <div class="dean-avatar-container">
                    <div class="dean-avatar-ring">${avatar}</div>
                  </div>

                  <!-- Centered Fields -->
                  <div class="dean-field">
                    <span class="field-label">Họ tên:</span>
                    <span class="field-val dean-name-highlight">Ths. Lê Phong Dũ</span>
                  </div>
                  
                  <div class="dean-field">
                    <span class="field-label">Chức vụ:</span>
                    <span class="field-val">Phó Trưởng khoa</span>
                  </div>

                  <div class="dean-field">
                    <span class="field-label">Số nội bộ:</span>
                    <span class="field-val">3853068</span>
                  </div>

                  <div class="dean-field">
                    <span class="field-label">Điện thoại:</span>
                    <span class="field-val">0914256578</span>
                  </div>

                  <div class="dean-field">
                    <span class="field-label">Email:</span>
                    <span class="field-val">
                      <a href="mailto:lpdu@tvu.edu.vn" class="dean-email-link-center">lpdu@tvu.edu.vn</a>
                    </span>
                  </div>
                </div>
                
                <div class="dean-card-footer-center">
                  <a href="https://tms.tvu.edu.vn/Info?id=lpdu" target="_blank" rel="noopener noreferrer" data-staff-email="lpdu@tvu.edu.vn" data-staff-name="lê phong dũ" class="dean-detail-btn-3d">
                    <span>Xem chi tiết</span>
                  </a>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    `;
  }
}

// Define custom element
if (!customElements.get('cooperation-contact-component')) {
  customElements.define('cooperation-contact-component', CooperationContactComponent);
}
