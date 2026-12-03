/**
 * src/constants/index.js
 * Global application constants.
 * TABLE_MAP: Whitelist mapping of frontend entity keys → MySQL table names.
 * Centralizing here prevents SQL injection and makes it easy to add new entities.
 */

export const TABLE_MAP = {
  // ── Nhân sự ─────────────────────────────────────────────────────────────────
  staff:             'nhan_vien',
  staffGroups:       'nhom_nhan_su',
  staffProfiles:     'trang_ca_nhan',
  staffResearch:     'nhan_vien_de_tai_nckh',
  staffPapers:       'nhan_vien_bai_bao_khoa_hoc',
  staffProjects:     'nhan_vien_du_an',
  staffBooks:        'nhan_vien_sach_giao_trinh',
  staffSupervisions: 'nhan_vien_huong_dan_nckh',

  // ── Trang chủ ────────────────────────────────────────────────────────────────
  homepageHero:       'trang_chu_hero',
  sliders:            'slider_trang_chu',
  homepageAdmissions: 'thong_tin_tuyen_sinh',
  homepagePrograms:   'trang_chu_chuong_trinh_noi_bat',
  infographics:       'infographic_items',
  homepageEvents:     'thong_tin_su_kien_tieu_diem',
  stats:              'thong_ke_noi_bat',
  students:           'sinh_vien_tieu_bieu',
  alumni:             'cuu_sinh_vien_tieu_bieu',
  homepageGallery:    'gallery_hoat_dong_trang_chu',

  // ── Giới thiệu ───────────────────────────────────────────────────────────────
  aboutOverview:    'gioi_thieu_tong_quan',
  aboutHighlights:  'gioi_thieu_highlights',
  timeline:         'lich_su_hinh_thanh',
  aboutMission:     'su_menh_tam_nhin',
  partners:         'doi_tac_hop_tac_quoc_te',
  aboutDeansContact:'gioi_thieu_lien_he_ban_giam_khoa',
  aboutUnitContact: 'lien_he_don_vi',

  // ── Nghiên cứu ───────────────────────────────────────────────────────────────
  researchDirections:  'huong_nghien_cuu',
  researchProjects:    'de_tai_nghien_cuu',
  researchPublications:'cong_bo_khoa_hoc',
  researchLabs:        'phong_thi_nghiem',
  researchContacts:    'lien_he_nghien_cuu',

  // ── Đào tạo Đại học ──────────────────────────────────────────────────────────
  undergradPrograms:  'chuong_trinh_dao_tao_dai_hoc',
  undergradMethods:   'phuong_thuc_tuyen_sinh',
  undergradCurriculum:'cau_truc_khoi_kien_thuc',
  undergradPlos:      'chuan_dau_ra_plo',
  undergradCareers:   'co_hoi_nghe_nghiep',
  undergradCourses:   'hoc_phan_cong_nghe_cot_loi',
  undergradStudentStats: 'thong_ke_sinh_vien_dai_hoc',
  undergradFaqs:      'faq_dai_hoc',

  // ── Sau Đại học ──────────────────────────────────────────────────────────────
  postgradNotices:    'tuyen_sinh_sau_dai_hoc_thong_bao',
  postgradPhdStudents:'danh_sach_nghien_cuu_sinh',
  postgradStats:      'thong_ke_sau_dai_hoc_chartsy',
  postgradActivities: 'hoat_dong_sau_dai_hoc',

  // ── Tin tức & Gallery ────────────────────────────────────────────────────────
  news:    'tin_tuc',
  gallery: 'gallery',

  // ── Quản trị (PRIVATE — tuyệt đối không công khai qua /api/v1/public) ────────
  adminAccounts: 'tai_khoan_admin_google',
  lecturerAccounts: 'tai_khoan_nhan_vien'
};

/**
 * Entities restricted strictly to authenticated Admin endpoints (NEVER exposed on /api/v1/public).
 */
export const PRIVATE_ENTITIES = new Set([
  'adminAccounts',
  'lecturerAccounts'
]);

/**
 * Entities that only SUPER_ADMIN can manage (RBAC enforcement).
 */
export const SUPER_ADMIN_ONLY_ENTITIES = new Set([
  'adminAccounts'
]);

/**
 * Tiered Cache TTL (in seconds) by data volatility (Chuyên đề 2 — TTL theo độ tươi dữ liệu):
 *  - 300s (5 min): rarely changing structural / static config & curriculum data
 *  - 120s (2 min): directory, research, showcase & gallery listings
 *  -  45s        : frequently updated news & featured events
 */
export const PUBLIC_CACHE_TTL_MAP = {
  // Static / slow-changing structural content (5 min)
  homepageHero: 300,
  homepageAdmissions: 300,
  homepagePrograms: 300,
  aboutOverview: 300,
  aboutHighlights: 300,
  timeline: 300,
  aboutMission: 300,
  partners: 300,
  aboutDeansContact: 300,
  aboutUnitContact: 300,
  undergradPrograms: 300,
  undergradMethods: 300,
  undergradCurriculum: 300,
  undergradPlos: 300,
  undergradCareers: 300,
  undergradCourses: 300,
  undergradStudentStats: 300,
  undergradFaqs: 300,

  // Medium-volatility listings (2 min)
  staff: 120,
  staffGroups: 120,
  staffProfiles: 120,
  staffResearch: 120,
  staffPapers: 120,
  staffProjects: 120,
  staffBooks: 120,
  staffSupervisions: 120,
  sliders: 120,
  infographics: 120,
  stats: 120,
  students: 120,
  alumni: 120,
  homepageGallery: 120,
  researchDirections: 120,
  researchProjects: 120,
  researchPublications: 120,
  researchLabs: 120,
  researchContacts: 120,
  postgradNotices: 120,
  postgradPhdStudents: 120,
  postgradStats: 120,
  postgradActivities: 120,
  gallery: 120,

  // High-freshness feeds (45 sec)
  news: 45,
  homepageEvents: 45
};

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_ERROR: 500
};
