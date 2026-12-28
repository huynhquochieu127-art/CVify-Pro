import { create } from 'zustand';
import axios from 'axios';
import type { ThongTinCV } from '../types/cv';

import { apiUrl } from '../config/api';
export type LoaiThongBao = 'trang-thai-cv' | 'cong-dong' | 'admin-duyet';
export type TrangThaiDuyet = 'cho-duyet' | 'da-duyet' | 'tu-choi';

export interface ThongBaoItem {
  id: string;
  loai: LoaiThongBao;
  tieuDe: string;
  noiDung: string;
  thoiGian: string; // ISO string
  daDoc: boolean;
  trangThaiDuyet?: TrangThaiDuyet;
  hanhDong?: 'mo-trinh-thiet-ke' | 'mo-cong-dong' | 'mo-kho-mau';
}

export interface ThongTinCVChuaLuu {
  ownerId?: string | number | null;
  tieuDe: string;
  hoTen: string;
  viTri: string;
  mauChuDao: string;
  tienDo: number;
  thoiGianSuaCuoi: string; // ISO string
  daAnPopup: boolean;
  banNhapCV?: ThongTinCV;
}

const layCurrentUserId = (): string | null => {
  try {
    const raw = sessionStorage.getItem('nguoiDung');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.id ? String(parsed.id) : null;
  } catch {
    return null;
  }
};

const STORAGE_KEY_THONG_BAO = 'cvify_thong_bao_list_v1';
const STORAGE_KEY_CV_CHUA_LUU = 'cvify_cv_chua_luu_v1';

/**
 * Tính % tiến độ hoàn thành CV thực tế dựa trên các mục ứng viên đã nhập
 */
export function tinhTienDoCV(cv: ThongTinCV): number {
  let diem = 0;
  if (cv.thongTinCaNhan?.hoTen?.trim()) diem += 15;
  if (cv.thongTinCaNhan?.viTriUngTuyen?.trim()) diem += 10;
  if (
    cv.thongTinCaNhan?.email?.trim() ||
    cv.thongTinCaNhan?.soDienThoai?.trim()
  ) {
    diem += 15;
  }
  if (cv.gioiThieu?.trim()) diem += 15;
  if (cv.kinhNghiem && cv.kinhNghiem.length > 0 && cv.kinhNghiem.some((k) => k.viTri?.trim() || k.congTy?.trim())) {
    diem += 20;
  }
  if (cv.hocVan && cv.hocVan.length > 0 && cv.hocVan.some((h) => h.truong?.trim() || h.chuyenNganh?.trim())) {
    diem += 15;
  }
  if (cv.kyNang && cv.kyNang.length > 0) diem += 10;
  return Math.min(100, Math.max(10, diem));
}

export function dinhDangThoiGianTuongDoi(iso: string): string {
  try {
    const diffMs = Date.now() - new Date(iso).getTime();
    const diffPhut = Math.floor(diffMs / 60000);
    if (diffPhut < 1) return 'Vừa xong';
    if (diffPhut < 60) return `${diffPhut} phút trước`;
    const diffGio = Math.floor(diffPhut / 60);
    if (diffGio < 24) return `${diffGio} giờ trước`;
    const diffNgay = Math.floor(diffGio / 24);
    if (diffNgay === 1) return 'Hôm qua';
    return `${diffNgay} ngày trước`;
  } catch {
    return 'Vừa xong';
  }
}

const LEGACY_MOCK_IDS = new Set(['tb-cong-dong-1', 'tb-admin-1']);

function docThongBaoTuLocal(): ThongBaoItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_THONG_BAO);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const clean = parsed.filter(
          (item: ThongBaoItem) => item && !LEGACY_MOCK_IDS.has(item.id)
        );
        localStorage.setItem(STORAGE_KEY_THONG_BAO, JSON.stringify(clean));
        return clean;
      }
    }
  } catch {
    // fallback
  }
  return [];
}

function docCVChuaLuuTuLocal(): ThongTinCVChuaLuu | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CV_CHUA_LUU);
    if (!raw) return null;
    const parsed: ThongTinCVChuaLuu = JSON.parse(raw);
    const currentUid = layCurrentUserId();
    // Chỉ hiển thị bản nháp thuộc đúng tài khoản đang đăng nhập
    if (!currentUid || !parsed.ownerId || String(parsed.ownerId) !== currentUid) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

interface KhoThongBaoState {
  danhSachThongBao: ThongBaoItem[];
  cvChuaLuu: ThongTinCVChuaLuu | null;

  capNhatCVChuaLuu: (cv: ThongTinCV, tieuDe: string) => void;
  xoaCVChuaLuu: () => void;
  anPopupCVChuaLuu: () => void;
  hienLaiPopupNeuCo: () => void;

  themThongBao: (tb: Omit<ThongBaoItem, 'id' | 'thoiGian' | 'daDoc'> & { id?: string }) => void;
  dongBoThongBaoTuServer: () => Promise<void>;
  datLaiKhiDangXuat: () => void;
  danhDauDaDoc: (id: string) => void;
  danhDauDocTatCa: () => void;
}

export const useKhoThongBao = create<KhoThongBaoState>((set, get) => ({
  danhSachThongBao: docThongBaoTuLocal(),
  cvChuaLuu: docCVChuaLuuTuLocal(),

  capNhatCVChuaLuu: (cv, tieuDe) => {
    const tienDo = tinhTienDoCV(cv);
    const now = new Date().toISOString();
    const truocDo = get().cvChuaLuu;

    const banGhiMoi: ThongTinCVChuaLuu = {
      ownerId: layCurrentUserId(),
      tieuDe: tieuDe?.trim() || 'CV Chưa Đặt Tên',
      hoTen: cv.thongTinCaNhan?.hoTen?.trim() || 'Hồ sơ ứng viên',
      viTri: cv.thongTinCaNhan?.viTriUngTuyen?.trim() || 'Chưa cập nhật vị trí',
      mauChuDao: cv.dinhDang?.mauChuDao || '#1a91f0',
      tienDo,
      thoiGianSuaCuoi: now,
      daAnPopup: truocDo?.daAnPopup ?? false,
      banNhapCV: cv,
    };

    try {
      localStorage.setItem(STORAGE_KEY_CV_CHUA_LUU, JSON.stringify(banGhiMoi));
    } catch {
      // Bỏ qua nếu vượt dung lượng localStorage
    }

    // Đồng bộ trực tiếp vào Chuông Thông Báo (mục Trạng thái CV)
    const idThongBaoCV = 'tb-cv-chua-luu';
    const thongBaoCV: ThongBaoItem = {
      id: idThongBaoCV,
      loai: 'trang-thai-cv',
      tieuDe: `CV "${banGhiMoi.tieuDe}" chưa được lưu`,
      noiDung: `Tiến độ hoàn thiện ${tienDo}%. Nhấn để quay lại tiếp tục chỉnh sửa và lưu dữ liệu.`,
      thoiGian: now,
      daDoc: false,
      hanhDong: 'mo-trinh-thiet-ke',
    };

    const danhSachMoi = [
      thongBaoCV,
      ...get().danhSachThongBao.filter((item) => item.id !== idThongBaoCV),
    ];

    try {
      localStorage.setItem(STORAGE_KEY_THONG_BAO, JSON.stringify(danhSachMoi.slice(0, 30)));
    } catch {
      // ignore
    }

    set({ cvChuaLuu: banGhiMoi, danhSachThongBao: danhSachMoi });
  },

  xoaCVChuaLuu: () => {
    localStorage.removeItem(STORAGE_KEY_CV_CHUA_LUU);
    const danhSachMoi = get().danhSachThongBao.filter((item) => item.id !== 'tb-cv-chua-luu');
    try {
      localStorage.setItem(STORAGE_KEY_THONG_BAO, JSON.stringify(danhSachMoi));
    } catch {
      // ignore
    }
    set({ cvChuaLuu: null, danhSachThongBao: danhSachMoi });
  },

  anPopupCVChuaLuu: () => {
    const hienTai = get().cvChuaLuu;
    if (!hienTai) return;
    const capNhat = { ...hienTai, daAnPopup: true };
    try {
      localStorage.setItem(STORAGE_KEY_CV_CHUA_LUU, JSON.stringify(capNhat));
    } catch {
      // ignore
    }
    set({ cvChuaLuu: capNhat });
  },

  hienLaiPopupNeuCo: () => {
    const hienTai = docCVChuaLuuTuLocal();
    if (!hienTai) {
      set({ cvChuaLuu: null });
      return;
    }
    const capNhat = { ...hienTai, daAnPopup: false };
    try {
      localStorage.setItem(STORAGE_KEY_CV_CHUA_LUU, JSON.stringify(capNhat));
    } catch {
      // ignore
    }
    set({ cvChuaLuu: capNhat });
  },

  themThongBao: (tb) => {
    const moi: ThongBaoItem = {
      ...tb,
      id: tb.id || `tb-${Date.now()}`,
      thoiGian: new Date().toISOString(),
      daDoc: false,
    };
    const danhSachMoi = [moi, ...get().danhSachThongBao].slice(0, 30);
    try {
      localStorage.setItem(STORAGE_KEY_THONG_BAO, JSON.stringify(danhSachMoi));
    } catch {
      // ignore
    }
    set({ danhSachThongBao: danhSachMoi });
  },

  dongBoThongBaoTuServer: async () => {
    const token = sessionStorage.getItem('token');
    if (!token) return;
    try {
      const res = await axios.get(apiUrl('/api/thong-bao'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.thanh_cong && Array.isArray(res.data.danh_sach)) {
        const hienTai = get().danhSachThongBao;
        const daDocMap = new Map(hienTai.map((item) => [item.id, item.daDoc]));

        const tuServer: ThongBaoItem[] = res.data.danh_sach.map((tb: any) => {
          const id = `srv-tb-${tb.id}`;
          return {
            id,
            loai: (tb.loai || 'admin-duyet') as LoaiThongBao,
            tieuDe: tb.tieu_de || 'Thông báo từ Quản trị viên',
            noiDung: tb.noi_dung || '',
            thoiGian: tb.ngay_tao || new Date().toISOString(),
            daDoc: daDocMap.has(id) ? Boolean(daDocMap.get(id)) : Boolean(tb.da_doc),
            trangThaiDuyet: tb.trang_thai_duyet || undefined,
            hanhDong: tb.hanh_dong || undefined,
          };
        });

        const localOnly = hienTai.filter((item) => !item.id.startsWith('srv-tb-'));
        const gop = [...tuServer, ...localOnly]
          .sort((a, b) => new Date(b.thoiGian).getTime() - new Date(a.thoiGian).getTime())
          .slice(0, 35);

        try {
          localStorage.setItem(STORAGE_KEY_THONG_BAO, JSON.stringify(gop));
        } catch {
          // ignore
        }
        set({ danhSachThongBao: gop });
      }
    } catch {
      // Bỏ qua nếu server chưa phản hồi
    }
  },

  datLaiKhiDangXuat: () => {
    const hienTai = get().cvChuaLuu;
    const capNhatCV = hienTai ? { ...hienTai, daAnPopup: true } : null;
    if (capNhatCV) {
      try {
        localStorage.setItem(STORAGE_KEY_CV_CHUA_LUU, JSON.stringify(capNhatCV));
      } catch {
        // ignore
      }
    }
    set({ cvChuaLuu: capNhatCV, danhSachThongBao: [] });
  },

  danhDauDaDoc: (id) => {
    const danhSachMoi = get().danhSachThongBao.map((item) =>
      item.id === id ? { ...item, daDoc: true } : item
    );
    try {
      localStorage.setItem(STORAGE_KEY_THONG_BAO, JSON.stringify(danhSachMoi));
    } catch {
      // ignore
    }
    set({ danhSachThongBao: danhSachMoi });
  },

  danhDauDocTatCa: () => {
    const danhSachMoi = get().danhSachThongBao.map((item) => ({
      ...item,
      daDoc: true,
    }));
    try {
      localStorage.setItem(STORAGE_KEY_THONG_BAO, JSON.stringify(danhSachMoi));
    } catch {
      // ignore
    }
    set({ danhSachThongBao: danhSachMoi });
  },
}));
