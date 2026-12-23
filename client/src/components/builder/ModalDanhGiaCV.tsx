import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import {
  X,
  Star,
  MessageSquare,
  Copy,
  Check,
  Link2,
  Loader2,
  ShieldCheck,
  Send,
  AlertTriangle,
  Users,
  CheckCircle2,
  Globe,
  ExternalLink,
  Save,
  Target,
  Lock,
} from 'lucide-react';
import { useKhoLuuTruCV } from '../../store';

interface ModalDanhGiaCVProps {
  isOpen: boolean;
  onClose: () => void;
  moSanTabVietDanhGia?: boolean;
}

interface TieuChiDiem {
  boCuc: number;
  noiDung: number;
  kyNang: number;
}

interface DanhGiaItem {
  id: number | string;
  ten_nguoi_danh_gia: string;
  diem_so: number;
  diem_bo_cuc?: number;
  diem_noi_dung?: number;
  diem_ky_nang?: number;
  nhan_xet: string;
  ngay_tao: string;
  nguoi_danh_gia?: {
    id: number;
    ho_ten: string;
    email: string;
  } | null;
}

const TAGS_GOI_Y_NHANH = [
  'Bố cục thoáng, phân cột rõ ràng',
  'Kỹ năng bám sát vị trí ứng tuyển',
  'Dự án thực tế có công nghệ nổi bật',
  'Phông chữ & màu sắc chuẩn ATS',
  'Cần thêm số liệu định lượng (%, KPI)',
  'Nên bổ sung link GitHub / Portfolio',
  'Mô tả kinh nghiệm nên dùng mô hình STAR',
  'Cân đối lại độ dài giữa các cột',
];

export const ModalDanhGiaCV: React.FC<ModalDanhGiaCVProps> = ({
  isOpen,
  onClose,
  moSanTabVietDanhGia = false,
}) => {
  const {
    cv,
    idCVHienTai,
    maNguoiSoHuuCV,
    tenNguoiSoHuuCV,
    tieuDeCVHienTai,
    napDuLieuCVTuServer,
  } = useKhoLuuTruCV();

  const layUserDangNhap = () => {
    try {
      const raw = sessionStorage.getItem('nguoiDung');
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return null;
  };

  const userHienTai = layUserDangNhap();
  const idUserDangNhap = userHienTai?.id ? Number(userHienTai.id) : null;
  const tenUserDangNhap = userHienTai?.ho_ten || userHienTai?.ten || '';

  const dangMoQuaShareLink = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return Boolean(params.get('shareId'));
  }, []);

  const [dangChamCVCongDongKhac, setDangChamCVCongDongKhac] = useState(false);

  const laCheDoNguoiDanhGia = useMemo(() => {
    if (moSanTabVietDanhGia || dangMoQuaShareLink || dangChamCVCongDongKhac) {
      return true;
    }
    if (
      maNguoiSoHuuCV !== null &&
      (idUserDangNhap === null || Number(idUserDangNhap) !== Number(maNguoiSoHuuCV))
    ) {
      return true;
    }
    return false;
  }, [
    moSanTabVietDanhGia,
    dangMoQuaShareLink,
    dangChamCVCongDongKhac,
    maNguoiSoHuuCV,
    idUserDangNhap,
  ]);

  const [tabChuCV, setTabChuCV] = useState<
    'nhan-xet' | 'cong-dong-cv' | 'cham-diem-ats'
  >('nhan-xet');

  const [danhGiaList, setDanhGiaList] = useState<DanhGiaItem[]>([]);
  const [danhSachCVCongDong, setDanhSachCVCongDong] = useState<any[]>([]);
  const [dangTai, setDangTai] = useState(false);
  const [dangTaiCongDong, setDangTaiCongDong] = useState(false);
  const [dangLuuDeChiaSe, setDangLuuDeChiaSe] = useState(false);
  const [copied, setCopied] = useState(false);

  const [tenNguoiDG, setTenNguoiDG] = useState(tenUserDangNhap);
  const [vaiTroDG, setVaiTroDG] = useState('Nhà tuyển dụng (HR)');
  const [tieuChi, setTieuChi] = useState<TieuChiDiem>({
    boCuc: 5,
    noiDung: 5,
    kyNang: 5,
  });
  const [tagsChon, setTagsChon] = useState<string[]>([]);
  const [nhanXet, setNhanXet] = useState('');
  const [dangGui, setDangGui] = useState(false);
  const [guiThanhCong, setGuiThanhCong] = useState(false);
  const [loiGui, setLoiGui] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (tenUserDangNhap) setTenNguoiDG(tenUserDangNhap);
      setGuiThanhCong(false);
      setLoiGui(null);

      if (!laCheDoNguoiDanhGia) {
        if (idCVHienTai) {
          taiDanhGiaThatTuMySQL(idCVHienTai);
        } else {
          setDanhGiaList([]);
        }
        taiDanhSachCVCongDong();
      }
    } else {
      setDangChamCVCongDongKhac(false);
    }
  }, [isOpen, idCVHienTai, laCheDoNguoiDanhGia, tenUserDangNhap]);

  const taiDanhGiaThatTuMySQL = async (cvId: number) => {
    setDangTai(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/cv/${cvId}/danh-gia`);
      if (res.data?.thanh_cong && Array.isArray(res.data.danh_sach)) {
        const daGap = new Set<string>();
        const dsKhongTrung: DanhGiaItem[] = [];
        for (const item of res.data.danh_sach) {
          const uid = item.nguoi_danh_gia?.id ?? (item as any).ma_nguoi_danh_gia;
          const tenGoc = (item.ten_nguoi_danh_gia || '')
            .split('(')[0]
            .trim()
            .toLowerCase();
          const key = uid ? `uid-${uid}` : `name-${tenGoc || item.id}`;
          if (!daGap.has(key)) {
            daGap.add(key);
            dsKhongTrung.push(item);
          }
        }
        setDanhGiaList(dsKhongTrung);
      } else {
        setDanhGiaList([]);
      }
    } catch (err) {
      console.error('Lỗi khi tải đánh giá từ MySQL:', err);
      setDanhGiaList([]);
    } finally {
      setDangTai(false);
    }
  };

  const taiDanhSachCVCongDong = async () => {
    setDangTaiCongDong(true);
    try {
      const res = await axios.get('http://localhost:5000/api/cv/cong-dong');
      if (res.data?.thanh_cong && Array.isArray(res.data.danh_sach)) {
        setDanhSachCVCongDong(res.data.danh_sach);
      }
    } catch (err) {
      console.error('Lỗi khi tải danh sách CV cộng đồng:', err);
    } finally {
      setDangTaiCongDong(false);
    }
  };

  const handleLuuCVDeLayLink = async () => {
    const token = sessionStorage.getItem('token');
    if (!token) {
      alert('Vui lòng đăng nhập tài khoản trước để lưu CV lên hệ thống và lấy link chia sẻ!');
      return;
    }

    setDangLuuDeChiaSe(true);
    try {
      const duLieuGui = {
        tieu_de_cv: tieuDeCVHienTai || 'CV Của Tôi',
        cong_khai: false,
        cho_phep_danh_gia: true,
        noi_dung_cv: {
          thongTinCaNhan: cv.thongTinCaNhan,
          gioiThieu: cv.gioiThieu,
          kinhNghiem: cv.kinhNghiem,
          hocVan: cv.hocVan,
          kyNang: cv.kyNang,
          duAn: cv.duAn,
          chungChi: cv.chungChi,
          khoiTuyChinh: cv.khoiTuyChinh || [],
          anHienKhoi: cv.anHienKhoi,
          boCuc: cv.boCuc,
        },
        thu_tu_khoi: cv.thuTuKhoi,
        dinh_dang_cv: cv.dinhDang,
      };

      const res = await axios.post('http://localhost:5000/api/cv', duLieuGui, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data?.cv?.id) {
        useKhoLuuTruCV.setState({
          idCVHienTai: res.data.cv.id,
          maNguoiSoHuuCV: res.data.cv.ma_nguoi_dung ?? idUserDangNhap,
          tieuDeCVHienTai: res.data.cv.tieu_de_cv,
        });
        taiDanhGiaThatTuMySQL(res.data.cv.id);
        taiDanhSachCVCongDong();
      }
    } catch (err) {
      console.error('Lỗi lưu CV:', err);
      alert('Không thể kết nối máy chủ Backend (cổng 5000)!');
    } finally {
      setDangLuuDeChiaSe(false);
    }
  };

  const daPushCongDong = useMemo(
    () =>
      Boolean(
        idCVHienTai &&
          danhSachCVCongDong.some((c) => Number(c.id) === Number(idCVHienTai))
      ),
    [idCVHienTai, danhSachCVCongDong]
  );

  const handleTogglePushCongDong = async () => {
    const token = sessionStorage.getItem('token');
    if (!token) {
      alert('Vui lòng đăng nhập tài khoản để đưa CV lên Cộng đồng!');
      return;
    }

    setDangLuuDeChiaSe(true);
    try {
      let targetId = idCVHienTai;
      if (!targetId) {
        const resTao = await axios.post(
          'http://localhost:5000/api/cv',
          {
            tieu_de_cv: tieuDeCVHienTai || 'CV Của Tôi',
            cong_khai: true,
            cho_phep_danh_gia: true,
            noi_dung_cv: {
              thongTinCaNhan: cv.thongTinCaNhan,
              gioiThieu: cv.gioiThieu,
              kinhNghiem: cv.kinhNghiem,
              hocVan: cv.hocVan,
              kyNang: cv.kyNang,
              duAn: cv.duAn,
              chungChi: cv.chungChi,
              khoiTuyChinh: cv.khoiTuyChinh || [],
              anHienKhoi: cv.anHienKhoi,
              boCuc: cv.boCuc,
            },
            thu_tu_khoi: cv.thuTuKhoi,
            dinh_dang_cv: cv.dinhDang,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (resTao.data?.cv?.id) {
          targetId = resTao.data.cv.id;
          useKhoLuuTruCV.setState({
            idCVHienTai: targetId,
            maNguoiSoHuuCV: resTao.data.cv.ma_nguoi_dung ?? idUserDangNhap,
            tieuDeCVHienTai: resTao.data.cv.tieu_de_cv,
          });
        }
      } else {
        await axios.put(
          `http://localhost:5000/api/cv/${targetId}/push-cong-dong`,
          { cong_khai: !daPushCongDong },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      await taiDanhSachCVCongDong();
    } catch (err) {
      console.error('Lỗi cập nhật trạng thái cộng đồng:', err);
      alert('Không thể cập nhật trạng thái Cộng đồng!');
    } finally {
      setDangLuuDeChiaSe(false);
    }
  };

  const handleChonCVCongDongDeDanhGia = async (cvId: number) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/cv/public/${cvId}`);
      if (res.data?.thanh_cong && res.data.cv) {
        napDuLieuCVTuServer(res.data.cv);
        const chuId =
          res.data.cv.ma_nguoi_dung ?? res.data.cv.nguoi_dung?.id ?? null;
        if (idUserDangNhap === null || Number(chuId) !== Number(idUserDangNhap)) {
          setDangChamCVCongDongKhac(true);
        } else {
          setDangChamCVCongDongKhac(false);
          await taiDanhGiaThatTuMySQL(cvId);
          setTabChuCV('nhan-xet');
        }
      }
    } catch (err) {
      console.error('Lỗi mở CV cộng đồng:', err);
      alert('Không thể tải bản CV này!');
    }
  };

  const thongKeDiem = useMemo(() => {
    if (danhGiaList.length === 0) {
      return { tbChung: 0, boCuc: 0, noiDung: 0, kyNang: 0 };
    }
    const n = danhGiaList.length;
    const tbChung =
      danhGiaList.reduce((s, i) => s + (Number(i.diem_so) || 5), 0) / n;
    const boCuc =
      danhGiaList.reduce(
        (s, i) => s + (Number(i.diem_bo_cuc) || Number(i.diem_so) || 5),
        0
      ) / n;
    const noiDung =
      danhGiaList.reduce(
        (s, i) => s + (Number(i.diem_noi_dung) || Number(i.diem_so) || 5),
        0
      ) / n;
    const kyNang =
      danhGiaList.reduce(
        (s, i) => s + (Number(i.diem_ky_nang) || Number(i.diem_so) || 5),
        0
      ) / n;

    return {
      tbChung: Number(tbChung.toFixed(1)),
      boCuc: Number(boCuc.toFixed(1)),
      noiDung: Number(noiDung.toFixed(1)),
      kyNang: Number(kyNang.toFixed(1)),
    };
  }, [danhGiaList]);

  const ketQuaATS = useMemo(() => {
    const coDanhGia = danhGiaList.length > 0;
    const tiLeBoCuc = coDanhGia ? thongKeDiem.boCuc / 5 : 0;
    const tiLeNoiDung = coDanhGia ? thongKeDiem.noiDung / 5 : 0;
    const tiLeKyNang = coDanhGia ? thongKeDiem.kyNang / 5 : 0;

    const tt = cv.thongTinCaNhan;
    const duThongTin = Boolean(
      tt.hoTen?.trim() &&
        tt.viTriUngTuyen?.trim() &&
        tt.email?.trim() &&
        tt.soDienThoai?.trim()
    );
    const gtDai = (cv.gioiThieu || '').replace(/<[^>]*>/g, '').trim().length;
    const datGT = gtDai >= 20;
    const soKN = cv.kinhNghiem?.length || 0;
    const datHV = (cv.hocVan?.length || 0) > 0;
    const soKyNang = cv.kyNang?.length || 0;
    const datDuAn =
      (cv.duAn?.length || 0) > 0 || (cv.chungChi?.length || 0) > 0;

    const tieuChiATS = [
      {
        ten: 'Thông tin cá nhân & Liên hệ chuẩn',
        diemDat: coDanhGia ? Math.round(tiLeBoCuc * 15) : duThongTin ? 15 : 10,
        diemToiDa: 15,
        dat: coDanhGia ? thongKeDiem.boCuc >= 4 : duThongTin,
      },
      {
        ten: 'Mục tiêu nghề nghiệp / Giới thiệu bản thân',
        diemDat: coDanhGia
          ? Math.round(tiLeBoCuc * 15)
          : datGT
          ? 15
          : gtDai > 0
          ? 10
          : 0,
        diemToiDa: 15,
        dat: coDanhGia ? thongKeDiem.boCuc >= 4 : datGT,
      },
      {
        ten: 'Kinh nghiệm làm việc & Mô tả chi tiết',
        diemDat: coDanhGia ? Math.round(tiLeNoiDung * 25) : soKN > 0 ? 25 : 0,
        diemToiDa: 25,
        dat: coDanhGia ? thongKeDiem.noiDung >= 4 : soKN > 0,
      },
      {
        ten: 'Học vấn & Bằng cấp chuyên môn',
        diemDat: coDanhGia ? Math.round(tiLeNoiDung * 15) : datHV ? 15 : 0,
        diemToiDa: 15,
        dat: coDanhGia ? thongKeDiem.noiDung >= 4 : datHV,
      },
      {
        ten: 'Kỹ năng chuyên môn',
        diemDat: coDanhGia
          ? Math.round(tiLeKyNang * 15)
          : soKyNang >= 3
          ? 15
          : soKyNang * 5,
        diemToiDa: 15,
        dat: coDanhGia ? thongKeDiem.kyNang >= 4 : soKyNang >= 3,
      },
      {
        ten: 'Dự án nổi bật & Chứng chỉ',
        diemDat: coDanhGia ? Math.round(tiLeKyNang * 15) : datDuAn ? 15 : 5,
        diemToiDa: 15,
        dat: coDanhGia ? thongKeDiem.kyNang >= 4 : datDuAn,
      },
    ];

    const tongDiem = tieuChiATS.reduce((s, item) => s + item.diemDat, 0);
    return { tongDiem, tieuChiATS };
  }, [cv, danhGiaList, thongKeDiem]);

  const shareLink = idCVHienTai
    ? `${window.location.origin}/?shareId=${idCVHienTai}`
    : '';

  const handleCopy = () => {
    if (!shareLink) return;
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const toggleTag = (tag: string) => {
    setTagsChon((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleGuiDanhGia = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoiGui(null);

    if (!idCVHienTai) {
      setLoiGui('Không tìm thấy mã bản CV cần đánh giá.');
      return;
    }

    const diemTrungBinh = Math.round(
      (tieuChi.boCuc + tieuChi.noiDung + tieuChi.kyNang) / 3
    );
    const chuoiTags =
      tagsChon.length > 0 ? `[${tagsChon.join(' • ')}] ` : '';
    const noiDungNhanXet =
      nhanXet.trim() ||
      `Đánh giá chi tiết: Bố cục ${tieuChi.boCuc}/5, Nội dung ${tieuChi.noiDung}/5, Kỹ năng ${tieuChi.kyNang}/5.`;

    const tenHienThi = tenNguoiDG.trim()
      ? `${tenNguoiDG.trim()} (${vaiTroDG})`
      : `Người đánh giá (${vaiTroDG})`;

    setDangGui(true);
    try {
      const token = sessionStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

      const res = await axios.post(
        `http://localhost:5000/api/cv/${idCVHienTai}/danh-gia`,
        {
          ten_nguoi_danh_gia: tenHienThi,
          diem_so: diemTrungBinh,
          diem_bo_cuc: tieuChi.boCuc,
          diem_noi_dung: tieuChi.noiDung,
          diem_ky_nang: tieuChi.kyNang,
          nhan_xet: `${chuoiTags}${noiDungNhanXet}`,
        },
        { headers }
      );

      if (res.data?.thanh_cong) {
        setGuiThanhCong(true);
        setNhanXet('');
        setTagsChon([]);
      }
    } catch (err: any) {
      console.error('Lỗi gửi đánh giá:', err);
      setLoiGui(
        err?.response?.data?.thong_bao ||
          'Không thể gửi đánh giá. Vui lòng kiểm tra kết nối máy chủ.'
      );
    } finally {
      setDangGui(false);
    }
  };

  if (!isOpen) return null;

  const tenTacGiaCV =
    tenNguoiSoHuuCV || cv.thongTinCaNhan.hoTen || 'Ứng viên';

  // GIAO DIỆN 1: NGƯỜI ĐÁNH GIÁ
  if (laCheDoNguoiDanhGia) {
    return createPortal(
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/45 p-3 sm:p-5 overflow-y-auto"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-[0_14px_40px_rgba(15,23,42,0.12)] max-h-[90vh] my-auto flex flex-col overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-slate-900 truncate">
                Đánh giá CV: {tieuDeCVHienTai || 'CV Ứng viên'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Tác giả: <span className="font-medium text-slate-700">{tenTacGiaCV}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <X size={17} strokeWidth={1.75} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {guiThanhCong ? (
              <div className="py-10 text-center space-y-3">
                <div className="w-11 h-11 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 size={22} strokeWidth={1.75} />
                </div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Đã gửi đánh giá thành công
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Góp ý của bạn đã được chuyển tới chủ sở hữu bản CV <strong className="text-slate-700">{tenTacGiaCV}</strong>.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2 rounded-lg bg-[#1B499F] hover:bg-[#14387C] text-white text-xs font-medium transition-colors cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleGuiDanhGia} className="space-y-5">
                {loiGui && (
                  <div className="px-3 py-2 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
                    {loiGui}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Tên của bạn
                    </label>
                    <input
                      type="text"
                      value={tenNguoiDG}
                      onChange={(e) => setTenNguoiDG(e.target.value)}
                      placeholder="Nhập tên người đánh giá..."
                      className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-[#1B499F] transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Vai trò
                    </label>
                    <select
                      value={vaiTroDG}
                      onChange={(e) => setVaiTroDG(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-[#1B499F] bg-white transition-colors"
                    >
                      <option value="Nhà tuyển dụng (HR)">Nhà tuyển dụng (HR)</option>
                      <option value="Bạn bè / Đồng nghiệp">Bạn bè / Đồng nghiệp</option>
                      <option value="Tech Lead / Senior">Tech Lead / Senior</option>
                      <option value="Giảng viên / Mentor">Giảng viên / Mentor</option>
                    </select>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl divide-y divide-slate-200">
                  {(
                    [
                      { key: 'boCuc', label: 'Bố cục & Trình bày' },
                      { key: 'noiDung', label: 'Nội dung & Kinh nghiệm' },
                      { key: 'kyNang', label: 'Kỹ năng & Dự án' },
                    ] as const
                  ).map((item) => (
                    <div
                      key={item.key}
                      className="px-4 py-3 flex items-center justify-between gap-3"
                    >
                      <span className="text-xs font-medium text-slate-800">
                        {item.label}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() =>
                              setTieuChi((prev) => ({
                                ...prev,
                                [item.key]: star,
                              }))
                            }
                            className="p-0.5 cursor-pointer transition-colors"
                          >
                            <Star
                              size={16}
                              strokeWidth={1.6}
                              className={
                                star <= tieuChi[item.key]
                                  ? 'fill-amber-400 text-amber-500'
                                  : 'text-slate-300 hover:text-slate-400'
                              }
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-medium text-slate-700">
                    Gợi ý nhận xét nhanh
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {TAGS_GOI_Y_NHANH.map((tag) => {
                      const active = tagsChon.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleTag(tag)}
                          className={`text-[11.5px] font-medium px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#1B499F] text-white border-[#1B499F]'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nhận xét chi tiết
                  </label>
                  <textarea
                    rows={3}
                    value={nhanXet}
                    onChange={(e) => setNhanXet(e.target.value)}
                    placeholder="Viết góp ý cụ thể giúp ứng viên cải thiện bản CV..."
                    className="w-full text-xs border border-slate-200 rounded-lg p-3 focus:outline-none focus:border-[#1B499F] transition-colors"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    disabled={dangGui}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1B499F] hover:bg-[#14387C] disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
                  >
                    <Send size={13} strokeWidth={1.75} />
                    <span>{dangGui ? 'Đang gửi...' : 'Gửi đánh giá'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>,
      document.body
    );
  }

  // GIAO DIỆN 2: CHỦ SỞ HỮU CV
  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/45 p-3 sm:p-5 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-3xl w-full border border-slate-200 shadow-[0_14px_40px_rgba(15,23,42,0.12)] max-h-[90vh] my-auto flex flex-col overflow-hidden">
        {/* Header phẳng */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Star size={18} strokeWidth={1.75} className="text-amber-500 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-slate-900 truncate">
                Đánh giá & Chia sẻ CV
              </h2>
              <p className="text-xs text-slate-500 truncate">
                Bản hồ sơ: {tieuDeCVHienTai || 'CV hiện tại'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X size={17} strokeWidth={1.75} />
          </button>
        </div>

        {/* 3 Tab gạch chân phẳng */}
        <div className="px-6 border-b border-slate-200 flex items-center gap-6 shrink-0 bg-white overflow-x-auto">
          <button
            type="button"
            onClick={() => setTabChuCV('nhan-xet')}
            className={`py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap -mb-px ${
              tabChuCV === 'nhan-xet'
                ? 'border-[#1B499F] text-[#1B499F]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <MessageSquare size={14} strokeWidth={1.75} />
            <span>Đánh giá ({danhGiaList.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTabChuCV('cong-dong-cv')}
            className={`py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap -mb-px ${
              tabChuCV === 'cong-dong-cv'
                ? 'border-[#1B499F] text-[#1B499F]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Globe size={14} strokeWidth={1.75} />
            <span>CV Cộng đồng ({danhSachCVCongDong.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTabChuCV('cham-diem-ats')}
            className={`py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap -mb-px ${
              tabChuCV === 'cham-diem-ats'
                ? 'border-[#1B499F] text-[#1B499F]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShieldCheck size={14} strokeWidth={1.75} />
            <span>Điểm ATS ({ketQuaATS.tongDiem}/100)</span>
          </button>
        </div>

        {/* Nội dung Tab */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {tabChuCV === 'nhan-xet' && (
            <>
              {/* Khung gộp phẳng: Link chia sẻ + Trạng thái cộng đồng */}
              <div className="rounded-xl border border-slate-200 divide-y divide-slate-200 overflow-hidden">
                <div className="p-4 bg-[#FAF9F6]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                      <Link2 size={13} strokeWidth={1.75} className="text-slate-500" />
                      <span>Đường dẫn riêng để gửi người khác chấm điểm</span>
                    </div>
                    {idCVHienTai ? (
                      <div className="text-xs font-mono text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-1.5 truncate">
                        {shareLink}
                      </div>
                    ) : (
                      <p className="text-xs text-amber-700">
                        Bản CV chưa được lưu lên hệ thống. Lưu trước để tạo đường dẫn chia sẻ.
                      </p>
                    )}
                  </div>

                  <div className="shrink-0">
                    {idCVHienTai ? (
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B499F] hover:bg-[#14387C] text-white text-xs font-medium transition-colors cursor-pointer"
                      >
                        {copied ? <Check size={13} /> : <Copy size={13} strokeWidth={1.75} />}
                        <span>{copied ? 'Đã sao chép' : 'Sao chép link'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleLuuCVDeLayLink}
                        disabled={dangLuuDeChiaSe}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B499F] hover:bg-[#14387C] disabled:opacity-50 text-white text-xs font-medium transition-colors cursor-pointer"
                      >
                        <Save size={13} strokeWidth={1.75} />
                        <span>{dangLuuDeChiaSe ? 'Đang lưu...' : 'Lưu & Tạo link'}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {daPushCongDong ? (
                      <Globe size={15} strokeWidth={1.75} className="text-emerald-600 shrink-0" />
                    ) : (
                      <Lock size={15} strokeWidth={1.75} className="text-slate-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900">
                        {daPushCongDong
                          ? 'Đang hiển thị trên Cộng đồng'
                          : 'Chế độ riêng tư'}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {daPushCongDong
                          ? 'Thành viên khác có thể xem và gửi nhận xét góp ý.'
                          : 'Chỉ người có đường dẫn riêng ở trên mới xem được.'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleTogglePushCongDong}
                    disabled={dangLuuDeChiaSe}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
                      daPushCongDong
                        ? 'bg-white hover:bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-[#0F172A] hover:bg-slate-800 text-white border-[#0F172A]'
                    }`}
                  >
                    <Globe size={13} strokeWidth={1.75} />
                    <span>{daPushCongDong ? 'Gỡ khỏi Cộng đồng' : 'Đăng lên Cộng đồng'}</span>
                  </button>
                </div>
              </div>

              {/* Thống kê điểm phẳng kẻ lưới */}
              <div className="grid grid-cols-2 sm:grid-cols-4 border border-slate-200 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-white overflow-hidden">
                <div className="p-4 flex flex-col justify-center">
                  <div className="flex items-center gap-1.5">
                    <span className="text-2xl font-bold text-slate-900 tabular-nums">
                      {danhGiaList.length > 0 ? thongKeDiem.tbChung : '—'}
                    </span>
                    <Star size={15} className="fill-amber-400 text-amber-500" />
                  </div>
                  <span className="text-[11px] text-slate-500 mt-0.5">
                    {danhGiaList.length} lượt đánh giá
                  </span>
                </div>

                {[
                  { label: 'Bố cục', diem: thongKeDiem.boCuc },
                  { label: 'Nội dung', diem: thongKeDiem.noiDung },
                  { label: 'Kỹ năng', diem: thongKeDiem.kyNang },
                ].map((tc) => (
                  <div key={tc.label} className="p-4 flex flex-col justify-center gap-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">{tc.label}</span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {danhGiaList.length > 0 ? `${tc.diem}/5` : '—'}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1B499F] rounded-full"
                        style={{
                          width: danhGiaList.length > 0 ? `${(tc.diem / 5) * 100}%` : '0%',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Danh sách nhận xét */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Users size={14} strokeWidth={1.75} className="text-slate-500" />
                  <span>Nhận xét nhận được ({danhGiaList.length})</span>
                </h3>

                {dangTai ? (
                  <div className="py-10 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
                    <Loader2 size={15} className="animate-spin text-[#1B499F]" />
                    <span>Đang tải nhận xét...</span>
                  </div>
                ) : danhGiaList.length === 0 ? (
                  <div className="py-8 px-4 text-center border border-slate-200 rounded-xl bg-[#FAF9F6]/60">
                    <p className="text-xs font-medium text-slate-600">
                      Chưa có nhận xét nào cho bản CV này.
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Sao chép đường dẫn riêng ở trên hoặc đăng lên Cộng đồng để nhận góp ý.
                    </p>
                  </div>
                ) : (
                  <div className="border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
                    {danhGiaList.map((dg) => (
                      <div key={dg.id} className="p-4 bg-white space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-7 h-7 rounded-full bg-slate-900 text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                              {(dg.ten_nguoi_danh_gia || 'U')[0].toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-900 truncate">
                                {dg.ten_nguoi_danh_gia || 'Người dùng ẩn danh'}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {new Date(dg.ngay_tao).toLocaleString('vi-VN')}
                                {dg.diem_bo_cuc
                                  ? ` · Bố cục ${dg.diem_bo_cuc}/5 · Nội dung ${dg.diem_noi_dung}/5 · Kỹ năng ${dg.diem_ky_nang}/5`
                                  : ''}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-0.5 shrink-0">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                size={12}
                                className={
                                  i < (dg.diem_so || 5)
                                    ? 'fill-amber-400 text-amber-500'
                                    : 'text-slate-200'
                                }
                              />
                            ))}
                          </div>
                        </div>

                        <p className="text-xs text-slate-700 leading-relaxed pl-9">
                          {dg.nhan_xet}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {tabChuCV === 'cong-dong-cv' && (
            <div className="space-y-3">
              {dangTaiCongDong ? (
                <div className="py-10 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
                  <Loader2 size={15} className="animate-spin text-[#1B499F]" />
                  <span>Đang tải danh sách CV...</span>
                </div>
              ) : danhSachCVCongDong.length === 0 ? (
                <div className="py-10 text-center text-slate-500 text-xs border border-slate-200 rounded-xl bg-[#FAF9F6]/60">
                  Chưa có bản CV nào được đăng lên Cộng đồng.
                </div>
              ) : (
                <div className="border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
                  {danhSachCVCongDong.map((item) => {
                    const laCVCuaMinh =
                      idUserDangNhap !== null &&
                      Number(item.ma_nguoi_dung ?? item.nguoi_dung?.id) ===
                        Number(idUserDangNhap);
                    return (
                      <div
                        key={item.id}
                        className="p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-900 truncate">
                              {item.tieu_de_cv || `CV #${item.id}`}
                            </span>
                            {laCVCuaMinh && (
                              <span className="text-[10.5px] font-medium px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                                Của bạn
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500">
                            Tác giả: {item.nguoi_dung?.ho_ten || 'Ứng viên'} ·{' '}
                            {item.diem_trung_binh || 5.0}/5 sao (
                            {item._count?.danh_gia ?? item.so_luot_danh_gia ?? 0} lượt)
                          </p>
                        </div>

                        {!laCVCuaMinh && (
                          <button
                            type="button"
                            onClick={() => handleChonCVCongDongDeDanhGia(item.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#1B499F] hover:text-[#1B499F] text-slate-700 text-xs font-medium transition-colors cursor-pointer shrink-0"
                          >
                            <ExternalLink size={12} strokeWidth={1.75} />
                            <span>Chấm điểm</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tabChuCV === 'cham-diem-ats' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-slate-200 bg-[#FAF9F6] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                    Đánh giá chất lượng & chuẩn ATS
                  </p>
                  <h3 className="text-base font-semibold text-slate-900 mt-0.5">
                    {ketQuaATS.tongDiem >= 85
                      ? 'Hồ sơ rất tốt, sẵn sàng ứng tuyển'
                      : ketQuaATS.tongDiem >= 65
                      ? 'Khá tốt, nên bổ sung thêm chi tiết'
                      : 'Cần hoàn thiện thêm các mục cốt lõi'}
                  </h3>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <span className="text-3xl font-bold text-[#1B499F] tabular-nums">
                    {ketQuaATS.tongDiem}
                    <span className="text-sm font-medium text-slate-400">/100</span>
                  </span>
                </div>
              </div>

              <div className="px-4 py-3 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900">
                    So khớp trực tiếp với tin tuyển dụng (JD)
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Kiểm tra từ khóa còn thiếu và luyện trước bộ câu hỏi phỏng vấn.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    window.dispatchEvent(new CustomEvent('cvify_open_so_khop_jd'));
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B499F] hover:bg-[#14387C] text-white text-xs font-medium transition-colors cursor-pointer shrink-0"
                >
                  <Target size={13} strokeWidth={1.75} />
                  <span>So khớp JD</span>
                </button>
              </div>

              <div className="border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
                {ketQuaATS.tieuChiATS.map((item, idx) => (
                  <div
                    key={idx}
                    className="px-4 py-3 bg-white flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {item.dat ? (
                        <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                      ) : (
                        <AlertTriangle size={15} className="text-amber-600 shrink-0" />
                      )}
                      <span className="text-xs font-medium text-slate-800 truncate">
                        {item.ten}
                      </span>
                    </div>

                    <span
                      className={`text-xs font-semibold tabular-nums px-2 py-0.5 rounded shrink-0 ${
                        item.dat
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {item.diemDat}/{item.diemToiDa}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ModalDanhGiaCV;
