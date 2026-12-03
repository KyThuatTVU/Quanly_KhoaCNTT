/**
 * User Guide Panel Module — Warm Botanical Teal & Cream (60-30-10)
 * Extracted from AdminApp.renderUserGuidePanel()
 */

export function renderUserGuidePanel(container, app) {
  container.innerHTML = `
    <div class="user-guide-panel page-stack" style="max-width: 960px; margin: 0 auto;">
      <!-- Welcome Hero Card (Flat Deep Botanical Teal + Subtle Polka Pattern) -->
      <div class="guide-hero-card">
        <div class="guide-hero-icon">
          <svg width="26" height="26" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M8 1.783C7.015.936 5.587.81 4.287.94c-1.514.153-3.042.672-3.994 1.105A.5.5 0 0 0 0 2.5v11a.5.5 0 0 0 .707.455c.882-.4 2.303-.881 3.68-1.02 1.409-.142 2.59.087 3.223.877a.5.5 0 0 0 .78 0c.633-.79 1.814-1.019 3.222-.877 1.378.139 2.8.62 3.681 1.02A.5.5 0 0 0 16 13.5v-11a.5.5 0 0 0-.293-.455c-.952-.433-2.48-.952-3.994-1.105C10.413.809 8.985.936 8 1.783"/>
          </svg>
        </div>
        <div>
          <h3 style="font-size: 20px; font-weight: 700; margin-bottom: 6px; letter-spacing: -0.01em;">Cổng hướng dẫn vận hành hệ thống</h3>
          <p style="font-size: 14px; color: rgba(255,255,255,0.84); line-height: 1.55;">
            Tài liệu hướng dẫn quản trị Cổng thông tin SIT Portal giúp ban biên tập cập nhật nhanh nhân sự, tin tức, đào tạo và nghiên cứu khoa học Khoa CNTT TVU.
          </p>
        </div>
      </div>

      <!-- Guide Sections -->
      <div class="page-stack" style="gap: 14px;">
        <details class="guide-accordion" open>
          <summary>
            <span>1. Hướng dẫn Quản lý Nhân sự & Giảng viên</span>
            <span class="record-count-chip">Mở / Thu gọn</span>
          </summary>
          <div class="guide-accordion-body">
            <p>Hệ thống quản lý giảng viên bao gồm 2 phần chính: <strong>Hồ sơ Cán bộ cơ bản</strong> (trong mục <em>Giảng viên & Trợ giảng</em>) và <strong>Trang cá nhân chi tiết</strong> (trong mục <em>Trang cá nhân chi tiết</em>).</p>

            <div class="guide-callout">
              <strong>Các bước thêm giảng viên mới chuẩn chỉ:</strong>
              <ol style="margin-left: 20px; margin-top: 6px; display: flex; flex-direction: column; gap: 4px;">
                <li>Bước 1: Vào mục <strong>Giảng viên & Trợ giảng</strong> → Chọn <strong>Thêm mới</strong> để nhập họ tên, chức vụ, học vị, email và tải ảnh đại diện.</li>
                <li>Bước 2: Vào mục <strong>Nhóm Nhân sự</strong> → Kiểm tra thứ tự hiển thị của từng nhóm cán bộ.</li>
                <li>Bước 3: Vào mục <strong>Trang cá nhân chi tiết</strong> → Cập nhật các liên kết học thuật (Google Scholar, ORCID, Github, Lĩnh vực nghiên cứu).</li>
              </ol>
            </div>

            <div class="guide-callout tone-amber">
              <strong>Mẹo ẩn/hiện danh mục ở trang cá nhân:</strong><br>
              Trong biểu mẫu sửa <em>Trang cá nhân chi tiết</em>, bạn có thể tích chọn ẩn các phần Đề tài NCKH, Dự án, Bài báo, Sách hoặc Hướng dẫn sinh viên khi giảng viên chưa có dữ liệu tương ứng.
            </div>
          </div>
        </details>

        <details class="guide-accordion">
          <summary>
            <span>2. Hướng dẫn Banner Trang chủ & Carousel Sliders</span>
            <span class="record-count-chip">Mở / Thu gọn</span>
          </summary>
          <div class="guide-accordion-body">
            <p>Nội dung trang chủ định vị bộ mặt của Khoa FIT. Bạn có thể quản lý Slogan lớn, Carousel Banner và các số liệu thống kê tại nhóm <strong>Nội dung Trang chủ</strong>.</p>
            <ul style="margin-left: 20px; display: flex; flex-direction: column; gap: 6px;">
              <li><strong>Slogan lớn (Banner Hero)</strong>: Chỉnh sửa tiêu đề chính và mô tả ngắn tại mục <em>Banner Hero & Slogan</em>.</li>
              <li><strong>Carousel Slider Banners</strong>: Nên dùng ảnh tỷ lệ rộng <strong>1920×800 px</strong>, dung lượng dưới <strong>500KB</strong> để tải nhanh.</li>
              <li><strong>Số liệu Thống kê Counter</strong>: Cập nhật các chỉ số sinh viên, đề tài, giảng viên tại mục <em>Số liệu Thống kê Counter</em>.</li>
            </ul>
          </div>
        </details>

        <details class="guide-accordion">
          <summary>
            <span>3. Hướng dẫn Nghiên cứu Khoa học & Đào tạo</span>
            <span class="record-count-chip">Mở / Thu gọn</span>
          </summary>
          <div class="guide-accordion-body">
            <ul style="margin-left: 20px; display: flex; flex-direction: column; gap: 8px;">
              <li><strong>Đề tài NCKH các cấp của Khoa</strong>: Nhập trong nhóm <em>Nghiên cứu Khoa học</em> cho các đề tài cấp Bộ, cấp Tỉnh hoặc cấp Trường.</li>
              <li><strong>Đề tài NCKH Cá nhân</strong>: Nhập trong nhóm <em>Nhân sự & Giảng viên</em> để hiển thị trên trang hồ sơ riêng của từng giảng viên.</li>
              <li><strong>Ngành Đào tạo & FAQ</strong>: Cập nhật mô tả ngành, phương thức xét tuyển và câu hỏi thường gặp trong nhóm <em>Đào tạo Đại học</em>.</li>
            </ul>
          </div>
        </details>

        <details class="guide-accordion">
          <summary>
            <span>4. Hướng dẫn Đăng tin tức & Hoạt động</span>
            <span class="record-count-chip">Mở / Thu gọn</span>
          </summary>
          <div class="guide-accordion-body">
            <p>Mục <strong>Tin tức & Truyền thông</strong> hỗ trợ đăng bài hoạt động, thông báo đào tạo và quản lý thư viện ảnh Gallery chung của Khoa FIT.</p>
            <div class="guide-callout">
              <strong>Lưu ý khi viết bài tin tức:</strong>
              <ul style="margin-left: 20px; margin-top: 6px; display: flex; flex-direction: column; gap: 4px;">
                <li><strong>Ảnh đại diện (Thumbnail)</strong>: Nên chọn ảnh ngang tỷ lệ 16:9 định dạng JPG/PNG/WEBP.</li>
                <li><strong>Nội dung bài viết</strong>: Hỗ trợ định dạng HTML cơ bản (<code>&lt;h3&gt;</code>, <code>&lt;p&gt;</code>, <code>&lt;ul&gt;</code>, <code>&lt;strong&gt;</code>).</li>
              </ul>
            </div>
          </div>
        </details>
      </div>

      <div style="text-align: center; font-size: 12.5px; color: var(--text-muted); padding-top: 8px;">
        Bản quyền © 2026 Khoa Công nghệ Thông tin — Trường Đại học Trà Vinh (SIT TVU).
      </div>
    </div>
  `;
}
