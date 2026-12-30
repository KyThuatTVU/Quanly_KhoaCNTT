-- =============================================================================
-- STAFF DETAIL LINK MIGRATION (CET -> TMS TVU)
-- Thêm cột link_chi_tiet vào bảng nhan_vien và cập nhật link chi tiết
-- khớp với 24 giảng viên trên https://cet.tvu.edu.vn/trang/khoa-cong-nghe-thong-tin
-- Tương thích cả MySQL 5.7/8.0 và MariaDB 10.3+
-- =============================================================================

SET NAMES utf8mb4;

SET @col_exists := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'nhan_vien'
    AND COLUMN_NAME = 'link_chi_tiet'
);

SET @ddl := IF(
  @col_exists = 0,
  'ALTER TABLE `nhan_vien` ADD COLUMN `link_chi_tiet` VARCHAR(500) DEFAULT NULL COMMENT ''URL trang chi tiết giảng viên (TMS/CET)'' AFTER `linh_vuc_nghien_cuu`',
  'SELECT ''Column link_chi_tiet already exists'' AS status'
);

PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Ban Lãnh đạo Khoa (5 người)
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=lamnn'          WHERE `email` = 'lamnn@tvu.edu.vn'          OR `ho_ten` LIKE '%Nguyễn Nhứt Lam%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=oane'           WHERE `email` = 'oane@tvu.edu.vn'           OR `ho_ten` LIKE '%Thạch Kọng Saoane%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=diemhanh_tvu'   WHERE `email` = 'diemhanh_tvu@tvu.edu.vn'   OR `ho_ten` LIKE '%Nguyễn Trần Diễm Hạnh%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=nhiemnb'        WHERE `email` = 'nhiemnb@tvu.edu.vn'        OR `ho_ten` LIKE '%Nguyễn Bá Nhiệm%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=lpdu'           WHERE `email` = 'lpdu@tvu.edu.vn'           OR `ho_ten` LIKE '%Lê Phong Dũ%';

-- Giảng viên (19 người)
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=phuocmien'      WHERE `email` = 'phuocmien@tvu.edu.vn'      OR `ho_ten` LIKE '%Đoàn Phước Miền%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=vothanhc'       WHERE `email` = 'vothanhc@tvu.edu.vn'       OR `ho_ten` LIKE '%Võ Thành C%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=tqviettv'       WHERE `email` = 'tqviettv@tvu.edu.vn'       OR `ho_ten` LIKE '%Trịnh Quốc Việt%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=namtv'          WHERE `email` = 'namtv@tvu.edu.vn'          OR `ho_ten` LIKE '%Trần Văn Nam%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=tramhoangnam'   WHERE `email` = 'tramhoangnam@tvu.edu.vn'   OR `ho_ten` LIKE '%Trầm Hoàng Nam%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=ptpnam'         WHERE `email` = 'ptpnam@tvu.edu.vn'         OR `ho_ten` LIKE '%Phan Thị Phương Nam%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=pttmai'         WHERE `email` = 'pttmai@tvu.edu.vn'         OR `ho_ten` LIKE '%Phạm Thị Trúc Mai%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=duongminh'      WHERE `email` = 'duongminh@tvu.edu.vn'      OR `ho_ten` LIKE '%Phạm Minh Đương%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=phattai'        WHERE `email` = 'phattai@tvu.edu.vn'        OR `ho_ten` LIKE '%Nguyễn Thừa Phát Tài%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=ngocdanthanhdt' WHERE `email` = 'ngocdanthanhdt@tvu.edu.vn' OR `ho_ten` LIKE '%Nguyễn Ngọc Đan Thanh%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=hientvu'        WHERE `email` = 'hientvu@tvu.edu.vn'        OR `ho_ten` LIKE '%Nguyễn Mộng Hiền%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=nkquoc'         WHERE `email` = 'nkquoc@tvu.edu.vn'         OR `ho_ten` LIKE '%Nguyễn Khắc Quốc%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=thiennhd'       WHERE `email` = 'thiennhd@tvu.edu.vn'       OR `ho_ten` LIKE '%Nguyễn Hoàng Duy Thiện%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=huyngocntt'     WHERE `email` = 'huyngocntt@tvu.edu.vn'     OR `ho_ten` LIKE '%Ngô Thanh Huy%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=lmtu'           WHERE `email` = 'lmtu@tvu.edu.vn'           OR `ho_ten` LIKE '%Lê Minh Tự%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=nhutkhau'       WHERE `email` = 'nhutkhau@tvu.edu.vn'       OR `ho_ten` LIKE '%Khấu Văn Nhựt%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=hvthanh'        WHERE `email` = 'hvthanh@tvu.edu.vn'        OR `ho_ten` LIKE '%Huỳnh Văn Thanh%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=hattvi201084'   WHERE `email` = 'hattvi201084@tvu.edu.vn'   OR `ho_ten` LIKE '%Hà Thị Thúy Vi%';
UPDATE `nhan_vien` SET `link_chi_tiet` = 'https://tms.tvu.edu.vn/Info?id=vankhanh'       WHERE `email` = 'vankhanh@tvu.edu.vn'       OR `ho_ten` LIKE '%Dương Ngọc Vân Khanh%';
