// client/src/components/home/TroLyAIRadar.tsx
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  Briefcase,
  Bell,
  Mail,
  FileText,
  Search,
  ExternalLink,
  CheckCircle2,
  X,
  RefreshCw,
  ArrowRight,
  MapPin,
  DollarSign,
  SlidersHorizontal,
  Award,
  Check,
  Power,
  Building2,
  Layers,
} from 'lucide-react';
import { useKhoLuuTruCV } from '../../store/khoLuuTruCV';
import { useKhoThongBao } from '../../store/khoThongBao';
import { CVMiniPreview, taoDuLieuXemTruocChoMau } from '../common/CVMiniPreview';

import { apiUrl } from '../../config/api';
interface CVCaNhanItem {
  id: number | string;
  tieu_de_cv: string;
  ngay_sua?: string;
}

interface ViecLamItem {
  tieuDe: string;
  congTy: string;
  logoCongTy?: string | null;
  mucLuong?: string;
  diaDiem?: string;
  nguon: string;
  urlGoc: string;
  diemPhuHop: number;
  kyNangKhop?: string[];
  moTaNgan?: string;
}

interface DangKyTrangThai {
  id: number;
  maCv: number | null;
  tenCV: string;
  viTriMucTieu: string;
  kyNangCotLoi: string[];
  khuVuc: string;
  nguonTrangWeb: string[];
  nguongPhuHop: number;
  guiGmail: boolean;
  guiChuong: boolean;
  dangBat: boolean;
  lanQuetCuoi?: string | null;
}

interface GoiYCVKetQua {
  hoSoPhanTich: {
    hoTen: string;
    viTri: string;
    kyNang: string[];
    diemHienTai: number;
    diemSauNangCap: number;
  };
  diemCanCaiThien: string[];
  cvThamKhaoNangCap: {
    hoTen: string;
    viTri: string;
    gioiThieuHienTai: string;
    gioiThieuNangCap: string;
    kyNangGoiY: string[];
    kinhNghiemMauSTAR: string[];
  };
  mauDeXuat: Array<{
    id: string;
    tenMau: string;
    phongCach: string;
    viTri: string;
    mauChuDao: string;
    boCuc: string;
    anhXemTruoc?: string | null;
    lyDoDeXuat: string;
  }>;
  nguonThamKhaoNgoai?: Array<{
    nguon: string;
    tieuDe: string;
    moTa: string;
    url: string;
    anhXemTruoc?: string | null;
    nhanNut: string;
    mauNhan: string;
    kieuCot?: string;
  }>;
}

interface TroLyAIRadarProps {
  daDangNhap?: boolean;
  onYeuCauDangNhap?: () => void;
  onApDungMauCV?: (mauId: string) => void;
}

const API_BASE = apiUrl('/api/ai-radar');

export const TroLyAIRadar: React.FC<TroLyAIRadarProps> = ({
  daDangNhap = false,
  onYeuCauDangNhap,
  onApDungMauCV,
}) => {
  const { cv: cvBanNhapHienTai, tieuDeCVHienTai } = useKhoLuuTruCV();

  const [moDrawer, setMoDrawer] = useState(false);
  const [cheDo, setCheDo] = useState<'tim-ngay' | 'theo-doi' | 'tham-khao-cv'>('tim-ngay');

  // Bước 1: Danh sách CV & CV đang chọn
  const [danhSachCV, setDanhSachCV] = useState<CVCaNhanItem[]>([]);
  const [dangTaiCV, setDangTaiCV] = useState(false);
  const [cvChonId, setCvChonId] = useState<string>('draft');

  // Nguồn tuyển dụng & cấu hình thông báo
  const [nguonChon, setNguonChon] = useState<string[]>(['careerlink', 'topcv', 'open-api']);
  const [guiGmail, setGuiGmail] = useState(true);
  const [guiChuong, setGuiChuong] = useState(true);
  const [nguongPhuHop, setNguongPhuHop] = useState(55);

  // Kết quả Tìm việc ngay
  const [dangTimViec, setDangTimViec] = useState(false);
  const [hoSoVuaDoc, setHoSoVuaDoc] = useState<{ tenCV: string; viTri: string; kyNang: string[] } | null>(null);
  const [ketQuaViec, setKetQuaViec] = useState<ViecLamItem[]>([]);
  const [lienKetNhanh, setLienKetNhanh] = useState<Array<{ ten: string; moTa: string; url: string }>>([]);
  const [daTimLanDau, setDaTimLanDau] = useState(false);

  // Trạng thái theo dõi Real-time
  const [dangKyHienTai, setDangKyHienTai] = useState<DangKyTrangThai | null>(null);
  const [lichSuTin, setLichSuTin] = useState<ViecLamItem[]>([]);
  const [dangLuuTheoDoi, setDangLuuTheoDoi] = useState(false);
  const [dangQuetThu, setDangQuetThu] = useState(false);
  const [thongBaoTrangThai, setThongBaoTrangThai] = useState<{ loai: 'ok' | 'err'; text: string } | null>(null);

  // Kết quả Tham khảo CV ấn tượng
  const [dangTaoThamKhao, setDangTaoThamKhao] = useState(false);
  const [ketQuaThamKhao, setKetQuaThamKhao] = useState<GoiYCVKetQua | null>(null);

  const layHeaders = () => {
    const token = sessionStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const taiDanhSachCV = useCallback(async () => {
    const token = sessionStorage.getItem('token');
    if (!token) return;
    setDangTaiCV(true);
    try {
      const res = await axios.get(apiUrl('/api/cv'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list: CVCaNhanItem[] = res.data?.danh_sach || res.data?.danh_sach_cv || [];
      setDanhSachCV(list);
      if (list.length > 0) {
        setCvChonId((prev) =>
          prev === 'draft' || !list.some((c) => String(c.id) === prev)
            ? String(list[0].id)
            : prev
        );
      }
    } catch {
      setDanhSachCV([]);
    } finally {
      setDangTaiCV(false);
    }
  }, [cvChonId]);

  const taiTrangThaiTheoDoi = useCallback(async () => {
    const token = sessionStorage.getItem('token');
    if (!token) return;
    try {
      const res = await axios.get(`${API_BASE}/trang-thai`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.thanh_cong) {
        setDangKyHienTai(res.data.dang_ky || null);
        setLichSuTin(res.data.lich_su || []);
        if (res.data.dang_ky) {
          setGuiGmail(Boolean(res.data.dang_ky.guiGmail));
          setGuiChuong(Boolean(res.data.dang_ky.guiChuong));
          setNguongPhuHop(Number(res.data.dang_ky.nguongPhuHop || 55));
          if (Array.isArray(res.data.dang_ky.nguonTrangWeb) && res.data.dang_ky.nguonTrangWeb.length > 0) {
            setNguonChon(res.data.dang_ky.nguonTrangWeb);
          }
        }
      }
    } catch {
      // Bỏ qua nếu server chưa khởi động lại
    }
  }, []);

  useEffect(() => {
    if (daDangNhap) {
      taiTrangThaiTheoDoi();
    } else {
      setDangKyHienTai(null);
      setLichSuTin([]);
    }
  }, [daDangNhap, taiTrangThaiTheoDoi]);

  const handleMoDrawer = (cheDoMacDinh: 'tim-ngay' | 'theo-doi' | 'tham-khao-cv' = 'tim-ngay') => {
    if (!daDangNhap) {
      if (onYeuCauDangNhap) onYeuCauDangNhap();
      return;
    }
    setCheDo(cheDoMacDinh);
    setMoDrawer(true);
    setThongBaoTrangThai(null);
    taiDanhSachCV();
    taiTrangThaiTheoDoi();
  };

  const taoPayloadCV = () => {
    if (cvChonId !== 'draft') {
      return { cvId: Number(cvChonId), nguonTrangWeb: nguonChon };
    }
    return {
      cvDuLieu: {
        ...cvBanNhapHienTai,
        tieuDe: tieuDeCVHienTai || 'Bản CV đang soạn',
      },
      nguonTrangWeb: nguonChon,
    };
  };

  const toggleNguon = (id: string) => {
    setNguonChon((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      return [...prev, id];
    });
  };

  // Hành động 1: Tìm bài tuyển dụng ngay tại thời điểm này
  const handleTimViecNgay = async () => {
    setDangTimViec(true);
    setThongBaoTrangThai(null);
    try {
      const res = await axios.post(`${API_BASE}/tim-ngay`, taoPayloadCV(), {
        headers: layHeaders(),
      });
      if (res.data?.thanh_cong) {
        setHoSoVuaDoc(res.data.ho_so_phan_tich || null);
        setKetQuaViec(res.data.danh_sach_viec || []);
        setLienKetNhanh(res.data.lien_ket_tim_nhanh || []);
        setDaTimLanDau(true);
      }
    } catch (err: any) {
      setThongBaoTrangThai({
        loai: 'err',
        text: err?.response?.data?.thong_bao || 'Không thể kết nối máy chủ để tìm việc. Vui lòng thử lại.',
      });
    } finally {
      setDangTimViec(false);
    }
  };

  // Hành động 2: Bật theo dõi tự động gửi về Chuông + Gmail
  const handleBatTheoDoiTuDong = async () => {
    setDangLuuTheoDoi(true);
    setThongBaoTrangThai(null);
    try {
      const res = await axios.post(
        `${API_BASE}/dang-ky-realtime`,
        {
          ...taoPayloadCV(),
          guiGmail,
          guiChuong,
          nguongPhuHop,
          quetNgaySauKhiBat: true,
        },
        { headers: layHeaders() }
      );
      if (res.data?.thanh_cong) {
        setThongBaoTrangThai({ loai: 'ok', text: res.data.thong_bao });
        await taiTrangThaiTheoDoi();
        useKhoThongBao.getState().dongBoThongBaoTuServer();
      }
    } catch (err: any) {
      setThongBaoTrangThai({
        loai: 'err',
        text: err?.response?.data?.thong_bao || 'Không thể bật theo dõi lúc này.',
      });
    } finally {
      setDangLuuTheoDoi(false);
    }
  };

  const handleBatTatNhanh = async () => {
    if (!dangKyHienTai) return;
    try {
      const res = await axios.patch(
        `${API_BASE}/dang-ky/${dangKyHienTai.id}/bat-tat`,
        { dangBat: !dangKyHienTai.dangBat },
        { headers: layHeaders() }
      );
      if (res.data?.thanh_cong) {
        setThongBaoTrangThai({ loai: 'ok', text: res.data.thong_bao });
        await taiTrangThaiTheoDoi();
      }
    } catch (err: any) {
      setThongBaoTrangThai({ loai: 'err', text: err?.response?.data?.thong_bao || 'Lỗi cập nhật trạng thái.' });
    }
  };

  const handleQuetKiemTraNgay = async () => {
    setDangQuetThu(true);
    setThongBaoTrangThai(null);
    try {
      const res = await axios.post(`${API_BASE}/quet-thu-ngay`, {}, { headers: layHeaders() });
      if (res.data?.thanh_cong) {
        setThongBaoTrangThai({ loai: 'ok', text: res.data.thong_bao });
        await taiTrangThaiTheoDoi();
        useKhoThongBao.getState().dongBoThongBaoTuServer();
      }
    } catch (err: any) {
      setThongBaoTrangThai({ loai: 'err', text: err?.response?.data?.thong_bao || 'Không thể quét lúc này.' });
    } finally {
      setDangQuetThu(false);
    }
  };

  // Hành động 3: Tìm CV ấn tượng hơn cùng thông tin để tham khảo
  const handleXemCVThamKhao = async () => {
    setDangTaoThamKhao(true);
    setThongBaoTrangThai(null);
    try {
      const res = await axios.post(`${API_BASE}/goi-y-cv-tham-khao`, taoPayloadCV(), {
        headers: layHeaders(),
      });
      if (res.data?.thanh_cong) {
        setKetQuaThamKhao(res.data);
      }
    } catch (err: any) {
      setThongBaoTrangThai({
        loai: 'err',
        text: err?.response?.data?.thong_bao || 'Không thể tải gợi ý CV tham khảo lúc này.',
      });
    } finally {
      setDangTaoThamKhao(false);
    }
  };

  return (
    <>
      {/* ===================================================================== */}
      {/* THẺ GỢI Ý TÌM VIỆC & THAM KHẢO CV NGAY ĐẦU BẢNG TIN CỘNG ĐỒNG        */}
      {/* ===================================================================== */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 mt-0.5">
              <Briefcase size={18} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm sm:text-[15px] font-extrabold text-slate-900">
                  Tìm việc làm phù hợp theo CV &amp; Tham khảo hồ sơ
                </h3>
                {dangKyHienTai?.dangBat && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Đang theo dõi: {dangKyHienTai.tenCV}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Chưa thấy tin tuyển dụng phù hợp trên cộng đồng? Chọn bản CV của bạn để tìm ngay từ{' '}
                <strong className="text-slate-700">CareerLink, TopCV</strong> &amp; các cổng việc làm khác, nhận thông báo tự động qua{' '}
                <strong className="text-slate-700">Chuông + Gmail</strong>, hoặc xem gợi ý CV ấn tượng cùng ngành.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleMoDrawer('tim-ngay')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0a66c2] hover:bg-[#004182] text-white text-xs font-bold shadow-xs transition cursor-pointer"
            >
              <Search size={14} />
              <span>Tìm việc theo CV</span>
            </button>
            <button
              type="button"
              onClick={() => handleMoDrawer('tham-khao-cv')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-bold transition cursor-pointer"
            >
              <Award size={14} className="text-[#0a66c2]" />
              <span>Tham khảo CV</span>
            </button>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* KHUNG DRAWER TƯƠNG TÁC: CHỌN CV -> TÌM NGAY / THÔNG BÁO / THAM KHẢO   */}
      {/* ===================================================================== */}
      {moDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40">
          <div className="w-full max-w-2xl bg-white h-full border-l border-slate-200 shadow-[0_12px_36px_rgba(15,23,42,0.12)] flex flex-col overflow-hidden">
            {/* Đầu Drawer */}
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                  <Briefcase size={17} />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    Tìm Việc Làm &amp; Tham Khảo CV
                  </h3>
                  <p className="text-[11.5px] text-slate-500">
                    Đối chiếu trực tiếp hồ sơ của bạn với tin tuyển dụng bên ngoài
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMoDrawer(false)}
                className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                aria-label="Đóng"
              >
                <X size={18} />
              </button>
            </div>

            {/* Nội dung cuộn */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50/60">
              {/* BƯỚC 1: CHỌN BẢN CV */}
              <div className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold text-slate-900 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#0a66c2] text-white text-[11px] flex items-center justify-center font-bold">
                      1
                    </span>
                    Chọn bản CV bạn muốn đối chiếu
                  </label>
                  <button
                    type="button"
                    onClick={taiDanhSachCV}
                    className="text-[11px] font-semibold text-slate-500 hover:text-[#0a66c2] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw size={11} className={dangTaiCV ? 'animate-spin' : ''} />
                    Làm mới
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {danhSachCV.map((item) => {
                    const selected = cvChonId === String(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setCvChonId(String(item.id))}
                        className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border text-left transition cursor-pointer ${
                          selected
                            ? 'bg-blue-50/80 border-[#0a66c2] text-[#0a66c2]'
                            : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText size={14} className="shrink-0" />
                          <span className="text-xs font-bold truncate">{item.tieu_de_cv}</span>
                        </div>
                        {selected && <CheckCircle2 size={14} className="shrink-0" />}
                      </button>
                    );
                  })}

                  {danhSachCV.length === 0 && (
                    <button
                      type="button"
                      onClick={() => setCvChonId('draft')}
                      className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border text-left transition cursor-pointer ${
                        cvChonId === 'draft'
                          ? 'bg-blue-50/80 border-[#0a66c2] text-[#0a66c2]'
                          : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText size={14} className="shrink-0" />
                        <span className="text-xs font-bold truncate">
                          Bản CV đang soạn ({tieuDeCVHienTai || 'Chưa đặt tên'})
                        </span>
                      </div>
                      {cvChonId === 'draft' && <CheckCircle2 size={14} className="shrink-0" />}
                    </button>
                  )}
                </div>
              </div>

              {/* BƯỚC 2: CHỌN CHẾ ĐỘ (3 NHÁNH RÕ RÀNG) */}
              <div className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-3">
                <p className="text-xs font-extrabold text-slate-900 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#0a66c2] text-white text-[11px] flex items-center justify-center font-bold">
                    2
                  </span>
                  Bạn muốn làm gì với bản CV này?
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCheDo('tim-ngay');
                      setThongBaoTrangThai(null);
                    }}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      cheDo === 'tim-ngay'
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Search size={15} className={cheDo === 'tim-ngay' ? 'text-sky-300 mb-1.5' : 'text-[#0a66c2] mb-1.5'} />
                    <p className="text-xs font-bold">Tìm việc ngay bây giờ</p>
                    <p className={`text-[10.5px] mt-0.5 ${cheDo === 'tim-ngay' ? 'text-slate-300' : 'text-slate-500'}`}>
                      Xem tin tuyển dụng khớp CV lúc này
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCheDo('theo-doi');
                      setThongBaoTrangThai(null);
                    }}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      cheDo === 'theo-doi'
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Bell size={15} className={cheDo === 'theo-doi' ? 'text-emerald-300 mb-1.5' : 'text-emerald-600 mb-1.5'} />
                    <p className="text-xs font-bold">Nhận báo khi có tin mới</p>
                    <p className={`text-[10.5px] mt-0.5 ${cheDo === 'theo-doi' ? 'text-slate-300' : 'text-slate-500'}`}>
                      Tự động báo về Chuông &amp; Gmail
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCheDo('tham-khao-cv');
                      setThongBaoTrangThai(null);
                    }}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      cheDo === 'tham-khao-cv'
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Award size={15} className={cheDo === 'tham-khao-cv' ? 'text-amber-300 mb-1.5' : 'text-amber-600 mb-1.5'} />
                    <p className="text-xs font-bold">Tham khảo CV ấn tượng</p>
                    <p className={`text-[10.5px] mt-0.5 ${cheDo === 'tham-khao-cv' ? 'text-slate-300' : 'text-slate-500'}`}>
                      So sánh &amp; gợi ý nâng cấp hồ sơ
                    </p>
                  </button>
                </div>
              </div>

              {/* Thông báo phản hồi chung */}
              {thongBaoTrangThai && (
                <div
                  className={`p-3.5 rounded-xl border text-xs font-semibold flex items-start gap-2 ${
                    thongBaoTrangThai.loai === 'ok'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}
                >
                  <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
                  <span>{thongBaoTrangThai.text}</span>
                </div>
              )}

              {/* ============================================================= */}
              {/* CHẾ ĐỘ A: TÌM VIỆC NGAY TẠI THỜI ĐIỂM NÀY                     */}
              {/* ============================================================= */}
              {cheDo === 'tim-ngay' && (
                <div className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-4">
                  <div className="space-y-2">
                    <p className="text-[11.5px] font-bold text-slate-700 flex items-center gap-1.5">
                      <SlidersHorizontal size={13} className="text-slate-400" />
                      Nguồn tuyển dụng cần tìm:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { id: 'topcv', nhan: 'TopCV.vn' },
                        { id: 'careerlink', nhan: 'CareerLink.vn' },
                        { id: 'open-api', nhan: 'VietnamWorks.com' },
                      ].map((src) => {
                        const active = nguonChon.includes(src.id);
                        return (
                          <button
                            key={src.id}
                            type="button"
                            onClick={() => toggleNguon(src.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                              active
                                ? 'bg-blue-50 border-[#0a66c2] text-[#0a66c2]'
                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {active && <Check size={12} />}
                            <span>{src.nhan}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleTimViecNgay}
                    disabled={dangTimViec}
                    className="w-full py-2.5 rounded-xl bg-[#0a66c2] hover:bg-[#004182] disabled:bg-blue-300 text-white text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    {dangTimViec ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" />
                        <span>Đang đối chiếu CV và tìm bài tuyển dụng...</span>
                      </>
                    ) : (
                      <>
                        <Search size={14} />
                        <span>Tìm bài tuyển dụng phù hợp ngay</span>
                      </>
                    )}
                  </button>

                  {hoSoVuaDoc && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-1.5">
                      <p className="font-bold text-slate-800">
                        Đang đối chiếu theo: <span className="text-[#0a66c2]">{hoSoVuaDoc.viTri}</span>
                      </p>
                      {hoSoVuaDoc.kyNang.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {hoSoVuaDoc.kyNang.slice(0, 8).map((sk) => (
                            <span
                              key={sk}
                              className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-medium text-slate-600"
                            >
                              {sk}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Đường dẫn lọc trực tiếp trên TopCV & CareerLink */}
                  {lienKetNhanh.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {lienKetNhanh.map((lk) => (
                        <a
                          key={lk.ten}
                          href={lk.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-2 p-3 rounded-xl bg-blue-50/50 border border-blue-200/70 hover:bg-blue-50 transition group"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-slate-900">{lk.ten}</p>
                            <p className="text-[11px] text-slate-500 truncate">{lk.moTa}</p>
                          </div>
                          <ExternalLink size={14} className="text-[#0a66c2] shrink-0 group-hover:translate-x-0.5 transition" />
                        </a>
                      ))}
                    </div>
                  )}

                  {/* Danh sách việc làm trả về */}
                  {daTimLanDau && ketQuaViec.length === 0 && !dangTimViec && (
                    <p className="text-xs text-slate-500 text-center py-4">
                      Chưa lấy được bài tuyển dụng trực tiếp trong lượt quét này. Bạn có thể bấm 2 liên kết TopCV / CareerLink ở trên để xem ngay danh sách đã lọc đúng vị trí của bạn.
                    </p>
                  )}

                  {ketQuaViec.length > 0 && (
                    <div className="space-y-2.5">
                      <p className="text-xs font-extrabold text-slate-800">
                        Tìm thấy {ketQuaViec.length} vị trí phù hợp với CV của bạn:
                      </p>
                      {ketQuaViec.map((job, idx) => (
                        <div
                          key={`${job.urlGoc}-${idx}`}
                          className="p-3.5 rounded-xl border border-slate-200/90 hover:border-blue-300 bg-white transition space-y-2"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3 min-w-0 flex-1">
                              {job.logoCongTy && (
                                <img
                                  src={job.logoCongTy}
                                  alt={job.congTy}
                                  referrerPolicy="no-referrer"
                                  onError={(e) => {
                                    (e.currentTarget as HTMLImageElement).style.display = 'none';
                                  }}
                                  className="w-11 h-11 rounded-xl border border-slate-200/90 bg-white p-1 object-contain shrink-0 shadow-2xs"
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <h4 className="text-xs sm:text-[13px] font-extrabold text-slate-900 leading-snug">
                                  {job.tieuDe}
                                </h4>
                                <p className="text-[11.5px] font-semibold text-slate-600 mt-0.5 flex items-center gap-1.5">
                                  <Building2 size={12} className="text-slate-400 shrink-0" />
                                  <span className="truncate">{job.congTy}</span>
                                </p>
                              </div>
                            </div>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold shrink-0 ${
                                job.diemPhuHop >= 70
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-blue-50 text-[#0a66c2] border border-blue-200'
                              }`}
                            >
                              Khớp {job.diemPhuHop}%
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                            <span className="inline-flex items-center gap-1">
                              <MapPin size={11} />
                              {job.diaDiem || 'Việt Nam'}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <DollarSign size={11} />
                              {job.mucLuong || 'Thỏa thuận'}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                              Nguồn: {job.nguon}
                            </span>
                          </div>

                          {job.kyNangKhop && job.kyNangKhop.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {job.kyNangKhop.map((sk) => (
                                <span
                                  key={sk}
                                  className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10.5px] font-semibold"
                                >
                                  ✓ {sk}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="pt-1 flex items-center justify-end">
                            <a
                              href={job.urlGoc}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#0a66c2] hover:underline"
                            >
                              <span>Xem tin &amp; Ứng tuyển</span>
                              <ExternalLink size={12} />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ============================================================= */}
              {/* CHẾ ĐỘ B: BẬT THÔNG BÁO TỰ ĐỘNG QUA CHUÔNG & GMAIL            */}
              {/* ============================================================= */}
              {cheDo === 'theo-doi' && (
                <div className="space-y-4">
                  <div className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-4">
                    <div>
                      <h4 className="text-xs sm:text-[13px] font-extrabold text-slate-900">
                        Nhận thông báo ngay khi có bài tuyển dụng phù hợp với CV
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        Hệ thống sẽ tự động kiểm tra định kỳ các trang tuyển dụng đã chọn. Ngay khi xuất hiện tin mới đạt mức phù hợp, bạn sẽ nhận được thông báo mà không cần tự đi tìm thủ công.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                        <input
                          type="checkbox"
                          checked={guiChuong}
                          onChange={(e) => setGuiChuong(e.target.checked)}
                          className="w-4 h-4 accent-[#0a66c2]"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                            <Bell size={13} className="text-[#0a66c2]" />
                            Chuông thông báo tài khoản
                          </p>
                          <p className="text-[10.5px] text-slate-500">Hiện trực tiếp ngay trên thanh Header</p>
                        </div>
                      </label>

                      <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                        <input
                          type="checkbox"
                          checked={guiGmail}
                          onChange={(e) => setGuiGmail(e.target.checked)}
                          className="w-4 h-4 accent-[#0a66c2]"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                            <Mail size={13} className="text-emerald-600" />
                            Gửi về Gmail đăng ký
                          </p>
                          <p className="text-[10.5px] text-slate-500">Gửi kèm danh sách tin &amp; link ứng tuyển</p>
                        </div>
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-xs font-semibold text-slate-600">
                        Chỉ thông báo khi độ phù hợp đạt từ:
                      </span>
                      <div className="flex items-center gap-1.5">
                        {[50, 55, 65, 75].map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setNguongPhuHop(m)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer transition ${
                              nguongPhuHop === m
                                ? 'bg-[#0a66c2] text-white border-[#0a66c2]'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            ≥ {m}%
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleBatTheoDoiTuDong}
                      disabled={dangLuuTheoDoi}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      {dangLuuTheoDoi ? (
                        <>
                          <RefreshCw size={14} className="animate-spin" />
                          <span>Đang kích hoạt &amp; kiểm tra tin mới...</span>
                        </>
                      ) : (
                        <>
                          <Bell size={14} />
                          <span>{dangKyHienTai ? 'Cập nhật CV theo dõi & Bật thông báo' : 'Bật thông báo tự động cho CV này'}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Trạng thái cấu hình đang chạy */}
                  {dangKyHienTai && (
                    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-extrabold text-slate-900">
                            Trạng thái theo dõi hiện tại
                          </p>
                          <p className="text-[11.5px] text-slate-500 mt-0.5">
                            CV: <strong>{dangKyHienTai.tenCV}</strong> • Vị trí: <strong>{dangKyHienTai.viTriMucTieu}</strong>
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            dangKyHienTai.dangBat
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {dangKyHienTai.dangBat ? '● Đang bật' : 'Đã tạm tắt'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleQuetKiemTraNgay}
                          disabled={dangQuetThu}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0a66c2] text-xs font-bold transition cursor-pointer"
                        >
                          <RefreshCw size={13} className={dangQuetThu ? 'animate-spin' : ''} />
                          <span>{dangQuetThu ? 'Đang kiểm tra...' : 'Kiểm tra tin mới ngay'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleBatTatNhanh}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                        >
                          <Power size={13} />
                          <span>{dangKyHienTai.dangBat ? 'Tạm tắt thông báo' : 'Bật lại thông báo'}</span>
                        </button>
                      </div>

                      {lichSuTin.length > 0 && (
                        <div className="pt-3 border-t border-slate-100 space-y-2">
                          <p className="text-[11.5px] font-extrabold text-slate-700">
                            Tin tuyển dụng đã phát hiện gần đây ({lichSuTin.length}):
                          </p>
                          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                            {lichSuTin.map((item, i) => (
                              <a
                                key={`${item.urlGoc}-${i}`}
                                href={item.urlGoc}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50/60 border border-slate-200/80 transition"
                              >
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-slate-900 truncate">{item.tieuDe}</p>
                                  <p className="text-[11px] text-slate-500 truncate">
                                    {item.congTy} • {item.nguon} • Khớp {item.diemPhuHop}%
                                  </p>
                                </div>
                                <ExternalLink size={13} className="text-[#0a66c2] shrink-0" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ============================================================= */}
              {/* CHẾ ĐỘ C: THAM KHẢO CV ẤN TƯỢNG CÙNG THÔNG TIN                */}
              {/* ============================================================= */}
              {cheDo === 'tham-khao-cv' && (
                <div className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-4">
                  <div>
                    <h4 className="text-xs sm:text-[13px] font-extrabold text-slate-900">
                      So sánh &amp; Gợi ý bản CV ấn tượng hơn cùng thông tin của bạn
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Hệ thống sẽ đọc thông tin CV bạn vừa chọn, chỉ ra điểm cần nâng cấp và dựng sẵn bản tham khảo theo bố cục ấn tượng, rõ số liệu hơn để bạn đối chiếu.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleXemCVThamKhao}
                    disabled={dangTaoThamKhao}
                    className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-[#0a66c2] disabled:bg-slate-400 text-white text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    {dangTaoThamKhao ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" />
                        <span>Đang phân tích hồ sơ &amp; dựng bản tham khảo...</span>
                      </>
                    ) : (
                      <>
                        <Award size={14} />
                        <span>Xem gợi ý nâng cấp &amp; CV tham khảo</span>
                      </>
                    )}
                  </button>

                  {ketQuaThamKhao && (
                    <div className="space-y-4 pt-1">
                      {/* So sánh điểm hồ sơ */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                          <p className="text-[11px] font-semibold text-slate-500">CV hiện tại của bạn</p>
                          <p className="text-xl font-black text-slate-900 mt-0.5">
                            {ketQuaThamKhao.hoSoPhanTich.diemHienTai}/100
                          </p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
                          <p className="text-[11px] font-semibold text-emerald-700">Tiềm năng sau nâng cấp</p>
                          <p className="text-xl font-black text-emerald-700 mt-0.5">
                            {ketQuaThamKhao.hoSoPhanTich.diemSauNangCap}/100
                          </p>
                        </div>
                      </div>

                      {/* Điểm cần cải thiện */}
                      <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-1.5">
                        <p className="text-xs font-extrabold text-amber-900">Điểm nên bổ sung để CV nổi bật hơn:</p>
                        <ul className="space-y-1 text-xs text-amber-900/90 list-disc pl-4">
                          {ketQuaThamKhao.diemCanCaiThien.map((d, i) => (
                            <li key={i}>{d}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Bản CV Tham Khảo viết lại từ chính thông tin của bạn */}
                      <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/30 space-y-3">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-extrabold text-slate-900">
                            Bản tham khảo nâng cấp cho {ketQuaThamKhao.cvThamKhaoNangCap.hoTen} ({ketQuaThamKhao.cvThamKhaoNangCap.viTri})
                          </p>
                        </div>

                        <div className="space-y-1">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            1. Gợi ý viết lại phần Giới thiệu bản thân
                          </p>
                          <p className="text-xs text-slate-800 bg-white p-3 rounded-xl border border-slate-200 leading-relaxed">
                            {ketQuaThamKhao.cvThamKhaoNangCap.gioiThieuNangCap}
                          </p>
                        </div>

                        <div className="space-y-1">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            2. Gợi ý diễn đạt Kinh nghiệm / Thành tích rõ số liệu
                          </p>
                          <ul className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5 text-xs text-slate-700 list-disc pl-6">
                            {ketQuaThamKhao.cvThamKhaoNangCap.kinhNghiemMauSTAR.map((line, i) => (
                              <li key={i}>{line}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Top 3 mẫu CV ấn tượng phù hợp */}
                      <div className="space-y-2">
                        <p className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                          <Layers size={14} className="text-[#0a66c2]" />
                          Mẫu CV ấn tượng phù hợp với vị trí của bạn:
                        </p>
                        <div className="space-y-2">
                          {ketQuaThamKhao.mauDeXuat.map((m, idx) => (
                            <div
                              key={`${m.id}-${idx}`}
                              className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span
                                    className="w-3 h-3 rounded-full shrink-0"
                                    style={{ backgroundColor: m.mauChuDao }}
                                  />
                                  <p className="text-xs font-extrabold text-slate-900 truncate">{m.tenMau}</p>
                                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold shrink-0">
                                    {m.phongCach}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500 mt-1">{m.lyDoDeXuat}</p>
                              </div>

                              {onApDungMauCV && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setMoDrawer(false);
                                    onApDungMauCV(m.id);
                                  }}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0a66c2] hover:bg-[#004182] text-white text-[11px] font-bold shrink-0 cursor-pointer transition"
                                >
                                  <span>Dùng mẫu</span>
                                  <ArrowRight size={12} />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 3 Nguồn Tham Khảo CV Bên Ngoài (TopCV, CVwizard, Việc Làm 24h) */}
                      {ketQuaThamKhao.nguonThamKhaoNgoai &&
                        ketQuaThamKhao.nguonThamKhaoNgoai.length > 0 && (
                          <div className="space-y-2 pt-2 border-t border-slate-100">
                            <p className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                              <ExternalLink size={14} className="text-[#0a66c2]" />
                              Tham khảo thêm CV cùng ngành từ 3 nền tảng khác:
                            </p>
                            <div className="space-y-2.5">
                              {ketQuaThamKhao.nguonThamKhaoNgoai.map((src) => {
                                const previewMini = taoDuLieuXemTruocChoMau({
                                  ten: src.tieuDe,
                                  viTriUngTuyen: ketQuaThamKhao.hoSoPhanTich.viTri,
                                  ngonNgu: 'vi',
                                  kieuCot: src.kieuCot || '2-cot',
                                  mauChuDao: src.mauNhan,
                                });
                                return (
                                  <a
                                    key={src.nguon}
                                    href={src.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-blue-300 hover:shadow-xs transition flex items-center gap-3.5 group"
                                  >
                                    {/* Ảnh xem trước CV thực tế bên trái */}
                                    <div className="w-16 shrink-0">
                                      {src.anhXemTruoc ? (
                                        <img
                                          src={src.anhXemTruoc}
                                          alt={src.tieuDe}
                                          referrerPolicy="no-referrer"
                                          className="w-full aspect-[210/297] object-cover rounded-md border border-slate-200 shadow-2xs group-hover:scale-[1.03] transition"
                                        />
                                      ) : (
                                        <CVMiniPreview
                                          noiDung={previewMini.noiDung}
                                          dinhDang={previewMini.dinhDang}
                                          tieuDeFallback={src.tieuDe}
                                          size="sm"
                                          className="group-hover:scale-[1.03] transition"
                                        />
                                      )}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center gap-2">
                                        <span
                                          className="px-2 py-0.5 rounded-md text-[10px] font-extrabold text-white shrink-0"
                                          style={{ backgroundColor: src.mauNhan }}
                                        >
                                          {src.nguon}
                                        </span>
                                        <p className="text-xs font-extrabold text-slate-900 truncate group-hover:text-[#0a66c2] transition">
                                          {src.tieuDe}
                                        </p>
                                      </div>
                                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed line-clamp-2">
                                        {src.moTa}
                                      </p>
                                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0a66c2] mt-1.5">
                                        <span>{src.nhanNut}</span>
                                        <ExternalLink size={11} />
                                      </span>
                                    </div>
                                  </a>
                                );
                              })}
                            </div>
                          </div>
                        )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TroLyAIRadar;
