/**
 * MAIN LECTURER PORTAL APPLICATION CONTROLLER (SPA)
 * Warm Botanical Teal & Cream (60-30-10) Unified UI
 */

import '../../../js/utils/silenceConsole.js';
import { requireAuth, authFetch, lecturerLogout } from '../../auth.js';
import { LecturerApiService } from '../services/lecturerApiService.js';
import { LECTURER_ENTITY_CONFIG, generateFormHtml } from './lecturerEntities.js';

const API_BASE = `${window.location.port === '5500' ? 'http://localhost:5000' : ''}`;

function escapeHtml(val) {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getInitials(name) {
  if (!name) return 'GV';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getAvatarUrl(path) {
  if (!path || path === 'assets/images/default-avatar.webp') {
    return '';
  }
  return path.startsWith('http://') || path.startsWith('https://') ? path : `../${path}`;
}

function renderAvatarHtml(path, name) {
  const url = getAvatarUrl(path);
  const initials = escapeHtml(getInitials(name));
  if (!url) return initials;
  return `<img src="${escapeHtml(url)}" alt="Avatar" onerror="this.parentNode.textContent='${initials}'">`;
}

function formatVietnameseDate() {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      weekday: 'long',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date());
  } catch {
    return new Date().toLocaleDateString('vi-VN');
  }
}

class LecturerApp {
  constructor() {
    this.currentNav = 'dashboard';
    this.user = null;
    this.currentDataList = [];
    this.editingId = null;
    this.isSubmitting = false;
  }

  async init() {
    // 1. Authenticate user
    this.user = await requireAuth();
    if (!this.user) return;

    // 2. Populate sidebar & topbar user identity
    const safeName = this.user.hoTen || 'Giảng viên';
    const sidebarNameEl = document.getElementById('sidebarName');
    if (sidebarNameEl) sidebarNameEl.textContent = safeName;

    const topbarNameEl = document.getElementById('topbarUserName');
    if (topbarNameEl) topbarNameEl.textContent = safeName;

    const topbarGreetingEl = document.getElementById('topbarGreeting');
    if (topbarGreetingEl) topbarGreetingEl.textContent = `Xin chào, ${safeName}`;

    const topbarDateEl = document.getElementById('topbarDate');
    if (topbarDateEl) topbarDateEl.textContent = formatVietnameseDate();

    this.updateAllAvatars(this.user.anhUrl, safeName);

    // 3. Bind Sidebar Toggle (Desktop Collapse + Mobile Drawer)
    const sidebar = document.getElementById('lecturerSidebar');
    const backdrop = document.getElementById('sidebarBackdrop');
    const menuToggle = document.getElementById('btnMenuToggle');

    if (menuToggle && sidebar && backdrop) {
      menuToggle.addEventListener('click', () => {
        if (window.innerWidth <= 991) {
          sidebar.classList.toggle('open');
          backdrop.classList.toggle('hidden');
        } else {
          document.body.classList.toggle('sidebar-collapsed');
        }
      });

      backdrop.addEventListener('click', () => {
        sidebar.classList.remove('open');
        backdrop.classList.add('hidden');
      });
    }

    // 4. Bind Sidebar & Mobile Bottom Navigation
    const allNavTriggers = document.querySelectorAll('.sidebar-nav .nav-item, .mobile-bottom-nav .mobile-nav-btn');
    allNavTriggers.forEach((item) => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const nav = item.getAttribute('data-nav');
        if (!nav) return;

        if (sidebar && backdrop && !backdrop.classList.contains('hidden')) {
          sidebar.classList.remove('open');
          backdrop.classList.add('hidden');
        }

        this.navigate(nav);
      });
    });

    // 5. Bind logout buttons (Sidebar + Topbar)
    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) btnLogout.addEventListener('click', () => lecturerLogout());

    const btnTopbarLogout = document.getElementById('btnTopbarLogout');
    if (btnTopbarLogout) btnTopbarLogout.addEventListener('click', () => lecturerLogout());

    // 6. Bind modal close actions & form submission
    document.getElementById('btnLecturerCloseModal').addEventListener('click', () => this.closeModal());
    document.getElementById('btnLecturerCancelModal').addEventListener('click', () => this.closeModal());
    document.getElementById('lecturerModalOverlay').addEventListener('click', (e) => {
      if (e.target.id === 'lecturerModalOverlay') this.closeModal();
    });
    document.getElementById('lecturerDynamicForm').addEventListener('submit', (e) => this.handleFormSubmit(e));

    // 7. Initial route
    this.navigate('dashboard');
  }

  updateAllAvatars(anhUrl, name) {
    const avatarHtml = renderAvatarHtml(anhUrl, name);
    const sidebarAvatar = document.getElementById('sidebarAvatar');
    if (sidebarAvatar) sidebarAvatar.innerHTML = avatarHtml;

    const mobileHeaderAvatar = document.getElementById('mobileHeaderAvatar');
    if (mobileHeaderAvatar) mobileHeaderAvatar.innerHTML = avatarHtml;
  }

  syncActiveNav(nav) {
    document.querySelectorAll('.sidebar-nav .nav-item, .mobile-bottom-nav .mobile-nav-btn').forEach((el) => {
      el.classList.toggle('active', el.getAttribute('data-nav') === nav);
    });
  }

  navigate(nav) {
    this.currentNav = nav;
    this.syncActiveNav(nav);
    const container = document.getElementById('lecturerMainContent');
    container.innerHTML = '';

    if (nav === 'dashboard') {
      this.renderDashboardPanel(container);
    } else if (nav === 'profile') {
      this.renderProfilePanel(container);
    } else if (nav === 'change-password') {
      this.renderChangePasswordPanel(container);
    } else {
      this.renderEntityPanel(container, nav);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ── PANEL: DASHBOARD ──────────────────────────────────────────────────────
  async renderDashboardPanel(container) {
    const safeName = escapeHtml(this.user.hoTen || 'Giảng viên');
    const isPwWarning = this.user.phaDoiMk ? `
      <div class="change-pw-banner" id="changePwBanner">
        <div class="change-pw-banner-text">
          <div class="warning-icon-box" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
          </div>
          <div>
            <strong>Bắt buộc đổi mật khẩu</strong>
            <p>Bạn đang sử dụng mật khẩu mặc định. Vui lòng đổi mật khẩu ngay để bảo mật tài khoản.</p>
          </div>
        </div>
        <button type="button" class="btn-change-pw-action" id="btnBannerChangePw">Đổi mật khẩu ngay</button>
      </div>
    ` : '';

    container.innerHTML = `
      ${isPwWarning}

      <section class="welcome-card">
        <div class="welcome-text">
          <div class="welcome-badge">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8.211 2.047a.5.5 0 0 0-.422 0l-7.5 3.5a.5.5 0 0 0 .025.917l7.5 3a.5.5 0 0 0 .372 0L14 7.14V13a1 1 0 0 0-1 1v2h3v-2a1 1 0 0 0-1-1V6.739l.686-.275a.5.5 0 0 0 .025-.917z"/>
            </svg>
            <span>Cổng Giảng viên — Khoa CNTT TVU</span>
          </div>
          <h2>Xin chào, ${safeName}!</h2>
          <p>Theo dõi thống kê học thuật và cập nhật lý lịch khoa học cá nhân đồng bộ trực tiếp ra trang Khoa.</p>
        </div>
      </section>

      <section>
        <div class="section-block-head">
          <h3 class="stats-section-title">Thống kê hoạt động khoa học</h3>
        </div>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon-box" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor">
                <path d="M6.5 0a.5.5 0 0 0 0 1H7v1.07A7.001 7.001 0 0 0 8 16a7 7 0 0 0 5.29-11.584l.013-.012.354-.354.353.354a.5.5 0 1 0 .707-.707l-1.414-1.415a.5.5 0 1 0-.707.707l.354.354-.354.354-.012.012A6.97 6.97 0 0 0 9 2.071V1h.5a.5.5 0 0 0 0-1zm2 5.6V9a.5.5 0 0 1-.5.5H4.5a.5.5 0 0 1 0-1h3V5.6a.5.5 0 1 1 1 0"/>
              </svg>
            </div>
            <div class="stat-meta">
              <div class="stat-label">Đề tài NCKH</div>
              <div class="stat-num" id="statResearchCount"><div class="skeleton-pulse-text" style="width:42px;height:26px;"></div></div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon-box is-info" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor">
                <path d="M4 0h5.293A1 1 0 0 1 10 .293L13.707 4a1 1 0 0 1 .293.707V14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2m5.5 1.5v2a1 1 0 0 0 1 1h2zM4.5 8a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1zm0 2.5a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1z"/>
              </svg>
            </div>
            <div class="stat-meta">
              <div class="stat-label">Bài báo khoa học</div>
              <div class="stat-num" id="statPapersCount"><div class="skeleton-pulse-text" style="width:42px;height:26px;"></div></div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon-box is-success" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor">
                <path d="M6.5 1A1.5 1.5 0 0 0 5 2.5V3H1.5A1.5 1.5 0 0 0 0 4.5v1.384l7.614 2.03a1.5 1.5 0 0 0 .772 0L16 5.884V4.5A1.5 1.5 0 0 0 14.5 3H11v-.5A1.5 1.5 0 0 0 9.5 1zm0 1h3a.5.5 0 0 1 .5.5V3H6v-.5a.5.5 0 0 1 .5-.5"/>
                <path d="M0 12.5A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5V6.85L8.129 8.947a.5.5 0 0 1-.258 0L0 6.85z"/>
              </svg>
            </div>
            <div class="stat-meta">
              <div class="stat-label">Dự án & Chuyển giao</div>
              <div class="stat-num" id="statProjectsCount"><div class="skeleton-pulse-text" style="width:42px;height:26px;"></div></div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon-box is-warning" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8.211 2.047a.5.5 0 0 0-.422 0l-7.5 3.5a.5.5 0 0 0 .025.917l7.5 3a.5.5 0 0 0 .372 0L14 7.14V13a1 1 0 0 0-1 1v2h3v-2a1 1 0 0 0-1-1V6.739l.686-.275a.5.5 0 0 0 .025-.917z"/>
                <path d="M4.176 9.032a.5.5 0 0 0-.656.327l-.5 1.7a.5.5 0 0 0 .294.605l4.5 1.8a.5.5 0 0 0 .372 0l4.5-1.8a.5.5 0 0 0 .294-.605l-.5-1.7a.5.5 0 0 0-.656-.327L8 10.466z"/>
              </svg>
            </div>
            <div class="stat-meta">
              <div class="stat-label">Hướng dẫn NCKH</div>
              <div class="stat-num" id="statSupervisionsCount"><div class="skeleton-pulse-text" style="width:42px;height:26px;"></div></div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div class="section-block-head">
          <h3 class="stats-section-title">Thao tác nhanh</h3>
        </div>
        <div class="quick-cards">
          <div class="quick-card" id="quickGoProfile" role="button" tabindex="0">
            <div class="quick-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor">
                <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6"/>
              </svg>
            </div>
            <div class="quick-label">Hồ sơ cá nhân</div>
            <div class="quick-desc">Cập nhật thông tin học vị, học hàm, đơn vị công tác, ảnh đại diện và hướng nghiên cứu.</div>
            <div class="quick-action-link">
              <span>Cập nhật hồ sơ</span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
              </svg>
            </div>
          </div>

          <div class="quick-card" id="quickGoResearch" role="button" tabindex="0">
            <div class="quick-icon is-success" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor">
                <path d="M4 0h5.293A1 1 0 0 1 10 .293L13.707 4a1 1 0 0 1 .293.707V14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2m5.5 1.5v2a1 1 0 0 0 1 1h2z"/>
              </svg>
            </div>
            <div class="quick-label">Nghiên cứu khoa học</div>
            <div class="quick-desc">Tự khai báo đề tài NCKH, bài báo khoa học, dự án chuyển giao và giáo trình cá nhân.</div>
            <div class="quick-action-link">
              <span>Khai báo ngay</span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
              </svg>
            </div>
          </div>
        </div>
      </section>
    `;

    const btnBannerChangePw = document.getElementById('btnBannerChangePw');
    if (btnBannerChangePw) {
      btnBannerChangePw.addEventListener('click', () => this.navigate('change-password'));
    }

    document.getElementById('quickGoProfile')?.addEventListener('click', () => this.navigate('profile'));
    document.getElementById('quickGoResearch')?.addEventListener('click', () => this.navigate('staffResearch'));

    try {
      const [research, papers, projects, supervisions] = await Promise.all([
        LecturerApiService.getList('staffResearch').catch(() => []),
        LecturerApiService.getList('staffPapers').catch(() => []),
        LecturerApiService.getList('staffProjects').catch(() => []),
        LecturerApiService.getList('staffSupervisions').catch(() => [])
      ]);

      const updateCount = (id, count) => {
        const el = document.getElementById(id);
        if (el) el.textContent = count;
      };

      updateCount('statResearchCount', research.length);
      updateCount('statPapersCount', papers.length);
      updateCount('statProjectsCount', projects.length);
      updateCount('statSupervisionsCount', supervisions.length);
    } catch (err) {
      console.error('Error loading dashboard stats:', err);
    }
  }

  // ── PANEL: PROFILE (Sectioned Card Form) ──────────────────────────────────
  async renderProfilePanel(container) {
    const safeName = escapeHtml(this.user.hoTen || 'Giảng viên');
    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Hồ sơ cá nhân</h1>
          <p class="page-subtitle">Cập nhật thông tin giảng dạy, học vị, liên hệ và hồ sơ nghiên cứu khoa học.</p>
        </div>
      </div>

      <div id="alertBox" class="alert-box" role="alert"></div>

      <div class="profile-container">
        <div class="profile-card-left">
          <div class="avatar-upload-container">
            <img id="avatarPreview" src="https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y" alt="Avatar" class="avatar-preview">
            <label for="avatarFileInput" class="avatar-btn-label" title="Đổi ảnh đại diện" aria-label="Đổi ảnh đại diện">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                <circle cx="12" cy="13" r="4"/>
              </svg>
            </label>
            <input type="file" id="avatarFileInput" accept="image/*" style="display:none;">
          </div>
          <h2 class="lecturer-name" id="profileCardName">${safeName}</h2>
          <div class="lecturer-role-badge" id="profileCardRole">Giảng viên</div>
          <p class="avatar-hint">Hỗ trợ ảnh JPG, PNG, WEBP (tối đa 5MB). Ảnh tự động chuẩn hóa khi tải lên.</p>
        </div>

        <form id="profileForm" class="form-sections-stack">
          <div class="form-section-card">
            <div class="form-section-head">
              <div>
                <div class="section-title">Thông tin cơ bản & Liên hệ</div>
                <div class="section-subtitle">Họ tên và email đăng nhập được đồng bộ từ quản trị viên Khoa.</div>
              </div>
              <span class="section-chip">Hồ sơ công khai</span>
            </div>

            <div class="form-grid-12">
              <div class="form-group col-span-6">
                <label class="form-label" for="hoTen">Họ và tên</label>
                <input type="text" id="hoTen" class="form-input" disabled />
              </div>
              <div class="form-group col-span-6">
                <label class="form-label" for="email">Email đăng nhập</label>
                <input type="email" id="email" class="form-input" disabled />
              </div>
              <div class="form-group col-span-3">
                <label class="form-label" for="hocVi">Học vị <span class="required-mark">*</span></label>
                <input type="text" id="hocVi" class="form-input" placeholder="VD: Tiến sĩ, Thạc sĩ" required />
              </div>
              <div class="form-group col-span-3">
                <label class="form-label" for="hocHam">Học hàm</label>
                <input type="text" id="hocHam" class="form-input" placeholder="VD: Phó Giáo sư" />
              </div>
              <div class="form-group col-span-6">
                <label class="form-label" for="chucVu">Chức danh / Chức vụ <span class="required-mark">*</span></label>
                <input type="text" id="chucVu" class="form-input" placeholder="VD: Giảng viên chính" required />
              </div>
              <div class="form-group col-span-4">
                <label class="form-label" for="donViCongTac">Đơn vị công tác <span class="required-mark">*</span></label>
                <input type="text" id="donViCongTac" class="form-input" placeholder="VD: Bộ môn Công nghệ Phần mềm" required />
              </div>
              <div class="form-group col-span-4">
                <label class="form-label" for="soDienThoai">Số điện thoại liên hệ</label>
                <input type="text" id="soDienThoai" class="form-input" placeholder="VD: 0919 556 441" />
              </div>
              <div class="form-group col-span-4">
                <label class="form-label" for="soNoiBo">Số máy nội bộ (Ext)</label>
                <input type="text" id="soNoiBo" class="form-input" placeholder="VD: 123" />
              </div>
            </div>
          </div>

          <div class="form-section-card">
            <div class="form-section-head">
              <div>
                <div class="section-title">Chuyên môn & Liên kết học thuật</div>
                <div class="section-subtitle">Hiển thị tại trang chi tiết giảng viên trên website Khoa CNTT.</div>
              </div>
              <span class="section-chip">Nghiên cứu</span>
            </div>

            <div class="form-grid-12">
              <div class="form-group col-span-12">
                <label class="form-label" for="linhVucNghienCuu">Hướng nghiên cứu / Lĩnh vực chuyên môn</label>
                <textarea id="linhVucNghienCuu" class="form-input" rows="4" placeholder="VD: Trí tuệ nhân tạo, Học máy, Thị giác máy tính, An toàn thông tin..."></textarea>
              </div>
              <div class="form-group col-span-6">
                <label class="form-label" for="googleScholar">Google Scholar URL</label>
                <input type="url" id="googleScholar" class="form-input" placeholder="https://scholar.google.com/..." />
              </div>
              <div class="form-group col-span-6">
                <label class="form-label" for="orcid">ORCID URL</label>
                <input type="url" id="orcid" class="form-input" placeholder="https://orcid.org/0000-..." />
              </div>
              <div class="form-group col-span-6">
                <label class="form-label" for="github">GitHub URL</label>
                <input type="url" id="github" class="form-input" placeholder="https://github.com/..." />
              </div>
              <div class="form-group col-span-6">
                <label class="form-label" for="websiteCaNhan">Website cá nhân / Blog</label>
                <input type="url" id="websiteCaNhan" class="form-input" placeholder="https://..." />
              </div>
            </div>
          </div>

          <div class="form-footer-card">
            <span class="form-footer-hint">Các thay đổi sẽ tự động đồng bộ lên danh bạ giảng viên công khai.</span>
            <div class="form-footer-actions">
              <button type="submit" class="btn-save" id="btnSave">
                <div class="spinner" id="btnSpinner"></div>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                <span id="btnSaveText">Lưu thay đổi</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    `;

    await this.loadProfileData();
    document.getElementById('profileForm').addEventListener('submit', (e) => this.handleProfileSubmit(e));
    document.getElementById('avatarFileInput').addEventListener('change', (e) => this.handleAvatarUpload(e));
  }

  async loadProfileData() {
    try {
      const res = await authFetch(`${API_BASE}/api/lecturer/profile`);
      if (!res.ok) throw new Error('Không thể lấy thông tin hồ sơ.');
      const { data } = await res.json();

      document.getElementById('hoTen').value = data.ho_ten || '';
      document.getElementById('email').value = data.email || '';
      document.getElementById('hocVi').value = data.hoc_vi || '';
      document.getElementById('hocHam').value = data.hoc_ham || '';
      document.getElementById('chucVu').value = data.chuc_vu || '';
      document.getElementById('donViCongTac').value = data.don_vi_cong_tac || '';
      document.getElementById('soNoiBo').value = data.so_noi_bo || '';
      document.getElementById('soDienThoai').value = data.so_dien_thoai || '';
      document.getElementById('linhVucNghienCuu').value = data.linh_vuc_nghien_cuu || '';
      document.getElementById('googleScholar').value = data.google_scholar_url || '';
      document.getElementById('orcid').value = data.orcid_url || '';
      document.getElementById('github').value = data.github_url || '';
      document.getElementById('websiteCaNhan').value = data.website_ca_nhan || '';

      const roleBadge = document.getElementById('profileCardRole');
      if (roleBadge && data.chuc_vu) roleBadge.textContent = data.chuc_vu;

      const avatarUrl = getAvatarUrl(data.anh_ca_nhan_url);
      const previewEl = document.getElementById('avatarPreview');
      if (previewEl) {
        previewEl.src = avatarUrl || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y';
      }
      this.updateAllAvatars(data.anh_ca_nhan_url, data.ho_ten);
    } catch {
      this.showPanelAlert('Không thể kết nối lấy dữ liệu hồ sơ.');
    }
  }

  async handleProfileSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('btnSave');
    const spin = document.getElementById('btnSpinner');
    const txt = document.getElementById('btnSaveText');

    btn.disabled = true;
    spin.style.display = 'block';
    txt.textContent = 'Đang lưu...';

    const bodyData = {
      hoc_vi: document.getElementById('hocVi').value.trim(),
      hoc_ham: document.getElementById('hocHam').value.trim(),
      chuc_vu: document.getElementById('chucVu').value.trim(),
      don_vi_cong_tac: document.getElementById('donViCongTac').value.trim(),
      so_noi_bo: document.getElementById('soNoiBo').value.trim(),
      so_dien_thoai: document.getElementById('soDienThoai').value.trim(),
      linh_vuc_nghien_cuu: document.getElementById('linhVucNghienCuu').value.trim(),
      google_scholar_url: document.getElementById('googleScholar').value.trim(),
      orcid_url: document.getElementById('orcid').value.trim(),
      github_url: document.getElementById('github').value.trim(),
      website_ca_nhan: document.getElementById('websiteCaNhan').value.trim()
    };

    try {
      const res = await authFetch(`${API_BASE}/api/lecturer/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData)
      });
      const result = await res.json();
      if (result.success) {
        this.showPanelAlert('Lưu thay đổi hồ sơ thành công!', 'success');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        await this.loadProfileData();
      } else {
        this.showPanelAlert(result.message || 'Lỗi khi lưu thay đổi.');
      }
    } catch {
      this.showPanelAlert('Lỗi kết nối máy chủ.');
    } finally {
      btn.disabled = false;
      spin.style.display = 'none';
      txt.textContent = 'Lưu thay đổi';
    }
  }

  async handleAvatarUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      this.showPanelAlert('Đang tải ảnh đại diện lên...', 'success');
      const res = await authFetch(`${API_BASE}/api/lecturer/upload`, {
        method: 'POST',
        body: formData
      });
      const result = await res.json();
      if (result.success) {
        this.showPanelAlert('Cập nhật ảnh đại diện thành công!', 'success');
        await this.loadProfileData();
      } else {
        this.showPanelAlert(result.message || 'Lỗi khi tải ảnh lên.');
      }
    } catch {
      this.showPanelAlert('Lỗi kết nối tải ảnh.');
    }
  }

  showPanelAlert(msg, type = 'error') {
    const box = document.getElementById('alertBox');
    if (!box) return;
    box.className = `alert-box alert-${type}`;
    box.style.display = 'block';
    box.textContent = msg;
  }

  // ── PANEL: CHANGE PASSWORD ────────────────────────────────────────────────
  renderChangePasswordPanel(container) {
    const eyeSvg = `
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>
    `;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Đổi mật khẩu</h1>
          <p class="page-subtitle">Cập nhật mật khẩu mới an toàn cho tài khoản giảng viên của bạn.</p>
        </div>
      </div>

      <div id="alertBox" class="alert-box" role="alert"></div>

      <form id="changeForm" class="form-sections-stack" style="max-width: 640px;">
        <div class="form-section-card">
          <div class="form-section-head">
            <div>
              <div class="section-title">Thiết lập mật khẩu mới</div>
              <div class="section-subtitle">Các phiên đăng nhập cũ sẽ tự động hết hiệu lực sau khi đổi mật khẩu.</div>
            </div>
            <span class="section-chip">Bảo mật</span>
          </div>

          <div class="rules-box">
            <h4>Yêu cầu mật khẩu mới</h4>
            <ul>
              <li>Ít nhất 8 ký tự.</li>
              <li>Không trùng với mật khẩu hiện tại.</li>
              <li>Nên kết hợp chữ hoa, chữ thường, chữ số và ký tự đặc biệt.</li>
            </ul>
          </div>

          <div class="form-grid-12">
            <div class="form-group col-span-12">
              <label class="form-label" for="currentPw">Mật khẩu hiện tại <span class="required-mark">*</span></label>
              <div class="password-wrapper">
                <input type="password" id="currentPw" class="form-input" placeholder="Nhập mật khẩu hiện tại" required />
                <button type="button" class="toggle-password" id="btnToggleCurrent" aria-label="Hiện hoặc ẩn mật khẩu hiện tại">${eyeSvg}</button>
              </div>
            </div>

            <div class="form-group col-span-6">
              <label class="form-label" for="newPw">Mật khẩu mới <span class="required-mark">*</span></label>
              <div class="password-wrapper">
                <input type="password" id="newPw" class="form-input" placeholder="Tối thiểu 8 ký tự" required />
                <button type="button" class="toggle-password" id="btnToggleNew" aria-label="Hiện hoặc ẩn mật khẩu mới">${eyeSvg}</button>
              </div>
            </div>

            <div class="form-group col-span-6">
              <label class="form-label" for="confirmPw">Xác nhận mật khẩu mới <span class="required-mark">*</span></label>
              <div class="password-wrapper">
                <input type="password" id="confirmPw" class="form-input" placeholder="Nhập lại mật khẩu mới" required />
                <button type="button" class="toggle-password" id="btnToggleConfirm" aria-label="Hiện hoặc ẩn xác nhận mật khẩu">${eyeSvg}</button>
              </div>
            </div>
          </div>
        </div>

        <div class="form-footer-card">
          <span class="form-footer-hint">Hãy ghi nhớ mật khẩu mới sau khi lưu.</span>
          <div class="form-footer-actions">
            <button type="button" class="btn-secondary" id="btnCancelChangePw">Hủy</button>
            <button type="submit" class="btn-save" id="btnChangeSubmit">
              <div class="spinner" id="changeSpinner"></div>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              <span id="btnChangeText">Cập nhật mật khẩu</span>
            </button>
          </div>
        </div>
      </form>
    `;

    const toggle = (inputId, btnId) => {
      const btn = document.getElementById(btnId);
      const input = document.getElementById(inputId);
      if (btn && input) {
        btn.addEventListener('click', () => {
          input.type = input.type === 'password' ? 'text' : 'password';
        });
      }
    };
    toggle('currentPw', 'btnToggleCurrent');
    toggle('newPw', 'btnToggleNew');
    toggle('confirmPw', 'btnToggleConfirm');

    document.getElementById('btnCancelChangePw')?.addEventListener('click', () => this.navigate('dashboard'));
    document.getElementById('changeForm').addEventListener('submit', (e) => this.handleChangePwSubmit(e));
  }

  async handleChangePwSubmit(e) {
    e.preventDefault();
    const current = document.getElementById('currentPw').value;
    const newPw = document.getElementById('newPw').value;
    const confirm = document.getElementById('confirmPw').value;

    if (newPw !== confirm) {
      this.showPanelAlert('Xác nhận mật khẩu mới không khớp.');
      return;
    }
    if (newPw.length < 8) {
      this.showPanelAlert('Mật khẩu mới phải có ít nhất 8 ký tự.');
      return;
    }

    const btn = document.getElementById('btnChangeSubmit');
    const spin = document.getElementById('changeSpinner');
    const txt = document.getElementById('btnChangeText');
    btn.disabled = true;
    spin.style.display = 'block';
    txt.textContent = 'Đang xử lý...';

    try {
      const res = await authFetch(`${API_BASE}/api/auth/lecturer/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mat_khau_hien_tai: current,
          mat_khau_moi: newPw,
          xac_nhan_mat_khau_moi: confirm
        })
      });
      const data = await res.json();
      if (data.success) {
        this.user.phaDoiMk = false;
        this.showPanelAlert(data.message || 'Đổi mật khẩu thành công!', 'success');
        setTimeout(() => this.navigate('dashboard'), 1800);
      } else {
        this.showPanelAlert(data.message || 'Đổi mật khẩu thất bại.');
      }
    } catch {
      this.showPanelAlert('Lỗi kết nối. Vui lòng thử lại.');
    } finally {
      btn.disabled = false;
      spin.style.display = 'none';
      txt.textContent = 'Cập nhật mật khẩu';
    }
  }

  // ── PANEL: GENERIC CRUD FOR ENTITIES ──────────────────────────────────────
  async renderEntityPanel(container, entityKey) {
    const config = LECTURER_ENTITY_CONFIG[entityKey];
    if (!config) return;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">${escapeHtml(config.label)}</h1>
          <p class="page-subtitle">Quản lý danh sách các mục đã khai báo thuộc hồ sơ giảng viên của bạn.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn-add-new" id="btnLecturerAddNew">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            <span>Thêm mới</span>
          </button>
        </div>
      </div>

      <div id="alertBox" class="alert-box" role="alert"></div>

      <div class="table-container">
        <div class="table-scroll">
          <table class="data-table" id="lecturerTable">
            <thead>
              <tr>
                <th style="width: 72px;">ID</th>
                <th>Thông tin chính</th>
                <th class="table-actions-col" style="width: 170px;">Thao tác</th>
              </tr>
            </thead>
            <tbody id="lecturerTableBody">
              <tr>
                <td colspan="3" class="table-empty-cell">Đang tải danh sách...</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('btnLecturerAddNew').addEventListener('click', () => this.openModalForAdd(entityKey));
    await this.loadEntityData(entityKey);
  }

  async loadEntityData(entityKey) {
    const config = LECTURER_ENTITY_CONFIG[entityKey];
    const tbody = document.getElementById('lecturerTableBody');

    try {
      this.currentDataList = await LecturerApiService.getList(entityKey);

      if (!this.currentDataList || this.currentDataList.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" class="table-empty-cell">Bạn chưa khai báo bản ghi nào trong mục này.</td></tr>`;
        return;
      }

      tbody.innerHTML = this.currentDataList.map((item) => {
        const title = escapeHtml(config.getDisplayTitle(item));
        const sub = escapeHtml(config.getDisplaySub(item));
        const safeId = escapeHtml(item.id);

        return `
          <tr>
            <td class="table-cell-id">#${safeId}</td>
            <td>
              <div class="table-item-title">${title}</div>
              <div class="table-item-sub">${sub}</div>
            </td>
            <td class="table-actions-col">
              <div class="action-buttons">
                <button type="button" class="btn-action edit" data-id="${safeId}">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                  <span>Sửa</span>
                </button>
                <button type="button" class="btn-action delete" data-id="${safeId}">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                    <path d="M10 11v6"/><path d="M14 11v6"/>
                  </svg>
                  <span>Xóa</span>
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');

      tbody.querySelectorAll('.btn-action.edit').forEach((btn) => {
        btn.addEventListener('click', () => this.openModalForEdit(entityKey, btn.getAttribute('data-id')));
      });
      tbody.querySelectorAll('.btn-action.delete').forEach((btn) => {
        btn.addEventListener('click', () => this.handleDeleteItem(entityKey, btn.getAttribute('data-id')));
      });
    } catch {
      tbody.innerHTML = `<tr><td colspan="3" class="table-error-cell">Lỗi tải dữ liệu. Vui lòng thử lại sau.</td></tr>`;
    }
  }

  openModalForAdd(entityKey) {
    this.editingId = null;
    const config = LECTURER_ENTITY_CONFIG[entityKey];
    document.getElementById('lecturerModalTitle').textContent = `Thêm mới — ${config.label}`;

    const fieldsContainer = document.getElementById('lecturerFormFields');
    fieldsContainer.innerHTML = generateFormHtml(entityKey);

    document.getElementById('lecturerModalOverlay').classList.remove('hidden');
  }

  openModalForEdit(entityKey, id) {
    this.editingId = id;
    const config = LECTURER_ENTITY_CONFIG[entityKey];
    const record = this.currentDataList.find((item) => String(item.id) === String(id));
    if (!record) return;

    document.getElementById('lecturerModalTitle').textContent = `Chỉnh sửa — ${config.label}`;

    const fieldsContainer = document.getElementById('lecturerFormFields');
    fieldsContainer.innerHTML = generateFormHtml(entityKey, record);

    document.getElementById('lecturerModalOverlay').classList.remove('hidden');
  }

  closeModal() {
    document.getElementById('lecturerModalOverlay').classList.add('hidden');
    document.getElementById('lecturerFormFields').innerHTML = '';
    this.editingId = null;
  }

  async handleFormSubmit(e) {
    e.preventDefault();
    if (this.isSubmitting) return;

    const form = document.getElementById('lecturerDynamicForm');
    const formData = new FormData(form);
    const payload = {};
    formData.forEach((value, key) => {
      payload[key] = value;
    });

    const submitBtn = document.getElementById('btnLecturerSubmitModal');
    const originalText = submitBtn.textContent;

    this.isSubmitting = true;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Đang lưu...';

    try {
      if (this.editingId) {
        await LecturerApiService.updateItem(this.currentNav, this.editingId, payload);
        this.showPanelAlert('Cập nhật dữ liệu thành công!', 'success');
      } else {
        await LecturerApiService.createItem(this.currentNav, payload);
        this.showPanelAlert('Thêm mới dữ liệu thành công!', 'success');
      }
      this.closeModal();
      await this.loadEntityData(this.currentNav);
    } catch (err) {
      alert(`Lỗi: ${err.message}`);
    } finally {
      this.isSubmitting = false;
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  }

  async handleDeleteItem(entityKey, id) {
    if (!confirm('Bạn có chắc chắn muốn xóa bản ghi này khỏi danh sách cá nhân?')) return;

    try {
      await LecturerApiService.deleteItem(entityKey, id);
      this.showPanelAlert('Xóa dữ liệu thành công!', 'success');
      await this.loadEntityData(entityKey);
    } catch (err) {
      this.showPanelAlert(`Lỗi: ${err.message}`);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new LecturerApp();
  app.init();
});
