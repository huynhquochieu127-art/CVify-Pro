// server/src/controllers/jobRadarController.js
import { PrismaClient } from '@prisma/client';
import {
  phanTichCVChoRadar,
  quetViecLamTuNguonNgoai,
  taoGoiYCVThamKhao,
} from '../utils/jobRadarService.js';
import { quetChoMotDangKy } from '../utils/jobRadarWorker.js';

const prisma = new PrismaClient();

function parseJsonSafe(val, fallback) {
  if (val == null) return fallback;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val);
    } catch {
      return fallback;
    }
  }
  return val;
}

/**
 * Lấy bản ghi CV từ MySQL hoặc từ payload bản nháp client gửi lên
 */
async function layDuLieuCV(req) {
  const { cvId, cvDuLieu } = req.body || {};
  if (cvId) {
    const found = await prisma.danhSachCv.findFirst({
      where: {
        id: Number(cvId),
        ma_nguoi_dung: Number(req.nguoiDung.id),
      },
    });
    if (found) return found;
  }
  if (cvDuLieu) {
    return {
      id: null,
      tieu_de_cv: cvDuLieu.tieuDe || cvDuLieu.thongTinCaNhan?.viTriUngTuyen || 'Bản CV hiện tại',
      noi_dung_cv: cvDuLieu,
    };
  }
  return null;
}

/**
 * POST /api/ai-radar/tim-ngay
 * Quét và trả về ngay các bài tuyển dụng phù hợp nhất với CV được chọn
 */
export const timViecNgayTheoCV = async (req, res) => {
  try {
    const cvRecord = await layDuLieuCV(req);
    if (!cvRecord) {
      return res.status(400).json({
        thanh_cong: false,
        thong_bao: 'Vui lòng chọn một bản CV để hệ thống đối chiếu và tìm việc làm phù hợp.',
      });
    }

    const nguon = Array.isArray(req.body?.nguonTrangWeb)
      ? req.body.nguonTrangWeb
      : ['careerlink', 'topcv', 'open-api'];

    const profile = phanTichCVChoRadar(cvRecord);
    const ketQua = await quetViecLamTuNguonNgoai(profile, nguon);

    return res.json({
      thanh_cong: true,
      ho_so_phan_tich: {
        tenCV: cvRecord.tieu_de_cv || 'CV của tôi',
        hoTen: profile.hoTen,
        viTri: profile.viTri,
        diaChi: profile.diaChi,
        kyNang: profile.kyNang,
      },
      danh_sach_viec: ketQua.danhSachViec,
      thong_ke_nguon: ketQua.thongKeNguon,
      lien_ket_tim_nhanh: ketQua.lienKetTimNhanh,
    });
  } catch (error) {
    console.error('Lỗi tìm việc ngay theo CV:', error);
    return res.status(500).json({
      thanh_cong: false,
      thong_bao: 'Không thể tìm kiếm việc làm lúc này: ' + error.message,
    });
  }
};

/**
 * POST /api/ai-radar/dang-ky-realtime
 * Đăng ký (hoặc cập nhật) nhận thông báo tự động qua Chuông + Gmail khi có bài tuyển dụng phù hợp
 */
export const dangKyTheoDoiViecLam = async (req, res) => {
  try {
    const userId = Number(req.nguoiDung.id);
    const cvRecord = await layDuLieuCV(req);
    if (!cvRecord) {
      return res.status(400).json({
        thanh_cong: false,
        thong_bao: 'Vui lòng chọn 1 bản CV trước khi bật thông báo việc làm.',
      });
    }

    const profile = phanTichCVChoRadar(cvRecord);
    const nguon = Array.isArray(req.body?.nguonTrangWeb) && req.body.nguonTrangWeb.length > 0
      ? req.body.nguonTrangWeb
      : ['careerlink', 'topcv', 'open-api'];
    const guiGmail = req.body?.guiGmail !== false;
    const guiChuong = req.body?.guiChuong !== false;
    const nguongPhuHop = Math.min(90, Math.max(40, Number(req.body?.nguongPhuHop || 55)));
    const maCv = cvRecord.id ? Number(cvRecord.id) : null;
    const tenCv = cvRecord.tieu_de_cv || `CV ${profile.viTri}`;

    // Kiểm tra người dùng đã có bản ghi theo dõi chưa -> cập nhật hoặc tạo mới
    const existing = await prisma.$queryRaw`
      SELECT id FROM dang_ky_radar_viec_lam WHERE ma_nguoi_dung = ${userId} ORDER BY id DESC LIMIT 1
    `;

    let subId;
    if (existing && existing.length > 0) {
      subId = Number(existing[0].id);
      await prisma.$executeRaw`
        UPDATE dang_ky_radar_viec_lam
        SET ma_cv = ${maCv},
            ten_cv = ${tenCv},
            vi_tri_muc_tieu = ${profile.viTri},
            ky_nang_cot_loi = ${JSON.stringify(profile.kyNang)},
            khu_vuc = ${profile.diaChi || 'Việt Nam'},
            nguon_trang_web = ${JSON.stringify(nguon)},
            nguong_phu_hop = ${nguongPhuHop},
            gui_gmail = ${guiGmail ? 1 : 0},
            gui_chuong = ${guiChuong ? 1 : 0},
            dang_bat = 1,
            ngay_cap_nhat = NOW()
        WHERE id = ${subId}
      `;
    } else {
      await prisma.$executeRaw`
        INSERT INTO dang_ky_radar_viec_lam
          (ma_nguoi_dung, ma_cv, ten_cv, vi_tri_muc_tieu, ky_nang_cot_loi, khu_vuc, nguon_trang_web, nguong_phu_hop, gui_gmail, gui_chuong, dang_bat, ngay_tao, ngay_cap_nhat)
        VALUES
          (${userId}, ${maCv}, ${tenCv}, ${profile.viTri}, ${JSON.stringify(profile.kyNang)}, ${profile.diaChi || 'Việt Nam'}, ${JSON.stringify(nguon)}, ${nguongPhuHop}, ${guiGmail ? 1 : 0}, ${guiChuong ? 1 : 0}, 1, NOW(), NOW())
      `;
      const inserted = await prisma.$queryRaw`
        SELECT id FROM dang_ky_radar_viec_lam WHERE ma_nguoi_dung = ${userId} ORDER BY id DESC LIMIT 1
      `;
      subId = Number(inserted[0].id);
    }

    // Chạy quét lần đầu ngay lập tức để kiểm tra có tin mới phù hợp bắn Chuông + Gmail luôn không
    const subRows = await prisma.$queryRaw`
      SELECT d.*, u.email, u.ho_ten
      FROM dang_ky_radar_viec_lam d
      INNER JOIN nguoi_dung u ON u.id = d.ma_nguoi_dung
      WHERE d.id = ${subId}
      LIMIT 1
    `;

    let ketQuaQuetDau = { soTinMoi: 0, viecMoi: [], daGuiMail: false };
    if (subRows && subRows.length > 0 && req.body?.quetNgaySauKhiBat !== false) {
      ketQuaQuetDau = await quetChoMotDangKy(subRows[0]);
    }

    return res.json({
      thanh_cong: true,
      thong_bao:
        ketQuaQuetDau.soTinMoi > 0
          ? `Đã bật thông báo tự động và tìm thấy ngay ${ketQuaQuetDau.soTinMoi} tin phù hợp${ketQuaQuetDau.daGuiMail ? ' (đã gửi về Chuông & Gmail)' : ' (đã gửi về Chuông)'}!`
          : 'Đã bật theo dõi việc làm tự động! Khi có tin mới phù hợp với CV, hệ thống sẽ báo ngay về Chuông và Gmail của bạn.',
      dang_ky_id: subId,
      ket_qua_quet_dau: ketQuaQuetDau,
    });
  } catch (error) {
    console.error('Lỗi đăng ký theo dõi việc làm:', error);
    return res.status(500).json({
      thanh_cong: false,
      thong_bao: 'Không thể bật theo dõi lúc này: ' + error.message,
    });
  }
};

/**
 * GET /api/ai-radar/trang-thai
 * Lấy trạng thái theo dõi hiện tại và lịch sử các tin tuyển dụng đã phát hiện
 */
export const layTrangThaiTheoDoi = async (req, res) => {
  try {
    const userId = Number(req.nguoiDung.id);
    const subs = await prisma.$queryRaw`
      SELECT * FROM dang_ky_radar_viec_lam WHERE ma_nguoi_dung = ${userId} ORDER BY id DESC LIMIT 1
    `;
    const lichSu = await prisma.$queryRaw`
      SELECT * FROM lich_su_viec_lam_radar WHERE ma_nguoi_dung = ${userId} ORDER BY ngay_phat_hien DESC LIMIT 20
    `;

    const dangKy = subs && subs.length > 0
      ? {
          id: Number(subs[0].id),
          maCv: subs[0].ma_cv ? Number(subs[0].ma_cv) : null,
          tenCV: subs[0].ten_cv,
          viTriMucTieu: subs[0].vi_tri_muc_tieu,
          kyNangCotLoi: parseJsonSafe(subs[0].ky_nang_cot_loi, []),
          khuVuc: subs[0].khu_vuc,
          nguonTrangWeb: parseJsonSafe(subs[0].nguon_trang_web, ['careerlink', 'topcv', 'open-api']),
          nguongPhuHop: Number(subs[0].nguong_phu_hop || 55),
          guiGmail: Boolean(subs[0].gui_gmail),
          guiChuong: Boolean(subs[0].gui_chuong),
          dangBat: Boolean(subs[0].dang_bat),
          lanQuetCuoi: subs[0].lan_quet_cuoi,
        }
      : null;

    const danhSachLichSu = (lichSu || []).map((item) => ({
      id: Number(item.id),
      tieuDe: item.tieu_de_viec,
      congTy: item.cong_ty,
      mucLuong: item.muc_luong,
      diaDiem: item.dia_diem,
      nguon: item.nguon,
      urlGoc: item.url_goc,
      diemPhuHop: Number(item.diem_phu_hop),
      kyNangKhop: parseJsonSafe(item.ky_nang_khop, []),
      daGuiMail: Boolean(item.da_gui_mail),
      ngayPhatHien: item.ngay_phat_hien,
    }));

    return res.json({
      thanh_cong: true,
      dang_ky: dangKy,
      lich_su: danhSachLichSu,
      co_serpapi_key: Boolean(process.env.SERPAPI_KEY && process.env.SERPAPI_KEY.trim()),
      co_gemini_key: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()),
    });
  } catch (error) {
    console.error('Lỗi lấy trạng thái theo dõi:', error);
    return res.status(500).json({
      thanh_cong: false,
      thong_bao: 'Lỗi tải trạng thái theo dõi: ' + error.message,
    });
  }
};

/**
 * PATCH /api/ai-radar/dang-ky/:id/bat-tat
 */
export const batTatTheoDoiViecLam = async (req, res) => {
  try {
    const userId = Number(req.nguoiDung.id);
    const id = Number(req.params.id);
    const dangBat = req.body?.dangBat ? 1 : 0;

    await prisma.$executeRaw`
      UPDATE dang_ky_radar_viec_lam
      SET dang_bat = ${dangBat}, ngay_cap_nhat = NOW()
      WHERE id = ${id} AND ma_nguoi_dung = ${userId}
    `;

    return res.json({
      thanh_cong: true,
      thong_bao: dangBat ? 'Đã bật lại thông báo việc làm tự động.' : 'Đã tạm tắt thông báo việc làm tự động.',
    });
  } catch (error) {
    return res.status(500).json({ thanh_cong: false, thong_bao: error.message });
  }
};

/**
 * POST /api/ai-radar/quet-thu-ngay
 * Quét kiểm tra tức thì cho đăng ký đang bật của người dùng (dùng để kiểm tra Chuông + Gmail ngay)
 */
export const quetKiemTraNgay = async (req, res) => {
  try {
    const userId = Number(req.nguoiDung.id);
    const subs = await prisma.$queryRaw`
      SELECT d.*, u.email, u.ho_ten
      FROM dang_ky_radar_viec_lam d
      INNER JOIN nguoi_dung u ON u.id = d.ma_nguoi_dung
      WHERE d.ma_nguoi_dung = ${userId}
      ORDER BY d.id DESC
      LIMIT 1
    `;

    if (!subs || subs.length === 0) {
      return res.status(400).json({
        thanh_cong: false,
        thong_bao: 'Bạn chưa bật theo dõi cho bản CV nào.',
      });
    }

    const ketQua = await quetChoMotDangKy(subs[0]);
    return res.json({
      thanh_cong: true,
      thong_bao:
        ketQua.soTinMoi > 0
          ? `Phát hiện ${ketQua.soTinMoi} tin tuyển dụng mới phù hợp${ketQua.daGuiMail ? ' và đã gửi về Chuông + Gmail' : ' và đã gửi về Chuông'}!`
          : 'Đã kiểm tra xong — hiện chưa có thêm tin tuyển dụng mới ngoài các tin đã thông báo trước đó.',
      ket_qua: ketQua,
    });
  } catch (error) {
    return res.status(500).json({ thanh_cong: false, thong_bao: error.message });
  }
};

/**
 * POST /api/ai-radar/goi-y-cv-tham-khao
 * Đề xuất mẫu CV ấn tượng hơn + dựng bản CV tham khảo nâng cấp từ chính thông tin hồ sơ người dùng
 */
export const goiYCVThamKhao = async (req, res) => {
  try {
    const cvRecord = await layDuLieuCV(req);
    if (!cvRecord) {
      return res.status(400).json({
        thanh_cong: false,
        thong_bao: 'Vui lòng chọn 1 bản CV để xem gợi ý nâng cấp và mẫu tham khảo phù hợp.',
      });
    }

    let danhSachMauDb = [];
    try {
      danhSachMauDb = await prisma.mauCv.findMany({
        where: { dang_hoat_dong: true },
        orderBy: { ngay_tao: 'desc' },
        take: 12,
      });
    } catch {
      danhSachMauDb = [];
    }

    const ketQua = await taoGoiYCVThamKhao(cvRecord, danhSachMauDb);
    return res.json({
      thanh_cong: true,
      ...ketQua,
    });
  } catch (error) {
    console.error('Lỗi gợi ý CV tham khảo:', error);
    return res.status(500).json({
      thanh_cong: false,
      thong_bao: 'Không thể tạo gợi ý CV tham khảo: ' + error.message,
    });
  }
};
