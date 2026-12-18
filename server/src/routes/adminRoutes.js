// server/src/routes/adminRoutes.js
import express from 'express';
import multer from 'multer';
import { xacThucToken, kiemTraQuyenAdmin } from '../middlewares/authMiddleware.js';
import {
  layThongKeAdmin,
  layDanhSachNguoiDungAdmin,
  layDanhSachMauCV,
  taoMauCVAdmin,
  xoaMauCVAdmin,
  layBaiDangCongDong,
  dangBaiCongDong,
  layDanhSachBaiDangAdmin,
  duyetBaiDangAdmin,
  xoaBaiDangAdmin,
  layThongBaoNguoiDung,
  dangThongBaoAdmin,
  layDanhSachThongBaoAdmin,
  xoaThongBaoAdmin,
  layTopCVNoiBat,
  layXepHangCVAdmin,
  capNhatTrungBayMauCVAdmin,
} from '../controllers/adminController.js';

const router = express.Router();
const uploadAnhMau = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Public / User endpoints
router.get('/mau-cv', layDanhSachMauCV);
router.get('/cv-noi-bat', layTopCVNoiBat);
router.get('/cong-dong/bai-dang', layBaiDangCongDong);
router.post('/cong-dong/bai-dang', xacThucToken, dangBaiCongDong);
router.get('/thong-bao', xacThucToken, layThongBaoNguoiDung);

// Admin-only endpoints (yêu cầu JWT + vai_tro === 'admin')
router.get('/admin/thong-ke', xacThucToken, kiemTraQuyenAdmin, layThongKeAdmin);
router.get('/admin/nguoi-dung', xacThucToken, kiemTraQuyenAdmin, layDanhSachNguoiDungAdmin);

router.post(
  '/admin/mau-cv',
  xacThucToken,
  kiemTraQuyenAdmin,
  uploadAnhMau.single('anh_xem_truoc'),
  taoMauCVAdmin
);
router.delete('/admin/mau-cv/:id', xacThucToken, kiemTraQuyenAdmin, xoaMauCVAdmin);

router.get('/admin/bai-dang', xacThucToken, kiemTraQuyenAdmin, layDanhSachBaiDangAdmin);
router.put('/admin/bai-dang/:id/duyet', xacThucToken, kiemTraQuyenAdmin, duyetBaiDangAdmin);
router.delete('/admin/bai-dang/:id', xacThucToken, kiemTraQuyenAdmin, xoaBaiDangAdmin);

router.get('/admin/thong-bao', xacThucToken, kiemTraQuyenAdmin, layDanhSachThongBaoAdmin);
router.post('/admin/thong-bao', xacThucToken, kiemTraQuyenAdmin, dangThongBaoAdmin);
router.delete('/admin/thong-bao/:id', xacThucToken, kiemTraQuyenAdmin, xoaThongBaoAdmin);

router.get('/admin/top-cv', xacThucToken, kiemTraQuyenAdmin, layXepHangCVAdmin);
router.patch('/admin/top-cv/:id/trung-bay', xacThucToken, kiemTraQuyenAdmin, capNhatTrungBayMauCVAdmin);

export default router;
