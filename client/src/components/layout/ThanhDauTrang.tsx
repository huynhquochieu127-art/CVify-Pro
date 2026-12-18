import React, { useState, useRef, useEffect } from 'react';
import {
  User,
  LogOut,
  ChevronDown,
  Mail,
  ShieldCheck,
  X,
  PenLine,
  FolderKanban,
  LayoutTemplate,
  UserCheck,
  Home,
  Menu,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { ChuongThongBao } from './ChuongThongBao';
import type { ThongBaoItem } from '../../store/khoThongBao';
import type { ManHinhType } from './ThanhTaskbar';
import { VI_TRI_NOI_BAT, type LoaiPhongCachCV } from '../kho-mau/KhoCVMau';

export interface NguoiDung {
  id?: number | string;
  ten: string;
  email: string;
  avatar?: string;
  vai_tro?: string;
}

interface ThanhDauTrangProps {
  nguoiDung: NguoiDung | null;
  manHinhHienTai?: ManHinhType;
  onChuyenManHinh?: (manHinh: ManHinhType) => void;
  onTaoCVMoi?: () => void;
  onTaoCVTuViet?: () => void;
  onChonKhoMauFilter?: (loai?: LoaiPhongCachCV | 'tat-ca', viTri?: string) => void;
  onMoDangNhap: () => void;
  onMoDangKy: () => void;
  onDangXuat: () => void;
  onVeTrangChu: () => void;
  onChonHanhDongThongBao?: (hanhDong?: ThongBaoItem['hanhDong']) => void;
  coTaskbar?: boolean;
}

export const ThanhDauTrang: React.FC<ThanhDauTrangProps> = ({
  nguoiDung,
  manHinhHienTai = 'trang-chu',
  onChuyenManHinh,
  onTaoCVMoi,
  onTaoCVTuViet,
  onChonKhoMauFilter,
  onMoDangNhap,
  onMoDangKy,
  onDangXuat,
  onVeTrangChu,
  onChonHanhDongThongBao,
}) => {
  const [moDropdownUser, setMoDropdownUser] = useState(false);
  const [moDropdownTaoCV, setMoDropdownTaoCV] = useState(false);
  const [moMenuMobile, setMoMenuMobile] = useState(false);
  const [moModalThongTin, setMoModalThongTin] = useState(false);
  const [loiAnhAvatar, setLoiAnhAvatar] = useState(false);

  const userDropdownRef = useRef<HTMLDivElement>(null);
  const taoCVDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLoiAnhAvatar(false);
  }, [nguoiDung?.avatar]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setMoDropdownUser(false);
      }
      if (taoCVDropdownRef.current && !taoCVDropdownRef.current.contains(event.target as Node)) {
        setMoDropdownTaoCV(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const chuCaiDau = nguoiDung?.ten
    ? nguoiDung.ten.trim().charAt(0).toUpperCase()
    : 'U';

  const dieuHuong = (mh: ManHinhType) => {
    setMoMenuMobile(false);
    setMoDropdownTaoCV(false);
    if (onChuyenManHinh) onChuyenManHinh(mh);
  };

  const isTaoCVActive = manHinhHienTai === 'tao-cv' || manHinhHienTai === 'trinh-thiet-ke';

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/75 print:hidden">
        <div className="h-16 max-w-[1400px] mx-auto px-5 sm:px-9 flex md:grid md:grid-cols-[1fr_auto_1fr] items-center justify-between gap-4">
          {/* TRÁI: LOGO BIỂU TƯỢNG RIÊNG CỦA CVIFY STUDIO */}
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={onVeTrangChu}
              className="flex items-center gap-2.5 cursor-pointer group shrink-0 text-left"
            >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0f172a] via-[#1d4ed8] to-[#38bdf8] p-[1px] shadow-sm group-hover:shadow-md group-hover:scale-[1.03] transition">
              <div className="w-full h-full rounded-[11px] bg-gradient-to-br from-[#111c44] to-[#1d4ed8] flex items-center justify-center relative overflow-hidden">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect x="4" y="3" width="12" height="18" rx="3" stroke="white" strokeWidth="2.1" />
                  <path d="M8 8.5H12.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
                  <path d="M8 12.5H12.5" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
                  <path d="M8 16.5H10.8" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
                  <circle cx="18.5" cy="6.5" r="2.5" fill="#38bdf8" />
                </svg>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-[19px] tracking-[-0.03em] text-slate-900 group-hover:text-[#1d4ed8] transition">
                CVify
              </span>
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-blue-50 text-[#1d4ed8] border border-blue-200/70">
                Pro
              </span>
            </div>
            </button>
          </div>

          {/* GIỮA: THANH DOCK DẠNG PILL ĐỘC BẢN (CENTERED SEGMENTED NAV) */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center bg-slate-100/85 border border-slate-200/80 rounded-full p-1 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)]"
          >
            <button
              type="button"
              onClick={() => dieuHuong('trang-chu')}
              className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition cursor-pointer ${
                manHinhHienTai === 'trang-chu'
                  ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/70'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Trang Chủ
            </button>

            {/* BENTO STUDIO POPOVER CHO TẠO CV */}
            <div
              ref={taoCVDropdownRef}
              className="relative"
              onMouseEnter={() => setMoDropdownTaoCV(true)}
              onMouseLeave={() => setMoDropdownTaoCV(false)}
            >
              <button
                type="button"
                onClick={() => {
                  if (onTaoCVMoi) onTaoCVMoi();
                  setMoDropdownTaoCV(false);
                }}
                className={`inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-[13px] font-semibold transition cursor-pointer ${
                  isTaoCVActive
                    ? 'bg-white text-[#1d4ed8] shadow-xs ring-1 ring-blue-200/80'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>Tạo CV</span>
                <ChevronDown
                  size={13}
                  className={`transition-transform duration-200 ${
                    moDropdownTaoCV ? 'rotate-180 text-[#1d4ed8]' : 'text-slate-400'
                  }`}
                />
              </button>

              {moDropdownTaoCV && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[560px] z-50 animate-fade-in">
                  <div className="bg-white/98 backdrop-blur-xl rounded-3xl shadow-[0_24px_60px_-12px_rgba(15,23,42,0.18)] border border-slate-200/90 p-4 space-y-4">
                    {/* Tầng 1: Thẻ Studio nổi bật - Tạo CV trống trực quan */}
                    <button
                      type="button"
                      onClick={() => {
                        setMoDropdownTaoCV(false);
                        if (onTaoCVTuViet) onTaoCVTuViet();
                      }}
                      className="w-full flex items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-[#0f172a] via-[#172554] to-[#1d4ed8] text-white hover:brightness-110 transition cursor-pointer text-left group shadow-sm"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                          <PenLine size={18} className="text-sky-300" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-bold tracking-tight flex items-center gap-1.5">
                            <span>CVify Studio — Tự viết từ đầu</span>
                            <Sparkles size={13} className="text-sky-300" />
                          </p>
                          <p className="text-[11.5px] text-blue-100/85 mt-0.5 truncate">
                            Kéo thả bố cục tự do, căn chỉnh chuẩn ATS &amp; xuất PDF sắc nét
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white text-slate-900 text-[11.5px] font-bold shrink-0 group-hover:translate-x-0.5 transition">
                        Mở ngay
                        <ArrowRight size={13} />
                      </span>
                    </button>

                    {/* Tầng 2: 3 Thẻ Phong Cách dạng Visual Mini-Wireframe */}
                    <div>
                      <div className="flex items-center justify-between px-1 mb-2">
                        <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                          Chọn theo phong cách thiết kế
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setMoDropdownTaoCV(false);
                            dieuHuong('kho-mau');
                          }}
                          className="text-[11.5px] font-semibold text-[#1d4ed8] hover:underline cursor-pointer inline-flex items-center gap-1"
                        >
                          Xem toàn bộ kho mẫu <ArrowRight size={12} />
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5">
                        {/* Card 1: Đơn giản */}
                        <button
                          type="button"
                          onClick={() => {
                            setMoDropdownTaoCV(false);
                            if (onChonKhoMauFilter) onChonKhoMauFilter('don-gian', 'tat-ca');
                          }}
                          className="p-3 rounded-2xl border border-slate-200/85 bg-slate-50/70 hover:bg-blue-50/50 hover:border-blue-300 transition text-left cursor-pointer group"
                        >
                          {/* Mini wireframe 1 cột */}
                          <div className="h-12 rounded-lg bg-white border border-slate-200/80 p-2 mb-2.5 flex flex-col justify-between">
                            <div className="h-1.5 w-10 rounded-full bg-slate-800" />
                            <div className="space-y-1">
                              <div className="h-1 w-full rounded-full bg-slate-200" />
                              <div className="h-1 w-4/5 rounded-full bg-slate-200" />
                            </div>
                          </div>
                          <p className="text-xs font-bold text-slate-900 group-hover:text-[#1d4ed8] transition">
                            Đơn giản
                          </p>
                          <p className="text-[10.5px] text-slate-500 mt-0.5">Tinh gọn, chuẩn ATS</p>
                        </button>

                        {/* Card 2: Ấn tượng */}
                        <button
                          type="button"
                          onClick={() => {
                            setMoDropdownTaoCV(false);
                            if (onChonKhoMauFilter) onChonKhoMauFilter('an-tuong', 'tat-ca');
                          }}
                          className="p-3 rounded-2xl border border-slate-200/85 bg-slate-50/70 hover:bg-violet-50/50 hover:border-violet-300 transition text-left cursor-pointer group"
                        >
                          {/* Mini wireframe sáng tạo có thanh màu nhấn */}
                          <div className="h-12 rounded-lg bg-white border border-slate-200/80 p-2 mb-2.5 flex gap-1.5">
                            <div className="w-1.5 rounded-full bg-gradient-to-b from-violet-500 to-blue-500" />
                            <div className="flex-1 flex flex-col justify-between">
                              <div className="h-1.5 w-12 rounded-full bg-violet-600" />
                              <div className="space-y-1">
                                <div className="h-1 w-full rounded-full bg-slate-200" />
                                <div className="h-1 w-3/4 rounded-full bg-slate-200" />
                              </div>
                            </div>
                          </div>
                          <p className="text-xs font-bold text-slate-900 group-hover:text-violet-700 transition">
                            Ấn tượng
                          </p>
                          <p className="text-[10.5px] text-slate-500 mt-0.5">Nổi bật &amp; hiện đại</p>
                        </button>

                        {/* Card 3: Chuyên nghiệp */}
                        <button
                          type="button"
                          onClick={() => {
                            setMoDropdownTaoCV(false);
                            if (onChonKhoMauFilter) onChonKhoMauFilter('chuyen-nghiep', 'tat-ca');
                          }}
                          className="p-3 rounded-2xl border border-slate-200/85 bg-slate-50/70 hover:bg-emerald-50/50 hover:border-emerald-300 transition text-left cursor-pointer group"
                        >
                          {/* Mini wireframe 2 cột */}
                          <div className="h-12 rounded-lg bg-white border border-slate-200/80 p-1.5 mb-2.5 grid grid-cols-3 gap-1.5">
                            <div className="col-span-1 rounded bg-slate-100 p-1 space-y-1">
                              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                              <div className="h-1 w-full rounded-full bg-slate-300" />
                            </div>
                            <div className="col-span-2 flex flex-col justify-between py-0.5">
                              <div className="h-1.5 w-10 rounded-full bg-slate-800" />
                              <div className="space-y-1">
                                <div className="h-1 w-full rounded-full bg-slate-200" />
                                <div className="h-1 w-4/5 rounded-full bg-slate-200" />
                              </div>
                            </div>
                          </div>
                          <p className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 transition">
                            Chuyên nghiệp
                          </p>
                          <p className="text-[10.5px] text-slate-500 mt-0.5">Cân đối 2 cột</p>
                        </button>
                      </div>
                    </div>

                    {/* Tầng 3: Chip lọc nhanh theo Vị trí ứng tuyển */}
                    <div className="pt-3 border-t border-slate-100">
                      <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 px-1 mb-2">
                        Gợi ý nhanh theo vị trí
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {VI_TRI_NOI_BAT.map((viTri) => (
                          <button
                            key={viTri}
                            type="button"
                            onClick={() => {
                              setMoDropdownTaoCV(false);
                              if (onChonKhoMauFilter) onChonKhoMauFilter('tat-ca', viTri);
                            }}
                            className="px-3 py-1.5 rounded-full text-[11.5px] font-semibold bg-slate-100 hover:bg-[#0f172a] text-slate-700 hover:text-white transition cursor-pointer"
                          >
                            {viTri}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => dieuHuong('kho-mau')}
              className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition cursor-pointer ${
                manHinhHienTai === 'kho-mau'
                  ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/70'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Kho Mẫu
            </button>

            {nguoiDung && (
              <>
                <button
                  type="button"
                  onClick={() => dieuHuong('quan-ly-cv')}
                  className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition cursor-pointer ${
                    manHinhHienTai === 'quan-ly-cv'
                      ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/70'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Quản Lý CV
                </button>

                <button
                  type="button"
                  onClick={() => dieuHuong('ho-so-goc')}
                  className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition cursor-pointer ${
                    manHinhHienTai === 'ho-so-goc'
                      ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/70'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Hồ Sơ
                </button>
              </>
            )}
          </nav>

          {/* PHẢI: ADMIN PILL (NẾU LÀ ADMIN) + CHUÔNG + TÀI KHOẢN */}
          <div className="flex items-center justify-end gap-2 shrink-0">
            {nguoiDung?.vai_tro === 'admin' && (
              <button
                type="button"
                onClick={() => dieuHuong('quan-tri-admin')}
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-slate-900 hover:bg-[#1d4ed8] text-white shadow-xs transition cursor-pointer"
                title="Chuyển sang Cổng Quản Trị Admin"
              >
                <ShieldCheck size={13} className="text-sky-300" />
                <span>Admin</span>
              </button>
            )}

            {!nguoiDung ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onMoDangNhap}
                  className="text-xs sm:text-[13px] font-semibold text-slate-700 hover:text-slate-950 px-3.5 py-2 rounded-full hover:bg-slate-100 transition cursor-pointer"
                >
                  Đăng Nhập
                </button>

                <button
                  type="button"
                  onClick={onMoDangKy}
                  className="text-xs sm:text-[13px] font-bold text-white bg-[#0f172a] hover:bg-[#1d4ed8] px-4 py-2 rounded-full transition active:scale-95 cursor-pointer shadow-xs"
                >
                  Bắt đầu ngay
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <ChuongThongBao onChonHanhDong={onChonHanhDongThongBao} />

                <div className="relative" ref={userDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setMoDropdownUser(!moDropdownUser)}
                    className="flex items-center gap-2 p-1 pr-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200/90 shadow-2xs transition cursor-pointer"
                    title="Tài khoản của bạn"
                  >
                    {nguoiDung.avatar && !loiAnhAvatar ? (
                      <img
                        src={nguoiDung.avatar}
                        alt={nguoiDung.ten}
                        referrerPolicy="no-referrer"
                        onError={() => setLoiAnhAvatar(true)}
                        className="w-7 h-7 rounded-full object-cover ring-2 ring-blue-100"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#1d4ed8] to-[#0f172a] text-white flex items-center justify-center font-bold text-[11px] shadow-2xs">
                        {chuCaiDau}
                      </div>
                    )}

                    <span className="text-xs font-bold text-slate-800 hidden sm:inline max-w-[120px] truncate">
                      {nguoiDung.ten}
                    </span>

                    <ChevronDown
                      size={13}
                      className={`text-slate-400 transition-transform duration-200 ${
                        moDropdownUser ? 'rotate-180 text-[#1d4ed8]' : ''
                      }`}
                    />
                  </button>

                  {moDropdownUser && (
                    <div className="absolute right-0 mt-2.5 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200/90 py-2 z-50 animate-fade-in">
                      <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-3">
                        {nguoiDung.avatar && !loiAnhAvatar ? (
                          <img
                            src={nguoiDung.avatar}
                            alt={nguoiDung.ten}
                            referrerPolicy="no-referrer"
                            onError={() => setLoiAnhAvatar(true)}
                            className="w-10 h-10 rounded-full object-cover border border-blue-200 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-blue-50 text-[#1d4ed8] flex items-center justify-center font-bold text-sm border border-blue-200 shrink-0">
                            {chuCaiDau}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{nguoiDung.ten}</p>
                          <p className="text-[11px] text-slate-500 truncate">{nguoiDung.email}</p>
                        </div>
                      </div>

                      <div className="p-1.5 space-y-0.5 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setMoDropdownUser(false);
                            setMoModalThongTin(true);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-slate-700 hover:bg-slate-50 rounded-xl transition cursor-pointer font-semibold"
                        >
                          <User size={15} className="text-[#1d4ed8]" />
                          <span>Thông tin tài khoản</span>
                        </button>

                        {nguoiDung.vai_tro === 'admin' && (
                          <button
                            type="button"
                            onClick={() => {
                              setMoDropdownUser(false);
                              dieuHuong('quan-tri-admin');
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-indigo-700 hover:bg-indigo-50 rounded-xl transition cursor-pointer font-semibold"
                          >
                            <ShieldCheck size={15} />
                            <span>Vào Cổng Quản Trị Admin</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setMoDropdownUser(false);
                            onDangXuat();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer font-semibold"
                        >
                          <LogOut size={15} />
                          <span>Đăng Xuất</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Nút mở menu trên Mobile */}
            <button
              type="button"
              onClick={() => setMoMenuMobile(!moMenuMobile)}
              className="md:hidden p-2 rounded-full text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Mở menu điều hướng"
            >
              {moMenuMobile ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Menu Mobile xổ xuống */}
        {moMenuMobile && (
          <div className="md:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-1 shadow-lg">
            <button
              type="button"
              onClick={() => dieuHuong('trang-chu')}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Home size={15} />
              <span>Trang Chủ</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMoMenuMobile(false);
                if (onTaoCVMoi) onTaoCVMoi();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-[#1d4ed8] bg-blue-50/70"
            >
              <PenLine size={15} />
              <span>Tạo CV Mới</span>
            </button>
            <button
              type="button"
              onClick={() => dieuHuong('kho-mau')}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <LayoutTemplate size={15} />
              <span>Kho Mẫu CV</span>
            </button>
            {nguoiDung && (
              <>
                <button
                  type="button"
                  onClick={() => dieuHuong('quan-ly-cv')}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <FolderKanban size={15} />
                  <span>Quản Lý CV</span>
                </button>
                <button
                  type="button"
                  onClick={() => dieuHuong('ho-so-goc')}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <UserCheck size={15} />
                  <span>Hồ Sơ Cá Nhân</span>
                </button>
              </>
            )}
          </div>
        )}
      </header>

      {/* Modal Xem Chi Tiết Thông Tin Tài Khoản */}
      {moModalThongTin && nguoiDung && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-sm w-full p-6 relative">
            <button
              type="button"
              onClick={() => setMoModalThongTin(false)}
              className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="text-center mb-5">
              {nguoiDung.avatar && !loiAnhAvatar ? (
                <img
                  src={nguoiDung.avatar}
                  alt={nguoiDung.ten}
                  referrerPolicy="no-referrer"
                  onError={() => setLoiAnhAvatar(true)}
                  className="w-16 h-16 rounded-full object-cover mx-auto border-2 border-[#1d4ed8] shadow-xs"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#1d4ed8] to-[#0f172a] text-white flex items-center justify-center font-bold text-2xl mx-auto shadow-xs">
                  {chuCaiDau}
                </div>
              )}
              <h3 className="text-base font-extrabold text-slate-900 mt-3">{nguoiDung.ten}</h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1d4ed8] bg-blue-50 px-2.5 py-0.5 rounded-full mt-1">
                <ShieldCheck size={12} />
                {nguoiDung.vai_tro === 'admin' ? 'Quản trị viên hệ thống' : 'Thành viên CVify Pro'}
              </span>
            </div>

            <div className="space-y-2.5 text-xs bg-slate-50 rounded-xl p-3.5 border border-slate-200/80">
              <div className="flex items-center gap-2 text-slate-600">
                <Mail size={14} className="text-[#1d4ed8] shrink-0" />
                <span className="truncate">{nguoiDung.email}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ThanhDauTrang;
