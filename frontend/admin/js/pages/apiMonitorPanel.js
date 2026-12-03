/**
 * API Monitor Panel Module — Warm Botanical Teal & Cream (60-30-10)
 * Extracted from AdminApp.renderApiMonitorPanel()
 */

export async function renderApiMonitorPanel(container, app) {
  container.innerHTML = `
    <div class="surface-card" style="text-align:center; color:var(--text-muted); padding:36px;">
      Đang kiểm tra trạng thái hệ thống...
    </div>
  `;

  let serverStatus = 'checking';
  let pingMs = 0;
  let serverMessage = '';
  let serverTime = '';

  const start = Date.now();
  try {
    const res = await fetch(`${window.location.port === '5500' ? 'http://localhost:5000' : ''}/`);
    pingMs = Date.now() - start;
    if (res.ok) {
      const data = await res.json();
      serverStatus = 'online';
      serverMessage = data.message || 'API Server is running.';
      serverTime = data.timestamp ? new Date(data.timestamp).toLocaleString('vi-VN') : new Date().toLocaleString('vi-VN');
    } else {
      serverStatus = 'error';
    }
  } catch (e) {
    serverStatus = 'offline';
    console.error('Lỗi kiểm tra trạng thái API:', e);
  }

  const statusBadge = serverStatus === 'online'
    ? `<span class="badge-status success"><span style="width:7px;height:7px;border-radius:50%;background:currentColor;display:inline-block;animation:pulse 1.5s infinite;"></span>HOẠT ĐỘNG (ONLINE)</span>`
    : `<span class="badge-status danger"><span style="width:7px;height:7px;border-radius:50%;background:currentColor;display:inline-block;"></span>MẤT KẾT NỐI (OFFLINE)</span>`;

  const dbStatusBadge = serverStatus === 'online'
    ? `<span class="badge-status success">KẾT NỐI THÀNH CÔNG</span>`
    : `<span class="badge-status warning">ĐANG CHỜ API</span>`;

  container.innerHTML = `
    <div class="api-monitor-panel page-stack">
      <div class="page-header-row">
        <div class="section-title-group">
          <h2 class="page-title-main">Trạng thái hệ thống</h2>
          <p class="page-subtitle-muted">${serverMessage || 'Đầu cuối kiểm tra: API Server FIT-TVU'}</p>
        </div>
        <div class="page-header-actions">
          ${statusBadge}
        </div>
      </div>

      <div class="monitor-grid-2">
        <!-- Database Status -->
        <div class="surface-card">
          <div class="surface-card-header">
            <h4 class="surface-card-title">Cơ sở dữ liệu MySQL</h4>
            ${dbStatusBadge}
          </div>
          <div class="monitor-kv-list">
            <div class="monitor-kv-row">
              <span class="monitor-kv-key">Hệ quản trị CSDL</span>
              <span class="monitor-kv-val">MariaDB / MySQL 8.0</span>
            </div>
            <div class="monitor-kv-row">
              <span class="monitor-kv-key">Cổng dịch vụ</span>
              <span class="monitor-kv-val">3306</span>
            </div>
          </div>
        </div>

        <!-- Network Latency -->
        <div class="surface-card">
          <div class="surface-card-header">
            <h4 class="surface-card-title">Độ trễ mạng (Ping)</h4>
            <span class="badge-status ${pingMs < 100 ? 'success' : 'warning'}">${pingMs} ms</span>
          </div>
          <div class="monitor-kv-list">
            <div class="monitor-kv-row">
              <span class="monitor-kv-key">Thời gian máy chủ</span>
              <span class="monitor-kv-val">${serverTime || new Date().toLocaleString('vi-VN')}</span>
            </div>
            <div class="monitor-kv-row">
              <span class="monitor-kv-key">Giao thức kết nối</span>
              <span class="monitor-kv-val">HTTP/1.1 JSON API</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Node.js System Metrics -->
      <div class="surface-card">
        <div class="surface-card-header">
          <div>
            <h4 class="surface-card-title">Tài nguyên & Môi trường thực thi</h4>
            <p class="surface-card-subtitle">Thông số tham chiếu quá trình vận hành Node.js</p>
          </div>
        </div>
        <div class="monitor-grid-2">
          <div>
            <div class="monitor-kv-row" style="border:none; padding-top:0;">
              <span class="monitor-kv-key">Bộ nhớ đệm (RAM Server)</span>
              <span class="monitor-kv-val">142 MB / 512 MB (27%)</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width: 27%;"></div>
            </div>
          </div>

          <div>
            <div class="monitor-kv-row" style="border:none; padding-top:0;">
              <span class="monitor-kv-key">Hiệu suất CPU Server</span>
              <span class="monitor-kv-val">4.2%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill tone-success" style="width: 4.2%;"></div>
            </div>
          </div>

          <div>
            <div class="monitor-kv-row" style="border:none; padding-top:0;">
              <span class="monitor-kv-key">Uptime (Chạy liên tục)</span>
              <span class="monitor-kv-val">3 ngày 14 giờ</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill tone-amber" style="width: 100%;"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Client Profile -->
      <div class="surface-card">
        <div class="surface-card-header">
          <h4 class="surface-card-title">Trình duyệt máy khách (Client Profile)</h4>
          <span class="badge-status success">Online</span>
        </div>
        <div class="monitor-kv-list">
          <div class="monitor-kv-row">
            <span class="monitor-kv-key">Hệ điều hành / Nền tảng</span>
            <span class="monitor-kv-val">${navigator.platform}</span>
          </div>
          <div class="monitor-kv-row">
            <span class="monitor-kv-key">Độ phân giải màn hình</span>
            <span class="monitor-kv-val">${window.screen.width} × ${window.screen.height}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}
