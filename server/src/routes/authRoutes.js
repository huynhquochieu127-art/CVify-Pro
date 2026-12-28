// server/src/routes/authRoutes.js
import express from 'express';
import {
  guiOtpDangKy,
  xacThucVaDangKy,
  dangNhapGoogle,
  dangNhap,
  capNhatHoatDong,
  danhDauNgoaiTuyen,
} from '../controllers/authController.js';
import { xacThucToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

// 1. Gửi mã OTP xác thực đăng ký đến Gmail
// POST /api/auth/gui-otp-dang-ky
router.post('/gui-otp-dang-ky', guiOtpDangKy);

// 2. Xác thực mã OTP và hoàn tất đăng ký tài khoản
// POST /api/auth/xac-thuc-va-dang-ky
router.post('/xac-thuc-va-dang-ky', xacThucVaDangKy);

// 3. Đăng nhập hoặc tạo mới người dùng bằng tài khoản Google
// POST /api/auth/google-login
router.post('/google-login', dangNhapGoogle);

// 4. Khóa đăng ký trực tiếp không qua OTP (bắt buộc xác thực Gmail thật bằng OTP hoặc Google Login)
// POST /api/auth/dang-ky
router.post('/dang-ky', (req, res) => {
  return res.status(403).json({
    thanh_cong: false,
    thong_bao:
      'Vui lòng xác thực mã OTP gửi về Gmail thật để hoàn tất đăng ký (hoặc đăng nhập bằng Google). Vui lòng nhấn Ctrl + F5 để tải phiên bản mới nhất!',
  });
});

// POST /api/auth/dang-nhap
router.post('/dang-nhap', dangNhap);

// 5. Theo dõi trạng thái hoạt động (Online / Offline)
router.post('/heartbeat', xacThucToken, capNhatHoatDong);
router.post('/offline', xacThucToken, danhDauNgoaiTuyen);

export default router;
