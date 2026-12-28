import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  UserCheck,
  User,
  Briefcase,
  GraduationCap,
  Award,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  Sparkles,
  Loader2,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';
import { useKhoLuuTruCV } from '../../store';
import { CVMiniPreview } from '../common/CVMiniPreview';

import { apiUrl } from '../../config/api';
export interface HoSoCaNhanProps {
  nguoiDung?: {
    id?: string | number;
    ten: string;
    email: string;
    avatar?: string;
  } | null;
  onChuyenTrinhThietKe?: () => void;
}

interface KinhNghiemHoSo {
  id: string;
  congTy: string;
  viTri: string;
  thoiGian: string;
  moTa: string;
}

interface HocVanHoSo {
  id: string;
  truong: string;
  nganh: string;
  thoiGian: string;
  gpa: string;
}

export const HoSoCaNhan: React.FC<HoSoCaNhanProps> = ({
  nguoiDung,
  onChuyenTrinhThietKe,
}) => {
  const tenMacDinh = nguoiDung?.ten || '';
  const emailMacDinh = nguoiDung?.email || '';
  const storageKey = `cvify_ho_so_goc_${emailMacDinh || 'default'}`;

  const docHoSoLocal = () => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return null;
  };

  const duLieuBanDau = docHoSoLocal();
  const ttBanDau = duLieuBanDau?.thong_tin_ca_nhan || duLieuBanDau || {};

  const [hoTen, setHoTen] = useState<string>(ttBanDau.hoTen || tenMacDinh);
  const [chucVu, setChucVu] = useState<string>(ttBanDau.chucVu || '');
  const [email, setEmail] = useState<string>(ttBanDau.email || emailMacDinh);
  const [soDienThoai, setSoDienThoai] = useState<string>(ttBanDau.soDienThoai || '');
  const [diaChi, setDiaChi] = useState<string>(ttBanDau.diaChi || '');
  const [website, setWebsite] = useState<string>(ttBanDau.website || '');
  const [bio, setBio] = useState<string>(ttBanDau.bio || '');

  const [kyNang, setKyNang] = useState<string[]>(
    Array.isArray(duLieuBanDau?.ky_nang)
      ? duLieuBanDau.ky_nang
      : Array.isArray(duLieuBanDau?.kyNang)
      ? duLieuBanDau.kyNang
      : []
  );
  const [kyNangMoi, setKyNangMoi] = useState('');

  const [kinhNghiem, setKinhNghiem] = useState<KinhNghiemHoSo[]>(
    Array.isArray(duLieuBanDau?.kinh_nghiem)
      ? duLieuBanDau.kinh_nghiem
      : Array.isArray(duLieuBanDau?.kinhNghiem)
      ? duLieuBanDau.kinhNghiem
      : []
  );
  const [hocVan, setHocVan] = useState<HocVanHoSo[]>(
    Array.isArray(duLieuBanDau?.hoc_van)
      ? duLieuBanDau.hoc_van
      : Array.isArray(duLieuBanDau?.hocVan)
      ? duLieuBanDau.hocVan
      : []
  );

  const [dangLuu, setDangLuu] = useState(false);
  const [dangTaoCV, setDangTaoCV] = useState(false);
  const [thongBaoLuu, setThongBaoLuu] = useState<string | null>(null);

  // Tự động lưu nháp vào localStorage ngay khi người dùng nhập để F5 không bao giờ mất chữ
  useEffect(() => {
    const banNhap = {
      thong_tin_ca_nhan: {
        hoTen,
        chucVu,
        email,
        soDienThoai,
        diaChi,
        website,
        bio,
      },
      kinh_nghiem: kinhNghiem,
      hoc_van: hocVan,
      ky_nang: kyNang,
    };
    try {
      localStorage.setItem(storageKey, JSON.stringify(banNhap));
    } catch {
      // ignore
    }
  }, [storageKey, hoTen, chucVu, email, soDienThoai, diaChi, website, bio, kinhNghiem, hocVan, kyNang]);

  // Nạp dữ liệu Hồ Sơ Gốc đã lưu từ MySQL khi mở trang (nếu trên máy chưa có dữ liệu)
  useEffect(() => {
    const apDungDuLieuHoSo = (data: any) => {
      if (!data) return;
      const tt = data.thong_tin_ca_nhan || data;
      if (tt.hoTen) setHoTen(tt.hoTen);
      if (tt.chucVu) setChucVu(tt.chucVu);
      if (tt.email) setEmail(tt.email);
      if (tt.soDienThoai) setSoDienThoai(tt.soDienThoai);
      if (tt.diaChi) setDiaChi(tt.diaChi);
      if (tt.website) setWebsite(tt.website);
      if (tt.bio) setBio(tt.bio);

      if (Array.isArray(data.kinh_nghiem) && data.kinh_nghiem.length > 0) {
        setKinhNghiem(data.kinh_nghiem);
      }
      if (Array.isArray(data.hoc_van) && data.hoc_van.length > 0) {
        setHocVan(data.hoc_van);
      }
      if (Array.isArray(data.ky_nang) && data.ky_nang.length > 0) {
        setKyNang(data.ky_nang);
      }
    };

    const token = sessionStorage.getItem('token');
    const coDuLieuLocal = Boolean(docHoSoLocal()?.thong_tin_ca_nhan?.chucVu || docHoSoLocal()?.hoc_van?.length);
    if (token && !coDuLieuLocal) {
      axios
        .get(apiUrl('/api/cv/ho-so-goc'), {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          if (res.data?.thanh_cong && res.data.ho_so) {
            apDungDuLieuHoSo(res.data.ho_so);
          }
        })
        .catch(() => {
          // Sử dụng dữ liệu localStorage nếu server chưa phản hồi
        });
    }
  }, [storageKey]);

  const tinhDoHoanThien = () => {
    let diem = 0;
    if (hoTen.trim()) diem += 15;
    if (email.trim()) diem += 15;
    if (chucVu.trim()) diem += 15;
    if (soDienThoai.trim()) diem += 15;
    if (diaChi.trim()) diem += 10;
    if (website.trim()) diem += 5;
    if (bio.trim()) diem += 10;
    if (kyNang.length > 0) diem += 10;
    if (kinhNghiem.length > 0 || hocVan.length > 0) diem += 5;
    return Math.min(100, diem);
  };

  const doHoanThien = tinhDoHoanThien();

  const handleThemKyNang = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const val = kyNangMoi.trim();
    if (!val) return;
    if (!kyNang.includes(val)) {
      setKyNang([...kyNang, val]);
    }
    setKyNangMoi('');
  };

  const handleXoaKyNang = (ten: string) => {
    setKyNang(kyNang.filter((k) => k !== ten));
  };

  const handleThemKinhNghiem = () => {
    setKinhNghiem([
      ...kinhNghiem,
      {
        id: `kn-${Date.now()}`,
        congTy: '',
        viTri: '',
        thoiGian: '',
        moTa: '',
      },
    ]);
  };

  const handleXoaKinhNghiem = (id: string) => {
    setKinhNghiem(kinhNghiem.filter((k) => k.id !== id));
  };

  const handleThemHocVan = () => {
    setHocVan([
      ...hocVan,
      {
        id: `hv-${Date.now()}`,
        truong: '',
        nganh: '',
        thoiGian: '',
        gpa: '',
      },
    ]);
  };

  const handleXoaHocVan = (id: string) => {
    setHocVan(hocVan.filter((h) => h.id !== id));
  };

  // Lưu Hồ Sơ Cá Nhân vào MySQL (bảng ho_so_goc) + LocalStorage
  const luuDuLieuHoSo = async () => {
    const duLieuHoSo = {
      thong_tin_ca_nhan: {
        hoTen: hoTen.trim(),
        chucVu: chucVu.trim(),
        email: email.trim(),
        soDienThoai: soDienThoai.trim(),
        diaChi: diaChi.trim(),
        website: website.trim(),
        bio: bio.trim(),
      },
      kinh_nghiem: kinhNghiem,
      hoc_van: hocVan,
      ky_nang: kyNang,
    };

    localStorage.setItem(storageKey, JSON.stringify(duLieuHoSo));

    const token = sessionStorage.getItem('token');
    if (token) {
      try {
        await axios.put(apiUrl('/api/cv/ho-so-goc'), duLieuHoSo, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Đã lưu an toàn vào localStorage
      }
    }
    return duLieuHoSo;
  };

  const handleLuuHoSo = async () => {
    setDangLuu(true);
    try {
      await luuDuLieuHoSo();
      setThongBaoLuu('Đã lưu Hồ Sơ Cá Nhân thành công!');
      setTimeout(() => setThongBaoLuu(null), 3000);
    } finally {
      setDangLuu(false);
    }
  };

  // Tạo CV Mới từ dữ liệu Hồ Sơ Cá Nhân và mở ngay trong Trình Thiết Kế
  const handleTaoCVTuHoSo = async () => {
    setDangTaoCV(true);
    try {
      await luuDuLieuHoSo();

      const kinhNghiemCV = kinhNghiem
        .filter((k) => k.congTy.trim() || k.viTri.trim() || k.moTa.trim())
        .map((k, idx) => ({
          id: k.id || `kn-hs-${idx}-${Date.now()}`,
          congTy: k.congTy.trim() || 'Công ty',
          viTri: k.viTri.trim() || chucVu.trim() || 'Vị trí công việc',
          thoiGian: k.thoiGian.trim() || '2023 - Hiện tại',
          moTa: k.moTa.trim(),
          iconCongTy: 'Building2',
        }));

      const hocVanCV = hocVan
        .filter((h) => h.truong.trim() || h.nganh.trim())
        .map((h, idx) => ({
          id: h.id || `hv-hs-${idx}-${Date.now()}`,
          truong: h.truong.trim() || 'Trường Đại học',
          chuyenNganh: h.nganh.trim() || 'Chuyên ngành',
          thoiGian: h.thoiGian.trim() || '2020 - 2024',
          gpa: h.gpa.trim(),
          thanhTich: h.gpa.trim() ? `GPA: ${h.gpa.trim()}` : '',
          iconTruong: 'GraduationCap',
        }));

      const kyNangCV = kyNang.map((tenKN, idx) => ({
        id: `kn-skill-${idx}-${Date.now()}`,
        ten: tenKN,
        mucDo: 'Tốt',
        iconName: 'CheckCircle2',
      }));

      const noiDungCVMoi = {
        thongTinCaNhan: {
          hoTen: hoTen.trim() || tenMacDinh || 'Họ và Tên',
          viTriUngTuyen: chucVu.trim() || 'Vị trí ứng tuyển',
          email: email.trim() || emailMacDinh,
          soDienThoai: soDienThoai.trim(),
          diaChi: diaChi.trim(),
          website: website.trim(),
          avatarUrl: nguoiDung?.avatar || '',
          coverColor: '#1a91f0',
          iconLienHe: {
            email: 'Mail',
            soDienThoai: 'Phone',
            diaChi: 'MapPin',
            website: 'Globe',
          },
          lienHeTuyChinh: [],
        },
        gioiThieu: bio.trim(),
        kinhNghiem: kinhNghiemCV,
        hocVan: hocVanCV,
        kyNang: kyNangCV,
        duAn: [],
        chungChi: [],
        khoiTuyChinh: [],
        anHienKhoi: {
          'gioi-thieu': true,
          'kinh-nghiem': true,
          'hoc-van': true,
          'ky-nang': true,
          'du-an': false,
          'chung-chi': false,
        },
      };

      const tieuDeMoi = hoTen.trim()
        ? `CV - ${hoTen.trim()}`
        : 'CV Tạo Từ Hồ Sơ';

      // Đổ dữ liệu vào Zustand Store trước
      const store = useKhoLuuTruCV.getState();
      store.khoiTaoCVMoi(null, tieuDeMoi);
      store.nhapNoiDungTuCVCụ(noiDungCVMoi, '2-cot');

      // Nếu đã đăng nhập thì tạo luôn bản CV trong MySQL
      const token = sessionStorage.getItem('token');
      if (token) {
        try {
          const stateMoiNhat = useKhoLuuTruCV.getState().cv;
          const res = await axios.post(
            apiUrl('/api/cv'),
            {
              tieu_de_cv: tieuDeMoi,
              cong_khai: false,
              cho_phep_danh_gia: false,
              noi_dung_cv: {
                thongTinCaNhan: stateMoiNhat.thongTinCaNhan,
                gioiThieu: stateMoiNhat.gioiThieu,
                kinhNghiem: stateMoiNhat.kinhNghiem,
                hocVan: stateMoiNhat.hocVan,
                kyNang: stateMoiNhat.kyNang,
                duAn: stateMoiNhat.duAn,
                chungChi: stateMoiNhat.chungChi,
                khoiTuyChinh: stateMoiNhat.khoiTuyChinh || [],
                anHienKhoi: stateMoiNhat.anHienKhoi,
                boCuc: stateMoiNhat.boCuc,
              },
              thu_tu_khoi: stateMoiNhat.thuTuKhoi,
              dinh_dang_cv: stateMoiNhat.dinhDang,
            },
            { headers: { Authorization: `Bearer ${token}` } }
          );

          if (res.data?.thanh_cong && res.data.cv) {
            useKhoLuuTruCV.getState().napDuLieuCVTuServer(res.data.cv);
          }
        } catch (err) {
          console.error('Lỗi lưu CV mới từ hồ sơ lên MySQL:', err);
        }
      }

      if (onChuyenTrinhThietKe) {
        onChuyenTrinhThietKe();
      }
    } finally {
      setDangTaoCV(false);
    }
  };

  const duLieuPreviewHoSo = {
    thongTinCaNhan: {
      hoTen: hoTen.trim() || tenMacDinh || 'Họ và Tên',
      viTriUngTuyen: chucVu.trim() || 'Chuyên viên ứng tuyển',
      email: email.trim() || emailMacDinh,
      soDienThoai: soDienThoai.trim(),
      diaChi: diaChi.trim(),
      website: website.trim(),
      avatarUrl: nguoiDung?.avatar || '',
    },
    gioiThieu: bio.trim(),
    hocVan: hocVan.map((h) => ({
      truong: h.truong || 'Trường Đại học',
      chuyenNganh: h.nganh,
      thoiGian: h.thoiGian,
    })),
    kinhNghiem: kinhNghiem.map((k) => ({
      viTri: k.viTri || chucVu,
      congTy: k.congTy,
      thoiGian: k.thoiGian,
      moTa: k.moTa,
    })),
    kyNang,
    boCuc: { cheDo: '2-cot' },
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-9 space-y-6 animate-fade-in">
      {/* Toast thông báo lưu thành công */}
      {thongBaoLuu && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-[#15803D] text-white px-4 py-2.5 rounded-xl shadow-[0_4px_12px_rgba(15,23,42,0.12)] text-xs font-semibold animate-fade-in">
          <CheckCircle2 size={16} />
          <span>{thongBaoLuu}</span>
        </div>
      )}

      {/* Header Hồ Sơ Cá Nhân — Thẻ danh thiếp nghề nghiệp nổi bật & tinh gọn */}
      <div className="relative overflow-hidden bg-white p-6 sm:p-7 rounded-2xl border border-[#E2DED4] shadow-[0_6px_24px_rgba(15,23,42,0.04)]">
        <div className="h-1.5 w-full bg-[#1B499F] absolute top-0 left-0 right-0" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            {nguoiDung?.avatar ? (
              <img
                src={nguoiDung.avatar}
                alt={hoTen || 'Ảnh đại diện'}
                className="w-14 h-14 rounded-2xl object-cover border border-[#DCD7CC] shadow-2xs shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-[#1B499F] text-white font-extrabold text-xl flex items-center justify-center shrink-0 shadow-2xs">
                {(hoTen || tenMacDinh || 'U').trim().charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#EEF3FB] text-[#1B499F] border border-[#CFDDF4]">
                  <UserCheck size={12} /> Hồ sơ gốc cá nhân
                </span>
                <span className="text-[11px] font-bold text-[#15803D] bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md tabular-nums">
                  Hoàn thiện {doHoanThien}%
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
                {hoTen.trim() || tenMacDinh || 'Hồ Sơ Nghề Nghiệp Của Bạn'}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-1">
                {chucVu && <span className="font-semibold text-[#1B499F]">{chucVu}</span>}
                {(email || emailMacDinh) && (
                  <span className="inline-flex items-center gap-1">
                    <Mail size={12} /> {email || emailMacDinh}
                  </span>
                )}
                {soDienThoai && (
                  <span className="inline-flex items-center gap-1">
                    <Phone size={12} /> {soDienThoai}
                  </span>
                )}
                {diaChi && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={12} /> {diaChi}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleLuuHoSo}
              disabled={dangLuu}
              className="min-h-[42px] flex items-center gap-2 bg-[#1B499F] hover:bg-[#14377A] disabled:opacity-60 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-2xs transition cursor-pointer"
            >
              {dangLuu ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Save size={15} />
              )}
              <span>{dangLuu ? 'Đang lưu...' : 'Lưu Hồ Sơ'}</span>
            </button>

            <button
              type="button"
              onClick={handleTaoCVTuHoSo}
              disabled={dangTaoCV}
              className="min-h-[42px] flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-900 bg-[#FAF9F6] hover:bg-[#EEF3FB] hover:text-[#1B499F] border border-[#DCD7CC] hover:border-[#1B499F]/50 disabled:opacity-60 px-4 py-2.5 rounded-xl transition cursor-pointer"
            >
              {dangTaoCV ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Sparkles size={15} className="text-[#1B499F]" />
              )}
              <span>{dangTaoCV ? 'Đang tạo CV...' : 'Xuất thành Bản CV A4'}</span>
            </button>
          </div>
        </div>

        {/* Thanh tiến độ hoàn thiện hồ sơ */}
        <div className="mt-5 pt-4 border-t border-[#EFECE6]">
          <div className="w-full h-2 bg-[#EFECE6] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#15803D] rounded-full transition-all duration-500"
              style={{ width: `${doHoanThien}%` }}
            />
          </div>
        </div>
      </div>

      {/* BỐ CỤC 2 CỘT: BÊN TRÁI NHẬP HỒ SƠ — BÊN PHẢI XEM TRƯỚC TỜ CV THỜI GIAN THỰC */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* CỘT TRÁI (8/12): FORM CHI TIẾT HỒ SƠ GỐC */}
        <div className="lg:col-span-8 space-y-6">
          {/* Khối 1: Thông tin cơ bản */}
          <div className="bg-white rounded-2xl border border-[#E2DED4] p-6 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4 pb-2.5 border-b border-[#EFECE6]">
              <User size={16} className="text-[#1B499F]" />
              <span>Thông Tin Liên Hệ Cơ Bản</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Họ và tên
              </label>
              <input
                type="text"
                value={hoTen}
                onChange={(e) => setHoTen(e.target.value)}
                placeholder="VD: Nguyễn Văn A"
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B499F]/20 focus:border-[#1B499F] transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Chức danh / Vị trí chuyên môn
              </label>
              <input
                type="text"
                value={chucVu}
                onChange={(e) => setChucVu(e.target.value)}
                placeholder="VD: Nhân viên Kinh doanh, Lập trình viên..."
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B499F]/20 focus:border-[#1B499F] transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B499F]/20 focus:border-[#1B499F] transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Số điện thoại
              </label>
              <input
                type="text"
                value={soDienThoai}
                onChange={(e) => setSoDienThoai(e.target.value)}
                placeholder="VD: 0912 345 678"
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B499F]/20 focus:border-[#1B499F] transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Địa chỉ cư trú
              </label>
              <input
                type="text"
                value={diaChi}
                onChange={(e) => setDiaChi(e.target.value)}
                placeholder="VD: Quận 1, TP. Hồ Chí Minh"
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B499F]/20 focus:border-[#1B499F] transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Website / LinkedIn
              </label>
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="VD: linkedin.com/in/ten-ban hoặc github.com/..."
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B499F]/20 focus:border-[#1B499F] transition"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tóm tắt bản thân & Mục tiêu nghề nghiệp
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              placeholder="Mô tả ngắn gọn về bản thân, mục tiêu nghề nghiệp..."
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B499F]/20 focus:border-[#1B499F] transition resize-none leading-relaxed"
            />
          </div>
        </div>

        {/* Khối 2: Học vấn & Bằng cấp */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs">
          <div className="flex items-center justify-between pb-2 mb-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <GraduationCap size={16} className="text-[#1B499F]" />
              <span>Học Vấn & Bằng Cấp</span>
            </h2>

            <button
              type="button"
              onClick={handleThemHocVan}
              className="flex items-center gap-1 text-xs font-bold text-[#1B499F] hover:text-[#14387C] bg-[#EEF3FB] hover:bg-[#DCE7F8] px-3 py-1.5 rounded-lg transition cursor-pointer"
            >
              <Plus size={14} />
              <span>Thêm Học Vấn</span>
            </button>
          </div>

          <div className="space-y-4">
            {hocVan.length === 0 ? (
              <div className="text-center py-6 px-4 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                <button
                  type="button"
                  onClick={handleThemHocVan}
                  className="text-xs font-bold text-[#1B499F] hover:text-[#14387C] bg-[#EEF3FB] hover:bg-[#DCE7F8] px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  + Thêm trường học đầu tiên
                </button>
              </div>
            ) : (
              hocVan.map((hv) => (
                <div
                  key={hv.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 relative group"
                >
                  <button
                    type="button"
                    onClick={() => handleXoaHocVan(hv.id)}
                    className="absolute top-3 right-3 text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-white transition cursor-pointer"
                    title="Xóa học vấn này"
                  >
                    <Trash2 size={15} />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Trường học
                      </label>
                      <input
                        type="text"
                        value={hv.truong}
                        onChange={(e) => {
                          const val = e.target.value;
                          setHocVan(
                            hocVan.map((h) =>
                              h.id === hv.id ? { ...h, truong: val } : h
                            )
                          );
                        }}
                        placeholder="VD: Đại học Hutech"
                        className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#1B499F]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Chuyên ngành
                      </label>
                      <input
                        type="text"
                        value={hv.nganh}
                        onChange={(e) => {
                          const val = e.target.value;
                          setHocVan(
                            hocVan.map((h) =>
                              h.id === hv.id ? { ...h, nganh: val } : h
                            )
                          );
                        }}
                        placeholder="VD: Công nghệ phần mềm"
                        className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#1B499F]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Niên khóa
                      </label>
                      <input
                        type="text"
                        value={hv.thoiGian}
                        onChange={(e) => {
                          const val = e.target.value;
                          setHocVan(
                            hocVan.map((h) =>
                              h.id === hv.id ? { ...h, thoiGian: val } : h
                            )
                          );
                        }}
                        placeholder="VD: 2022 - 2026"
                        className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#1B499F]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        GPA / Thành tích
                      </label>
                      <input
                        type="text"
                        value={hv.gpa}
                        onChange={(e) => {
                          const val = e.target.value;
                          setHocVan(
                            hocVan.map((h) =>
                              h.id === hv.id ? { ...h, gpa: val } : h
                            )
                          );
                        }}
                        placeholder="VD: 3.4/4.0"
                        className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#1B499F]"
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Khối 3: Kinh nghiệm làm việc */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs">
          <div className="flex items-center justify-between pb-2 mb-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Briefcase size={16} className="text-[#1B499F]" />
              <span>Kinh Nghiệm Làm Việc</span>
            </h2>

            <button
              type="button"
              onClick={handleThemKinhNghiem}
              className="flex items-center gap-1 text-xs font-bold text-[#1B499F] hover:text-[#14387C] bg-[#EEF3FB] hover:bg-[#DCE7F8] px-3 py-1.5 rounded-lg transition cursor-pointer"
            >
              <Plus size={14} />
              <span>Thêm Kinh Nghiệm</span>
            </button>
          </div>

          <div className="space-y-4">
            {kinhNghiem.length === 0 ? (
              <div className="text-center py-6 px-4 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                <button
                  type="button"
                  onClick={handleThemKinhNghiem}
                  className="text-xs font-bold text-[#1B499F] hover:text-[#14387C] bg-[#EEF3FB] hover:bg-[#DCE7F8] px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  + Thêm kinh nghiệm đầu tiên
                </button>
              </div>
            ) : (
              kinhNghiem.map((kn) => (
                <div
                  key={kn.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 relative group"
                >
                  <button
                    type="button"
                    onClick={() => handleXoaKinhNghiem(kn.id)}
                    className="absolute top-3 right-3 text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-white transition cursor-pointer"
                    title="Xóa kinh nghiệm này"
                  >
                    <Trash2 size={15} />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Chức danh / Vị trí
                      </label>
                      <input
                        type="text"
                        value={kn.viTri}
                        onChange={(e) => {
                          const val = e.target.value;
                          setKinhNghiem(
                            kinhNghiem.map((k) =>
                              k.id === kn.id ? { ...k, viTri: val } : k
                            )
                          );
                        }}
                        placeholder="VD: Frontend Developer"
                        className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#1B499F]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Tên công ty
                      </label>
                      <input
                        type="text"
                        value={kn.congTy}
                        onChange={(e) => {
                          const val = e.target.value;
                          setKinhNghiem(
                            kinhNghiem.map((k) =>
                              k.id === kn.id ? { ...k, congTy: val } : k
                            )
                          );
                        }}
                        placeholder="VD: FPT Software"
                        className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#1B499F]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Thời gian làm việc
                      </label>
                      <input
                        type="text"
                        value={kn.thoiGian}
                        onChange={(e) => {
                          const val = e.target.value;
                          setKinhNghiem(
                            kinhNghiem.map((k) =>
                              k.id === kn.id ? { ...k, thoiGian: val } : k
                            )
                          );
                        }}
                        placeholder="VD: 2023 - Hiện tại"
                        className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#1B499F]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Mô tả công việc & Thành tích
                    </label>
                    <textarea
                      value={kn.moTa}
                      onChange={(e) => {
                        const val = e.target.value;
                        setKinhNghiem(
                          kinhNghiem.map((k) =>
                            k.id === kn.id ? { ...k, moTa: val } : k
                          )
                        );
                      }}
                      placeholder="Mô tả tóm tắt nhiệm vụ và thành tựu nổi bật..."
                      rows={2}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg resize-none focus:outline-none focus:border-[#1B499F]"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Khối 4: Kỹ năng chuyên môn */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
            <Award size={16} className="text-[#1B499F]" />
            <span>Kỹ Năng Nổi Bật</span>
          </h2>

          {kyNang.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {kyNang.map((k) => (
                <span
                  key={k}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#EEF3FB] text-[#1B499F] rounded-full text-xs font-semibold border border-[#C7D7F4]"
                >
                  <span>{k}</span>
                  <button
                    type="button"
                    onClick={() => handleXoaKyNang(k)}
                    className="hover:text-rose-600 cursor-pointer font-bold text-sm"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          <form onSubmit={handleThemKyNang} className="flex gap-2 max-w-md">
            <input
              type="text"
              value={kyNangMoi}
              onChange={(e) => setKyNangMoi(e.target.value)}
              placeholder="VD: Giao tiếp, Tiếng Anh, React, Photoshop..."
              className="flex-1 text-xs p-2.5 bg-[#FAF9F6] border border-[#DEDAD0] rounded-xl focus:bg-white focus:outline-none focus:border-[#1B499F]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-[#1B499F] hover:bg-[#14377A] text-white text-xs font-bold rounded-xl transition cursor-pointer"
            >
              Thêm
            </button>
          </form>
        </div>
        </div>

        {/* CỘT PHẢI (4/12): BẢN XEM TRƯỚC TỜ CV TRỰC QUAN TỪ HỒ SƠ ĐANG NHẬP */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-2xl border border-[#E2DED4] shadow-[0_6px_24px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="px-4 py-3.5 border-b border-[#EFECE6] flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wide">
              Xem trước bản CV của bạn
            </span>
            <span className="text-[10.5px] font-bold text-[#1B499F] bg-[#EEF3FB] px-2 py-0.5 rounded">
              Tự động cập nhật
            </span>
          </div>

          <div className="bg-[#EFEDE7] p-5 flex items-center justify-center border-b border-[#E4E1D9]">
            <div className="w-[235px]">
              <CVMiniPreview
                noiDung={duLieuPreviewHoSo}
                dinhDang={{ mauChuDao: '#1B499F', ngonNgu: 'vi' }}
                tieuDeFallback={hoTen || 'Hồ sơ cá nhân'}
                size="md"
                className="shadow-[0_10px_28px_rgba(15,23,42,0.12)]"
              />
            </div>
          </div>

          <div className="p-4 space-y-3 text-xs text-slate-600">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-[#FAF9F6] border border-[#E4E1D9] py-2">
                <strong className="block text-sm font-extrabold text-slate-900 tabular-nums">
                  {hocVan.length}
                </strong>
                <span className="text-[10.5px] text-slate-500">Học vấn</span>
              </div>
              <div className="rounded-lg bg-[#FAF9F6] border border-[#E4E1D9] py-2">
                <strong className="block text-sm font-extrabold text-slate-900 tabular-nums">
                  {kinhNghiem.length}
                </strong>
                <span className="text-[10.5px] text-slate-500">Kinh nghiệm</span>
              </div>
              <div className="rounded-lg bg-[#FAF9F6] border border-[#E4E1D9] py-2">
                <strong className="block text-sm font-extrabold text-slate-900 tabular-nums">
                  {kyNang.length}
                </strong>
                <span className="text-[10.5px] text-slate-500">Kỹ năng</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTaoCVTuHoSo}
              disabled={dangTaoCV}
              className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#1B499F] hover:bg-[#14377A] text-white text-xs font-bold transition cursor-pointer shadow-2xs"
            >
              <Sparkles size={14} />
              <span>Mở chỉnh sửa trên giấy A4</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default HoSoCaNhan;
