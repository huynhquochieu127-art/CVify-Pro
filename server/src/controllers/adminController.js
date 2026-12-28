// server/src/controllers/adminController.js
import prisma from '../config/db.js';
import { kiemDuyetBangJevModel } from '../utils/jevModerationService.js';
import { guiMailThongBao } from '../config/mail.js';
import {
  isCloudinaryConfigured,
  uploadBufferToCloudinary,
} from '../config/cloudinary.js';
import {
  kiemTraDangHoatDong,
  layThoiGianHoatDongCuoi,
  demSoNguoiDangOnline,
} from '../utils/onlineTracker.js';

// =========================================================================
// 1. THỐNG KÊ TỔNG QUAN CHO ADMIN
// =========================================================================
export const layThongKeAdmin = async (req, res) => {
  try {
    const [
      tongNguoiDung,
      tongCV,
      tongMauCV,
      baiChoDuyet,
      baiDaDuyet,
      tongThongBao,
    ] = await Promise.all([
      prisma.nguoiDung.count(),
      prisma.danhSachCv.count(),
      prisma.mauCv.count({ where: { dang_hoat_dong: true } }).catch(() => 0),
      prisma.baiDangCongDong.count({ where: { trang_thai: 'cho_duyet' } }).catch(() => 0),
      prisma.baiDangCongDong.count({ where: { trang_thai: 'da_duyet' } }).catch(() => 0),
      prisma.thongBaoHeThong.count({ where: { ma_nguoi_nhan: null } }).catch(() => 0),
    ]);

    return res.json({
      thanh_cong: true,
      thong_ke: {
        tongNguoiDung,
        nguoiDungOnline: demSoNguoiDangOnline(),
        tongCV,
        tongMauCV,
        baiChoDuyet,
        baiDaDuyet,
        tongThongBao,
      },
    });
  } catch (error) {
    console.error('Lỗi lấy thống kê Admin:', error);
    return res.status(500).json({
      thanh_cong: false,
      thong_bao: 'Không thể tải thống kê quản trị: ' + error.message,
    });
  }
};

// =========================================================================
// 1B. QUẢN LÝ NGƯỜI DÙNG & TRẠNG THÁI HOẠT ĐỘNG (ONLINE / OFFLINE)
// =========================================================================
export const layDanhSachNguoiDungAdmin = async (req, res) => {
  try {
    const users = await prisma.nguoiDung.findMany({
      orderBy: { ngay_tao: 'desc' },
      select: {
        id: true,
        ho_ten: true,
        email: true,
        vai_tro: true,
        ngay_tao: true,
        _count: {
          select: {
            danh_sach_cv: true,
          },
        },
      },
    });

    const danhSach = users.map((u) => ({
      id: u.id,
      ho_ten: u.ho_ten,
      email: u.email,
      vai_tro: u.vai_tro,
      dang_hoat_dong: kiemTraDangHoatDong(u.id),
      lan_hoat_dong_cuoi: layThoiGianHoatDongCuoi(u.id),
      ngay_tao: u.ngay_tao,
      so_luong_cv: u._count?.danh_sach_cv || 0,
      so_bai_dang: 0,
    }));

    return res.json({
      thanh_cong: true,
      danh_sach: danhSach,
    });
  } catch (error) {
    console.error('Lỗi lấy danh sách người dùng Admin:', error);
    return res.status(500).json({
      thanh_cong: false,
      thong_bao: 'Không thể tải danh sách người dùng: ' + error.message,
    });
  }
};

// =========================================================================
// 2. QUẢN LÝ & UPLOAD MẪU CV (ĐỒNG BỘ TRANG CHỦ / KHO MẪU / ĐỔI MẪU)
// =========================================================================
export const layDanhSachMauCV = async (req, res) => {
  try {
    const danhSach = await prisma.mauCv.findMany({
      where: { dang_hoat_dong: true },
      orderBy: { ngay_tao: 'desc' },
    });

    return res.json({
      thanh_cong: true,
      danh_sach: danhSach,
    });
  } catch (error) {
    console.error('Lỗi lấy danh sách mẫu CV:', error);
    return res.status(500).json({
      thanh_cong: false,
      thong_bao: 'Lỗi tải danh sách mẫu CV: ' + error.message,
    });
  }
};

export const taoMauCVAdmin = async (req, res) => {
  try {
    const {
      ten_mau,
      loai_phong_cach = 'don-gian',
      ngon_ngu = 'vi',
      vi_tri_ung_tuyen = 'Nhân viên kinh doanh',
      nganh_nghe = 'Mọi ngành nghề',
      mo_ta = '',
      mau_chu_dao = '#1a91f0',
      so_cot = '2 Cột (35-65)',
      kieu_cot = '2-cot',
      mau_he_thong_id = 'mau-hien-dai',
      anh_xem_truoc_url = '',
    } = req.body || {};

    if (!ten_mau || !ten_mau.trim()) {
      return res.status(400).json({
        thanh_cong: false,
        thong_bao: 'Vui lòng nhập tên mẫu CV!',
      });
    }

    let anhXemTruoc = anh_xem_truoc_url?.trim() || null;
    if (req.file && req.file.buffer) {
      if (isCloudinaryConfigured()) {
        const uploaded = await uploadBufferToCloudinary(
          req.file.buffer,
          'cvify/mau-cv',
          {
            transformation: [{ width: 1200, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
          }
        );
        anhXemTruoc = uploaded.secure_url;
      } else {
        const mime = req.file.mimetype || 'image/png';
        anhXemTruoc = `data:${mime};base64,${req.file.buffer.toString('base64')}`;
      }
    }

    const mauMoi = await prisma.mauCv.create({
      data: {
        ten_mau: ten_mau.trim(),
        anh_xem_truoc: anhXemTruoc,
        loai_phong_cach,
        ngon_ngu,
        vi_tri_ung_tuyen: vi_tri_ung_tuyen.trim(),
        nganh_nghe: nganh_nghe.trim() || vi_tri_ung_tuyen.trim(),
        mo_ta: mo_ta.trim() || `Mẫu CV chuẩn ATS dành cho vị trí ${vi_tri_ung_tuyen.trim()}.`,
        mau_chu_dao,
        so_cot,
        kieu_cot,
        mau_he_thong_id,
        dang_hoat_dong: true,
      },
    });

    // Tự động gửi thông báo có mẫu CV mới lên Chuông cho toàn bộ người dùng
    await prisma.thongBaoHeThong.create({
      data: {
        ma_nguoi_nhan: null,
        loai: 'admin-duyet',
        tieu_de: `Mẫu CV mới: ${mauMoi.ten_mau}`,
        noi_dung: `Quản trị viên vừa cập nhật mẫu CV mới cho vị trí "${mauMoi.vi_tri_ung_tuyen}". Khám phá ngay trong Kho Mẫu CV!`,
        trang_thai_duyet: 'da-duyet',
        hanh_dong: 'mo-kho-mau',
      },
    });

    return res.status(201).json({
      thanh_cong: true,
      thong_bao: 'Đã tải lên mẫu CV mới và đồng bộ toàn hệ thống!',
      mau_cv: mauMoi,
    });
  } catch (error) {
    console.error('Lỗi tạo mẫu CV:', error);
    return res.status(500).json({
      thanh_cong: false,
      thong_bao: 'Không thể tạo mẫu CV mới: ' + error.message,
    });
  }
};

export const xoaMauCVAdmin = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return res.status(400).json({ thanh_cong: false, thong_bao: 'ID mẫu không hợp lệ!' });
    }
    await prisma.mauCv.delete({ where: { id } });
    return res.json({ thanh_cong: true, thong_bao: 'Đã xóa mẫu CV thành công!' });
  } catch (error) {
    console.error('Lỗi xóa mẫu CV:', error);
    return res.status(500).json({ thanh_cong: false, thong_bao: 'Không thể xóa mẫu CV: ' + error.message });
  }
};

// =========================================================================
// 3. BẢNG TIN CỘNG ĐỒNG — KIỂM DUYỆT 2 TẦNG (JEV MODEL + ADMIN DUYỆT)
// =========================================================================
export const layBaiDangCongDong = async (req, res) => {
  try {
    const danhSach = await prisma.baiDangCongDong.findMany({
      where: { trang_thai: 'da_duyet' },
      orderBy: { ngay_tao: 'desc' },
      include: {
        nguoi_dung: {
          select: { id: true, ho_ten: true, email: true, vai_tro: true },
        },
      },
      take: 30,
    });

    return res.json({
      thanh_cong: true,
      danh_sach: danhSach,
    });
  } catch (error) {
    console.error('Lỗi tải bài đăng cộng đồng:', error);
    return res.status(500).json({
      thanh_cong: false,
      thong_bao: 'Lỗi tải bài đăng cộng đồng: ' + error.message,
    });
  }
};

export const dangBaiCongDong = async (req, res) => {
  try {
    const { noi_dung } = req.body || {};
    if (!noi_dung || !noi_dung.trim()) {
      return res.status(400).json({
        thanh_cong: false,
        thong_bao: 'Vui lòng nhập nội dung bài viết!',
      });
    }

    // TẦNG 1: KIỂM DUYỆT TỰ ĐỘNG BẰNG JEV MODEL (jev-latest)
    const ketQuaJev = await kiemDuyetBangJevModel(noi_dung.trim());

    if (!ketQuaJev.hopLe) {
      // Lập tức CHẶN & XÓA ngay, KHÔNG lưu vào DB, KHÔNG đẩy sang hàng chờ Admin
      return res.status(422).json({
        thanh_cong: false,
        bi_chan_tu_dong: true,
        thong_bao: ketQuaJev.lyDo,
        ket_qua_jev: ketQuaJev,
      });
    }

    // TẦNG 2: Hợp lệ -> Lưu DB ở trạng thái 'cho_duyet' để Admin duyệt cuối
    const hashtags = noi_dung.match(/#[a-zA-Z0-9_À-ỹ]+/g) || ['#ChiaSeKinhNghiem'];

    const baiMoi = await prisma.baiDangCongDong.create({
      data: {
        ma_nguoi_dung: Number(req.nguoiDung.id),
        noi_dung: noi_dung.trim(),
        hashtags,
        trang_thai: 'cho_duyet',
        ket_qua_jev: ketQuaJev,
      },
      include: {
        nguoi_dung: {
          select: { id: true, ho_ten: true, email: true },
        },
      },
    });

    return res.status(201).json({
      thanh_cong: true,
      thong_bao:
        'Bài viết của bạn đã được gửi và đang chờ Quản trị viên duyệt hiển thị!',
      bai_dang: baiMoi,
      ket_qua_jev: ketQuaJev,
    });
  } catch (error) {
    console.error('Lỗi đăng bài cộng đồng:', error);
    return res.status(500).json({
      thanh_cong: false,
      thong_bao: 'Lỗi khi đăng bài: ' + error.message,
    });
  }
};

export const layDanhSachBaiDangAdmin = async (req, res) => {
  try {
    const danhSach = await prisma.baiDangCongDong.findMany({
      orderBy: { ngay_tao: 'desc' },
      include: {
        nguoi_dung: {
          select: { id: true, ho_ten: true, email: true },
        },
      },
      take: 50,
    });

    return res.json({
      thanh_cong: true,
      danh_sach: danhSach,
    });
  } catch (error) {
    console.error('Lỗi tải bài đăng Admin:', error);
    return res.status(500).json({
      thanh_cong: false,
      thong_bao: 'Lỗi tải danh sách bài chờ duyệt: ' + error.message,
    });
  }
};

export const duyetBaiDangAdmin = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { trang_thai, ly_do_tu_choi = '' } = req.body || {};

    if (!['da_duyet', 'tu_choi'].includes(trang_thai)) {
      return res.status(400).json({
        thanh_cong: false,
        thong_bao: 'Trạng thái duyệt không hợp lệ (chỉ nhận da_duyet hoặc tu_choi)!',
      });
    }

    const baiCapNhat = await prisma.baiDangCongDong.update({
      where: { id },
      data: {
        trang_thai,
        ly_do_tu_choi: trang_thai === 'tu_choi' ? ly_do_tu_choi.trim() : null,
        ngay_duyet: new Date(),
      },
      include: {
        nguoi_dung: {
          select: { id: true, ho_ten: true, email: true },
        },
      },
    });

    // Bắn thông báo kết quả duyệt bài về Chuông + gửi Gmail cho tác giả
    if (trang_thai === 'da_duyet') {
      const tieuDeMail = 'Bài viết của bạn đã được Admin duyệt!';
      const noiDungMail = `Bài viết "${baiCapNhat.noi_dung.slice(0, 120)}..." đã được Quản trị viên phê duyệt và hiển thị công khai trên Bảng tin cộng đồng CVify Pro.`;

      await prisma.thongBaoHeThong.create({
        data: {
          ma_nguoi_nhan: baiCapNhat.ma_nguoi_dung,
          loai: 'admin-duyet',
          tieu_de: tieuDeMail,
          noi_dung: noiDungMail,
          trang_thai_duyet: 'da-duyet',
          hanh_dong: 'mo-cong-dong',
        },
      });

      if (baiCapNhat.nguoi_dung?.email && baiCapNhat.nguoi_dung.email.includes('@gmail.com')) {
        guiMailThongBao({
          toEmail: baiCapNhat.nguoi_dung.email,
          tieuDe: tieuDeMail,
          noiDung: noiDungMail,
          nhanTrangThai: 'Đã duyệt bài đăng',
        }).catch((e) => console.warn('Không gửi được email duyệt bài:', e.message));
      }
    } else {
      const tieuDeMail = 'Bài viết cộng đồng chưa được duyệt';
      const noiDungMail = ly_do_tu_choi.trim()
        ? `Lý do từ Quản trị viên: ${ly_do_tu_choi.trim()}`
        : 'Bài viết chưa đáp ứng quy định nội dung cộng đồng CVify Pro.';

      await prisma.thongBaoHeThong.create({
        data: {
          ma_nguoi_nhan: baiCapNhat.ma_nguoi_dung,
          loai: 'admin-duyet',
          tieu_de: tieuDeMail,
          noi_dung: noiDungMail,
          trang_thai_duyet: 'tu-choi',
          hanh_dong: 'mo-cong-dong',
        },
      });

      if (baiCapNhat.nguoi_dung?.email && baiCapNhat.nguoi_dung.email.includes('@gmail.com')) {
        guiMailThongBao({
          toEmail: baiCapNhat.nguoi_dung.email,
          tieuDe: tieuDeMail,
          noiDung: noiDungMail,
          nhanTrangThai: 'Bài đăng bị từ chối',
        }).catch((e) => console.warn('Không gửi được email từ chối:', e.message));
      }
    }

    return res.json({
      thanh_cong: true,
      thong_bao:
        trang_thai === 'da_duyet'
          ? 'Đã duyệt bài viết và gửi thông báo tới tác giả!'
          : 'Đã từ chối bài viết và gửi lý do tới tác giả!',
      bai_dang: baiCapNhat,
    });
  } catch (error) {
    console.error('Lỗi duyệt bài:', error);
    return res.status(500).json({
      thanh_cong: false,
      thong_bao: 'Không thể cập nhật trạng thái bài viết: ' + error.message,
    });
  }
};

export const xoaBaiDangAdmin = async (req, res) => {
  try {
    const id = Number(req.params.id);
    await prisma.baiDangCongDong.delete({ where: { id } });
    return res.json({ thanh_cong: true, thong_bao: 'Đã xóa bài viết thành công!' });
  } catch (error) {
    return res.status(500).json({ thanh_cong: false, thong_bao: 'Lỗi xóa bài viết: ' + error.message });
  }
};

// =========================================================================
// 4. THÔNG BÁO HỆ THỐNG (ADMIN ĐĂNG -> ĐỒNG BỘ LÊN CHUÔNG NGƯỜI DÙNG)
// =========================================================================
export const layThongBaoNguoiDung = async (req, res) => {
  try {
    const userId = req.nguoiDung?.id ? Number(req.nguoiDung.id) : null;
    const danhSach = await prisma.thongBaoHeThong.findMany({
      where: userId
        ? { OR: [{ ma_nguoi_nhan: null }, { ma_nguoi_nhan: userId }] }
        : { ma_nguoi_nhan: null },
      orderBy: { ngay_tao: 'desc' },
      take: 30,
    });

    return res.json({
      thanh_cong: true,
      danh_sach: danhSach,
    });
  } catch (error) {
    console.error('Lỗi tải thông báo hệ thống:', error);
    return res.status(500).json({
      thanh_cong: false,
      thong_bao: 'Lỗi tải thông báo: ' + error.message,
    });
  }
};

export const dangThongBaoAdmin = async (req, res) => {
  try {
    const {
      tieu_de,
      noi_dung,
      loai = 'admin-duyet',
      hanh_dong = 'mo-kho-mau',
    } = req.body || {};

    if (!tieu_de?.trim() || !noi_dung?.trim()) {
      return res.status(400).json({
        thanh_cong: false,
        thong_bao: 'Vui lòng nhập đầy đủ tiêu đề và nội dung thông báo!',
      });
    }

    const tbMoi = await prisma.thongBaoHeThong.create({
      data: {
        ma_nguoi_nhan: null, // Gửi tới toàn bộ người dùng
        loai,
        tieu_de: tieu_de.trim(),
        noi_dung: noi_dung.trim(),
        trang_thai_duyet: loai === 'admin-duyet' ? 'da-duyet' : null,
        hanh_dong,
      },
    });

    // Gửi email thông báo ngầm tới Gmail của các người dùng đã đăng ký
    prisma.nguoiDung
      .findMany({ select: { email: true } })
      .then((users) => {
        const gmailList = users
          .map((u) => u.email)
          .filter((em) => em && em.includes('@gmail.com'));
        if (gmailList.length > 0) {
          return guiMailThongBao({
            toEmail: gmailList.join(','),
            tieuDe: tieu_de.trim(),
            noiDung: noi_dung.trim(),
            nhanTrangThai: 'Thông báo từ Quản trị viên',
          });
        }
        return null;
      })
      .catch((e) => console.warn('Không gửi được email thông báo hàng loạt:', e.message));

    return res.status(201).json({
      thanh_cong: true,
      thong_bao: 'Đã phát hành thông báo lên Chuông và gửi tới Gmail người dùng!',
      data: tbMoi,
    });
  } catch (error) {
    console.error('Lỗi đăng thông báo Admin:', error);
    return res.status(500).json({
      thanh_cong: false,
      thong_bao: 'Không thể gửi thông báo: ' + error.message,
    });
  }
};

export const layDanhSachThongBaoAdmin = async (req, res) => {
  try {
    const danhSach = await prisma.thongBaoHeThong.findMany({
      where: { ma_nguoi_nhan: null },
      orderBy: { ngay_tao: 'desc' },
      take: 30,
    });
    return res.json({ thanh_cong: true, danh_sach: danhSach });
  } catch (error) {
    return res.status(500).json({ thanh_cong: false, thong_bao: 'Lỗi tải thông báo: ' + error.message });
  }
};

export const xoaThongBaoAdmin = async (req, res) => {
  try {
    const id = Number(req.params.id);
    await prisma.thongBaoHeThong.delete({ where: { id } });
    return res.json({ thanh_cong: true, thong_bao: 'Đã xóa thông báo!' });
  } catch (error) {
    return res.status(500).json({ thanh_cong: false, thong_bao: 'Lỗi xóa thông báo: ' + error.message });
  }
};

// =========================================================================
// 5. BẢNG XẾP HẠNG CV ĐÁNH GIÁ CAO NHẤT (ADMIN TỔNG QUAN / TRANG CHỦ / KHO MẪU / ĐỔI MẪU)
// =========================================================================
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

function chuanHoaBanGhiTopCV(row) {
  return {
    id: Number(row.id),
    tieu_de_cv: row.tieu_de_cv || 'CV Chưa đặt tên',
    diem_trung_binh: Number(row.diem_trung_binh || 0),
    so_luot_danh_gia: Number(row.so_luot_danh_gia || 0),
    duoc_trung_bay_mau: Boolean(row.duoc_trung_bay_mau),
    noi_dung_cv: parseJsonSafe(row.noi_dung_cv, {}),
    dinh_dang_cv: parseJsonSafe(row.dinh_dang_cv, {}),
    thu_tu_khoi: parseJsonSafe(row.thu_tu_khoi, []),
    ngay_sua: row.ngay_sua,
    tac_gia: row.ho_ten || 'Thành viên CVify',
    email_tac_gia: row.email || '',
  };
}

export const layTopCVNoiBat = async (req, res) => {
  try {
    const rows = await prisma.$queryRaw`
      SELECT c.id, c.tieu_de_cv, c.diem_trung_binh, c.so_luot_danh_gia, c.duoc_trung_bay_mau,
             c.noi_dung_cv, c.dinh_dang_cv, c.thu_tu_khoi, c.ngay_sua,
             u.ho_ten
      FROM danh_sach_cv c
      INNER JOIN nguoi_dung u ON u.id = c.ma_nguoi_dung
      WHERE c.duoc_trung_bay_mau = 1 OR (c.so_luot_danh_gia >= 1 AND c.diem_trung_binh >= 4.0)
      ORDER BY c.duoc_trung_bay_mau DESC, c.diem_trung_binh DESC, c.so_luot_danh_gia DESC, c.ngay_sua DESC
      LIMIT 12
    `;

    return res.json({
      thanh_cong: true,
      danh_sach: (rows || []).map(chuanHoaBanGhiTopCV),
    });
  } catch (error) {
    console.error('Lỗi tải Top CV nổi bật:', error);
    return res.status(500).json({
      thanh_cong: false,
      thong_bao: 'Lỗi tải danh sách CV nổi bật: ' + error.message,
    });
  }
};

export const layXepHangCVAdmin = async (req, res) => {
  try {
    const rows = await prisma.$queryRaw`
      SELECT c.id, c.tieu_de_cv, c.diem_trung_binh, c.so_luot_danh_gia, c.duoc_trung_bay_mau,
             c.noi_dung_cv, c.dinh_dang_cv, c.thu_tu_khoi, c.ngay_sua,
             u.ho_ten, u.email
      FROM danh_sach_cv c
      INNER JOIN nguoi_dung u ON u.id = c.ma_nguoi_dung
      ORDER BY c.diem_trung_binh DESC, c.so_luot_danh_gia DESC, c.duoc_trung_bay_mau DESC, c.ngay_sua DESC
      LIMIT 20
    `;

    return res.json({
      thanh_cong: true,
      danh_sach: (rows || []).map(chuanHoaBanGhiTopCV),
    });
  } catch (error) {
    console.error('Lỗi tải bảng xếp hạng CV Admin:', error);
    return res.status(500).json({
      thanh_cong: false,
      thong_bao: 'Lỗi tải bảng xếp hạng CV: ' + error.message,
    });
  }
};

export const capNhatTrungBayMauCVAdmin = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const trungBay = req.body?.duoc_trung_bay_mau ? 1 : 0;

    await prisma.$executeRaw`
      UPDATE danh_sach_cv
      SET duoc_trung_bay_mau = ${trungBay}
      WHERE id = ${id}
    `;

    return res.json({
      thanh_cong: true,
      thong_bao: trungBay
        ? 'Đã đưa CV này vào mục Tham quan tại Trang Chủ, Kho Mẫu & Đổi mẫu!'
        : 'Đã gỡ CV này khỏi danh sách trưng bày Kho Mẫu.',
    });
  } catch (error) {
    console.error('Lỗi cập nhật trưng bày CV:', error);
    return res.status(500).json({
      thanh_cong: false,
      thong_bao: 'Lỗi cập nhật trạng thái trưng bày: ' + error.message,
    });
  }
};
