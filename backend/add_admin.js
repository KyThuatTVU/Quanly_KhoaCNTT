import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

async function addAdmin() {
  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST || '127.0.0.1',
    port:     parseInt(process.env.DB_PORT || '3306'),
    user:     process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'quanly_khoacntt_tvu',
    charset:  'utf8mb4'
  });

  console.log('✅ Đã kết nối MySQL local.');

  const adminsToAdd = [
    {
      google_id: '107302810636799811310',
      email: 'khoacntttvu@gmail.com',
      ho_ten: 'KHOA CNTT TVU',
      avatar_url: 'https://lh3.googleusercontent.com/a/ACg8ocIPNhEK2z68XZ-HzbuiTvjWVJZnzMERhYY3CjCVghdPZekd3w=s96-c',
      quyen_han: 'SUPER_ADMIN',
      trang_thai: 1
    },
    {
      google_id: '111111111111111111111',
      email: 'lamnn@tvu.edu.vn',
      ho_ten: 'TS. Nguyễn Nhứt Lam',
      avatar_url: 'assets/images/deans/lamnn.jpg',
      quyen_han: 'SUPER_ADMIN',
      trang_thai: 1
    }
  ];

  for (const a of adminsToAdd) {
    const [rows] = await conn.query('SELECT id, email FROM tai_khoan_admin_google WHERE email = ? LIMIT 1', [a.email]);
    if (rows.length > 0) {
      console.log(`ℹ️  Tài khoản ${a.email} đã tồn tại trong database (id = ${rows[0].id}). Đảm bảo mở khóa...`);
      await conn.query('UPDATE tai_khoan_admin_google SET trang_thai = 1 WHERE id = ?', [rows[0].id]);
    } else {
      await conn.query(
        `INSERT INTO tai_khoan_admin_google (google_id, email, ho_ten, avatar_url, quyen_han, trang_thai)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [a.google_id, a.email, a.ho_ten, a.avatar_url, a.quyen_han, a.trang_thai]
      );
      console.log(`🎉 ĐÃ THÊM THÀNH CÔNG ADMIN: ${a.email}`);
    }
  }

  const [allAdmins] = await conn.query('SELECT id, email, ho_ten, quyen_han, trang_thai FROM tai_khoan_admin_google');
  console.log('\n📋 DANH SÁCH TẤT CẢ ADMIN HIỆN TẠI TRONG CƠ SỞ DỮ LIỆU LOCAL:');
  console.table(allAdmins);

  await conn.end();
}

addAdmin().catch(err => {
  console.error('❌ Lỗi:', err.message);
  process.exit(1);
});
