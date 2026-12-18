// server/src/routes/jobRadarRoutes.js
import express from 'express';
import { xacThucToken } from '../middlewares/authMiddleware.js';
import {
  timViecNgayTheoCV,
  dangKyTheoDoiViecLam,
  layTrangThaiTheoDoi,
  batTatTheoDoiViecLam,
  quetKiemTraNgay,
  goiYCVThamKhao,
} from '../controllers/jobRadarController.js';

const router = express.Router();

router.post('/tim-ngay', xacThucToken, timViecNgayTheoCV);
router.post('/dang-ky-realtime', xacThucToken, dangKyTheoDoiViecLam);
router.get('/trang-thai', xacThucToken, layTrangThaiTheoDoi);
router.patch('/dang-ky/:id/bat-tat', xacThucToken, batTatTheoDoiViecLam);
router.post('/quet-thu-ngay', xacThucToken, quetKiemTraNgay);
router.post('/goi-y-cv-tham-khao', xacThucToken, goiYCVThamKhao);

export default router;
