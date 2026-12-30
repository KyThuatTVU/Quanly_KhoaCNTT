/**
 * Script đồng bộ `linh_vuc_nghien_cuu` đúng theo trang CET
 * (https://cet.tvu.edu.vn/trang/khoa-cong-nghe-thong-tin)
 * cho cả 2 bảng `nhan_vien` và `trang_ca_nhan`.
 *
 * Chạy trên VPS / local:
 *   node backend/src/database/migrations/sync_cet_staff_research.js
 */
import path from 'path';
import { fileURLToPath } from 'url';

export const CET_STAFF_RESEARCH = [
  // Ban Lãnh đạo Khoa (5)
  {
    name: 'Nguyễn Nhứt Lam',
    email: 'lamnn@tvu.edu.vn',
    research: 'Graph neural network; Social network analysis; Deep learning for smart city; AI'
  },
  { name: 'Thạch Kọng Saoane',      email: 'oane@tvu.edu.vn',           research: null },
  { name: 'Nguyễn Trần Diễm Hạnh',  email: 'diemhanh_tvu@tvu.edu.vn',   research: null },
  { name: 'Nguyễn Bá Nhiệm',        email: 'nhiemnb@tvu.edu.vn',        research: null },
  {
    name: 'Lê Phong Dũ',
    email: 'lpdu@tvu.edu.vn',
    research: 'Điều khiển tắc nghẽn mạng, Mạng hướng nội dung, Mạng xã hội'
  },
  // Giảng viên (19)
  {
    name: 'Đoàn Phước Miền',
    email: 'phuocmien@tvu.edu.vn',
    research: 'Thị giác máy tính, xử lý ảnh'
  },
  { name: 'Võ Thành C',             email: 'vothanhc@tvu.edu.vn',       research: null },
  { name: 'Trịnh Quốc Việt',        email: 'tqviettv@tvu.edu.vn',       research: null },
  {
    name: 'Trần Văn Nam',
    email: 'namtv@tvu.edu.vn',
    research: 'Xử lý ngôn ngữ tự nhiên'
  },
  { name: 'Trầm Hoàng Nam',         email: 'tramhoangnam@tvu.edu.vn',   research: null },
  { name: 'Phan Thị Phương Nam',    email: 'ptpnam@tvu.edu.vn',         research: null },
  {
    name: 'Phạm Thị Trúc Mai',
    email: 'pttmai@tvu.edu.vn',
    research: 'Phát triển ứng dụng web mã nguồn mở, Hệ chuyên gia, Khai phá dữ liệu, Phân tích dữ liệu, Phân tích mạng xã hội'
  },
  {
    name: 'Phạm Minh Đương',
    email: 'duongminh@tvu.edu.vn',
    research: 'Công nghệ thông tin và ứng dụng'
  },
  {
    name: 'Nguyễn Thừa Phát Tài',
    email: 'phattai@tvu.edu.vn',
    research: 'Hệ thống thông tin'
  },
  { name: 'Nguyễn Ngọc Đan Thanh',  email: 'ngocdanthanhdt@tvu.edu.vn', research: null },
  {
    name: 'Nguyễn Mộng Hiền',
    email: 'hientvu@tvu.edu.vn',
    research: 'Thị giác máy tính; xử lý ảnh'
  },
  { name: 'Nguyễn Khắc Quốc',       email: 'nkquoc@tvu.edu.vn',         research: null },
  {
    name: 'Nguyễn Hoàng Duy Thiện',
    email: 'thiennhd@tvu.edu.vn',
    research: 'Lập trình di động, Điện toán đám mây, E-learning'
  },
  { name: 'Ngô Thanh Huy',          email: 'huyngocntt@tvu.edu.vn',     research: null },
  { name: 'Lê Minh Tự',             email: 'lmtu@tvu.edu.vn',           research: null },
  { name: 'Khấu Văn Nhựt',          email: 'nhutkhau@tvu.edu.vn',       research: null },
  { name: 'Huỳnh Văn Thanh',        email: 'hvthanh@tvu.edu.vn',        research: null },
  { name: 'Hà Thị Thúy Vi',         email: 'hattvi201084@tvu.edu.vn',   research: null },
  {
    name: 'Dương Ngọc Vân Khanh',
    email: 'vankhanh@tvu.edu.vn',
    research: 'Data hiding'
  }
];

export async function syncCetStaffResearch(conn) {
  let updatedStaff = 0;
  const unmatched = [];

  for (const entry of CET_STAFF_RESEARCH) {
    const [result] = await conn.query(
      `UPDATE \`nhan_vien\`
       SET \`linh_vuc_nghien_cuu\` = ?
       WHERE LOWER(TRIM(COALESCE(\`email\`, ''))) = LOWER(?)
          OR LOWER(\`ho_ten\`) LIKE LOWER(?)`,
      [entry.research, entry.email, `%${entry.name}%`]
    );
    if (result.affectedRows > 0) {
      updatedStaff += result.affectedRows;
      console.log(`  ✓ ${entry.name}: ${entry.research || '(trống - giống CET)'}`);
    } else {
      unmatched.push(entry.name);
      console.warn(`  ⚠️ Không tìm thấy trong DB: ${entry.name}`);
    }
  }

  // Đồng bộ sang bảng trang_ca_nhan (giữ nguyên cấu hình ||hide:... nếu có)
  const [profileResult] = await conn.query(
    `UPDATE \`trang_ca_nhan\` tc
     INNER JOIN \`nhan_vien\` nv ON nv.\`id\` = tc.\`nhan_vien_id\`
     SET tc.\`linh_vuc_nghien_cuu\` = CASE
       WHEN tc.\`linh_vuc_nghien_cuu\` LIKE '%||hide:%' THEN
         CONCAT(COALESCE(nv.\`linh_vuc_nghien_cuu\`, ''), '||hide:', SUBSTRING_INDEX(tc.\`linh_vuc_nghien_cuu\`, '||hide:', -1))
       ELSE
         nv.\`linh_vuc_nghien_cuu\`
     END
     WHERE nv.\`nhom_id\` IN (1, 2)`
  );

  return {
    updatedStaff,
    updatedProfiles: profileResult.affectedRows || 0,
    unmatched
  };
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  (async () => {
    const { default: pool } = await import('../index.js');
    const conn = await pool.getConnection();
    try {
      const res = await syncCetStaffResearch(conn);
      console.log(`\n✅ Hoàn tất đồng bộ lĩnh vực nghiên cứu theo CET:`);
      console.log(`   - Bảng nhan_vien: ${res.updatedStaff} dòng khớp`);
      console.log(`   - Bảng trang_ca_nhan: ${res.updatedProfiles} dòng đồng bộ`);
      if (res.unmatched.length > 0) {
        console.warn('   ⚠️ Chưa tìm thấy:', res.unmatched.join(', '));
      }
    } finally {
      conn.release();
      await pool.end();
    }
  })().catch((err) => {
    console.error('❌ Đồng bộ thất bại:', err.message);
    process.exit(1);
  });
}
