/**
 * Migration module & CLI: Thêm cột `link_chi_tiet` vào bảng `nhan_vien`
 * và đồng bộ 24 link chi tiết giảng viên từ CET -> TMS TVU.
 *
 * - Khi import (auto-startup): chỉ thêm cột và nạp 24 link nếu cột chưa tồn tại
 *   (tránh ghi đè chỉnh sửa của Admin sau này).
 * - Khi chạy trực tiếp CLI: `node backend/src/database/migrations/migrate_staff_detail_links.js`
 *   sẽ đảm bảo cột tồn tại và cập nhật lại toàn bộ 24 link.
 */
import path from 'path';
import { fileURLToPath } from 'url';

export const CET_STAFF_LINKS = [
  // Ban Lãnh đạo Khoa (5)
  { name: 'Nguyễn Nhứt Lam',        email: 'lamnn@tvu.edu.vn',          url: 'https://tms.tvu.edu.vn/Info?id=lamnn' },
  { name: 'Thạch Kọng Saoane',      email: 'oane@tvu.edu.vn',           url: 'https://tms.tvu.edu.vn/Info?id=oane' },
  { name: 'Nguyễn Trần Diễm Hạnh',  email: 'diemhanh_tvu@tvu.edu.vn',   url: 'https://tms.tvu.edu.vn/Info?id=diemhanh_tvu' },
  { name: 'Nguyễn Bá Nhiệm',        email: 'nhiemnb@tvu.edu.vn',        url: 'https://tms.tvu.edu.vn/Info?id=nhiemnb' },
  { name: 'Lê Phong Dũ',            email: 'lpdu@tvu.edu.vn',           url: 'https://tms.tvu.edu.vn/Info?id=lpdu' },
  // Giảng viên (19)
  { name: 'Đoàn Phước Miền',        email: 'phuocmien@tvu.edu.vn',      url: 'https://tms.tvu.edu.vn/Info?id=phuocmien' },
  { name: 'Võ Thành C',             email: 'vothanhc@tvu.edu.vn',       url: 'https://tms.tvu.edu.vn/Info?id=vothanhc' },
  { name: 'Trịnh Quốc Việt',        email: 'tqviettv@tvu.edu.vn',       url: 'https://tms.tvu.edu.vn/Info?id=tqviettv' },
  { name: 'Trần Văn Nam',           email: 'namtv@tvu.edu.vn',          url: 'https://tms.tvu.edu.vn/Info?id=namtv' },
  { name: 'Trầm Hoàng Nam',         email: 'tramhoangnam@tvu.edu.vn',   url: 'https://tms.tvu.edu.vn/Info?id=tramhoangnam' },
  { name: 'Phan Thị Phương Nam',    email: 'ptpnam@tvu.edu.vn',         url: 'https://tms.tvu.edu.vn/Info?id=ptpnam' },
  { name: 'Phạm Thị Trúc Mai',      email: 'pttmai@tvu.edu.vn',         url: 'https://tms.tvu.edu.vn/Info?id=pttmai' },
  { name: 'Phạm Minh Đương',        email: 'duongminh@tvu.edu.vn',      url: 'https://tms.tvu.edu.vn/Info?id=duongminh' },
  { name: 'Nguyễn Thừa Phát Tài',   email: 'phattai@tvu.edu.vn',        url: 'https://tms.tvu.edu.vn/Info?id=phattai' },
  { name: 'Nguyễn Ngọc Đan Thanh',  email: 'ngocdanthanhdt@tvu.edu.vn', url: 'https://tms.tvu.edu.vn/Info?id=ngocdanthanhdt' },
  { name: 'Nguyễn Mộng Hiền',       email: 'hientvu@tvu.edu.vn',        url: 'https://tms.tvu.edu.vn/Info?id=hientvu' },
  { name: 'Nguyễn Khắc Quốc',       email: 'nkquoc@tvu.edu.vn',         url: 'https://tms.tvu.edu.vn/Info?id=nkquoc' },
  { name: 'Nguyễn Hoàng Duy Thiện', email: 'thiennhd@tvu.edu.vn',       url: 'https://tms.tvu.edu.vn/Info?id=thiennhd' },
  { name: 'Ngô Thanh Huy',          email: 'huyngocntt@tvu.edu.vn',     url: 'https://tms.tvu.edu.vn/Info?id=huyngocntt' },
  { name: 'Lê Minh Tự',             email: 'lmtu@tvu.edu.vn',           url: 'https://tms.tvu.edu.vn/Info?id=lmtu' },
  { name: 'Khấu Văn Nhựt',          email: 'nhutkhau@tvu.edu.vn',       url: 'https://tms.tvu.edu.vn/Info?id=nhutkhau' },
  { name: 'Huỳnh Văn Thanh',        email: 'hvthanh@tvu.edu.vn',        url: 'https://tms.tvu.edu.vn/Info?id=hvthanh' },
  { name: 'Hà Thị Thúy Vi',         email: 'hattvi201084@tvu.edu.vn',   url: 'https://tms.tvu.edu.vn/Info?id=hattvi201084' },
  { name: 'Dương Ngọc Vân Khanh',   email: 'vankhanh@tvu.edu.vn',       url: 'https://tms.tvu.edu.vn/Info?id=vankhanh' }
];

export async function ensureStaffDetailLinks(connOrPool, { forceUpdate = false } = {}) {
  const [cols] = await connOrPool.query(
    `SELECT COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'nhan_vien'
       AND COLUMN_NAME = 'link_chi_tiet'`
  );

  let columnJustAdded = false;
  if (cols.length === 0) {
    const [lvCols] = await connOrPool.query(
      `SELECT COLUMN_NAME
       FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'nhan_vien'
         AND COLUMN_NAME = 'linh_vuc_nghien_cuu'`
    );
    const afterClause = lvCols.length > 0 ? 'AFTER `linh_vuc_nghien_cuu`' : '';
    await connOrPool.query(
      `ALTER TABLE \`nhan_vien\`
       ADD COLUMN \`link_chi_tiet\` VARCHAR(500) DEFAULT NULL
       COMMENT 'URL trang chi tiết giảng viên (TMS/CET)' ${afterClause}`
    );
    columnJustAdded = true;
    console.log('✅ Đã tự động thêm cột link_chi_tiet vào bảng nhan_vien.');
  }

  if (!columnJustAdded && !forceUpdate) {
    return { columnJustAdded: false, updatedCount: 0, unmatched: [] };
  }

  let updatedCount = 0;
  const unmatched = [];

  for (const entry of CET_STAFF_LINKS) {
    const [result] = await connOrPool.query(
      `UPDATE \`nhan_vien\`
       SET \`link_chi_tiet\` = ?
       WHERE LOWER(TRIM(COALESCE(\`email\`, ''))) = LOWER(?)
          OR LOWER(\`ho_ten\`) LIKE LOWER(?)`,
      [entry.url, entry.email, `%${entry.name}%`]
    );
    if (result.affectedRows > 0) {
      updatedCount += result.affectedRows;
    } else {
      unmatched.push(entry.name);
    }
  }

  console.log(`✅ Đã đồng bộ link_chi_tiet CET -> TMS cho ${updatedCount} bản ghi giảng viên.`);
  return { columnJustAdded, updatedCount, unmatched };
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  (async () => {
    const { default: pool } = await import('../index.js');
    const conn = await pool.getConnection();
    try {
      const result = await ensureStaffDetailLinks(conn, { forceUpdate: true });
      const [rows] = await conn.query(
        'SELECT id, nhom_id, ho_ten, email, link_chi_tiet FROM nhan_vien ORDER BY nhom_id ASC, thu_tu_trong_nhom ASC, id ASC'
      );
      const linked = rows.filter(r => r.link_chi_tiet);
      console.log(`📊 Tổng nhân sự đã có link chi tiết: ${linked.length}/${rows.length}`);
      if (result.unmatched.length > 0) {
        console.warn('⚠️ Không tìm thấy trong DB:', result.unmatched.join(', '));
      }
    } finally {
      conn.release();
      await pool.end();
    }
  })().catch((err) => {
    console.error('❌ Migration thất bại:', err.message);
    process.exit(1);
  });
}
