import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  LayoutTemplate,
  ChevronRight,
  FileText,
  Sparkles,
  Briefcase,
  Globe,
  PenLine,
  RotateCcw,
  Search,
  X,
  Flame,
  Users,
  Star,
  Eye,
  Trophy,
} from 'lucide-react';
import { useKhoLuuTruCV } from '../../store/khoLuuTruCV';
import { useKhoMauAdmin } from '../../store/khoMauAdmin';
import {
  CVMiniPreview,
  ModalThamQuanCV,
  taoDuLieuXemTruocChoMau,
  type TopCVNoiBatItem,
} from '../common/CVMiniPreview';
import {
  ModalChonCheDoDungMau,
  apDungMauVoiCheDo,
} from './ModalChonCheDoDungMau';

import { apiUrl } from '../../config/api';
export type LoaiPhongCachCV = 'don-gian' | 'an-tuong' | 'chuyen-nghiep';
export type NgonNguMauCV = 'vi' | 'en' | 'ja' | 'zh';

/**
 * 4 vị trí ứng tuyển nổi bật hiển thị mặc định.
 * Khi Role Admin thêm mẫu cho bất kỳ vị trí mới nào khác, người dùng gõ vào ô tìm kiếm vẫn lọc ra đầy đủ.
 */
export const VI_TRI_NOI_BAT = [
  'Nhân viên kinh doanh',
  'Lập trình viên',
  'Nhân viên kế toán',
  'Chuyên viên marketing',
] as const;

/**
 * Cấu trúc chuẩn của 1 mẫu CV — thiết kế sẵn để sau này Role Admin upload mẫu mới
 * (ảnh preview + vị trí ứng tuyển bất kỳ + cấu hình bố cục + ngôn ngữ + loại phong cách) từ Database.
 */
export interface MauCVItem {
  id: string;
  mauHeThongId: string;
  ten: string;
  loaiPhongCach: LoaiPhongCachCV;
  ngonNgu: NgonNguMauCV;
  viTriUngTuyen: string;
  nganhNghe: string;
  moTa: string;
  mauChuDao: string;
  soCot: string;
  kieuCot: '1-cot' | '2-cot' | '2-cot-deu' | '3-cot';
  hinhAnhPreview?: string;
}

export const NHAN_PHONG_CACH: Record<
  LoaiPhongCachCV,
  { ten: string; badgeClass: string; icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }> }
> = {
  'don-gian': {
    ten: 'Đơn giản',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200/80',
    icon: FileText,
  },
  'an-tuong': {
    ten: 'Ấn tượng',
    badgeClass: 'bg-[#EEF3FB] text-[#1B499F] border-[#C7D7F4]',
    icon: Sparkles,
  },
  'chuyen-nghiep': {
    ten: 'Chuyên nghiệp',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    icon: Briefcase,
  },
};

export const NHAN_NGON_NGU: Record<NgonNguMauCV, { ma: string; ten: string }> = {
  vi: { ma: 'VI', ten: 'Tiếng Việt' },
  en: { ma: 'EN', ten: 'Tiếng Anh' },
  ja: { ma: 'JA', ten: 'Tiếng Nhật' },
  zh: { ma: 'ZH', ten: 'Tiếng Trung' },
};

/**
 * Danh sách mẫu CV mặc định để trống — toàn bộ mẫu CV được quản lý và tải lên trực tiếp từ Admin (MySQL)
 */
export const DANH_SACH_MAU_CV: MauCVItem[] = [];

const chuanHoaTimKiem = (str: string) =>
  str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();

export function locDanhSachMauCV(
  danhSach: MauCVItem[],
  boLoc: {
    phongCach: LoaiPhongCachCV | 'tat-ca';
    viTri: string;
    ngonNgu: NgonNguMauCV | 'tat-ca';
    tuKhoa: string;
  }
): MauCVItem[] {
  const kw = chuanHoaTimKiem(boLoc.tuKhoa);
  const vt = boLoc.viTri === 'tat-ca' ? '' : chuanHoaTimKiem(boLoc.viTri);

  return danhSach.filter((mau) => {
    const khopPhongCach =
      boLoc.phongCach === 'tat-ca' || mau.loaiPhongCach === boLoc.phongCach;
    const khopNgonNgu =
      boLoc.ngonNgu === 'tat-ca' || mau.ngonNgu === boLoc.ngonNgu;
    const khopViTri =
      !vt ||
      chuanHoaTimKiem(mau.viTriUngTuyen).includes(vt) ||
      chuanHoaTimKiem(mau.nganhNghe).includes(vt);
    const khopTuKhoa =
      !kw ||
      chuanHoaTimKiem(mau.ten).includes(kw) ||
      chuanHoaTimKiem(mau.viTriUngTuyen).includes(kw) ||
      chuanHoaTimKiem(mau.nganhNghe).includes(kw) ||
      chuanHoaTimKiem(mau.moTa).includes(kw);

    return khopPhongCach && khopNgonNgu && khopViTri && khopTuKhoa;
  });
}

interface KhoCVMauProps {
  loaiMacDinh?: LoaiPhongCachCV | 'tat-ca';
  viTriMacDinh?: string;
  daDangNhap?: boolean;
  onYeuCauDangNhap?: (sauKhiDangNhap?: () => void) => void;
  onChuyenTrinhThietKe: (mauId?: string) => void;
  onTaoCVTuViet?: () => void;
}

export const KhoCVMau: React.FC<KhoCVMauProps> = ({
  loaiMacDinh = 'tat-ca',
  viTriMacDinh = 'tat-ca',
  daDangNhap = false,
  onYeuCauDangNhap,
  onChuyenTrinhThietKe,
  onTaoCVTuViet,
}) => {
  const { capNhatDinhDang, chuyenCheDoBoCuc } = useKhoLuuTruCV();
  const { mauTuServer, luotDungMau, tangLuotDungMau } = useKhoMauAdmin();
  const [mauDangChonCheDo, setMauDangChonCheDo] = useState<MauCVItem | null>(null);
  const [boLocPhongCach, setBoLocPhongCach] = useState<
    LoaiPhongCachCV | 'tat-ca' | 'quan-tam-nhieu' | 'danh-gia-cao'
  >(loaiMacDinh);
  const [boLocViTri, setBoLocViTri] = useState<string>(viTriMacDinh);
  const [boLocNgonNgu, setBoLocNgonNgu] = useState<NgonNguMauCV | 'tat-ca'>('tat-ca');
  const [tuKhoa, setTuKhoa] = useState('');
  const [topCVNoiBat, setTopCVNoiBat] = useState<TopCVNoiBatItem[]>([]);
  const [cvThamQuan, setCvThamQuan] = useState<TopCVNoiBatItem | null>(null);

  useEffect(() => {
    axios
      .get(apiUrl('/api/cv-noi-bat'))
      .then((res) => {
        if (res.data?.thanh_cong) {
          setTopCVNoiBat(res.data.danh_sach || []);
        }
      })
      .catch(() => {});
  }, []);

  const handleApDungBoCucTopCV = (item: TopCVNoiBatItem) => {
    const thucThi = () => {
      const cheDo = item.noi_dung_cv?.boCuc?.cheDo;
      if (cheDo === '1-cot' || cheDo === '2-cot' || cheDo === '2-cot-deu' || cheDo === '3-cot') {
        chuyenCheDoBoCuc(cheDo);
      }
      if (item.dinh_dang_cv) {
        capNhatDinhDang({
          mauChuDao: item.dinh_dang_cv.mauChuDao || '#1a91f0',
          fontChu: item.dinh_dang_cv.fontChu || 'Inter',
          coChu: item.dinh_dang_cv.coChu || '14px',
        });
      }
      onChuyenTrinhThietKe('mau-hien-dai');
    };
    if (!daDangNhap && !sessionStorage.getItem('token') && onYeuCauDangNhap) {
      onYeuCauDangNhap(thucThi);
      return;
    }
    thucThi();
  };

  useEffect(() => {
    setBoLocPhongCach(loaiMacDinh);
  }, [loaiMacDinh]);

  useEffect(() => {
    setBoLocViTri(viTriMacDinh);
  }, [viTriMacDinh]);

  const danhSachLoc = useMemo(() => {
    const ketQua = locDanhSachMauCV([...mauTuServer, ...DANH_SACH_MAU_CV], {
      phongCach:
        boLocPhongCach === 'quan-tam-nhieu' || boLocPhongCach === 'danh-gia-cao'
          ? 'tat-ca'
          : boLocPhongCach,
      viTri: boLocViTri,
      ngonNgu: boLocNgonNgu,
      tuKhoa,
    });
    if (boLocPhongCach === 'quan-tam-nhieu') {
      return [...ketQua].sort(
        (a, b) => (luotDungMau[b.id] || 0) - (luotDungMau[a.id] || 0)
      );
    }
    return ketQua;
  }, [mauTuServer, luotDungMau, boLocPhongCach, boLocViTri, boLocNgonNgu, tuKhoa]);

  const maxLuotDung = useMemo(() => {
    const vals = Object.values(luotDungMau);
    return vals.length > 0 ? Math.max(...vals) : 0;
  }, [luotDungMau]);

  const handleChonMau = (mau: MauCVItem) => {
    if (!daDangNhap && !sessionStorage.getItem('token') && onYeuCauDangNhap) {
      onYeuCauDangNhap(() => setMauDangChonCheDo(mau));
      return;
    }
    setMauDangChonCheDo(mau);
  };

  const handleXacNhanDungMau = (
    mau: MauCVItem,
    cheDo: 'giu-noi-dung-mau' | 'tao-tu-dau'
  ) => {
    tangLuotDungMau(mau.id);
    apDungMauVoiCheDo(mau, cheDo);
    setMauDangChonCheDo(null);
    onChuyenTrinhThietKe(mau.mauHeThongId);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-9 space-y-6 animate-fade-in">
      {/* Header Kho Mẫu — Editorial Basic nhưng có điểm nhấn sắc sảo */}
      <div className="relative overflow-hidden bg-white p-6 sm:p-7 rounded-2xl border border-[#E2DED4] shadow-[0_6px_24px_rgba(15,23,42,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="h-1.5 w-full bg-[#1B499F] absolute top-0 left-0 right-0" />
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-[#1B499F] uppercase tracking-wider bg-[#EEF3FB] px-3 py-1 rounded-md border border-[#CFDDF4] inline-flex items-center gap-1.5">
              <LayoutTemplate size={13} />
              Thư viện mẫu CV thực tế
            </span>
            <span className="text-[11px] font-semibold text-slate-600 bg-[#FAF9F6] border border-[#E4E1D9] px-2.5 py-1 rounded-md tabular-nums">
              {mauTuServer.length} mẫu chuẩn A4
            </span>
          </div>
          <h1 className="text-2xl sm:text-[26px] font-extrabold text-slate-900 tracking-tight">
            Kho Mẫu CV Tuyển Dụng Theo Ngành Nghề
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Chọn giữ sẵn nội dung gợi ý của mẫu để chỉnh sửa nhanh, hoặc áp dụng khung bố cục cho hồ sơ trắng.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => (onTaoCVTuViet ? onTaoCVTuViet() : onChuyenTrinhThietKe())}
            className="min-h-[42px] px-4 py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition cursor-pointer inline-flex items-center gap-2 shadow-2xs"
          >
            <PenLine size={14} />
            <span>Tạo CV trống tự viết</span>
          </button>
        </div>
      </div>

      {/* Bộ lọc tổng hợp */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E2DED4] shadow-2xs space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'tat-ca' as const, nhan: 'Tất cả mẫu', icon: LayoutTemplate },
              { id: 'danh-gia-cao' as const, nhan: `Đánh giá cao (${topCVNoiBat.length})`, icon: Trophy },
              { id: 'quan-tam-nhieu' as const, nhan: 'Được chọn nhiều', icon: Flame },
              { id: 'don-gian' as const, nhan: 'Đơn giản', icon: FileText },
              { id: 'chuyen-nghiep' as const, nhan: 'Chuyên nghiệp', icon: Briefcase },
              { id: 'an-tuong' as const, nhan: 'Ấn tượng', icon: Sparkles },
            ].map((tab) => {
              const Icon = tab.icon;
              const dangChon = boLocPhongCach === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBoLocPhongCach(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    dangChon
                      ? 'bg-[#1B499F] text-white border-[#1B499F] shadow-2xs'
                      : 'bg-[#FAF9F6] hover:bg-[#F1EFE9] text-slate-700 border-[#E4E1D9]'
                  }`}
                >
                  <Icon size={14} strokeWidth={1.8} />
                  <span>{tab.nhan}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <div className="relative flex-1 sm:w-60">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                type="text"
                value={tuKhoa}
                onChange={(e) => setTuKhoa(e.target.value)}
                placeholder="Tìm vị trí, ngành nghề..."
                className="w-full text-xs bg-[#FAF9F6] focus:bg-white border border-[#DEDAD0] focus:border-[#1B499F] rounded-xl pl-8 pr-7 py-2.5 text-slate-800 focus:outline-none transition"
              />
              {tuKhoa && (
                <button
                  type="button"
                  onClick={() => setTuKhoa('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <Globe size={14} className="text-[#1B499F] hidden sm:block" />
              <select
                value={boLocNgonNgu}
                onChange={(e) => setBoLocNgonNgu(e.target.value as NgonNguMauCV | 'tat-ca')}
                className="text-xs font-semibold bg-[#FAF9F6] hover:bg-white border border-[#DEDAD0] rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:border-[#1B499F] cursor-pointer"
              >
                <option value="tat-ca">Tất cả ngôn ngữ</option>
                <option value="vi">VI • Tiếng Việt</option>
                <option value="en">EN • Tiếng Anh</option>
                <option value="ja">JA • Tiếng Nhật</option>
                <option value="zh">ZH • Tiếng Trung</option>
              </select>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-[#EFECE6] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1 inline-flex items-center gap-1">
              <Briefcase size={12} className="text-[#15803D]" />
              Vị trí ứng tuyển:
            </span>
            <button
              type="button"
              onClick={() => setBoLocViTri('tat-ca')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                boLocViTri === 'tat-ca'
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-white hover:bg-[#FAF9F6] text-slate-600 border-[#E4E1D9]'
              }`}
            >
              Tất cả vị trí
            </button>
            {VI_TRI_NOI_BAT.map((viTri) => {
              const active = boLocViTri === viTri;
              return (
                <button
                  key={viTri}
                  type="button"
                  onClick={() => setBoLocViTri(viTri)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    active
                      ? 'bg-[#15803D] text-white border-[#15803D] shadow-2xs'
                      : 'bg-white hover:bg-emerald-50/70 text-slate-700 hover:text-[#15803D] border-[#E4E1D9]'
                  }`}
                >
                  {viTri}
                </button>
              );
            })}
          </div>

          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            Hiển thị {danhSachLoc.length} mẫu
          </span>
        </div>
      </div>

      {/* KHU VỰC THAM QUAN CV ĐÁNH GIÁ CAO NHẤT */}
      {boLocPhongCach === 'danh-gia-cao' ? (
        topCVNoiBat.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-2">
            <Trophy size={28} className="mx-auto text-amber-400" />
            <p className="text-sm font-bold text-slate-700">
              Chưa có hồ sơ CV đánh giá cao nào
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {topCVNoiBat.map((item, idx) => {
              const viTri =
                item.noi_dung_cv?.thongTinCaNhan?.viTriUngTuyen || 'Hồ sơ nổi bật';
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-amber-300 transition overflow-hidden flex flex-col group"
                >
                  <div
                    onClick={() => setCvThamQuan(item)}
                    className="bg-slate-100/80 border-b border-slate-100 p-4 flex items-center justify-center relative cursor-pointer"
                  >
                    <span className="absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-[10.5px] font-black shadow-xs">
                      Top #{idx + 1}
                    </span>
                    <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[10.5px] font-extrabold shadow-2xs">
                      <Star size={10} className="fill-amber-400 text-amber-400" />
                      {item.diem_trung_binh > 0 ? item.diem_trung_binh.toFixed(1) : '5.0'} ({item.so_luot_danh_gia})
                    </span>

                    <div className="w-[215px] transition-transform duration-200 group-hover:-translate-y-0.5">
                      <CVMiniPreview
                        noiDung={item.noi_dung_cv}
                        dinhDang={item.dinh_dang_cv}
                        tieuDeFallback={item.tieu_de_cv}
                        size="md"
                        className="shadow-[0_6px_18px_rgba(15,23,42,0.08)]"
                      />
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900 truncate">
                        {item.tieu_de_cv}
                      </h3>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {viTri} • Tác giả: <strong className="text-slate-700">{item.tac_gia}</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCvThamQuan(item)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition cursor-pointer"
                      >
                        <Eye size={13} />
                        <span>Tham quan</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApDungBoCucTopCV(item)}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-[#1B499F] hover:bg-[#14387C] text-white text-xs font-bold transition cursor-pointer"
                      >
                        <span>Dùng bố cục</span>
                        <ChevronRight size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : danhSachLoc.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
          <p className="text-sm font-bold text-slate-700">
            Chưa có mẫu CV nào khớp với bộ lọc hiện tại
          </p>
          <p className="text-xs text-slate-500">
            Thử đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc. Các vị trí mới sẽ tự động hiển thị ngay khi Quản trị viên cập nhật thêm mẫu.
          </p>
          <button
            type="button"
            onClick={() => {
              setBoLocPhongCach('tat-ca');
              setBoLocViTri('tat-ca');
              setBoLocNgonNgu('tat-ca');
              setTuKhoa('');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Xem tất cả mẫu</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {danhSachLoc.map((mau, idx) => {
            const infoPhongCach = NHAN_PHONG_CACH[mau.loaiPhongCach];
            const infoNgonNgu = NHAN_NGON_NGU[mau.ngonNgu];
            const previewData = taoDuLieuXemTruocChoMau(mau);

            return (
              <div
                key={mau.id}
                className="bg-white rounded-2xl border border-[#E2DED4] overflow-hidden shadow-[0_4px_16px_rgba(15,23,42,0.03)] hover:shadow-[0_14px_32px_rgba(15,23,42,0.09)] hover:border-[#BDB7AA] transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  {/* Khung xem trước giao diện CV thực tế trên nền bàn giấy */}
                  <div className="bg-[#EFEDE7] p-5 flex items-center justify-center relative overflow-hidden border-b border-[#E4E1D9]">
                    {boLocPhongCach === 'quan-tam-nhieu' && (
                      <span
                        className={`absolute bottom-3 left-3 z-10 px-2.5 py-0.5 rounded-md text-[10.5px] font-extrabold shadow-2xs ${
                          idx === 0
                            ? 'bg-amber-400 text-slate-950'
                            : idx === 1
                            ? 'bg-slate-300 text-slate-900'
                            : idx === 2
                            ? 'bg-amber-700 text-white'
                            : 'bg-slate-900 text-white'
                        }`}
                      >
                        Hạng #{idx + 1}
                      </span>
                    )}

                    {mau.hinhAnhPreview ? (
                      <img
                        src={mau.hinhAnhPreview}
                        alt={mau.ten}
                        className="w-[220px] aspect-[210/297] object-cover rounded-lg shadow-[0_8px_22px_rgba(15,23,42,0.1)] border border-slate-200 bg-white group-hover:-translate-y-1 transition duration-200"
                      />
                    ) : (
                      <div className="w-[220px] transition-transform duration-200 group-hover:-translate-y-1">
                        <CVMiniPreview
                          noiDung={previewData.noiDung}
                          dinhDang={previewData.dinhDang}
                          tieuDeFallback={mau.ten}
                          size="md"
                          className="shadow-[0_8px_22px_rgba(15,23,42,0.1)]"
                        />
                      </div>
                    )}

                    {/* Nhãn Ngôn ngữ góc trên trái */}
                    <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-white text-slate-700 border border-[#E4E1D9] shadow-2xs">
                      <span className="text-[#1B499F]">{infoNgonNgu.ma}</span>
                      <span>{infoNgonNgu.ten}</span>
                    </span>

                    {/* Nhãn Loại phong cách góc trên phải */}
                    <span
                      className={`absolute top-3 right-3 z-10 text-[10px] font-bold px-2.5 py-0.5 rounded-md border shadow-2xs ${infoPhongCach.badgeClass}`}
                    >
                      {infoPhongCach.ten}
                    </span>
                  </div>

                  {/* Thông tin mô tả mẫu */}
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="font-bold text-slate-900 text-sm truncate">
                        {mau.ten}
                      </h3>
                      <span className="text-[10px] font-semibold text-slate-600 bg-[#FAF9F6] border border-[#E4E1D9] px-2 py-0.5 rounded shrink-0">
                        {mau.soCot}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-[#15803D] mb-1.5 flex items-center gap-1 truncate">
                      <Briefcase size={11} className="shrink-0" />
                      <span>{mau.viTriUngTuyen}</span>
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                      {mau.moTa}
                    </p>

                    <div className="mt-2.5 pt-2.5 border-t border-[#EFECE6] flex items-center justify-between text-[11px]">
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-600 tabular-nums">
                        <Users size={12} className="text-[#1B499F]" />
                        <span>{luotDungMau[mau.id] || 0} lượt chọn</span>
                      </span>
                      {maxLuotDung > 0 && (luotDungMau[mau.id] || 0) === maxLuotDung && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                          <Flame size={10} />
                          Được chọn nhiều
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Nút hành động */}
                <div className="p-4 pt-0">
                  <button
                    type="button"
                    onClick={() => handleChonMau(mau)}
                    className="w-full min-h-[40px] flex items-center justify-center gap-1.5 bg-[#1B499F] hover:bg-[#14377A] text-white font-bold text-xs py-2.5 rounded-xl transition cursor-pointer shadow-2xs"
                  >
                    <span>Dùng Mẫu Này</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ModalThamQuanCV
        cvItem={cvThamQuan}
        onClose={() => setCvThamQuan(null)}
        onApDungBoCuc={handleApDungBoCucTopCV}
      />

      <ModalChonCheDoDungMau
        mauChon={mauDangChonCheDo}
        onClose={() => setMauDangChonCheDo(null)}
        onXacNhan={handleXacNhanDungMau}
      />
    </div>
  );
};

export default KhoCVMau;
