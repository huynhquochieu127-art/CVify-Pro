// server/src/middlewares/authMiddleware.js
import jwt from 'jsonwebtoken';
import prisma from '../config/db.js';
import { danhDauDangHoatDong } from '../utils/onlineTracker.js';

export const xacThucToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        thanh_cong: false,
        thong_bao: 'Vui lòng đăng nhập để thực hiện thao tác này!',
      });
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'cv_builder_jwt_secret_key_2026';
    let decoded;
    try {
      decoded = jwt.verify(token, secret);
    } catch {
      decoded = jwt.verify(token, 'secret_key_cv');
    }
    req.nguoiDung = decoded;
    // Bất kỳ request đã đăng nhập nào đều tự động ghi nhận người dùng đang Online
    if (decoded?.id) {
      danhDauDangHoatDong(decoded.id);
    }
    next();
  } catch (error) {
    return res.status(401).json({
      thanh_cong: false,
      thong_bao: 'Phiên đăng nhập đã hết hạn hoặc không hợp lệ. Vui lòng đăng nhập lại!',
    });
  }
};

export const kiemTraQuyenAdmin = async (req, res, next) => {
  try {
    if (!req.nguoiDung?.id) {
      return res.status(401).json({
        thanh_cong: false,
        thong_bao: 'Vui lòng đăng nhập tài khoản Quản trị viên!',
      });
    }

    // Kiểm tra trực tiếp vai_tro mới nhất từ DB để đồng bộ ngay lập tức
    const user = await prisma.nguoiDung.findUnique({
      where: { id: Number(req.nguoiDung.id) },
      select: { id: true, vai_tro: true, ho_ten: true, email: true },
    });

    if (!user || user.vai_tro !== 'admin') {
      return res.status(403).json({
        thanh_cong: false,
        thong_bao: 'Bạn không có quyền truy cập khu vực Quản trị viên (Admin)!',
      });
    }

    req.nguoiDung = { ...req.nguoiDung, vai_tro: user.vai_tro };
    next();
  } catch (error) {
    return res.status(500).json({
      thanh_cong: false,
      thong_bao: 'Lỗi xác thực quyền Quản trị viên: ' + error.message,
    });
  }
};
