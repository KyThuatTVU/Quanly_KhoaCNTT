-- =============================================================================
-- SYNC RESEARCH FIELDS FROM CET (https://cet.tvu.edu.vn/trang/khoa-cong-nghe-thong-tin)
-- Cập nhật đúng trường `linh_vuc_nghien_cuu` cho đủ 24 cán bộ/giảng viên
-- trên cả 2 bảng `nhan_vien` và `trang_ca_nhan` (xóa sạch dữ liệu sai/XSS cũ).
-- =============================================================================

SET NAMES utf8mb4;

-- 1. 10 giảng viên CÓ lĩnh vực nghiên cứu trên trang CET
UPDATE `nhan_vien` SET `linh_vuc_nghien_cuu` = 'Graph neural network; Social network analysis; Deep learning for smart city; AI'
  WHERE LOWER(TRIM(COALESCE(`email`, ''))) = 'lamnn@tvu.edu.vn' OR `ho_ten` LIKE '%Nguyễn Nhứt Lam%';

UPDATE `nhan_vien` SET `linh_vuc_nghien_cuu` = 'Điều khiển tắc nghẽn mạng, Mạng hướng nội dung, Mạng xã hội'
  WHERE LOWER(TRIM(COALESCE(`email`, ''))) = 'lpdu@tvu.edu.vn' OR `ho_ten` LIKE '%Lê Phong Dũ%';

UPDATE `nhan_vien` SET `linh_vuc_nghien_cuu` = 'Thị giác máy tính, xử lý ảnh'
  WHERE LOWER(TRIM(COALESCE(`email`, ''))) = 'phuocmien@tvu.edu.vn' OR `ho_ten` LIKE '%Đoàn Phước Miền%';

UPDATE `nhan_vien` SET `linh_vuc_nghien_cuu` = 'Xử lý ngôn ngữ tự nhiên'
  WHERE LOWER(TRIM(COALESCE(`email`, ''))) = 'namtv@tvu.edu.vn' OR `ho_ten` LIKE '%Trần Văn Nam%';

UPDATE `nhan_vien` SET `linh_vuc_nghien_cuu` = 'Phát triển ứng dụng web mã nguồn mở, Hệ chuyên gia, Khai phá dữ liệu, Phân tích dữ liệu, Phân tích mạng xã hội'
  WHERE LOWER(TRIM(COALESCE(`email`, ''))) = 'pttmai@tvu.edu.vn' OR `ho_ten` LIKE '%Phạm Thị Trúc Mai%';

UPDATE `nhan_vien` SET `linh_vuc_nghien_cuu` = 'Công nghệ thông tin và ứng dụng'
  WHERE LOWER(TRIM(COALESCE(`email`, ''))) = 'duongminh@tvu.edu.vn' OR `ho_ten` LIKE '%Phạm Minh Đương%';

UPDATE `nhan_vien` SET `linh_vuc_nghien_cuu` = 'Hệ thống thông tin'
  WHERE LOWER(TRIM(COALESCE(`email`, ''))) = 'phattai@tvu.edu.vn' OR `ho_ten` LIKE '%Nguyễn Thừa Phát Tài%';

UPDATE `nhan_vien` SET `linh_vuc_nghien_cuu` = 'Thị giác máy tính; xử lý ảnh'
  WHERE LOWER(TRIM(COALESCE(`email`, ''))) = 'hientvu@tvu.edu.vn' OR `ho_ten` LIKE '%Nguyễn Mộng Hiền%';

UPDATE `nhan_vien` SET `linh_vuc_nghien_cuu` = 'Lập trình di động, Điện toán đám mây, E-learning'
  WHERE LOWER(TRIM(COALESCE(`email`, ''))) = 'thiennhd@tvu.edu.vn' OR `ho_ten` LIKE '%Nguyễn Hoàng Duy Thiện%';

UPDATE `nhan_vien` SET `linh_vuc_nghien_cuu` = 'Data hiding'
  WHERE LOWER(TRIM(COALESCE(`email`, ''))) = 'vankhanh@tvu.edu.vn' OR `ho_ten` LIKE '%Dương Ngọc Vân Khanh%';

-- 2. 14 giảng viên KHÔNG hiển thị lĩnh vực nghiên cứu trên trang CET (đặt NULL để không hiện thông tin sai)
UPDATE `nhan_vien` SET `linh_vuc_nghien_cuu` = NULL
  WHERE LOWER(TRIM(COALESCE(`email`, ''))) IN (
    'oane@tvu.edu.vn',
    'diemhanh_tvu@tvu.edu.vn',
    'nhiemnb@tvu.edu.vn',
    'vothanhc@tvu.edu.vn',
    'tqviettv@tvu.edu.vn',
    'tramhoangnam@tvu.edu.vn',
    'ptpnam@tvu.edu.vn',
    'ngocdanthanhdt@tvu.edu.vn',
    'nkquoc@tvu.edu.vn',
    'huyngocntt@tvu.edu.vn',
    'lmtu@tvu.edu.vn',
    'nhutkhau@tvu.edu.vn',
    'hvthanh@tvu.edu.vn',
    'hattvi201084@tvu.edu.vn'
  )
  OR `ho_ten` LIKE '%Thạch Kọng Saoane%'
  OR `ho_ten` LIKE '%Nguyễn Trần Diễm Hạnh%'
  OR `ho_ten` LIKE '%Nguyễn Bá Nhiệm%'
  OR `ho_ten` LIKE '%Võ Thành C%'
  OR `ho_ten` LIKE '%Trịnh Quốc Việt%'
  OR `ho_ten` LIKE '%Trầm Hoàng Nam%'
  OR `ho_ten` LIKE '%Phan Thị Phương Nam%'
  OR `ho_ten` LIKE '%Nguyễn Ngọc Đan Thanh%'
  OR `ho_ten` LIKE '%Nguyễn Khắc Quốc%'
  OR `ho_ten` LIKE '%Ngô Thanh Huy%'
  OR `ho_ten` LIKE '%Lê Minh Tự%'
  OR `ho_ten` LIKE '%Khấu Văn Nhựt%'
  OR `ho_ten` LIKE '%Huỳnh Văn Thanh%'
  OR `ho_ten` LIKE '%Hà Thị Thúy Vi%';

-- 3. Đồng bộ sang bảng `trang_ca_nhan` (giữ nguyên hậu tố ||hide:... nếu Admin có cấu hình ẩn mục)
UPDATE `trang_ca_nhan` tc
INNER JOIN `nhan_vien` nv ON nv.`id` = tc.`nhan_vien_id`
SET tc.`linh_vuc_nghien_cuu` = CASE
  WHEN tc.`linh_vuc_nghien_cuu` LIKE '%||hide:%' THEN
    CONCAT(COALESCE(nv.`linh_vuc_nghien_cuu`, ''), '||hide:', SUBSTRING_INDEX(tc.`linh_vuc_nghien_cuu`, '||hide:', -1))
  ELSE
    nv.`linh_vuc_nghien_cuu`
END
WHERE nv.`nhom_id` IN (1, 2);
