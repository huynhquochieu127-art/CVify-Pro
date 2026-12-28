import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import axios from 'axios';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  FileText,
  LayoutTemplate,
  Bell,
  MessageSquare,
  CheckCircle2,
  XCircle,
  Trash2,
  Upload,
  Send,
  Loader2,
  Clock,
  RefreshCw,
  Search,
  LogOut,
  ExternalLink,
  X,
  Star,
  Trophy,
  Eye,
  Flame,
  ChevronDown,
} from 'lucide-react';
import { useKhoMauAdmin } from '../../store/khoMauAdmin';
import { useKhoThongBao } from '../../store/khoThongBao';
import type { NguoiDung } from '../layout';
import { DANH_SACH_MAU_CV } from '../kho-mau/KhoCVMau';
import {
  CVMiniPreview,
  ModalThamQuanCV,
  taoDuLieuXemTruocChoMau,
  type TopCVNoiBatItem,
} from '../common/CVMiniPreview';

import { apiUrl } from '../../config/api';
type TabAdmin = 'tong-quan' | 'nguoi-dung' | 'duyet-bai' | 'mau-cv' | 'thong-bao';

interface ThongKeAdmin {
  tongNguoiDung: number;
  nguoiDungOnline: number;
  tongCV: number;
  tongMauCV: number;
  baiChoDuyet: number;
  baiDaDuyet: number;
  tongThongBao: number;
}

interface NguoiDungAdminItem {
  id: number;
  ho_ten: string;
  email: string;
  vai_tro: string;
  dang_hoat_dong: boolean;
  lan_hoat_dong_cuoi: string | null;
  ngay_tao: string;
  so_luong_cv: number;
  so_bai_dang: number;
}

interface BaiDangAdminItem {
  id: number;
  noi_dung: string;
  hashtags?: string[];
  trang_thai: 'cho_duyet' | 'da_duyet' | 'tu_choi';
  ly_do_tu_choi?: string | null;
  ket_qua_jev?: {
    model?: string;
    mode?: string;
    scores?: {
      is_career_related?: number;
      is_spam?: number;
      toxicity_severity?: number;
    };
  } | null;
  ngay_tao: string;
  nguoi_dung?: {
    id: number;
    ho_ten: string;
    email: string;
  };
}

interface TrangQuanTriAdminProps {
  nguoiDung?: NguoiDung | null;
  onXemGiaoDienNguoiDung?: () => void;
  onDangXuat?: () => void;
}

export const TrangQuanTriAdmin: React.FC<TrangQuanTriAdminProps> = ({
  nguoiDung,
  onXemGiaoDienNguoiDung,
  onDangXuat,
}) => {
  const [tab, setTab] = useState<TabAdmin>('tong-quan');
  const [thongKe, setThongKe] = useState<ThongKeAdmin | null>(null);
  const [danhSachNguoiDung, setDanhSachNguoiDung] = useState<NguoiDungAdminItem[]>([]);
  const [danhSachBai, setDanhSachBai] = useState<BaiDangAdminItem[]>([]);
  const [danhSachMau, setDanhSachMau] = useState<any[]>([]);
  const [danhSachTB, setDanhSachTB] = useState<any[]>([]);
  const [dangTai, setDangTai] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [moMenuAdmin, setMoMenuAdmin] = useState(false);
  const menuAdminRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuAdminRef.current && !menuAdminRef.current.contains(e.target as Node)) {
        setMoMenuAdmin(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Bộ lọc Quản lý người dùng
  const [tuKhoaUser, setTuKhoaUser] = useState('');
  const [chiLocOnline, setChiLocOnline] = useState(false);

  // Bộ lọc Duyệt bài cộng đồng
  const [locTrangThaiBai, setLocTrangThaiBai] = useState<'tat-ca' | 'cho_duyet' | 'da_duyet' | 'tu_choi'>('tat-ca');
  const [baiDangTuChoiId, setBaiDangTuChoiId] = useState<number | null>(null);
  const [lyDoTuChoi, setLyDoTuChoi] = useState('');

  // Form upload mẫu CV mới
  const [tenMau, setTenMau] = useState('');
  const [loaiPhongCach, setLoaiPhongCach] = useState<'don-gian' | 'an-tuong' | 'chuyen-nghiep'>('don-gian');
  const [ngonNgu, setNgonNgu] = useState<'vi' | 'en' | 'ja' | 'zh'>('vi');
  const [viTriUngTuyen, setViTriUngTuyen] = useState('');
  const [mauChuDao, setMauChuDao] = useState('#1a91f0');
  const [kieuCot, setKieuCot] = useState<'1-cot' | '2-cot' | '2-cot-deu' | '3-cot'>('2-cot');
  const [moTaMau, setMoTaMau] = useState('');
  const [fileAnhMau, setFileAnhMau] = useState<File | null>(null);
  const [previewAnhMau, setPreviewAnhMau] = useState<string | null>(null);
  const [dangChuyenPDF, setDangChuyenPDF] = useState(false);
  const [dangTaoMau, setDangTaoMau] = useState(false);

  // Form đăng thông báo tính năng / hệ thống
  const [loaiThongBaoForm, setLoaiThongBaoForm] = useState<'tinh-nang' | 'mau-cv' | 'he-thong'>('tinh-nang');
  const [tieuDeTB, setTieuDeTB] = useState('');
  const [noiDungTB, setNoiDungTB] = useState('');
  const [hanhDongTB, setHanhDongTB] = useState<'mo-kho-mau' | 'mo-cong-dong' | 'mo-trinh-thiet-ke'>('mo-trinh-thiet-ke');
  const [dangGuiTB, setDangGuiTB] = useState(false);

  // Bộ lọc Quản lý mẫu CV trong Admin
  const [locPhongCachAdmin, setLocPhongCachAdmin] = useState<
    'tat-ca' | 'don-gian' | 'an-tuong' | 'chuyen-nghiep' | 'quan-tam-nhieu'
  >('tat-ca');

  // Bảng xếp hạng CV đánh giá cao nhất trong Tổng quan Admin
  const [danhSachTopCV, setDanhSachTopCV] = useState<TopCVNoiBatItem[]>([]);
  const [cvDangXemAdmin, setCvDangXemAdmin] = useState<TopCVNoiBatItem | null>(null);

  const { taiMauCVTuServer, mauTuServer, luotDungMau } = useKhoMauAdmin();
  const { dongBoThongBaoTuServer } = useKhoThongBao();

  const hienToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const getAuthHeaders = () => {
    const token = sessionStorage.getItem('token');
    return { Authorization: `Bearer ${token}` };
  };

  const taiToanBoDuLieu = useCallback(async (anLoading = false) => {
    if (!anLoading) setDangTai(true);
    try {
      const headers = getAuthHeaders();
      const [resTK, resUsers, resBai, resMau, resTB, resTopCV] = await Promise.allSettled([
        axios.get(apiUrl('/api/admin/thong-ke'), { headers }),
        axios.get(apiUrl('/api/admin/nguoi-dung'), { headers }),
        axios.get(apiUrl('/api/admin/bai-dang'), { headers }),
        axios.get(apiUrl('/api/mau-cv')),
        axios.get(apiUrl('/api/admin/thong-bao'), { headers }),
        axios.get(apiUrl('/api/admin/top-cv'), { headers }),
      ]);

      if (resTK.status === 'fulfilled' && resTK.value.data?.thanh_cong) {
        setThongKe(resTK.value.data.thong_ke);
      }
      if (resUsers.status === 'fulfilled' && resUsers.value.data?.thanh_cong) {
        setDanhSachNguoiDung(resUsers.value.data.danh_sach || []);
      }
      if (resBai.status === 'fulfilled' && resBai.value.data?.thanh_cong) {
        setDanhSachBai(resBai.value.data.danh_sach || []);
      }
      if (resMau.status === 'fulfilled' && resMau.value.data?.thanh_cong) {
        setDanhSachMau(resMau.value.data.danh_sach || []);
      }
      if (resTB.status === 'fulfilled' && resTB.value.data?.thanh_cong) {
        setDanhSachTB(resTB.value.data.danh_sach || []);
      }
      if (resTopCV.status === 'fulfilled' && resTopCV.value.data?.thanh_cong) {
        setDanhSachTopCV(resTopCV.value.data.danh_sach || []);
      }
    } catch (err) {
      console.error('Lỗi tải dữ liệu Admin:', err);
    } finally {
      if (!anLoading) setDangTai(false);
    }
  }, []);

  useEffect(() => {
    taiToanBoDuLieu();
    // Tự động làm mới trạng thái online & bài chờ duyệt mỗi 20 giây
    const timer = setInterval(() => taiToanBoDuLieu(true), 20000);
    return () => clearInterval(timer);
  }, [taiToanBoDuLieu]);

  const nguoiDungLoc = useMemo(() => {
    const kw = tuKhoaUser.trim().toLowerCase();
    return danhSachNguoiDung.filter((u) => {
      if (chiLocOnline && !u.dang_hoat_dong) return false;
      if (!kw) return true;
      return (
        (u.ho_ten || '').toLowerCase().includes(kw) ||
        (u.email || '').toLowerCase().includes(kw)
      );
    });
  }, [danhSachNguoiDung, tuKhoaUser, chiLocOnline]);

  const baiDangLoc = useMemo(() => {
    if (locTrangThaiBai === 'tat-ca') return danhSachBai;
    return danhSachBai.filter((b) => b.trang_thai === locTrangThaiBai);
  }, [danhSachBai, locTrangThaiBai]);

  // Duyệt / Từ chối bài đăng
  const handleDuyetBai = async (id: number, trangThai: 'da_duyet' | 'tu_choi') => {
    try {
      const res = await axios.put(
        apiUrl(`/api/admin/bai-dang/${id}/duyet`),
        { trang_thai: trangThai, ly_do_tu_choi: lyDoTuChoi },
        { headers: getAuthHeaders() }
      );
      if (res.data?.thanh_cong) {
        hienToast(res.data.thong_bao);
        setBaiDangTuChoiId(null);
        setLyDoTuChoi('');
        await taiToanBoDuLieu(true);
        dongBoThongBaoTuServer();
      }
    } catch (err: any) {
      alert(err.response?.data?.thong_bao || 'Không thể cập nhật bài viết!');
    }
  };

  const handleXoaBai = async (id: number) => {
    if (!confirm('Xóa vĩnh viễn bài viết này?')) return;
    try {
      await axios.delete(apiUrl(`/api/admin/bai-dang/${id}`), {
        headers: getAuthHeaders(),
      });
      hienToast('Đã xóa bài viết!');
      taiToanBoDuLieu(true);
    } catch {
      alert('Không thể xóa bài viết!');
    }
  };

  // Upload Mẫu CV mới (hỗ trợ cả Ảnh JPG/PNG lẫn file PDF tự động chụp trang 1)
  const handleChonAnhMau = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const laPDF =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

    if (laPDF) {
      setDangChuyenPDF(true);
      try {
        const buffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
        const page = await pdf.getPage(1);
        const baseViewport = page.getViewport({ scale: 1 });
        const scale = Math.min(2, 720 / baseViewport.width);
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement('canvas');
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Không khởi tạo được canvas');

        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        const dataUrl = canvas.toDataURL('image/png', 0.92);
        setPreviewAnhMau(dataUrl);

        const blob: Blob | null = await new Promise((resolve) =>
          canvas.toBlob((b) => resolve(b), 'image/png', 0.92)
        );
        if (blob) {
          const pngName = file.name.replace(/\.pdf$/i, '') + '.png';
          setFileAnhMau(new File([blob], pngName, { type: 'image/png' }));
        }

        if (!tenMau.trim()) {
          setTenMau(file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' '));
        }
      } catch (err) {
        console.error('Lỗi đọc file PDF:', err);
        alert('Không thể chuyển file PDF này sang ảnh xem trước. Vui lòng thử file PDF khác hoặc tải ảnh JPG/PNG!');
      } finally {
        setDangChuyenPDF(false);
      }
      return;
    }

    setFileAnhMau(file);
    const reader = new FileReader();
    reader.onload = (ev) => setPreviewAnhMau(String(ev.target?.result || ''));
    reader.readAsDataURL(file);
  };

  const handleTaoMauCV = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenMau.trim() || !viTriUngTuyen.trim()) {
      alert('Vui lòng nhập Tên mẫu CV và Vị trí ứng tuyển!');
      return;
    }

    setDangTaoMau(true);
    try {
      const formData = new FormData();
      formData.append('ten_mau', tenMau.trim());
      formData.append('loai_phong_cach', loaiPhongCach);
      formData.append('ngon_ngu', ngonNgu);
      formData.append('vi_tri_ung_tuyen', viTriUngTuyen.trim());
      formData.append('nganh_nghe', viTriUngTuyen.trim());
      formData.append('mau_chu_dao', mauChuDao);
      formData.append('kieu_cot', kieuCot);
      formData.append(
        'so_cot',
        kieuCot === '1-cot'
          ? '1 Cột ATS'
          : kieuCot === '2-cot-deu'
          ? '2 Cột (50-50)'
          : kieuCot === '3-cot'
          ? '3 Cột'
          : '2 Cột (35-65)'
      );
      formData.append(
        'mau_he_thong_id',
        kieuCot === '1-cot'
          ? 'mau-toi-gian'
          : kieuCot === '2-cot-deu'
          ? 'mau-sang-tao'
          : kieuCot === '3-cot'
          ? 'mau-3-cot'
          : loaiPhongCach === 'chuyen-nghiep'
          ? 'mau-chuyen-nghiep'
          : 'mau-hien-dai'
      );
      formData.append('mo_ta', moTaMau.trim());
      if (fileAnhMau) {
        formData.append('anh_xem_truoc', fileAnhMau);
      }

      const res = await axios.post(apiUrl('/api/admin/mau-cv'), formData, {
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data?.thanh_cong) {
        hienToast('Đã tải lên mẫu CV mới và đồng bộ ra Kho Mẫu & Trang Chủ!');
        setTenMau('');
        setViTriUngTuyen('');
        setMoTaMau('');
        setFileAnhMau(null);
        setPreviewAnhMau(null);
        await taiToanBoDuLieu(true);
        await taiMauCVTuServer();
        dongBoThongBaoTuServer();
      }
    } catch (err: any) {
      alert(err.response?.data?.thong_bao || 'Không thể tải lên mẫu CV!');
    } finally {
      setDangTaoMau(false);
    }
  };

  const handleXoaMau = async (id: number) => {
    if (!confirm('Xóa mẫu CV này khỏi hệ thống?')) return;
    try {
      await axios.delete(apiUrl(`/api/admin/mau-cv/${id}`), {
        headers: getAuthHeaders(),
      });
      hienToast('Đã xóa mẫu CV!');
      await taiToanBoDuLieu(true);
      await taiMauCVTuServer();
    } catch {
      alert('Không thể xóa mẫu CV!');
    }
  };

  // Gửi thông báo tính năng mới / hệ thống tới toàn bộ người dùng (Chuông + Gmail)
  const handleGuiThongBao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tieuDeTB.trim() || !noiDungTB.trim()) return;
    setDangGuiTB(true);
    try {
      const prefix =
        loaiThongBaoForm === 'tinh-nang'
          ? '[Tính năng mới] '
          : loaiThongBaoForm === 'mau-cv'
          ? '[Mẫu CV mới] '
          : '';
      const res = await axios.post(
        apiUrl('/api/admin/thong-bao'),
        {
          tieu_de: `${prefix}${tieuDeTB.trim()}`,
          noi_dung: noiDungTB.trim(),
          loai: 'admin-duyet',
          hanh_dong: hanhDongTB,
        },
        { headers: getAuthHeaders() }
      );
      if (res.data?.thanh_cong) {
        hienToast('Đã phát hành thông báo lên Chuông và gửi tới Gmail người dùng!');
        setTieuDeTB('');
        setNoiDungTB('');
        await taiToanBoDuLieu(true);
        dongBoThongBaoTuServer();
      }
    } catch (err: any) {
      alert(err.response?.data?.thong_bao || 'Lỗi gửi thông báo!');
    } finally {
      setDangGuiTB(false);
    }
  };

  const handleXoaThongBao = async (id: number) => {
    try {
      await axios.delete(apiUrl(`/api/admin/thong-bao/${id}`), {
        headers: getAuthHeaders(),
      });
      hienToast('Đã xóa thông báo!');
      taiToanBoDuLieu(true);
      dongBoThongBaoTuServer();
    } catch {
      alert('Lỗi xóa thông báo!');
    }
  };

  // Bật / tắt đưa CV đánh giá cao vào Kho Mẫu, Trang Chủ và Tab Đổi mẫu
  const handleBatTatTrungBayCV = async (cvItem: TopCVNoiBatItem) => {
    try {
      const res = await axios.patch(
        apiUrl(`/api/admin/top-cv/${cvItem.id}/trung-bay`),
        { duoc_trung_bay_mau: !cvItem.duoc_trung_bay_mau },
        { headers: getAuthHeaders() }
      );
      if (res.data?.thanh_cong) {
        hienToast(res.data.thong_bao);
        await taiToanBoDuLieu(true);
      }
    } catch {
      alert('Không thể cập nhật trạng thái trưng bày CV!');
    }
  };

  const navItems = [
    { id: 'tong-quan' as TabAdmin, nhan: 'Tổng quan', icon: LayoutDashboard },
    {
      id: 'nguoi-dung' as TabAdmin,
      nhan: 'Người dùng',
      icon: Users,
      badge: thongKe?.nguoiDungOnline ? `${thongKe.nguoiDungOnline}` : undefined,
      badgeCls: 'bg-[#0F9D88]/20 text-[#5EEAD4]',
    },
    {
      id: 'duyet-bai' as TabAdmin,
      nhan: 'Duyệt bài',
      icon: MessageSquare,
      badge: thongKe?.baiChoDuyet ? String(thongKe.baiChoDuyet) : undefined,
      badgeCls: 'bg-[#E05A3A] text-white',
    },
    { id: 'mau-cv' as TabAdmin, nhan: 'Kho mẫu CV', icon: LayoutTemplate },
    { id: 'thong-bao' as TabAdmin, nhan: 'Thông báo', icon: Bell },
  ];

  const tieuDeTrang: Record<TabAdmin, string> = {
    'tong-quan': 'Tổng quan hệ thống',
    'nguoi-dung': 'Quản lý người dùng',
    'duyet-bai': 'Kiểm duyệt bài viết cộng đồng',
    'mau-cv': 'Kho mẫu CV & tải mẫu mới',
    'thong-bao': 'Phát hành thông báo hệ thống',
  };

  return (
    <div className="min-h-screen flex bg-[#F4F5F7] text-slate-800">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-[#1D2B36] text-white px-4 py-2.5 rounded-lg shadow-[0_4px_12px_rgba(15,23,42,0.16)] text-xs font-medium animate-fade-in">
          <CheckCircle2 size={15} className="text-[#2DD4BF]" />
          <span>{toast}</span>
        </div>
      )}

      {/* ================================================================= */}
      {/* SIDEBAR QUẢN TRỊ 2 TONE PHẲNG — CHARCOAL NAVY (THAM KHẢO ROBUST)  */}
      {/* ================================================================= */}
      <aside className="w-60 shrink-0 bg-[#1D2B36] text-slate-300 flex flex-col justify-between sticky top-0 h-screen border-r border-[#16212A]">
        <div>
          {/* Logo Admin */}
          <div className="px-5 h-14 border-b border-white/10 bg-[#17232C] flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#1B499F] text-white flex items-center justify-center shrink-0">
              <ShieldCheck size={17} strokeWidth={2} />
            </div>
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-sm font-extrabold text-white tracking-tight">
                CVify
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/10 text-slate-200">
                Admin
              </span>
            </div>
          </div>

          {/* Menu Điều hướng phẳng tối tương phản cao */}
          <nav className="py-3 space-y-0.5">
            <p className="px-5 pt-2 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400/80">
              Quản trị
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`relative w-full flex items-center justify-between gap-2 px-5 py-2.5 text-[13px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#141F27] text-white font-semibold'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white font-medium'
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#3B82F6]" />
                  )}
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      size={16}
                      strokeWidth={active ? 2 : 1.75}
                      className={`shrink-0 ${active ? 'text-[#60A5FA]' : 'text-slate-400'}`}
                    />
                    <span className="whitespace-nowrap">{item.nhan}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full shrink-0 tabular-nums ${
                        active
                          ? 'bg-[#1B499F] text-white'
                          : item.badgeCls
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Chân Sidebar tối giản */}
        <div className="px-5 py-3.5 border-t border-white/10 text-[11px] text-slate-400 flex items-center justify-between">
          <span>CVify Studio</span>
          <span className="inline-flex items-center gap-1.5 text-[#5EEAD4] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2DD4BF]" />
            Online
          </span>
        </div>
      </aside>

      {/* ================================================================= */}
      {/* VÙNG NỘI DUNG QUẢN TRỊ CHÍNH                                      */}
      {/* ================================================================= */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar Admin phẳng (Avatar + Dropdown nằm góc trên phải như Hình 2) */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-6 h-14 flex items-center justify-between gap-4">
          <h1 className="text-[15px] font-bold text-slate-900 tracking-tight truncate">
            {tieuDeTrang[tab]}
          </h1>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => taiToanBoDuLieu()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium transition-colors cursor-pointer"
            >
              <RefreshCw size={13} className={dangTai ? 'animate-spin text-[#1B499F]' : 'text-slate-500'} />
              <span className="hidden sm:inline">Đồng bộ dữ liệu</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setLocTrangThaiBai('cho_duyet');
                setTab('duyet-bai');
              }}
              title="Bài cộng đồng chờ duyệt"
              className="relative w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Bell size={16} strokeWidth={1.85} />
              {(thongKe?.baiChoDuyet ?? 0) > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#E05A3A] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {thongKe?.baiChoDuyet}
                </span>
              )}
            </button>

            {/* Dropdown Tài khoản Admin (di chuyển từ Hình 3 lên góc trên phải như Hình 2) */}
            <div ref={menuAdminRef} className="relative pl-2.5 border-l border-slate-200">
              <button
                type="button"
                onClick={() => setMoMenuAdmin((prev) => !prev)}
                className="flex items-center gap-2 py-1 px-1.5 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full bg-[#1B499F] text-white font-semibold text-[11px] flex items-center justify-center shrink-0">
                  {(nguoiDung?.ten || 'A').charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:inline text-xs font-semibold text-slate-800 max-w-[140px] truncate">
                  {nguoiDung?.ten || 'Quản trị viên'}
                </span>
                <ChevronDown
                  size={13}
                  className={`text-slate-400 transition-transform ${moMenuAdmin ? 'rotate-180' : ''}`}
                />
              </button>

              {moMenuAdmin && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl border border-slate-200 shadow-[0_10px_28px_rgba(15,23,42,0.12)] py-1.5 z-50">
                  <div className="px-3.5 py-2 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {nguoiDung?.ten || 'Quản trị viên'}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {nguoiDung?.email || 'admin'}
                    </p>
                  </div>

                  <div className="p-1 space-y-0.5">
                    {onXemGiaoDienNguoiDung && (
                      <button
                        type="button"
                        onClick={() => {
                          setMoMenuAdmin(false);
                          onXemGiaoDienNguoiDung();
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer text-left"
                      >
                        <ExternalLink size={14} className="text-slate-400 shrink-0" />
                        <span>Về trang người dùng</span>
                      </button>
                    )}
                    {onDangXuat && (
                      <button
                        type="button"
                        onClick={() => {
                          setMoMenuAdmin(false);
                          onDangXuat();
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer text-left"
                      >
                        <LogOut size={14} className="shrink-0" />
                        <span>Đăng xuất</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="p-6 max-w-6xl w-full mx-auto space-y-6">
          {/* =============================================================== */}
          {/* VIEW 1: TỔNG QUAN                                               */}
          {/* =============================================================== */}
          {tab === 'tong-quan' && (
            <div className="space-y-5 animate-fade-in">
              {/* 4 Thẻ KPI phẳng với 4 màu ngữ nghĩa sắc nét (theo phong cách Hình 2 + Brand CVify) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Tổng người dùng',
                    val: thongKe?.tongNguoiDung ?? 0,
                    sub: `${thongKe?.nguoiDungOnline ?? 0} đang trực tuyến`,
                    icon: Users,
                    topBorder: 'border-t-[#1B499F]',
                    valCls: 'text-[#1B499F]',
                    iconCls: 'text-[#1B499F]',
                    onClick: () => setTab('nguoi-dung'),
                  },
                  {
                    label: 'Bài chờ duyệt',
                    val: thongKe?.baiChoDuyet ?? 0,
                    sub: `${thongKe?.baiDaDuyet ?? 0} bài đã hiển thị`,
                    icon: MessageSquare,
                    topBorder: 'border-t-[#E05A3A]',
                    valCls: 'text-[#E05A3A]',
                    iconCls: 'text-[#E05A3A]',
                    onClick: () => {
                      setLocTrangThaiBai('cho_duyet');
                      setTab('duyet-bai');
                    },
                  },
                  {
                    label: 'Hồ sơ CV đã tạo',
                    val: thongKe?.tongCV ?? 0,
                    sub: 'Đồng bộ trên MySQL',
                    icon: FileText,
                    topBorder: 'border-t-[#0F9D88]',
                    valCls: 'text-[#0F9D88]',
                    iconCls: 'text-[#0F9D88]',
                    onClick: () => setTab('nguoi-dung'),
                  },
                  {
                    label: 'Mẫu CV hệ thống',
                    val: thongKe?.tongMauCV ?? 0,
                    sub: `${thongKe?.tongThongBao ?? 0} thông báo đã gửi`,
                    icon: LayoutTemplate,
                    topBorder: 'border-t-[#0284C7]',
                    valCls: 'text-[#0284C7]',
                    iconCls: 'text-[#0284C7]',
                    onClick: () => setTab('mau-cv'),
                  },
                ].map((c) => {
                  const Icon = c.icon;
                  return (
                    <button
                      key={c.label}
                      type="button"
                      onClick={c.onClick}
                      className={`text-left rounded-lg border border-slate-200 border-t-[3px] ${c.topBorder} hover:border-slate-300 bg-white px-5 py-4 transition-colors cursor-pointer flex items-center justify-between gap-3`}
                    >
                      <div className="min-w-0">
                        <p className={`text-3xl font-bold tabular-nums tracking-tight leading-none ${c.valCls}`}>
                          {c.val}
                        </p>
                        <p className="text-xs font-semibold text-slate-700 mt-2">
                          {c.label}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                          {c.sub}
                        </p>
                      </div>
                      <Icon size={30} strokeWidth={1.5} className={`shrink-0 opacity-85 ${c.iconCls}`} />
                    </button>
                  );
                })}
              </div>

              {/* Dải thao tác nhanh gọn gàng */}
              <div className="rounded-lg bg-white border border-slate-200 border-l-4 border-l-[#1B499F] px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Xin chào {nguoiDung?.ten || 'Quản trị viên'} — hiện có{' '}
                    <span className="text-[#0F9D88] tabular-nums">
                      {thongKe?.nguoiDungOnline ?? 0} tài khoản trực tuyến
                    </span>
                  </h2>
                  <p className="text-[11.5px] text-slate-500 mt-0.5">
                    Quản lý người dùng, duyệt bài viết cộng đồng và cập nhật mẫu CV mới trên hệ thống.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setTab('mau-cv')}
                    className="px-3.5 py-2 rounded-lg bg-[#1B499F] hover:bg-[#14387C] text-white text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Upload size={13} />
                    <span>Tải mẫu CV mới</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('thong-bao')}
                    className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Bell size={13} className="text-slate-500" />
                    <span>Gửi thông báo</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Danh sách nhanh người dùng đang online */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      <span>Tài khoản đang trực tuyến</span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => setTab('nguoi-dung')}
                      className="text-xs font-bold text-[#1B499F] hover:underline cursor-pointer"
                    >
                      Xem tất cả
                    </button>
                  </div>

                  {danhSachNguoiDung.filter((u) => u.dang_hoat_dong).length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">
                      Hiện chưa có tài khoản nào đang hoạt động.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {danhSachNguoiDung
                        .filter((u) => u.dang_hoat_dong)
                        .slice(0, 6)
                        .map((u) => (
                          <div
                            key={u.id}
                            className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-8 h-8 rounded-lg bg-[#15803D] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                                {(u.ho_ten || 'U').charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-slate-900 truncate">{u.ho_ten}</p>
                                <p className="text-[11px] text-slate-500 truncate">{u.email}</p>
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#15803D] bg-white border border-emerald-200 px-2.5 py-1 rounded-full shrink-0 shadow-2xs">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              Đang hoạt động
                            </span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                {/* Danh sách nhanh bài chờ duyệt */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      <span>Bài cộng đồng chờ duyệt</span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setLocTrangThaiBai('cho_duyet');
                        setTab('duyet-bai');
                      }}
                      className="text-xs font-bold text-[#1B499F] hover:underline cursor-pointer"
                    >
                      Đi tới duyệt bài
                    </button>
                  </div>

                  {danhSachBai.filter((b) => b.trang_thai === 'cho_duyet').length === 0 ? (
                    <div className="py-7 px-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center">
                      <CheckCircle2 size={20} className="mx-auto text-emerald-500 mb-1.5" />
                      <p className="text-xs font-semibold text-slate-600">
                        Tất cả bài viết cộng đồng đã được xử lý sạch sẽ.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {danhSachBai
                        .filter((b) => b.trang_thai === 'cho_duyet')
                        .slice(0, 4)
                        .map((b) => (
                          <div
                            key={b.id}
                            className="p-3 rounded-xl bg-slate-50 border border-slate-200 border-l-2 border-l-amber-500 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-bold text-slate-900 truncate">
                                {b.nguoi_dung?.ho_ten || 'Thành viên'}
                              </p>
                              <button
                                type="button"
                                onClick={() => handleDuyetBai(b.id, 'da_duyet')}
                                className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#15803D] hover:bg-emerald-800 text-white cursor-pointer"
                              >
                                Duyệt ngay
                              </button>
                            </div>
                            <p className="text-xs text-slate-600 line-clamp-2">{b.noi_dung}</p>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>

              {/* BẢNG XẾP HẠNG CV ĐÁNH GIÁ CAO NHẤT */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-5 py-3.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                      <Trophy size={16} />
                    </span>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        Bảng xếp hạng CV đánh giá cao nhất
                      </h2>
                      <p className="text-[11px] text-slate-500">
                        Xếp hạng các hồ sơ CV theo điểm đánh giá sao và ghim trưng bày ra Trang chủ / Kho mẫu.
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 tabular-nums">
                    Top {danhSachTopCV.length} hồ sơ
                  </span>
                </div>

                <div className="p-5">
                  {danhSachTopCV.length === 0 ? (
                    <p className="text-xs text-slate-400 py-8 text-center">
                      Chưa có hồ sơ CV nào trên hệ thống.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {danhSachTopCV.slice(0, 9).map((item, idx) => {
                        const rank = idx + 1;
                        const rankCls =
                          rank === 1
                            ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-200'
                            : rank === 2
                            ? 'bg-slate-700 text-white'
                            : rank === 3
                            ? 'bg-orange-600 text-white'
                            : 'bg-slate-200 text-slate-800';
                        const cardBorderCls =
                          rank === 1
                            ? 'border-amber-300 bg-amber-50/35'
                            : 'border-slate-200/90 bg-slate-50/60';
                        const viTri =
                          item.noi_dung_cv?.thongTinCaNhan?.viTriUngTuyen || 'Chưa cập nhật vị trí';
                        const dangHienKhoMau =
                          item.duoc_trung_bay_mau ||
                          (item.so_luot_danh_gia >= 1 && item.diem_trung_binh >= 4.0);

                        return (
                          <div
                            key={item.id}
                            className={`rounded-2xl border ${cardBorderCls} p-3.5 flex gap-3.5 hover:border-blue-400 hover:bg-white hover:shadow-sm transition`}
                          >
                            {/* Ảnh thu nhỏ CV thực tế */}
                            <div
                              onClick={() => setCvDangXemAdmin(item)}
                              className="w-24 shrink-0 relative cursor-pointer group"
                              title="Nhấn để xem chi tiết CV"
                            >
                              <span
                                className={`absolute -top-2 -left-2 z-10 w-6 h-6 rounded-lg text-[11px] font-black flex items-center justify-center shadow-xs ${rankCls}`}
                              >
                                #{rank}
                              </span>
                              <CVMiniPreview
                                noiDung={item.noi_dung_cv}
                                dinhDang={item.dinh_dang_cv}
                                tieuDeFallback={item.tieu_de_cv}
                                size="sm"
                                className="transition shadow-xs"
                              />
                            </div>

                            {/* Thông tin xếp hạng + nút hành động */}
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-amber-300 text-amber-800 text-[10.5px] font-extrabold tabular-nums">
                                    <Star size={10} className="fill-amber-400 text-amber-500" />
                                    {item.diem_trung_binh > 0 ? item.diem_trung_binh.toFixed(1) : '0.0'} ({item.so_luot_danh_gia})
                                  </span>
                                  {dangHienKhoMau && (
                                    <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-bold">
                                      Đang trưng bày
                                    </span>
                                  )}
                                </div>

                                <p className="text-xs font-extrabold text-slate-900 truncate mt-1.5">
                                  {item.tieu_de_cv}
                                </p>
                                <p className="text-[11px] text-[#1B499F] font-semibold truncate">{viTri}</p>
                                <p className="text-[10.5px] text-slate-500 truncate mt-0.5">
                                  Tác giả: <strong className="text-slate-700">{item.tac_gia}</strong>
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5 pt-2.5 mt-2 border-t border-slate-200/80">
                                <button
                                  type="button"
                                  onClick={() => setCvDangXemAdmin(item)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:border-[#1B499F] text-slate-800 text-[11px] font-bold cursor-pointer transition"
                                >
                                  <Eye size={11} />
                                  Xem
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleBatTatTrungBayCV(item)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                                    item.duoc_trung_bay_mau
                                      ? 'bg-[#15803D] hover:bg-emerald-800 text-white'
                                      : 'bg-[#1B499F] hover:bg-[#14387C] text-white'
                                  }`}
                                >
                                  {item.duoc_trung_bay_mau ? 'Đã ghim Kho Mẫu' : '+ Đưa vào Kho Mẫu'}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* BẢNG XẾP HẠNG MẪU CV NHIỀU NGƯỜI SỬ DỤNG NHẤT */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-5 py-3.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-lg bg-[#EEF3FB] border border-[#C7D7F4] text-[#1B499F] flex items-center justify-center shrink-0">
                      <Flame size={16} />
                    </span>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        Bảng xếp hạng mẫu CV được sử dụng nhiều nhất
                      </h2>
                      <p className="text-[11px] text-slate-500">
                        Thống kê các mẫu CV được ứng viên lựa chọn nhiều nhất trên toàn hệ thống.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {[...mauTuServer, ...DANH_SACH_MAU_CV]
                    .sort((a, b) => (luotDungMau[b.id] || 0) - (luotDungMau[a.id] || 0))
                    .slice(0, 6)
                    .map((mau, idx) => {
                      const rank = idx + 1;
                      const rankCls =
                        rank === 1
                          ? 'bg-amber-400 text-slate-950'
                          : rank === 2
                          ? 'bg-slate-700 text-white'
                          : rank === 3
                          ? 'bg-orange-600 text-white'
                          : 'bg-slate-200 text-slate-800';
                      const previewData = taoDuLieuXemTruocChoMau(mau);
                      const luot = luotDungMau[mau.id] || 0;

                      return (
                        <div
                          key={mau.id}
                          className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 flex gap-3.5 hover:border-blue-400 hover:bg-white hover:shadow-sm transition"
                        >
                          <div className="w-20 shrink-0 relative">
                            <span
                              className={`absolute -top-2 -left-2 z-10 w-6 h-6 rounded-lg text-[11px] font-black flex items-center justify-center shadow-xs ${rankCls}`}
                            >
                              #{rank}
                            </span>
                            {mau.hinhAnhPreview ? (
                              <img
                                src={mau.hinhAnhPreview}
                                alt={mau.ten}
                                className="w-full aspect-[210/297] object-cover rounded-lg border border-slate-200 bg-white shadow-2xs"
                              />
                            ) : (
                              <CVMiniPreview
                                noiDung={previewData.noiDung}
                                dinhDang={previewData.dinhDang}
                                tieuDeFallback={mau.ten}
                                size="sm"
                              />
                            )}
                          </div>
                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-[#1B499F] text-[10.5px] font-extrabold tabular-nums">
                                <Users size={10} />
                                {luot} lượt dùng
                              </span>
                              <p className="text-xs font-extrabold text-slate-900 truncate mt-1.5">
                                {mau.ten}
                              </p>
                              <p className="text-[11px] text-[#15803D] font-semibold truncate">
                                {mau.viTriUngTuyen}
                              </p>
                              <p className="text-[10.5px] text-slate-500 truncate mt-0.5">
                                {mau.soCot} • {mau.ngonNgu.toUpperCase()}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}

          {/* Hộp thoại Xem trước CV trong Admin */}
          <ModalThamQuanCV
            cvItem={cvDangXemAdmin}
            onClose={() => setCvDangXemAdmin(null)}
          />

          {/* =============================================================== */}
          {/* VIEW 2: QUẢN LÝ NGƯỜI DÙNG & TRẠNG THÁI HOẠT ĐỘNG               */}
          {/* =============================================================== */}
          {tab === 'nguoi-dung' && (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden animate-fade-in">
              <div className="p-4 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px] max-w-sm">
                  <Search
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />
                  <input
                    type="text"
                    value={tuKhoaUser}
                    onChange={(e) => setTuKhoaUser(e.target.value)}
                    placeholder="Tìm theo tên hoặc email người dùng..."
                    className="w-full text-xs bg-white border border-slate-300 focus:border-[#1B499F] rounded-xl pl-8 pr-7 py-2.5 focus:outline-none shadow-2xs"
                  />
                  {tuKhoaUser && (
                    <button
                      type="button"
                      onClick={() => setTuKhoaUser('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setChiLocOnline(!chiLocOnline)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      chiLocOnline
                        ? 'bg-[#15803D] text-white border-[#15803D] shadow-xs'
                        : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        chiLocOnline ? 'bg-white' : 'bg-emerald-500'
                      }`}
                    />
                    <span>Chỉ hiện người đang hoạt động ({thongKe?.nguoiDungOnline ?? 0})</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider">
                      <th className="py-3 px-4">Người dùng</th>
                      <th className="py-3 px-4">Vai trò</th>
                      <th className="py-3 px-4 text-center">Số CV</th>
                      <th className="py-3 px-4">Trạng thái hoạt động</th>
                      <th className="py-3 px-4">Ngày tham gia</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 text-xs">
                    {nguoiDungLoc.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-slate-400">
                          Không tìm thấy người dùng nào phù hợp.
                        </td>
                      </tr>
                    ) : (
                      nguoiDungLoc.map((u) => (
                        <tr key={u.id} className="hover:bg-blue-50/40 transition">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-lg bg-[#1B499F] text-white flex items-center justify-center font-extrabold text-xs shrink-0 shadow-2xs">
                                {(u.ho_ten || 'U').charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-slate-900 truncate">{u.ho_ten}</p>
                                <p className="text-[11px] text-slate-500 truncate">{u.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-md border ${
                                u.vai_tro === 'admin'
                                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                                  : 'bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                            >
                              {u.vai_tro === 'admin' ? 'Admin' : 'Người dùng'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span className="inline-flex items-center justify-center min-w-7 px-2 py-0.5 rounded-md bg-blue-50 text-[#1B499F] font-extrabold tabular-nums">
                              {u.so_luong_cv}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            {u.dang_hoat_dong ? (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#15803D] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                Đang hoạt động
                              </span>
                            ) : (
                              <span className="text-slate-400 text-xs">Ngoại tuyến</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 font-medium tabular-nums">
                            {new Date(u.ngay_tao).toLocaleDateString('vi-VN')}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 3: DUYỆT BÀI CỘNG ĐỒNG                                     */}
          {/* =============================================================== */}
          {tab === 'duyet-bai' && (
            <div className="space-y-4 animate-fade-in">
              {/* Bộ lọc trạng thái dạng underline tab phẳng */}
              <div className="border-b border-slate-200 flex items-center gap-6 overflow-x-auto">
                {[
                  { id: 'tat-ca' as const, nhan: `Tất cả`, count: danhSachBai.length },
                  {
                    id: 'cho_duyet' as const,
                    nhan: `Chờ duyệt`,
                    count: danhSachBai.filter((b) => b.trang_thai === 'cho_duyet').length,
                  },
                  {
                    id: 'da_duyet' as const,
                    nhan: `Đã duyệt`,
                    count: danhSachBai.filter((b) => b.trang_thai === 'da_duyet').length,
                  },
                  {
                    id: 'tu_choi' as const,
                    nhan: `Đã từ chối`,
                    count: danhSachBai.filter((b) => b.trang_thai === 'tu_choi').length,
                  },
                ].map((opt) => {
                  const active = locTrangThaiBai === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLocTrangThaiBai(opt.id)}
                      className={`relative pb-2.5 text-[13px] whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                        active
                          ? 'text-[#1B499F] font-semibold'
                          : 'text-slate-500 hover:text-slate-900 font-medium'
                      }`}
                    >
                      <span>{opt.nhan}</span>
                      <span
                        className={`text-[11px] px-1.5 py-0.5 rounded tabular-nums ${
                          active
                            ? 'bg-[#EEF3FB] text-[#1B499F]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {opt.count}
                      </span>
                      {active && (
                        <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#1B499F]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {dangTai ? (
                <div className="py-16 bg-white rounded-xl border border-slate-200 flex items-center justify-center gap-2 text-xs text-slate-500">
                  <Loader2 size={16} className="animate-spin text-[#1B499F]" />
                  <span>Đang tải danh sách bài đăng...</span>
                </div>
              ) : baiDangLoc.length === 0 ? (
                <div className="py-14 bg-white rounded-xl border border-dashed border-slate-300 text-center text-xs text-slate-500">
                  Chưa có bài đăng nào ở trạng thái này.
                </div>
              ) : (
                <div className="space-y-3">
                  {baiDangLoc.map((bai) => {
                    const scores = bai.ket_qua_jev?.scores;
                    return (
                      <div
                        key={bai.id}
                        className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-[13px] font-semibold text-slate-900">
                              {bai.nguoi_dung?.ho_ten || 'Thành viên'}{' '}
                              <span className="font-normal text-slate-400 text-xs">
                                · {bai.nguoi_dung?.email}
                              </span>
                            </p>
                            <p className="text-[11px] text-slate-400 inline-flex items-center gap-1 mt-0.5">
                              <Clock size={11} />
                              {new Date(bai.ngay_tao).toLocaleString('vi-VN')}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {scores && (
                              <span className="text-[11px] font-medium bg-slate-50 border border-slate-200 text-slate-600 px-2 py-0.5 rounded-md tabular-nums">
                                Độ phù hợp:{' '}
                                <strong className="text-slate-900">
                                  {Math.round((scores.is_career_related || 0) * 100)}%
                                </strong>
                              </span>
                            )}

                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                                bai.trang_thai === 'cho_duyet'
                                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                                  : bai.trang_thai === 'da_duyet'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border-rose-200'
                              }`}
                            >
                              {bai.trang_thai === 'cho_duyet'
                                ? 'Chờ duyệt'
                                : bai.trang_thai === 'da_duyet'
                                ? 'Đã duyệt'
                                : 'Đã từ chối'}
                            </span>
                          </div>
                        </div>

                        <p className="text-[13px] text-slate-700 whitespace-pre-line pl-3 border-l-2 border-slate-200 leading-relaxed">
                          {bai.noi_dung}
                        </p>

                        {bai.ly_do_tu_choi && (
                          <p className="text-xs text-rose-600 font-medium">
                            Lý do từ chối: {bai.ly_do_tu_choi}
                          </p>
                        )}

                        {baiDangTuChoiId === bai.id && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <input
                              type="text"
                              value={lyDoTuChoi}
                              onChange={(e) => setLyDoTuChoi(e.target.value)}
                              placeholder="Nhập lý do từ chối gửi cho tác giả..."
                              className="flex-1 text-xs bg-white border border-rose-300 rounded-xl px-3 py-2 focus:outline-none focus:border-rose-500"
                            />
                            <button
                              type="button"
                              onClick={() => handleDuyetBai(bai.id, 'tu_choi')}
                              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                            >
                              Xác nhận từ chối
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setBaiDangTuChoiId(null);
                                setLyDoTuChoi('');
                              }}
                              className="px-3 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold cursor-pointer"
                            >
                              Hủy
                            </button>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
                          {bai.trang_thai !== 'da_duyet' && (
                            <button
                              type="button"
                              onClick={() => handleDuyetBai(bai.id, 'da_duyet')}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer"
                            >
                              <CheckCircle2 size={14} />
                              <span>Duyệt hiển thị</span>
                            </button>
                          )}
                          {bai.trang_thai === 'cho_duyet' && (
                            <button
                              type="button"
                              onClick={() => setBaiDangTuChoiId(bai.id)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition cursor-pointer"
                            >
                              <XCircle size={14} />
                              <span>Từ chối</span>
                            </button>
                          )}
                          {bai.trang_thai !== 'da_duyet' && (
                            <button
                              type="button"
                              onClick={() => handleXoaBai(bai.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-rose-600 text-xs font-semibold transition cursor-pointer"
                            >
                              <Trash2 size={13} />
                              <span>Xóa</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 4: UPLOAD & QUẢN LÝ MẪU CV                                 */}
          {/* =============================================================== */}
          {tab === 'mau-cv' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
              <form
                onSubmit={handleTaoMauCV}
                className="lg:col-span-5 bg-white rounded-xl border border-slate-200 overflow-hidden h-fit"
              >
                <div className="px-5 py-3.5 bg-white border-b border-slate-200 flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-[#EEF3FB] border border-[#C7D7F4] text-[#1B499F] flex items-center justify-center shrink-0">
                    <Upload size={15} />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">Tải lên mẫu CV mới</h2>
                    <p className="text-[11px] text-slate-500">Hỗ trợ file PDF hoặc ảnh xem trước sắc nét</p>
                  </div>
                </div>
                <div className="p-5 space-y-3.5">

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tên mẫu CV *</label>
                  <input
                    type="text"
                    required
                    value={tenMau}
                    onChange={(e) => setTenMau(e.target.value)}
                    placeholder="VD: Mẫu Thiết Kế Đồ Họa Hiện Đại"
                    className="w-full text-xs bg-slate-50 focus:bg-white border border-slate-200 focus:border-[#1B499F] rounded-xl px-3 py-2 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Vị trí ứng tuyển * (hỗ trợ tìm kiếm mọi ngành)
                  </label>
                  <input
                    type="text"
                    required
                    value={viTriUngTuyen}
                    onChange={(e) => setViTriUngTuyen(e.target.value)}
                    placeholder="VD: Thiết kế đồ họa, Nhân sự HR, Lập trình viên..."
                    className="w-full text-xs bg-slate-50 focus:bg-white border border-slate-200 focus:border-[#1B499F] rounded-xl px-3 py-2 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Phong cách</label>
                    <select
                      value={loaiPhongCach}
                      onChange={(e) => setLoaiPhongCach(e.target.value as any)}
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 focus:outline-none focus:border-[#1B499F]"
                    >
                      <option value="don-gian">Đơn giản</option>
                      <option value="an-tuong">Ấn tượng</option>
                      <option value="chuyen-nghiep">Chuyên nghiệp</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Ngôn ngữ</label>
                    <select
                      value={ngonNgu}
                      onChange={(e) => setNgonNgu(e.target.value as any)}
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 focus:outline-none focus:border-[#1B499F]"
                    >
                      <option value="vi">VI • Tiếng Việt</option>
                      <option value="en">EN • Tiếng Anh</option>
                      <option value="ja">JA • Tiếng Nhật</option>
                      <option value="zh">ZH • Tiếng Trung</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Kiểu bố cục</label>
                    <select
                      value={kieuCot}
                      onChange={(e) => setKieuCot(e.target.value as any)}
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 focus:outline-none focus:border-[#1B499F]"
                    >
                      <option value="1-cot">1 Cột ATS</option>
                      <option value="2-cot">2 Cột (35-65)</option>
                      <option value="2-cot-deu">2 Cột (50-50)</option>
                      <option value="3-cot">3 Cột</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Màu chủ đạo</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={mauChuDao}
                        onChange={(e) => setMauChuDao(e.target.value)}
                        className="w-9 h-9 rounded-lg border border-slate-200 cursor-pointer p-0.5 bg-white"
                      />
                      <span className="text-xs font-mono text-slate-600">{mauChuDao}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Ảnh hoặc File PDF mẫu CV (PDF / JPG / PNG)
                  </label>
                  <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-200 hover:border-[#1B499F] rounded-xl bg-slate-50 cursor-pointer transition text-center">
                    <input
                      type="file"
                      accept="image/*,.pdf,application/pdf"
                      onChange={handleChonAnhMau}
                      disabled={dangChuyenPDF}
                      className="hidden"
                    />
                    {dangChuyenPDF ? (
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#1B499F] py-4">
                        <Loader2 size={15} className="animate-spin" />
                        Đang tự động chụp trang 1 của file PDF...
                      </span>
                    ) : previewAnhMau ? (
                      <div className="space-y-1.5">
                        <img
                          src={previewAnhMau}
                          alt="Preview"
                          className="h-32 mx-auto object-contain rounded shadow-xs border border-slate-200 bg-white"
                        />
                        <p className="text-[10.5px] text-slate-400">
                          Nhấn để đổi ảnh hoặc file PDF khác
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <span className="text-xs font-semibold text-slate-600 block">
                          Nhấn để chọn file PDF mẫu CV hoặc ảnh JPG/PNG
                        </span>
                        <span className="text-[10.5px] text-slate-400 block">
                          File PDF sẽ tự động chuyển trang 1 thành ảnh xem trước sắc nét
                        </span>
                      </div>
                    )}
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mô tả ngắn</label>
                  <textarea
                    rows={2}
                    value={moTaMau}
                    onChange={(e) => setMoTaMau(e.target.value)}
                    placeholder="Mô tả ưu điểm và đối tượng phù hợp..."
                    className="w-full text-xs bg-slate-50 focus:bg-white border border-slate-200 focus:border-[#1B499F] rounded-xl px-3 py-2 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={dangTaoMau}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#1B499F] hover:bg-[#14387C] text-white text-xs font-bold transition shadow-xs cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {dangTaoMau ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                  <span>{dangTaoMau ? 'Đang tải lên...' : 'Tải lên & Thông báo người dùng'}</span>
                </button>
                </div>
              </form>

              <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
                  <h2 className="text-sm font-extrabold text-slate-900">
                    Mẫu CV đã tải lên từ Admin ({danhSachMau.length})
                  </h2>
                  <div className="flex flex-wrap items-center gap-1">
                    {[
                      { id: 'tat-ca' as const, nhan: 'Tất cả' },
                      { id: 'quan-tam-nhieu' as const, nhan: 'Quan tâm nhiều' },
                      { id: 'don-gian' as const, nhan: 'Đơn giản' },
                      { id: 'an-tuong' as const, nhan: 'Ấn tượng' },
                      { id: 'chuyen-nghiep' as const, nhan: 'Chuyên nghiệp' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setLocPhongCachAdmin(opt.id)}
                        className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold border transition cursor-pointer ${
                          locPhongCachAdmin === opt.id
                            ? 'bg-[#1B499F] text-white border-[#1B499F]'
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {opt.nhan}
                      </button>
                    ))}
                  </div>
                </div>

                {(() => {
                  const listLoc =
                    locPhongCachAdmin === 'tat-ca'
                      ? danhSachMau
                      : locPhongCachAdmin === 'quan-tam-nhieu'
                      ? [...danhSachMau].sort(
                          (a, b) =>
                            (luotDungMau[`db-mau-${b.id}`] || 0) -
                            (luotDungMau[`db-mau-${a.id}`] || 0)
                        )
                      : danhSachMau.filter((m) => m.loai_phong_cach === locPhongCachAdmin);

                  if (listLoc.length === 0) {
                    return (
                      <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                        Chưa có mẫu CV nào thuộc phân loại này.
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {listLoc.map((m) => {
                        const luot = luotDungMau[`db-mau-${m.id}`] || 0;
                        const nhanLoai =
                          m.loai_phong_cach === 'an-tuong'
                            ? 'Ấn tượng'
                            : m.loai_phong_cach === 'chuyen-nghiep'
                            ? 'Chuyên nghiệp'
                            : 'Đơn giản';
                        return (
                          <div
                            key={m.id}
                            className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 bg-slate-50/50"
                          >
                            {m.anh_xem_truoc ? (
                              <img
                                src={m.anh_xem_truoc}
                                alt={m.ten_mau}
                                className="w-14 h-18 object-cover rounded border border-slate-200 shrink-0"
                              />
                            ) : (
                              <div
                                className="w-14 h-18 rounded border border-slate-200 bg-white flex items-center justify-center shrink-0"
                                style={{ borderTop: `4px solid ${m.mau_chu_dao || '#1a91f0'}` }}
                              >
                                <LayoutTemplate size={18} className="text-slate-300" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold text-slate-900 truncate">{m.ten_mau}</p>
                              <p className="text-[11px] font-semibold text-emerald-700 truncate">
                                {m.vi_tri_ung_tuyen}
                              </p>
                              <p className="text-[10.5px] text-slate-500 mt-0.5">
                                {nhanLoai} • {String(m.ngon_ngu || 'vi').toUpperCase()} •{' '}
                                <strong className="text-[#1B499F]">{luot} lượt chọn</strong>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleXoaMau(m.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 5: PHÁT HÀNH THÔNG BÁO TÍNH NĂNG MỚI & HỆ THỐNG            */}
          {/* =============================================================== */}
          {tab === 'thong-bao' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
              <form
                onSubmit={handleGuiThongBao}
                className="lg:col-span-5 bg-white rounded-xl border border-slate-200 overflow-hidden h-fit"
              >
                <div className="px-5 py-3.5 bg-white border-b border-slate-200 flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-[#EEF3FB] border border-[#C7D7F4] text-[#1B499F] flex items-center justify-center shrink-0">
                    <Bell size={15} />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">Gửi thông báo đến người dùng</h2>
                    <p className="text-[11px] text-slate-500">Đồng bộ lên Chuông hệ thống &amp; Gmail</p>
                  </div>
                </div>
                <div className="p-5 space-y-3.5">

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Loại thông báo
                  </label>
                  <select
                    value={loaiThongBaoForm}
                    onChange={(e) => setLoaiThongBaoForm(e.target.value as any)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 focus:outline-none focus:border-[#1B499F]"
                  >
                    <option value="tinh-nang">Tính năng mới hỗ trợ tạo CV</option>
                    <option value="mau-cv">Cập nhật Mẫu CV mới</option>
                    <option value="he-thong">Thông báo hệ thống chung</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tiêu đề thông báo *
                  </label>
                  <input
                    type="text"
                    required
                    value={tieuDeTB}
                    onChange={(e) => setTieuDeTB(e.target.value)}
                    placeholder="VD: Ra mắt tính năng dịch CV 8 ngôn ngữ tự động!"
                    className="w-full text-xs bg-slate-50 focus:bg-white border border-slate-200 focus:border-[#1B499F] rounded-xl px-3 py-2 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nội dung chi tiết *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={noiDungTB}
                    onChange={(e) => setNoiDungTB(e.target.value)}
                    placeholder="Mô tả tính năng mới để thông báo lên Chuông và Gmail của toàn bộ người dùng..."
                    className="w-full text-xs bg-slate-50 focus:bg-white border border-slate-200 focus:border-[#1B499F] rounded-xl px-3 py-2 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Khi người dùng bấm vào thông báo sẽ tự mở trang:
                  </label>
                  <select
                    value={hanhDongTB}
                    onChange={(e) => setHanhDongTB(e.target.value as any)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 focus:outline-none focus:border-[#1B499F]"
                  >
                    <option value="mo-trinh-thiet-ke">Mở Trình Thiết Kế CV (dùng khi báo tính năng tạo CV mới)</option>
                    <option value="mo-kho-mau">Mở Kho Mẫu CV (dùng khi báo có mẫu CV mới)</option>
                    <option value="mo-cong-dong">Mở Bảng tin Cộng đồng</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={dangGuiTB}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#1B499F] hover:bg-[#14387C] text-white text-xs font-bold transition shadow-xs cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {dangGuiTB ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                  <span>{dangGuiTB ? 'Đang phát hành...' : 'Gửi lên Chuông & Gmail người dùng'}</span>
                </button>
                </div>
              </form>

              <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-3">
                <h2 className="text-sm font-extrabold text-slate-900 pb-2.5 border-b border-slate-100">
                  Lịch sử Thông báo đã gửi ({danhSachTB.length})
                </h2>

                {danhSachTB.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                    Chưa có thông báo hệ thống nào được phát hành.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {danhSachTB.map((tb) => (
                      <div
                        key={tb.id}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900">{tb.tieu_de}</p>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">{tb.noi_dung}</p>
                          <p className="text-[10.5px] text-slate-400 mt-1.5">
                            {new Date(tb.ngay_tao).toLocaleString('vi-VN')}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleXoaThongBao(tb.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer shrink-0"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default TrangQuanTriAdmin;
