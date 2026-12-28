import { create } from 'zustand';
import axios from 'axios';
import type {
  MauCVItem,
  LoaiPhongCachCV,
  NgonNguMauCV,
} from '../components/kho-mau/KhoCVMau';

import { apiUrl } from '../config/api';
const STORAGE_KEY_LUOT_DUNG = 'cvify_luot_dung_mau_cv_v1';

function docLuotDungTuLocal(): Record<string, number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LUOT_DUNG);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {};
}

interface KhoMauAdminState {
  mauTuServer: MauCVItem[];
  daTai: boolean;
  luotDungMau: Record<string, number>;
  taiMauCVTuServer: () => Promise<void>;
  tangLuotDungMau: (mauId: string) => void;
}

const VALID_STYLES = new Set(['don-gian', 'an-tuong', 'chuyen-nghiep']);
const VALID_LANGS = new Set(['vi', 'en', 'ja', 'zh']);
const VALID_COLS = new Set(['1-cot', '2-cot', '2-cot-deu', '3-cot']);

export const useKhoMauAdmin = create<KhoMauAdminState>((set, get) => ({
  mauTuServer: [],
  daTai: false,
  luotDungMau: docLuotDungTuLocal(),

  taiMauCVTuServer: async () => {
    try {
      const res = await axios.get(apiUrl('/api/mau-cv'));
      if (res.data?.thanh_cong && Array.isArray(res.data.danh_sach)) {
        const mapped: MauCVItem[] = res.data.danh_sach.map((m: any) => ({
          id: `db-mau-${m.id}`,
          mauHeThongId: m.mau_he_thong_id || 'mau-hien-dai',
          ten: m.ten_mau || 'Mẫu CV Mới',
          loaiPhongCach: (VALID_STYLES.has(m.loai_phong_cach)
            ? m.loai_phong_cach
            : 'don-gian') as LoaiPhongCachCV,
          ngonNgu: (VALID_LANGS.has(m.ngon_ngu) ? m.ngon_ngu : 'vi') as NgonNguMauCV,
          viTriUngTuyen: m.vi_tri_ung_tuyen || 'Nhân viên kinh doanh',
          nganhNghe: m.nganh_nghe || m.vi_tri_ung_tuyen || 'Mọi ngành nghề',
          moTa: m.mo_ta || 'Mẫu CV chuẩn ATS do Quản trị viên CVify Pro cung cấp.',
          mauChuDao: m.mau_chu_dao || '#1a91f0',
          soCot: m.so_cot || '2 Cột (35-65)',
          kieuCot: (VALID_COLS.has(m.kieu_cot) ? m.kieu_cot : '2-cot') as MauCVItem['kieuCot'],
          hinhAnhPreview: m.anh_xem_truoc || undefined,
        }));
        set({ mauTuServer: mapped, daTai: true });
      }
    } catch {
      set({ daTai: true });
    }
  },

  tangLuotDungMau: (mauId: string) => {
    if (!mauId) return;
    const hienTai = get().luotDungMau;
    const capNhat = {
      ...hienTai,
      [mauId]: (hienTai[mauId] || 0) + 1,
    };
    try {
      localStorage.setItem(STORAGE_KEY_LUOT_DUNG, JSON.stringify(capNhat));
    } catch {
      // ignore
    }
    set({ luotDungMau: capNhat });
  },
}));
