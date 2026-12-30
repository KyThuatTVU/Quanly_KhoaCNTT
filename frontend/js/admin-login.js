// Kiểm tra lỗi từ URL query param (chỉ chấp nhận mã lỗi nằm trong whitelist chống Content Spoofing)
const params = new URLSearchParams(window.location.search);
const error  = params.get('error');
if (error) {
  const box = document.getElementById('errorBox');
  box.style.display = 'block';
  const messages = {
    'auth_failed':     'Xác thực thất bại. Tài khoản Google này không có quyền truy cập hệ thống quản trị.',
    'unauthorized':    'Tài khoản Google này không có quyền truy cập hệ thống quản trị.',
    'session_error':   'Lỗi tạo phiên làm việc. Vui lòng thử lại.',
    'account_blocked': 'Tài khoản quản trị của bạn đã bị khóa.'
  };
  box.textContent = messages[error] || 'Đăng nhập không thành công. Vui lòng thử lại.';
}

// Thiết lập đường dẫn động cho nút Google Login giữa Local và VPS
const btnGoogle = document.getElementById('btnGoogle');
if (btnGoogle) {
  const backendBase = window.location.port === '5500' ? 'http://localhost:5000' : '';
  btnGoogle.href = `${backendBase}/auth/google`;
}

// Fallback đường dẫn có .html khi chạy local Live Server (:5500)
const btnLecturerLogin = document.getElementById('btnLecturerLogin');
if (btnLecturerLogin && window.location.port === '5500') {
  btnLecturerLogin.href = 'lecturer/login.html';
}

// Kiểm tra nếu đã đăng nhập admin
(async () => {
  try {
    const res = await fetch(`${window.location.port === '5500' ? 'http://localhost:5000' : ''}/api/auth/admin/me`, { credentials: 'include' });
    if (res.ok) {
      const data = await res.json();
      if (data.isLoggedIn) {
        const dest = window.location.port === '5500' ? 'admin/index.html' : '/sit-portal-9x7k/';
        window.location.href = dest;
      }
    }
  } catch {}
})();
