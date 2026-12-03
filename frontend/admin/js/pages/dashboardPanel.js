/**
 * Dashboard Panel Module — Warm Botanical Teal & Cream (60-30-10)
 * Extracted from AdminApp.renderDashboardPanel()
 */

export function renderDashboardPanel(container, app) {
  const arrowOutline = `
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12"></line>
      <polyline points="12 5 19 12 12 19"></polyline>
    </svg>
  `;

  container.innerHTML = `
    <div class="dashboard-panel page-stack">
      <!-- Page Header Row -->
      <div class="page-header-row">
        <div class="section-title-group">
          <h2 class="page-title-main">Tổng quan hệ thống</h2>
          <p class="page-subtitle-muted">Theo dõi nhanh dữ liệu công khai và điều hướng tới từng phân hệ quản trị Khoa CNTT TVU.</p>
        </div>
        <div class="page-header-actions">
          <button type="button" class="btn-secondary" onclick="document.querySelector('[data-nav=\\'apiMonitor\\']')?.click()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
            </svg>
            <span>Kiểm tra hệ thống</span>
          </button>
          <button type="button" class="btn-admin-primary" onclick="document.querySelector('[data-nav=\\'news\\']')?.click()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            <span>Đăng tin tức mới</span>
          </button>
        </div>
      </div>

      <!-- KPI Cards Grid (2x2 on mobile) -->
      <div class="stats-cards-grid">
        <div class="stat-card">
          <div class="stat-icon-wrapper">
            <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/>
            </svg>
          </div>
          <div class="stat-meta">
            <div class="stat-val">38+</div>
            <div class="stat-lbl">Giảng viên & Cán bộ</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon-wrapper tone-info">
            <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M0 2.5A1.5 1.5 0 0 1 1.5 1h11A1.5 1.5 0 0 1 14 2.5v10.528c0 .3-.05.654-.238.972h.738a.5.5 0 0 0 .5-.5v-9a.5.5 0 0 1 1 0v9a1.5 1.5 0 0 1-1.5 1.5H1.497A1.497 1.497 0 0 1 0 13.5zM2 4v3h5V4zm0 4v1h5V8zm0 2v1h5v-1zm0 2v1h5v-1zm6-8v9h4V4z"/>
            </svg>
          </div>
          <div class="stat-meta">
            <div class="stat-val">120+</div>
            <div class="stat-lbl">Bài đăng Tin tức & Sự kiện</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon-wrapper tone-amber">
            <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M5.5 0a.5.5 0 0 1 .5.5v4.604a1.1 1.1 0 0 1-.146.544L2.043 12.14A2.5 2.5 0 0 0 4.212 16h7.576a2.5 2.5 0 0 0 2.17-3.86l-3.812-6.492A1.1 1.1 0 0 1 10 5.104V.5a.5.5 0 0 1 .5-.5h-5Z"/>
            </svg>
          </div>
          <div class="stat-meta">
            <div class="stat-val">45+</div>
            <div class="stat-lbl">Đề tài NCKH & Công bố</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon-wrapper tone-success">
            <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8.211 2.047a.5.5 0 0 0-.422 0l-7.5 3.5a.5.5 0 0 0 .025.917l7.5 3a.5.5 0 0 0 .372 0L14 7.14V13a1 1 0 0 0-1 1v2h3v-2a1 1 0 0 0-1-1V6.739l.686-.275a.5.5 0 0 0 .025-.917z"/>
              <path d="M4.176 9.032a.5.5 0 0 0-.656.327l-.5 1.7a.5.5 0 0 0 .294.605l4.5 1.8a.5.5 0 0 0 .372 0l4.5-1.8a.5.5 0 0 0 .294-.605l-.5-1.7a.5.5 0 0 0-.656-.327L8 10.466z"/>
            </svg>
          </div>
          <div class="stat-meta">
            <div class="stat-val">1,500+</div>
            <div class="stat-lbl">Sinh viên & NCS Khoa</div>
          </div>
        </div>
      </div>

      <!-- Quick Navigation Surface Card -->
      <div class="surface-card">
        <div class="surface-card-header">
          <div>
            <h3 class="surface-card-title">Lối tắt quản lý các trang công khai</h3>
            <p class="surface-card-subtitle">Truy cập trực tiếp tới phân hệ nội dung tương ứng trên website người dùng.</p>
          </div>
          <span class="record-count-chip">6 phân hệ chính</span>
        </div>

        <div class="shortcut-grid">
          <div class="shortcut-tile">
            <div class="shortcut-tile-head">
              <span class="shortcut-tile-icon">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8.707 1.5a1 1 0 0 0-1.414 0L.646 8.146a.5.5 0 0 0 .708.708L8 2.207l6.646 6.647a.5.5 0 0 0 .708-.708L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293z"/><path d="m8 3.293 6 6V13.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 13.5V9.293z"/></svg>
              </span>
              <div class="shortcut-tile-title">Trang Chủ (Home Page)</div>
            </div>
            <p class="shortcut-tile-desc">Quản lý Slogan, Banner Hero, Box Tuyển sinh 2026, 4 Thẻ Đào tạo, Infographics, Ticker, Stats counter & Sliders.</p>
            <div class="shortcut-tile-foot">
              <button type="button" class="btn-secondary" onclick="document.querySelector('[data-nav=\\'homepageHero\\']')?.click()">
                <span>Mở quản lý</span>
                ${arrowOutline}
              </button>
            </div>
          </div>

          <div class="shortcut-tile">
            <div class="shortcut-tile-head">
              <span class="shortcut-tile-icon">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2"/></svg>
              </span>
              <div class="shortcut-tile-title">Trang Giới Thiệu (About Page)</div>
            </div>
            <p class="shortcut-tile-desc">Quản lý Văn bản giới thiệu tổng quan, 3 Thẻ Highlights, 8 Mốc Lịch sử Timeline, Sứ mệnh Tầm nhìn & Đối tác Quốc tế.</p>
            <div class="shortcut-tile-foot">
              <button type="button" class="btn-secondary" onclick="document.querySelector('[data-nav=\\'aboutOverview\\']')?.click()">
                <span>Mở quản lý</span>
                ${arrowOutline}
              </button>
            </div>
          </div>

          <div class="shortcut-tile">
            <div class="shortcut-tile-head">
              <span class="shortcut-tile-icon">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/></svg>
              </span>
              <div class="shortcut-tile-title">Trang Nhân Sự (Staff Directory)</div>
            </div>
            <p class="shortcut-tile-desc">Quản lý Danh sách Giảng viên, Thẻ Ban Lãnh đạo, Học hàm học vị, Hồ sơ cá nhân (Đề tài, Bài báo, Sách, Hướng dẫn).</p>
            <div class="shortcut-tile-foot">
              <button type="button" class="btn-secondary" onclick="document.querySelector('[data-nav=\\'lecturers\\']')?.click()">
                <span>Mở quản lý</span>
                ${arrowOutline}
              </button>
            </div>
          </div>

          <div class="shortcut-tile">
            <div class="shortcut-tile-head">
              <span class="shortcut-tile-icon">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5.5 0a.5.5 0 0 1 .5.5v4.604a1.1 1.1 0 0 1-.146.544L2.043 12.14A2.5 2.5 0 0 0 4.212 16h7.576a2.5 2.5 0 0 0 2.17-3.86l-3.812-6.492A1.1 1.1 0 0 1 10 5.104V.5a.5.5 0 0 1 .5-.5h-5Z"/></svg>
              </span>
              <div class="shortcut-tile-title">Trang Nghiên Cứu (Research Page)</div>
            </div>
            <p class="shortcut-tile-desc">Quản lý Hướng nghiên cứu chính, Đề tài NCKH các cấp, Danh mục Bài báo Citrus BibTeX, Phòng thí nghiệm CVIP.</p>
            <div class="shortcut-tile-foot">
              <button type="button" class="btn-secondary" onclick="document.querySelector('[data-nav=\\'researchProjects\\']')?.click()">
                <span>Mở quản lý</span>
                ${arrowOutline}
              </button>
            </div>
          </div>

          <div class="shortcut-tile">
            <div class="shortcut-tile-head">
              <span class="shortcut-tile-icon">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8.211 2.047a.5.5 0 0 0-.422 0l-7.5 3.5a.5.5 0 0 0 .025.917l7.5 3a.5.5 0 0 0 .372 0L14 7.14V13a1 1 0 0 0-1 1v2h3v-2a1 1 0 0 0-1-1V6.739l.686-.275a.5.5 0 0 0 .025-.917z"/><path d="M4.176 9.032a.5.5 0 0 0-.656.327l-.5 1.7a.5.5 0 0 0 .294.605l4.5 1.8a.5.5 0 0 0 .372 0l4.5-1.8a.5.5 0 0 0 .294-.605l-.5-1.7a.5.5 0 0 0-.656-.327L8 10.466z"/></svg>
              </span>
              <div class="shortcut-tile-title">Trang Đào Tạo Đại Học</div>
            </div>
            <p class="shortcut-tile-desc">Quản lý Ngành CNTT & AI, Phương thức xét tuyển, Lộ trình 3 khối kiến thức, Chuẩn đầu ra PLOs & FAQ.</p>
            <div class="shortcut-tile-foot">
              <button type="button" class="btn-secondary" onclick="document.querySelector('[data-nav=\\'undergradPrograms\\']')?.click()">
                <span>Mở quản lý</span>
                ${arrowOutline}
              </button>
            </div>
          </div>

          <div class="shortcut-tile">
            <div class="shortcut-tile-head">
              <span class="shortcut-tile-icon">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 1.783C7.015.936 5.587.81 4.287.94c-1.514.153-3.042.672-3.994 1.105A.5.5 0 0 0 0 2.5v11a.5.5 0 0 0 .707.455c.882-.4 2.303-.881 3.68-1.02 1.409-.142 2.59.087 3.223.877a.5.5 0 0 0 .78 0c.633-.79 1.814-1.019 3.222-.877 1.378.139 2.8.62 3.681 1.02A.5.5 0 0 0 16 13.5v-11a.5.5 0 0 0-.293-.455c-.952-.433-2.48-.952-3.994-1.105C10.413.809 8.985.936 8 1.783"/></svg>
              </span>
              <div class="shortcut-tile-title">Trang Sau Đại Học</div>
            </div>
            <p class="shortcut-tile-desc">Quản lý Thông báo Tuyển sinh Tiến sĩ/Thạc sĩ 2026, Danh sách Nghiên cứu sinh Tiến sĩ KHMT & Thống kê Chartsy.</p>
            <div class="shortcut-tile-foot">
              <button type="button" class="btn-secondary" onclick="document.querySelector('[data-nav=\\'postgradPhdStudents\\']')?.click()">
                <span>Mở quản lý</span>
                ${arrowOutline}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- System Status Summary Card -->
      <div class="surface-card">
        <div class="surface-card-header" style="margin-bottom: 10px;">
          <h3 class="surface-card-title">Trạng thái vận hành hệ thống</h3>
          <span class="badge-status success">Hệ thống đang hoạt động</span>
        </div>
        <p style="color: var(--text-muted); font-size: 14px; line-height: 1.6;">
          Hệ thống quản lý dữ liệu website Khoa Công nghệ thông tin — Trường Đại học Trà Vinh. Người quản trị có thể cập nhật danh mục bài viết, nhân sự, nghiên cứu và thông tin đào tạo hiển thị trực tiếp trên cổng thông tin công khai.
        </p>
      </div>
    </div>
  `;
}
