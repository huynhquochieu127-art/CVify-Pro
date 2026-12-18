// server/src/utils/jobRadarWorker.js
import { PrismaClient } from '@prisma/client';
import { quetViecLamTuNguonNgoai } from './jobRadarService.js';
import { guiMailViecLamPhuHop } from '../config/mail.js';

const prisma = new PrismaClient();
const CHU_KY_QUET_MS = 10 * 60 * 1000; // Tự động quét mỗi 10 phút
let workerInterval = null;
let dangQuetToanHeThong = false;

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
 * Quét việc làm mới cho 1 bản ghi đăng ký theo dõi cụ thể
 */
export async function quetChoMotDangKy(sub) {
  const kyNang = parseJsonSafe(sub.ky_nang_cot_loi, []);
  const nguon = parseJsonSafe(sub.nguon_trang_web, ['careerlink', 'topcv', 'open-api']);
  const nguong = Number(sub.nguong_phu_hop || 55);

  const cvProfile = {
    hoTen: sub.ho_ten || 'Ứng viên',
    viTri: sub.vi_tri_muc_tieu || 'Lập trình viên',
    diaChi: sub.khu_vuc || 'Việt Nam',
    kyNang: Array.isArray(kyNang) ? kyNang : [],
    tuKhoaEn: sub.vi_tri_muc_tieu || 'developer',
  };

  const { danhSachViec } = await quetViecLamTuNguonNgoai(cvProfile, nguon);
  const viecDatNguong = danhSachViec.filter((j) => j.diemPhuHop >= nguong);

  // Lấy danh sách hash đã từng gửi cho đăng ký này để chống trùng
  const daGuiRows = await prisma.$queryRaw`
    SELECT hash_url FROM lich_su_viec_lam_radar WHERE ma_dang_ky = ${Number(sub.id)}
  `;
  const daGuiSet = new Set((daGuiRows || []).map((r) => r.hash_url));

  const viecMoi = viecDatNguong.filter((j) => !daGuiSet.has(j.hashUrl)).slice(0, 5);

  // Cập nhật thời điểm quét cuối
  await prisma.$executeRaw`
    UPDATE dang_ky_radar_viec_lam SET lan_quet_cuoi = NOW() WHERE id = ${Number(sub.id)}
  `;

  if (viecMoi.length === 0) {
    return { soTinMoi: 0, viecMoi: [], daGuiMail: false };
  }

  let daGuiMail = false;
  if (Boolean(sub.gui_gmail) && sub.email) {
    try {
      await guiMailViecLamPhuHop({
        toEmail: sub.email,
        tenNguoiDung: sub.ho_ten || 'bạn',
        tenCV: sub.ten_cv || 'CV của bạn',
        viTriMucTieu: sub.vi_tri_muc_tieu,
        danhSachViec: viecMoi,
      });
      daGuiMail = true;
    } catch (err) {
      console.warn('Không thể gửi mail việc làm phù hợp:', err.message);
    }
  }

  // Lưu lịch sử từng tin mới để chống gửi lặp
  for (const job of viecMoi) {
    try {
      await prisma.$executeRaw`
        INSERT IGNORE INTO lich_su_viec_lam_radar
          (ma_dang_ky, ma_nguoi_dung, tieu_de_viec, cong_ty, muc_luong, dia_diem, nguon, url_goc, hash_url, diem_phu_hop, ky_nang_khop, da_gui_mail, ngay_phat_hien)
        VALUES
          (${Number(sub.id)}, ${Number(sub.ma_nguoi_dung)}, ${job.tieuDe}, ${job.congTy}, ${job.mucLuong || 'Thỏa thuận'}, ${job.diaDiem || 'Việt Nam'}, ${job.nguon}, ${job.urlGoc}, ${job.hashUrl}, ${Number(job.diemPhuHop)}, ${JSON.stringify(job.kyNangKhop || [])}, ${daGuiMail ? 1 : 0}, NOW())
      `;
    } catch (err) {
      console.warn('Lỗi lưu lịch sử tin radar:', err.message);
    }
  }

  // Tạo thông báo lên Chuông của người dùng
  if (Boolean(sub.gui_chuong)) {
    const tinDau = viecMoi[0];
    const tieuDeTB =
      viecMoi.length === 1
        ? `Việc làm phù hợp ${tinDau.diemPhuHop}%: ${tinDau.tieuDe}`
        : `Có ${viecMoi.length} tin tuyển dụng mới phù hợp với "${sub.ten_cv}"`;
    const noiDungTB = `${tinDau.tieuDe} tại ${tinDau.congTy} (${tinDau.nguon} • Khớp ${tinDau.diemPhuHop}%).${
      viecMoi.length > 1 ? ` Và ${viecMoi.length - 1} tin khác đã được lưu trong mục Tìm việc theo CV.` : ''
    }`;

    await prisma.thongBaoHeThong.create({
      data: {
        ma_nguoi_nhan: Number(sub.ma_nguoi_dung),
        loai: 'cong-dong',
        tieu_de: tieuDeTB.slice(0, 180),
        noi_dung: noiDungTB,
        trang_thai_duyet: 'da-duyet',
        hanh_dong: 'mo-cong-dong',
      },
    });
  }

  return { soTinMoi: viecMoi.length, viecMoi, daGuiMail };
}

/**
 * Quét định kỳ toàn bộ đăng ký đang bật trên hệ thống
 */
export async function chayChuKyQuetHeThong() {
  if (dangQuetToanHeThong) return;
  dangQuetToanHeThong = true;
  try {
    const subs = await prisma.$queryRaw`
      SELECT d.*, u.email, u.ho_ten
      FROM dang_ky_radar_viec_lam d
      INNER JOIN nguoi_dung u ON u.id = d.ma_nguoi_dung
      WHERE d.dang_bat = 1
      ORDER BY d.lan_quet_cuoi ASC
      LIMIT 30
    `;
    for (const sub of subs || []) {
      try {
        await quetChoMotDangKy(sub);
      } catch (err) {
        console.warn(`Lỗi quét việc làm cho đăng ký #${sub.id}:`, err.message);
      }
    }
  } catch (err) {
    console.warn('Lỗi vòng quét việc làm nền:', err.message);
  } finally {
    dangQuetToanHeThong = false;
  }
}

export function startJobRadarWorker() {
  if (workerInterval) return;
  workerInterval = setInterval(() => {
    chayChuKyQuetHeThong();
  }, CHU_KY_QUET_MS);
  console.log('🔔 Tiến trình tự động theo dõi việc làm phù hợp theo CV đang hoạt động (chu kỳ 10 phút).');
}
