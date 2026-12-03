/**
 * ==========================================================================
 * ADMIN CATEGORIZED SIDEBAR COMPONENT — WARM BOTANICAL TEAL & CREAM
 * ==========================================================================
 * Renders structured sidebar categories matching all public TVU FIT modules.
 * Uses consistent Filled SVG icons (Bootstrap Icons style) for navigation.
 */

export const ADMIN_NAV_CATEGORIES = [
  {
    id: 'overview',
    title: 'TỔNG QUAN',
    items: [
      { key: 'dashboard', label: 'Bảng điều khiển Overview' }
    ]
  },
  {
    id: 'staff_module',
    title: 'NHÂN SỰ & GIẢNG VIÊN',
    items: [
      { key: 'deans', label: 'Ban Lãnh đạo Khoa' },
      { key: 'lecturers', label: 'Giảng viên & Trợ giảng' },
      { key: 'visitingLecturers', label: 'Giảng viên Thỉnh giảng' },
      { key: 'lecturerAccounts', label: 'Tài khoản Giảng viên' },
      { key: 'staffGroups', label: 'Nhóm Nhân sự' },
      { key: 'staffProfiles', label: 'Trang cá nhân chi tiết' },
      { key: 'staffResearch', label: 'Đề tài NCKH Cá nhân' },
      { key: 'staffPapers', label: 'Bài báo Khoa học Cá nhân' },
      { key: 'staffProjects', label: 'Dự án & Chuyển giao' },
      { key: 'staffBooks', label: 'Sách & Giáo trình' },
      { key: 'staffSupervisions', label: 'Hướng dẫn NCKH' }
    ]
  },
  {
    id: 'homepage_module',
    title: 'NỘI DUNG TRANG CHỦ',
    items: [
      { key: 'homepageHero', label: 'Banner Hero & Slogan' },
      { key: 'sliders', label: 'Carousel Slider Banners' },
      { key: 'homepageAdmissions', label: 'Box Tuyển sinh 2026' },
      { key: 'homepagePrograms', label: 'CTĐ nổi bật Trang chủ' },
      { key: 'infographics', label: 'Infographic A4 Items' },
      { key: 'homepageEvents', label: 'Ticker Sự kiện Tiêu điểm' },
      { key: 'stats', label: 'Số liệu Thống kê Counter' },
      { key: 'students', label: 'Sinh viên & Đội nhóm' },
      { key: 'alumni', label: 'Cựu sinh viên Tiêu biểu' },
      { key: 'homepageGallery', label: 'Slide Ảnh Hoạt động' }
    ]
  },
  {
    id: 'about_module',
    title: 'NỘI DUNG GIỚI THIỆU',
    items: [
      { key: 'aboutOverview', label: 'Tổng quan Khoa FIT' },
      { key: 'aboutHighlights', label: '3 Thẻ Highlight' },
      { key: 'timeline', label: '8 Mốc Lịch sử (Timeline)' },
      { key: 'aboutMission', label: 'Sứ mệnh & Tầm nhìn 2030' },
      { key: 'partners', label: 'Đối tác Hợp tác Quốc tế' },
      { key: 'aboutDeansContact', label: 'Liên hệ Ban Giám Khoa' },
      { key: 'aboutUnitContact', label: 'Thông tin Địa chỉ Đơn vị' }
    ]
  },
  {
    id: 'research_module',
    title: 'NGHIÊN CỨU KHOA HỌC',
    items: [
      { key: 'researchDirections', label: 'Hướng Nghiên cứu chính' },
      { key: 'researchProjects', label: 'Đề tài NCKH các cấp' },
      { key: 'researchPublications', label: 'Công bố Citrus BibTeX' },
      { key: 'researchLabs', label: 'Phòng Thí nghiệm CVIP' },
      { key: 'researchContacts', label: 'Đầu mối Liên hệ NC' }
    ]
  },
  {
    id: 'undergrad_module',
    title: 'ĐÀO TẠO ĐẠI HỌC',
    items: [
      { key: 'undergradPrograms', label: 'Ngành Đào tạo CNTT & AI' },
      { key: 'undergradMethods', label: 'Phương thức & Tổ hợp môn' },
      { key: 'undergradCurriculum', label: 'Lộ trình 3 Khối kiến thức' },
      { key: 'undergradPlos', label: 'Chuẩn đầu ra PLOs' },
      { key: 'undergradCareers', label: 'Vị trí việc làm & Nơi làm' },
      { key: 'undergradStudentStats', label: 'Thống kê SV theo Khóa' },
      { key: 'undergradCourses', label: 'Học phần Công nghệ cốt lõi' },
      { key: 'undergradFaqs', label: 'FAQ Câu hỏi thường gặp' }
    ]
  },
  {
    id: 'postgrad_module',
    title: 'ĐÀO TẠO SAU ĐẠI HỌC',
    items: [
      { key: 'postgradNotices', label: 'Thông báo Tuyển sinh Sau ĐH' },
      { key: 'postgradPhdStudents', label: 'Danh sách Nghiên cứu sinh' },
      { key: 'postgradStats', label: 'Thống kê Chartsy HV&NCS' }
    ]
  },
  {
    id: 'media_module',
    title: 'TIN TỨC & TRUYỀN THÔNG',
    items: [
      { key: 'news', label: 'Bài đăng Tin tức & Timeline' },
      { key: 'gallery', label: 'Thư viện ảnh chung Gallery' }
    ]
  },
  {
    id: 'system_module',
    title: 'HỆ THỐNG & QUẢN TRỊ',
    items: [
      { key: 'adminAccounts', label: 'Tài khoản Quản trị' },
      { key: 'apiMonitor', label: 'Trạng thái Hệ thống' },
      { key: 'userGuide', label: 'Hướng dẫn sử dụng' }
    ]
  }
];

import { AdminAuthService } from '../services/adminAuthService.js';

function getInitials(name = 'AD') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Generates consistent Filled SVG navigation icons (Bootstrap Icons style)
 */
function getNavIcon(key) {
  const base = '<svg class="sidebar-icon" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">';

  let paths = '';
  switch (key) {
    case 'dashboard':
      paths = '<path d="M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5zm8 0A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5zm-8 8A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5zm8 0A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5z"/>';
      break;
    case 'staff':
    case 'deans':
    case 'lecturers':
    case 'visitingLecturers':
    case 'students':
    case 'partners':
      paths = '<path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/>';
      break;
    case 'staffGroups':
      paths = '<path d="M9.828 3h3.982a2 2 0 0 1 1.992 2.181l-.637 7A2 2 0 0 1 13.174 14H2.825a2 2 0 0 1-1.991-1.819l-.637-7a2 2 0 0 1 .342-1.31L.5 3a2 2 0 0 1 2-2h3.672a2 2 0 0 1 1.414.586l.828.828A2 2 0 0 0 9.828 3"/>';
      break;
    case 'staffProfiles':
    case 'undergradCurriculum':
      paths = '<path d="M4 0h5.293A1 1 0 0 1 10 .293L13.707 4a1 1 0 0 1 .293.707V14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2m5.5 1.5v2a1 1 0 0 0 1 1h2zM4.5 8a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1zm0 2.5a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1zm0 2.5a.5.5 0 0 0 0 1h4a.5.5 0 0 0 0-1z"/>';
      break;
    case 'staffResearch':
    case 'researchProjects':
    case 'researchDirections':
      paths = '<path d="M5.5 0a.5.5 0 0 1 .5.5v4.604a1.1 1.1 0 0 1-.146.544L2.043 12.14A2.5 2.5 0 0 0 4.212 16h7.576a2.5 2.5 0 0 0 2.17-3.86l-3.812-6.492A1.1 1.1 0 0 1 10 5.104V.5a.5.5 0 0 1 .5-.5h-5Z"/>';
      break;
    case 'staffPapers':
    case 'researchPublications':
    case 'staffBooks':
    case 'undergradCourses':
      paths = '<path d="M8 1.783C7.015.936 5.587.81 4.287.94c-1.514.153-3.042.672-3.994 1.105A.5.5 0 0 0 0 2.5v11a.5.5 0 0 0 .707.455c.882-.4 2.303-.881 3.68-1.02 1.409-.142 2.59.087 3.223.877a.5.5 0 0 0 .78 0c.633-.79 1.814-1.019 3.222-.877 1.378.139 2.8.62 3.681 1.02A.5.5 0 0 0 16 13.5v-11a.5.5 0 0 0-.293-.455c-.952-.433-2.48-.952-3.994-1.105C10.413.809 8.985.936 8 1.783"/>';
      break;
    case 'staffProjects':
    case 'undergradPlos':
    case 'aboutMission':
      paths = '<path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0m-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"/>';
      break;
    case 'staffSupervisions':
    case 'homepageAdmissions':
    case 'undergradPrograms':
    case 'postgradPhdStudents':
      paths = '<path d="M8.211 2.047a.5.5 0 0 0-.422 0l-7.5 3.5a.5.5 0 0 0 .025.917l7.5 3a.5.5 0 0 0 .372 0L14 7.14V13a1 1 0 0 0-1 1v2h3v-2a1 1 0 0 0-1-1V6.739l.686-.275a.5.5 0 0 0 .025-.917z"/><path d="M4.176 9.032a.5.5 0 0 0-.656.327l-.5 1.7a.5.5 0 0 0 .294.605l4.5 1.8a.5.5 0 0 0 .372 0l4.5-1.8a.5.5 0 0 0 .294-.605l-.5-1.7a.5.5 0 0 0-.656-.327L8 10.466z"/>';
      break;
    case 'homepageHero':
    case 'sliders':
    case 'homepageGallery':
    case 'gallery':
      paths = '<path d="M.002 3a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-12a2 2 0 0 1-2-2zm1 9v1a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5l-3.777-1.947a.5.5 0 0 0-.577.093l-3.71 3.71-2.66-1.772a.5.5 0 0 0-.63.062zm5-6.5a1.5 1.5 0 1 0-3 0 1.5 1.5 0 0 0 3 0"/>';
      break;
    case 'homepagePrograms':
    case 'alumni':
    case 'aboutHighlights':
      paths = '<path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z"/>';
      break;
    case 'infographics':
    case 'stats':
    case 'postgradStats':
    case 'undergradStudentStats':
      paths = '<path d="M1 11a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1zm5-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1zm5-5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1z"/>';
      break;
    case 'homepageEvents':
    case 'postgradNotices':
      paths = '<path d="M8 16a2 2 0 0 0 2-2H6a2 2 0 0 0 2 2m.995-14.901a1 1 0 1 0-1.99 0A5 5 0 0 0 3 6c0 1.098-.5 6-2 7h14c-1.5-1-2-5.902-2-7 0-2.42-1.72-4.44-4.005-4.901"/>';
      break;
    case 'aboutOverview':
      paths = '<path d="M4 2.5a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 .5.5v11a.5.5 0 0 1-.5.5h-7a.5.5 0 0 1-.5-.5zM2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"/>';
      break;
    case 'timeline':
      paths = '<path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71z"/>';
      break;
    case 'aboutDeansContact':
    case 'aboutUnitContact':
    case 'researchContacts':
      paths = '<path d="M8 16s6-5.686 6-10A6 6 0 0 0 2 6c0 4.314 6 10 6 10m0-7a3 3 0 1 1 0-6 3 3 0 0 1 0 6"/>';
      break;
    case 'researchLabs':
      paths = '<path d="M1.5 2A1.5 1.5 0 0 0 0 3.5v7A1.5 1.5 0 0 0 1.5 12H6v1.5H3.5a.5.5 0 0 0 0 1h9a.5.5 0 0 0 0-1H10V12h4.5a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 14.5 2z"/>';
      break;
    case 'undergradMethods':
      paths = '<path d="M7.765 1.559a.5.5 0 0 1 .47 0l7.5 4a.5.5 0 0 1 0 .882l-7.5 4a.5.5 0 0 1-.47 0l-7.5-4a.5.5 0 0 1 0-.882z"/><path d="m2.125 8.567-1.86.992a.5.5 0 0 0 0 .882l7.5 4a.5.5 0 0 0 .47 0l7.5-4a.5.5 0 0 0 0-.882l-1.86-.992-5.17 2.756a1.5 1.5 0 0 1-1.41 0z"/>';
      break;
    case 'undergradCareers':
      paths = '<path d="M6.5 1A1.5 1.5 0 0 0 5 2.5V3H1.5A1.5 1.5 0 0 0 0 4.5v1.384l7.614 2.03a1.5 1.5 0 0 0 .772 0L16 5.884V4.5A1.5 1.5 0 0 0 14.5 3H11v-.5A1.5 1.5 0 0 0 9.5 1zm0 1h3a.5.5 0 0 1 .5.5V3H6v-.5a.5.5 0 0 1 .5-.5"/><path d="M0 12.5A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5V6.85L8.129 8.947a.5.5 0 0 1-.258 0L0 6.85z"/>';
      break;
    case 'news':
      paths = '<path d="M0 2.5A1.5 1.5 0 0 1 1.5 1h11A1.5 1.5 0 0 1 14 2.5v10.528c0 .3-.05.654-.238.972h.738a.5.5 0 0 0 .5-.5v-9a.5.5 0 0 1 1 0v9a1.5 1.5 0 0 1-1.5 1.5H1.497A1.497 1.497 0 0 1 0 13.5zM2 4v3h5V4zm0 4v1h5V8zm0 2v1h5v-1zm0 2v1h5v-1zm6-8v9h4V4z"/>';
      break;
    case 'adminAccounts':
    case 'lecturerAccounts':
      paths = '<path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2m3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2"/>';
      break;
    case 'apiMonitor':
      paths = '<path fill-rule="evenodd" d="M6 2a.5.5 0 0 1 .47.33L10 12.036l1.53-4.208A.5.5 0 0 1 12 7.5h3.5a.5.5 0 0 1 0 1h-3.15l-1.88 5.17a.5.5 0 0 1-.94 0L6 3.964 4.47 8.171A.5.5 0 0 1 4 8.5H.5a.5.5 0 0 1 0-1h3.15l1.88-5.17A.5.5 0 0 1 6 2"/>';
      break;
    case 'undergradFaqs':
    case 'userGuide':
      paths = '<path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0M5.496 6.033h.825c.138 0 .248-.113.266-.25.09-.656.54-1.134 1.342-1.134.686 0 1.314.343 1.314 1.168 0 .635-.374.927-.965 1.371-.673.489-1.206 1.06-1.168 1.987l.003.217a.25.25 0 0 0 .25.246h.811a.25.25 0 0 0 .25-.25v-.105c0-.718.273-.927 1.01-1.486.609-.463 1.244-.977 1.244-2.056 0-1.511-1.276-2.241-2.673-2.241-1.267 0-2.655.59-2.75 2.286a.237.237 0 0 0 .241.247m2.325 6.443c.61 0 1.029-.394 1.029-.927 0-.552-.42-.94-1.029-.94-.584 0-1.009.388-1.009.94 0 .533.425.927 1.01.927z"/>';
      break;
    default:
      paths = '<path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2"/>';
  }

  return base + paths + '</svg>';
}

export function renderAdminSidebar(activeKey = 'dashboard') {
  const container = document.getElementById('adminSidebar');
  if (!container) return;

  let html = `
    <div class="sidebar-header">
      <img src="../assets/images/sit.jpg" alt="Logo" class="sidebar-logo" onerror="this.onerror=null; this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><circle cx=%2250%22 cy=%2250%22 r=%2245%22 fill=%22%23dcf1ec%22 stroke=%22%2312665a%22 stroke-width=%225%22/><text x=%2250%25%22 y=%2256%25%22 font-family=%22sans-serif%22 font-size=%2224%22 font-weight=%22bold%22 text-anchor=%22middle%22 fill=%22%230b4239%22>SIT</text></svg>'">
      <div>
        <div class="sidebar-brand-title">KHOA CNTT TVU</div>
        <div class="sidebar-brand-sub">Cổng Quản Trị SIT</div>
      </div>
      <button type="button" class="sidebar-close-btn" id="sidebarCloseBtn" aria-label="Đóng thanh điều hướng">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>
    <nav class="sidebar-nav">
  `;

  ADMIN_NAV_CATEGORIES.forEach(cat => {
    html += `
      <div class="nav-category-group">
        <div class="nav-category-title">${cat.title}</div>
    `;
    cat.items.forEach(item => {
      const isActive = item.key === activeKey ? 'active' : '';
      html += `
        <a class="nav-menu-item ${isActive}" data-nav="${item.key}">
          <span class="nav-item-icon">${getNavIcon(item.key)}</span>
          <span>${item.label}</span>
        </a>
      `;
    });
    html += `</div>`;
  });

  html += `</nav>`;

  if (AdminAuthService.isLoggedIn()) {
    const user = AdminAuthService.getCurrentUser();
    const initials = getInitials(user.ho_ten);
    html += `
      <div class="sidebar-profile-card">
        <div class="sidebar-profile-avatar-wrap">
          <span>${initials}</span>
          ${user.avatar_url ? `<img src="${user.avatar_url}" alt="${user.ho_ten}" class="sidebar-profile-avatar" style="position:absolute;inset:0;" onerror="this.style.display='none'">` : ''}
        </div>
        <div class="sidebar-profile-info">
          <div class="sidebar-profile-name">${user.ho_ten}</div>
          <div class="sidebar-profile-role">${user.quyen_han}</div>
        </div>
        <button type="button" class="sidebar-logout-btn" id="sidebarLogoutBtn" title="Đăng xuất" aria-label="Đăng xuất">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
        </button>
      </div>
    `;
  }

  container.innerHTML = html;

  const activeItem = container.querySelector('.nav-menu-item.active');
  if (activeItem) {
    activeItem.scrollIntoView({ block: 'center', behavior: 'auto' });
  }
}
