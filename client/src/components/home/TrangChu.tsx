import { useState, useEffect, useMemo, type ReactNode } from 'react';
import {
  Search,
  X,
  Globe,
  Briefcase,
  RotateCcw,
  Flame,
  Users,
  ArrowRight,
  Check,
  ChevronDown,
  FileText,
  Layers,
  ShieldCheck,
  Printer,
  TrendingUp,
  QrCode,
  UserCheck,
  Columns2,
  Menu,
  Phone,
  MapPin,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { BangTinCongDong } from './BangTinCongDong';
import { TopCVNoiBatSection } from './TopCVNoiBatSection';
import {
  DANH_SACH_MAU_CV,
  VI_TRI_NOI_BAT,
  NHAN_PHONG_CACH,
  NHAN_NGON_NGU,
  locDanhSachMauCV,
  type LoaiPhongCachCV,
  type NgonNguMauCV,
  type MauCVItem,
} from '../kho-mau/KhoCVMau';
import {
  CVMiniPreview,
  taoDuLieuXemTruocChoMau,
} from '../common/CVMiniPreview';
import { useKhoLuuTruCV } from '../../store/khoLuuTruCV';
import { useKhoMauAdmin } from '../../store/khoMauAdmin';

export interface TrangChuProps {
  onChuyenTrinhThietKe: () => void;
  onChonMauTrucTiep?: (mau: MauCVItem) => void;
  onMoDangNhap: () => void;
  onMoDangKy: () => void;
  daDangNhap?: boolean;
  onChuyenBangDieuKhien?: () => void;
  onDangXuat?: () => void;
  tenNguoiDung?: string;
  avatarNguoiDung?: string;
  anHeader?: boolean;
}

const Button = ({
  children,
  variant = 'primary',
  href,
  onClick,
}: {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'small';
  href?: string;
  onClick?: () => void;
}) => {
  if (onClick) {
    return (
      <button
        type="button"
        className={`button button-${variant}`}
        onClick={onClick}
      >
        {children}
      </button>
    );
  }
  return (
    <a className={`button button-${variant}`} href={href || '#templates'}>
      {children}
    </a>
  );
};

function Logo() {
  return (
    <a className="logo" href="#top" aria-label="CVify Pro trang chủ">
      <span className="logo-mark">
        <span />
      </span>
      <span>
        CVify <strong>Pro</strong>
      </span>
    </a>
  );
}

const HO_SO_TRUNG_BAY_HERO = [
  {
    id: 'kinh-doanh',
    nhanTab: 'Kinh doanh B2B',
    hoTen: 'Đặng Hoàng Khang',
    viTri: 'Trưởng nhóm Phát triển Kinh doanh B2B',
    avatar: '/images/candidates/dang-hoang-khang.jpg',
    email: 'khang.dang@cvify.vn',
    dienThoai: '0908 342 819',
    diaChi: 'Quận 3, TP. Hồ Chí Minh',
    mauChuDao: '#1B499F',
    kpiChinh: '+138% Doanh số năm',
    kpiPhu: '42 Hợp đồng doanh nghiệp',
    tomTat:
      'Hơn 4 năm mở rộng khách hàng doanh nghiệp mảng giải pháp số và thương mại B2B tại TP.HCM, duy trì tỷ lệ gia hạn hợp đồng 94%.',
    congTy: 'Công ty Cổ phần Giải pháp Nam Việt',
    thoiGian: '2023 — Nay',
    thanhTuu: [
      'Xây dựng quy trình tư vấn CRM giúp rút ngắn 25% chu kỳ chốt hợp đồng.',
      'Đào tạo trực tiếp đội ngũ 7 chuyên viên kinh doanh vượt KPI 4 quý liên tiếp.',
    ],
    hocVan: 'Đại học Kinh tế TP.HCM (UEH) • Quản trị Kinh doanh',
    viecKhop: '28 tin tuyển dụng khớp vị trí',
  },
  {
    id: 'marketing',
    nhanTab: 'Marketing',
    hoTen: 'Võ Ngọc Minh Thư',
    viTri: 'Chuyên viên Truyền thông & Thương hiệu',
    avatar: '/images/candidates/vo-ngoc-minh-thu.jpg',
    email: 'minhthu.mkt@cvify.vn',
    dienThoai: '0932 618 405',
    diaChi: 'Quận 1, TP. Hồ Chí Minh',
    mauChuDao: '#881337',
    kpiChinh: '3.2x Tăng trưởng tự nhiên',
    kpiPhu: '-28% Chi phí chuyển đổi',
    tomTat:
      'Chuyên viên Marketing đa kênh có thế mạnh triển khai chiến dịch ra mắt sản phẩm bán lẻ và tối ưu nội dung chuyển đổi thực tế.',
    congTy: 'Hệ thống Bán lẻ & Phong cách Sống Minh Tâm',
    thoiGian: '2022 — Nay',
    thanhTuu: [
      'Điều phối 14 chiến dịch truyền thông mùa lễ hội đạt hơn 1,8 triệu lượt tiếp cận.',
      'Chuẩn hóa bộ nhận diện nội dung giúp tăng 36% lượng khách đăng ký tư vấn.',
    ],
    hocVan: 'Đại học Kinh tế — Luật TP.HCM • Marketing',
    viecKhop: '21 tin tuyển dụng khớp vị trí',
  },
  {
    id: 'cong-nghe',
    nhanTab: 'Công nghệ IT',
    hoTen: 'Nguyễn Văn Minh',
    viTri: 'Kỹ sư Phần mềm Full-Stack (React / Node.js)',
    avatar: '/images/candidates/nguyen-van-minh.jpg',
    email: 'minh.nguyen@cvify.vn',
    dienThoai: '0914 509 276',
    diaChi: 'Quận Hải Châu, Đà Nẵng',
    mauChuDao: '#0F766E',
    kpiChinh: '-38% Độ trễ API',
    kpiPhu: '12.000+ Người dùng thực',
    tomTat:
      'Kỹ sư phần mềm chuyên sâu TypeScript, React và MySQL với kinh nghiệm thiết kế hệ thống quản trị doanh nghiệp ổn định, dễ mở rộng.',
    congTy: 'Công ty Phần mềm Sao Khuê',
    thoiGian: '2023 — Nay',
    thanhTuu: [
      'Tối ưu chỉ mục cơ sở dữ liệu MySQL và bộ nhớ đệm giúp tăng tốc tải báo cáo.',
      'Thiết kế kiến trúc giao diện dùng chung cho 5 phân hệ sản phẩm nội bộ.',
    ],
    hocVan: 'Đại học Bách Khoa — ĐH Đà Nẵng • Công nghệ Thông tin',
    viecKhop: '34 tin tuyển dụng khớp vị trí',
  },
] as const;

function KhungTrungBayHeroCVify({ onBatDau }: { onBatDau: () => void }) {
  const [chiSoNganh, setChiSoNganh] = useState(0);
  const hoSo = HO_SO_TRUNG_BAY_HERO[chiSoNganh];

  return (
    <div className="relative w-full max-w-[650px] ml-auto">
      {/* Khung nền Editorial Bento ấm áp, kết hợp ảnh đời thực + hồ sơ A4 tương tác của riêng CVify Pro */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
        {/* CỘT TRÁI TRONG BENTO (5/12): BỨC ẢNH ĐỜI THỰC ỨNG VIÊN VIỆT NAM + THẺ ĐỐI CHIẾU VIỆC LÀM */}
        <div className="sm:col-span-5 flex flex-col gap-4">
          <div className="relative flex-1 min-h-[250px] sm:min-h-[300px] rounded-2xl overflow-hidden border border-[#DED9CE] shadow-[0_14px_34px_rgba(15,23,42,0.08)] bg-[#EAE6DC]">
            <img
              src="/images/hero-ung-vien-viet.jpg"
              alt="Ứng viên Việt Nam chuẩn bị hồ sơ phỏng vấn thực tế"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-3.5 text-white">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/20 backdrop-blur-xs text-[10px] font-bold tracking-wide uppercase">
                <CheckCircle2 size={11} className="text-emerald-300" />
                Sẵn sàng phỏng vấn
              </span>
              <p className="text-xs font-bold leading-snug mt-1.5">
                Trình bày rõ thành tựu thật, tự tin ứng tuyển mọi doanh nghiệp.
              </p>
            </div>
          </div>

          {/* Thẻ trạng thái đối chiếu tuyển dụng mang tính thực dụng */}
          <div className="rounded-2xl bg-white border border-[#E2DED4] p-3.5 shadow-[0_8px_22px_rgba(15,23,42,0.04)] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">
                Chuẩn lọc hồ sơ ATS
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10.5px] font-bold text-[#15803D]">
                <Check size={11} /> Khổ A4 1:1
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#EEF3FB] text-[#1B499F] border border-[#CFDDF4] flex items-center justify-center shrink-0">
                <Briefcase size={15} />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-slate-900 truncate">
                  {hoSo.viecKhop}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  Đối chiếu tự động theo vị trí trong CV
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CỘT PHẢI TRONG BENTO (7/12): TỜ GIẤY HỒ SƠ A4 TƯƠNG TÁC ĐẶC TRƯNG CỦA CVIFY PRO */}
        <div className="sm:col-span-7 flex flex-col">
          {/* Thanh chọn nhanh ngành nghề để xem trước hồ sơ thực tế */}
          <div className="flex items-center justify-between gap-1.5 mb-2.5 bg-[#EFECE5] p-1 rounded-xl border border-[#DFDBD0]">
            {HO_SO_TRUNG_BAY_HERO.map((item, index) => {
              const dangChon = index === chiSoNganh;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setChiSoNganh(index)}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition cursor-pointer truncate ${
                    dangChon
                      ? 'bg-white text-slate-900 shadow-2xs border border-[#DEDAD0]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.nhanTab}
                </button>
              );
            })}
          </div>

          {/* Tờ hồ sơ A4 thu nhỏ hiển thị rõ tiện ích KPI & QR độc quyền của CVify Pro */}
          <div
            onClick={onBatDau}
            title="Nhấn để mở trình thiết kế A4 với bố cục này"
            className="flex-1 bg-white rounded-2xl border border-[#DDD8CC] shadow-[0_18px_45px_rgba(15,23,42,0.1)] overflow-hidden cursor-pointer hover:border-[#1B499F]/60 transition-all duration-200 flex flex-col justify-between text-left"
          >
            {/* Dải màu tiêu đề mẫu CV */}
            <div
              className="h-2 w-full transition-colors duration-300"
              style={{ backgroundColor: hoSo.mauChuDao }}
            />

            <div className="p-4 sm:p-5 space-y-3.5 text-[10px] text-slate-600">
              {/* Phần đầu tờ CV: Ảnh chân dung thật + Thông tin liên hệ + Mã QR Portfolio */}
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200/90">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={hoSo.avatar}
                    alt={`Ảnh hồ sơ ${hoSo.hoTen}`}
                    className="w-13 h-13 rounded-xl object-cover border border-slate-200 shadow-2xs shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-extrabold text-slate-900 tracking-tight truncate">
                      {hoSo.hoTen}
                    </h3>
                    <p
                      className="text-[11px] font-bold truncate mt-0.5"
                      style={{ color: hoSo.mauChuDao }}
                    >
                      {hoSo.viTri}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[9.5px] text-slate-500 mt-1">
                      <span className="inline-flex items-center gap-1">
                        <Phone size={9} /> {hoSo.dienThoai}
                      </span>
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin size={9} /> {hoSo.diaChi}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Khối QR Portfolio đặc trưng của CVify Pro */}
                <div className="hidden xs:flex flex-col items-center px-2 py-1.5 rounded-lg bg-[#FAF9F6] border border-slate-200/90 shrink-0">
                  <QrCode size={18} className="text-slate-800" />
                  <span className="text-[8px] font-bold text-slate-500 mt-0.5">
                    Portfolio
                  </span>
                </div>
              </div>

              {/* Hai ô tiện ích Chỉ số KPI nổi bật */}
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-[#FAF9F6] border border-[#E6E2D8] px-2.5 py-1.5">
                  <span className="text-[8.5px] font-bold uppercase tracking-wider text-slate-400 block">
                    Chỉ số nổi bật
                  </span>
                  <strong
                    className="text-[11px] font-extrabold"
                    style={{ color: hoSo.mauChuDao }}
                  >
                    {hoSo.kpiChinh}
                  </strong>
                </div>
                <div className="rounded-lg bg-[#FAF9F6] border border-[#E6E2D8] px-2.5 py-1.5">
                  <span className="text-[8.5px] font-bold uppercase tracking-wider text-slate-400 block">
                    Quy mô thực chiến
                  </span>
                  <strong className="text-[11px] font-extrabold text-slate-800">
                    {hoSo.kpiPhu}
                  </strong>
                </div>
              </div>

              {/* Tóm tắt chuyên môn */}
              <div>
                <p
                  className="text-[9px] font-extrabold uppercase tracking-wider mb-0.5"
                  style={{ color: hoSo.mauChuDao }}
                >
                  Tóm tắt năng lực
                </p>
                <p className="text-[10px] leading-relaxed text-slate-600">
                  {hoSo.tomTat}
                </p>
              </div>

              {/* Kinh nghiệm thực tế */}
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <p
                    className="text-[9px] font-extrabold uppercase tracking-wider"
                    style={{ color: hoSo.mauChuDao }}
                  >
                    Kinh nghiệm làm việc
                  </p>
                  <span className="text-[9px] font-semibold text-slate-400">
                    {hoSo.thoiGian}
                  </span>
                </div>
                <p className="text-[10.5px] font-bold text-slate-900 mt-0.5">
                  {hoSo.congTy}
                </p>
                <ul className="list-disc pl-3.5 mt-1 space-y-0.5 text-[9.8px] leading-snug text-slate-600">
                  {hoSo.thanhTuu.map((dong) => (
                    <li key={dong}>{dong}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Chân tờ giấy A4 */}
            <div className="px-4 py-2.5 bg-[#FAF9F6] border-t border-slate-200/80 flex items-center justify-between text-[10px]">
              <span className="font-semibold text-slate-500 truncate">
                {hoSo.hocVan}
              </span>
              <span className="inline-flex items-center gap-1 font-extrabold text-[#1B499F] shrink-0 ml-2">
                Dùng bố cục này <ArrowRight size={11} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function QuyTrinhVaHoSoThucTe({ onBatDau }: { onBatDau: () => void }) {
  const cacBuoc = [
    {
      so: '01',
      tieuDe: 'Chọn mẫu đúng vị trí ứng tuyển',
      moTa: '9+ mẫu CV tiếng Việt & đa ngôn ngữ chia sẵn theo phong cách Đơn giản, Chuyên nghiệp và Ấn tượng.',
    },
    {
      so: '02',
      tieuDe: 'Điền trực tiếp & chèn tiện ích hồ sơ',
      moTa: 'Bổ sung nhanh ô Chỉ số KPI, Người tham chiếu, Mã QR Portfolio, Chữ ký cam kết và kéo thả đa cột mượt mà.',
    },
    {
      so: '03',
      tieuDe: 'Xuất PDF khổ A4 & tìm việc phù hợp',
      moTa: 'Tải file PDF sắc nét không dính hình mờ, đồng thời đối chiếu trực tiếp với tin tuyển dụng mới bên ngoài.',
    },
  ];

  const hoSoMauNganh = [
    {
      ten: 'Đặng Hoàng Khang',
      viTri: 'Nhân viên Kinh doanh',
      mau: '#1B499F',
      kieuCot: '2-cot',
      avatar: '/images/candidates/dang-hoang-khang.jpg',
    },
    {
      ten: 'Trần Thu Hà',
      viTri: 'Nhân viên Kế toán Tổng hợp',
      mau: '#1E293B',
      kieuCot: '1-cot',
      avatar: '/images/candidates/tran-thu-ha.jpg',
    },
    {
      ten: 'Võ Ngọc Minh Thư',
      viTri: 'Chuyên viên Marketing',
      mau: '#881337',
      kieuCot: '2-cot',
      avatar: '/images/candidates/vo-ngoc-minh-thu.jpg',
    },
    {
      ten: 'Nguyễn Văn Minh',
      viTri: 'Lập trình viên Phần mềm',
      mau: '#0F766E',
      kieuCot: '2-cot',
      avatar: '/images/candidates/nguyen-van-minh.jpg',
    },
  ];

  return (
    <section className="bg-[#F3F1EC] border-b border-[#E4E1D9] py-16 reveal-on-scroll">
      <div className="section space-y-12">
        {/* Quy trình 3 bước rõ ràng */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {cacBuoc.map((b) => (
            <div
              key={b.so}
              className="bg-white rounded-2xl border border-[#E4E1D9] p-5 flex items-start gap-4 shadow-2xs"
            >
              <span className="w-9 h-9 rounded-xl bg-[#EEF3FB] text-[#1B499F] border border-[#CFDDF4] font-extrabold text-xs flex items-center justify-center shrink-0 tabular-nums">
                {b.so}
              </span>
              <div>
                <h3 className="text-[15px] font-bold text-slate-900 leading-snug">
                  {b.tieuDe}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mt-1.5">
                  {b.moTa}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Bộ hồ sơ mẫu thực tế theo ngành tại Việt Nam */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-4 space-y-3">
            <span className="eyebrow">HỒ SƠ ỨNG VIÊN THỰC TẾ</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Trình bày rõ năng lực cho từng nhóm ngành nghề.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Dù bạn là sinh viên mới ra trường hay chuyên viên nhiều năm kinh nghiệm, cấu trúc đề mục đều được sắp xếp hợp lý để nhà tuyển dụng nắm bắt điểm mạnh chỉ trong vài giây đọc lướt.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onBatDau}
                className="inline-flex items-center gap-2 text-sm font-bold text-[#1B499F] hover:text-[#14377A] cursor-pointer"
              >
                <span>Tự thiết kế hồ sơ của bạn</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {hoSoMauNganh.map((item) => {
              const previewData = taoDuLieuXemTruocChoMau({
                ten: item.ten,
                viTriUngTuyen: item.viTri,
                ngonNgu: 'vi',
                kieuCot: item.kieuCot,
                mauChuDao: item.mau,
              });
              return (
                <div
                  key={item.ten}
                  onClick={onBatDau}
                  className="group cursor-pointer bg-white rounded-xl border border-[#E4E1D9] hover:border-[#BDB7AA] p-2.5 shadow-2xs hover:shadow-md transition"
                >
                  <CVMiniPreview
                    noiDung={{
                      ...previewData.noiDung,
                      thongTinCaNhan: {
                        ...previewData.noiDung.thongTinCaNhan,
                        avatarUrl: item.avatar,
                      },
                    }}
                    dinhDang={previewData.dinhDang}
                    tieuDeFallback={item.ten}
                    size="sm"
                  />
                  <div className="mt-2.5 px-0.5">
                    <p className="text-[10.5px] font-bold text-[#1B499F] truncate">
                      {item.viTri}
                    </p>
                    <p className="text-xs font-bold text-slate-900 truncate mt-0.5">
                      {item.ten}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function Templates({
  onSelectTemplate,
}: {
  onSelectTemplate: (mau: MauCVItem) => void;
}) {
  const { mauTuServer, luotDungMau, tangLuotDungMau } = useKhoMauAdmin();
  const [phongCach, setPhongCach] = useState<
    LoaiPhongCachCV | 'tat-ca' | 'quan-tam-nhieu'
  >('tat-ca');
  const [viTri, setViTri] = useState<string>('tat-ca');
  const [ngonNgu, setNgonNgu] = useState<NgonNguMauCV | 'tat-ca'>('tat-ca');
  const [tuKhoa, setTuKhoa] = useState('');

  const filtered = useMemo(() => {
    const kq = locDanhSachMauCV([...mauTuServer, ...DANH_SACH_MAU_CV], {
      phongCach: phongCach === 'quan-tam-nhieu' ? 'tat-ca' : phongCach,
      viTri,
      ngonNgu,
      tuKhoa,
    });
    if (phongCach === 'quan-tam-nhieu') {
      return [...kq].sort(
        (a, b) => (luotDungMau[b.id] || 0) - (luotDungMau[a.id] || 0)
      );
    }
    return kq;
  }, [mauTuServer, luotDungMau, phongCach, viTri, ngonNgu, tuKhoa]);

  const maxLuotDung = useMemo(() => {
    const vals = Object.values(luotDungMau);
    return vals.length > 0 ? Math.max(...vals) : 0;
  }, [luotDungMau]);

  return (
    <section className="section templates-section" id="templates">
      <div className="section-heading split-heading">
        <div>
          <span className="eyebrow">KHO MẪU CV TUYỂN DỤNG</span>
          <h2>Mẫu CV Thực Tế Theo Phong Cách &amp; Ngành Nghề</h2>
        </div>
        <p>
          Chọn sử dụng sẵn nội dung gợi ý theo vị trí ứng tuyển để sửa nhanh, hoặc khởi tạo trang trống sạch sẽ với đúng bố cục mẫu.
        </p>
      </div>

      {/* Bộ lọc tổng hợp ngoài Trang Chủ */}
      <div className="bg-white rounded-2xl border border-[#E4E1D9] shadow-2xs p-4 mb-8 space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Lọc theo dạng mẫu CV"
          >
            {[
              { id: 'tat-ca' as const, nhan: 'Tất cả mẫu' },
              { id: 'quan-tam-nhieu' as const, nhan: 'Được chọn nhiều nhất' },
              { id: 'don-gian' as const, nhan: 'Đơn giản' },
              { id: 'chuyen-nghiep' as const, nhan: 'Chuyên nghiệp' },
              { id: 'an-tuong' as const, nhan: 'Ấn tượng' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPhongCach(item.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  phongCach === item.id
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-[#FAF9F6] hover:bg-[#F1EFE9] text-slate-700 border-[#E4E1D9]'
                }`}
              >
                {item.nhan}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                type="text"
                value={tuKhoa}
                onChange={(e) => setTuKhoa(e.target.value)}
                placeholder="Tìm vị trí ứng tuyển, ngành..."
                className="w-full text-xs bg-[#FAF9F6] focus:bg-white border border-[#DEDAD0] focus:border-[#1B499F] rounded-xl pl-8 pr-7 py-2.5 text-slate-800 focus:outline-none transition"
              />
              {tuKhoa && (
                <button
                  type="button"
                  onClick={() => setTuKhoa('')}
                  aria-label="Xóa từ khóa"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <Globe size={14} className="text-[#1B499F] hidden sm:block" />
              <select
                value={ngonNgu}
                onChange={(e) =>
                  setNgonNgu(e.target.value as NgonNguMauCV | 'tat-ca')
                }
                aria-label="Chọn ngôn ngữ mẫu CV"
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
              Vị trí phổ biến:
            </span>
            <button
              type="button"
              onClick={() => setViTri('tat-ca')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                viTri === 'tat-ca'
                  ? 'bg-[#1B499F] text-white border-[#1B499F]'
                  : 'bg-white hover:bg-[#FAF9F6] text-slate-600 border-[#E4E1D9]'
              }`}
            >
              Tất cả vị trí
            </button>
            {VI_TRI_NOI_BAT.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setViTri(item)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  viTri === item
                    ? 'bg-[#15803D] text-white border-[#15803D]'
                    : 'bg-white hover:bg-emerald-50/70 text-slate-700 hover:text-[#15803D] border-[#E4E1D9]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            {filtered.length} mẫu phù hợp
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-[#CFCAC0] p-10 text-center space-y-3">
          <p className="text-sm font-bold text-slate-800">
            Chưa có mẫu CV nào khớp với bộ lọc đang chọn
          </p>
          <p className="text-xs text-slate-500">
            Bạn có thể đặt lại bộ lọc để xem toàn bộ kho mẫu CV hiện có trên hệ thống.
          </p>
          <button
            type="button"
            onClick={() => {
              setPhongCach('tat-ca');
              setViTri('tat-ca');
              setNgonNgu('tat-ca');
              setTuKhoa('');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Xem tất cả mẫu</span>
          </button>
        </div>
      ) : (
        <div className="template-grid">
          {filtered.map((template) => {
            const infoLoai = NHAN_PHONG_CACH[template.loaiPhongCach];
            const infoNN = NHAN_NGON_NGU[template.ngonNgu];
            const fallbackData = taoDuLieuXemTruocChoMau({
              ten: template.ten,
              viTriUngTuyen: template.viTriUngTuyen,
              ngonNgu: template.ngonNgu,
              kieuCot: template.soCot?.includes('1') ? '1-cot' : '2-cot',
              mauChuDao: template.mauChuDao,
            });

            return (
              <article className="template-card" key={template.id}>
                <div className="template-paper-wrap relative">
                  <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 text-[10.5px] font-bold px-2.5 py-0.5 rounded-md bg-white text-slate-700 border border-[#E4E1D9] shadow-2xs">
                    <span className="text-[#1B499F]">{infoNN.ma}</span>
                    <span>{infoNN.ten}</span>
                  </span>
                  <span
                    className={`absolute top-3 right-3 z-10 text-[10.5px] font-bold px-2.5 py-0.5 rounded-md border shadow-2xs ${infoLoai.badgeClass}`}
                  >
                    {infoLoai.ten}
                  </span>

                  {template.hinhAnhPreview ? (
                    <img
                      src={template.hinhAnhPreview}
                      alt={template.ten}
                      loading="lazy"
                      className="max-h-[296px] w-auto object-contain rounded bg-white shadow-[0_6px_20px_rgba(15,23,42,0.1)] border border-slate-200"
                    />
                  ) : (
                    <div className="w-[210px]">
                      <CVMiniPreview
                        noiDung={fallbackData.noiDung}
                        dinhDang={fallbackData.dinhDang}
                        tieuDeFallback={template.ten}
                        size="md"
                      />
                    </div>
                  )}
                </div>
                <div className="template-meta">
                  <div className="min-w-0">
                    <h3 className="truncate">{template.ten}</h3>
                    <p className="truncate">
                      {template.viTriUngTuyen} · {template.soCot}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 text-[11px] font-semibold text-slate-500">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Users size={11} className="text-[#1B499F]" />
                        {luotDungMau[template.id] || 0} lượt chọn
                      </span>
                      {maxLuotDung > 0 &&
                        (luotDungMau[template.id] || 0) === maxLuotDung && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-md">
                            <Flame size={10} /> Được chọn nhiều
                          </span>
                        )}
                    </div>
                  </div>
                  <Button
                    variant="small"
                    onClick={() => {
                      tangLuotDungMau(template.id);
                      onSelectTemplate(template);
                    }}
                  >
                    <span>Dùng mẫu</span>
                    <ArrowRight size={14} className="icon" />
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function Features() {
  return (
    <section className="py-20 bg-[#F3F1EC] border-t border-b border-[#E4E1D9] reveal-on-scroll" id="features">
      <div className="section">
        <div className="section-heading centered mb-12">
          <span className="eyebrow">CÔNG CỤ SOẠN THẢO THỰC DỤNG</span>
          <h2>Mọi thành phần cần thiết cho một bộ hồ sơ chỉn chu.</h2>
          <p>
            Không cần căn lề hay kẻ bảng thủ công. Tập trung viết đúng kinh nghiệm và con số thực tế, hệ thống tự động giữ bố cục trang giấy A4 cân đối.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Thẻ 1: Bộ 10+ Thành phần hồ sơ mới */}
          <article className="bg-white rounded-2xl border border-[#E4E1D9] p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-2xs">
            <div className="space-y-2.5">
              <span className="w-10 h-10 rounded-xl bg-[#EEF3FB] text-[#1B499F] border border-[#CFDDF4] flex items-center justify-center">
                <Layers size={19} />
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                Kho tiện ích hồ sơ chuyên sâu &amp; thực tế
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Chèn nhanh ô Chỉ số thành tích (KPI), Người tham chiếu, Bảng thông tin nhận việc, Mã QR Portfolio và Chữ ký xác nhận chỉ với một cú nhấp chuột.
              </p>
            </div>

            <div className="rounded-xl bg-[#FAF9F6] border border-[#E4E1D9] p-4 grid grid-cols-2 gap-2.5">
              {[
                { icon: TrendingUp, ten: 'Chỉ số Thành tích KPI', moTa: '+138% Doanh số • 42 Dự án' },
                { icon: UserCheck, ten: 'Người tham chiếu', moTa: 'Họ tên, chức vụ & liên hệ xác thực' },
                { icon: QrCode, ten: 'Mã QR Portfolio', moTa: 'Quét mở nhanh sản phẩm thực tế' },
                { icon: CheckCircle2, ten: 'Thông tin nhận việc', moTa: 'Thời gian nhận việc & hình thức' },
              ].map((w) => {
                const Ic = w.icon;
                return (
                  <div
                    key={w.ten}
                    className="bg-white rounded-lg border border-slate-200/80 p-2.5 flex items-start gap-2.5"
                  >
                    <span className="w-7 h-7 rounded-md bg-[#EEF3FB] text-[#1B499F] flex items-center justify-center shrink-0">
                      <Ic size={14} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">{w.ten}</p>
                      <p className="text-[10.5px] text-slate-500 truncate mt-0.5">{w.moTa}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </article>

          {/* Thẻ 2: Đổi bố cục 1 cột <-> Đa cột */}
          <article className="bg-white rounded-2xl border border-[#E4E1D9] p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-2xs">
            <div className="space-y-2.5">
              <span className="w-10 h-10 rounded-xl bg-[#EEF3FB] text-[#1B499F] border border-[#CFDDF4] flex items-center justify-center">
                <Columns2 size={19} />
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                Chuyển đổi 1 cột &amp; đa cột giữ nguyên nội dung
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Linh hoạt thử nghiệm bố cục 1 cột truyền thống hoặc 2–4 cột hiện đại, tùy chỉnh tỷ lệ độ rộng từng cột mà không mất bất kỳ dòng dữ liệu nào.
              </p>
            </div>

            <div className="rounded-xl bg-[#FAF9F6] border border-[#E4E1D9] p-4 flex items-center justify-center gap-3.5">
              <div className="w-[126px] bg-white rounded-lg border border-slate-200 p-2.5 shadow-2xs text-left text-[7px] text-slate-600 space-y-1">
                <span className="text-[7.5px] font-extrabold text-slate-500 uppercase block">
                  1 Cột ATS
                </span>
                <p className="font-bold text-slate-900 text-[8px] border-b border-slate-200 pb-0.5 truncate">
                  Trần Thu Hà
                </p>
                <p className="text-[#1B499F] font-semibold truncate">Kế toán Tổng hợp</p>
                <p className="leading-tight line-clamp-2 text-[6.5px]">
                  • Báo cáo thuế &amp; quyết toán tài chính doanh nghiệp.
                </p>
              </div>
              <span className="w-8 h-8 rounded-full bg-[#1B499F] text-white flex items-center justify-center shrink-0">
                <ArrowRight size={14} />
              </span>
              <div className="w-[144px] bg-white rounded-lg border border-[#1B499F]/40 p-2.5 shadow-2xs text-left text-[6.8px] text-slate-600">
                <span className="text-[7.5px] font-extrabold text-[#1B499F] uppercase block">
                  2 Cột (35% - 65%)
                </span>
                <div className="grid grid-cols-12 gap-1.5 mt-1 items-start">
                  <div className="col-span-4 pr-1 border-r border-slate-100 space-y-1">
                    <img
                      src="/images/candidates/tran-thu-ha.jpg"
                      alt="Ảnh Trần Thu Hà"
                      loading="lazy"
                      className="w-6 h-6 rounded-full object-cover border border-slate-200"
                    />
                    <p className="text-[6px] font-semibold text-slate-700 leading-tight">
                      MISA
                      <br />
                      SAP ERP
                    </p>
                  </div>
                  <div className="col-span-8 space-y-0.5">
                    <p className="font-bold text-slate-900 text-[7.5px] truncate">Trần Thu Hà</p>
                    <p className="text-[#1B499F] font-semibold text-[6.5px] truncate">
                      Kế toán Tổng hợp
                    </p>
                    <p className="text-[6px] leading-tight line-clamp-2">
                      • Báo cáo thuế &amp; quyết toán tài chính.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Thẻ 3: Chuẩn tiếng Việt & Hệ thống lọc ATS */}
          <article className="bg-white rounded-2xl border border-[#E4E1D9] p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-2xs">
            <div className="space-y-2.5">
              <span className="w-10 h-10 rounded-xl bg-emerald-50 text-[#15803D] border border-emerald-200 flex items-center justify-center">
                <ShieldCheck size={19} />
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                Tương thích hệ thống lọc hồ sơ ATS &amp; Tiếng Việt chuẩn
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Cấu trúc tiêu đề ngữ nghĩa rõ ràng, bảng mã Unicode UTF-8 sạch dấu giúp phần mềm tuyển dụng đọc chính xác Học vấn, Kinh nghiệm và Kỹ năng.
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50/50 border border-emerald-200/80 p-4 space-y-2">
              {[
                'Hiển thị trọn vẹn dấu tiếng Việt, không lỗi font khi mở trên mọi thiết bị',
                'Văn bản thật 100% giúp HR bôi đen, sao chép email & số điện thoại dễ dàng',
                'Tích hợp danh sách kiểm tra lỗi trình bày trước khi xuất file nộp đơn',
              ].map((dong) => (
                <div key={dong} className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <Check size={14} className="text-[#15803D] shrink-0" />
                  <span>{dong}</span>
                </div>
              ))}
            </div>
          </article>

          {/* Thẻ 4: Khổ in A4 chuẩn xác & Đa trang */}
          <article className="bg-white rounded-2xl border border-[#E4E1D9] p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-2xs">
            <div className="space-y-2.5">
              <span className="w-10 h-10 rounded-xl bg-[#EEF3FB] text-[#1B499F] border border-[#CFDDF4] flex items-center justify-center">
                <Printer size={19} />
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                Khóa tỷ lệ giấy A4 &amp; Xuất PDF Vector sắc nét
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Màn hình hiển thị đúng tỷ lệ giấy in ISO 216 A4 (210 × 297 mm), chủ động quản lý CV 1 trang hoặc 2 trang mà không bị cắt đôi mục kinh nghiệm.
              </p>
            </div>

            <div className="rounded-xl bg-[#FAF9F6] border border-[#E4E1D9] p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-16 bg-white border border-slate-300 rounded shadow-2xs flex flex-col items-center justify-center">
                  <FileText size={16} className="text-[#1B499F]" />
                  <span className="text-[9px] font-extrabold text-slate-700 mt-0.5">ISO A4</span>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Độ phân giải in ấn 300 DPI</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Không chèn logo mờ • Dung lượng gọn nhẹ dễ đính kèm email
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-white border border-[#E4E1D9] text-[11px] font-bold text-[#1B499F] shrink-0">
                PDF Vector
              </span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function Comparison() {
  return (
    <section className="py-20 bg-[#FAF9F6] reveal-on-scroll" id="comparison">
      <div className="section">
        <div className="section-heading centered mb-12">
          <span className="eyebrow">SO SÁNH THỰC TẾ</span>
          <h2>Đừng để lỗi căn lề làm giảm ấn tượng ban đầu.</h2>
          <p>
            Nhà tuyển dụng trung bình chỉ dành 6–10 giây đọc lướt một bản CV. Trình bày gọn gàng, nhất quán giúp hồ sơ của bạn được ưu tiên đọc kỹ hơn.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Cột trái: Soạn thảo thủ công bị lệch bảng & rớt trang thực tế */}
          <article className="rounded-2xl border border-[#E4E1D9] bg-white p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                  CÁCH LÀM CŨ
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                  Kẻ bảng thủ công trên trình soạn thảo văn bản
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold shrink-0">
                <AlertCircle size={13} /> Dễ lệch định dạng
              </span>
            </div>

            <div className="rounded-xl bg-[#F4F2ED] border border-dashed border-rose-200 p-4 sm:p-5 overflow-hidden">
              <div className="max-w-[360px] mx-auto bg-white border border-slate-200 p-4 shadow-2xs space-y-2.5 text-left text-[9.5px] text-slate-600 relative">
                <div className="flex items-start gap-2.5 border-b border-slate-200 pb-2.5">
                  <img
                    src="/images/candidates/nguyen-van-minh.jpg"
                    alt="Ảnh hồ sơ Nguyễn Văn Minh"
                    className="w-10 h-11 object-cover border border-slate-300 shrink-0"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-800 tracking-tight">
                      NGUYỄN VĂN MINH
                    </p>
                    <p className="text-[10px] text-slate-500">Trưởng nhóm Kinh doanh B2B</p>
                    <p className="text-[8.5px] text-slate-400 mt-0.5">
                      minh.nv@email.vn | 0903 456 789 | TP. Hồ Chí Minh
                    </p>
                  </div>
                </div>

                {/* Dòng bị tràn khung bảng thực tế */}
                <div className="bg-rose-50/70 border border-rose-200 rounded px-2 py-1 -mr-7">
                  <p className="font-bold text-slate-800 text-[9.5px]">
                    KINH NGHIỆM LÀM VIỆC
                  </p>
                  <p className="text-[9px] text-rose-700 whitespace-nowrap">
                    03/2023 - Nay: Trưởng nhóm Kinh doanh B2B — Công ty Giải pháp Số (chữ bị tràn khỏi lề phải trang in)
                  </p>
                </div>

                <p className="text-[9px] leading-snug">
                  • Phụ trách phát triển doanh thu khối khách hàng doanh nghiệp vừa và lớn tại TP.HCM.
                </p>

                {/* Vết ngắt trang cắt ngang mục kinh nghiệm */}
                <div className="py-1 px-2 -mx-4 border-y border-dashed border-rose-400 bg-rose-50 text-center text-[9px] font-bold text-rose-700">
                  --- Ngắt sang Trang 2 ngoài ý muốn làm đứt đôi mục Kinh nghiệm ---
                </div>

                <p className="text-[9px] leading-snug text-slate-400">
                  • Rớt 2 dòng lẻ sang trang trắng thừa, lệch font chữ khi mở trên máy khác.
                </p>
              </div>
            </div>

            <ul className="space-y-2 text-xs sm:text-[13px] text-slate-600">
              <li className="flex items-start gap-2">
                <span className="text-rose-600 font-bold">×</span>
                <span>Lệch cột hoặc lỗi font chữ tiếng Việt khi mở trên máy tính của nhà tuyển dụng.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-600 font-bold">×</span>
                <span>Nội dung dễ bị rớt vài dòng lẻ sang trang trắng thừa thiếu chuyên nghiệp.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-600 font-bold">×</span>
                <span>Bảng biểu lồng nhau phức tạp khiến phần mềm lọc hồ sơ ATS đọc sai thứ tự.</span>
              </li>
            </ul>
          </article>

          {/* Cột phải: CVify Pro chuẩn A4 với ảnh thật và chữ thật 100% */}
          <article className="rounded-2xl border-2 border-[#1B499F]/30 bg-white p-6 sm:p-7 space-y-5 shadow-[0_12px_32px_rgba(27,73,159,0.06)]">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#1B499F]">
                  CHUẨN HÓA TRÊN CVIFY PRO
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                  Khung giấy A4 cố định tỷ lệ &amp; chuẩn ATS
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold shrink-0">
                <Check size={13} /> Đồng nhất 100%
              </span>
            </div>

            <div className="rounded-xl bg-[#EEF3FB]/65 border border-[#D4E0F5] p-4 sm:p-5">
              <div className="max-w-[360px] mx-auto bg-white border border-slate-200 rounded-md p-4 shadow-xs space-y-2.5 text-left text-[9.5px] text-slate-600">
                <div className="flex items-center justify-between gap-3 border-b-2 border-[#1B499F] pb-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src="/images/candidates/nguyen-van-minh.jpg"
                      alt="Ảnh chân dung Nguyễn Văn Minh"
                      className="w-11 h-11 rounded-full object-cover border-2 border-[#1B499F]/30 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-slate-900 truncate">
                        NGUYỄN VĂN MINH
                      </p>
                      <p className="text-[10px] font-bold text-[#1B499F] truncate">
                        Trưởng nhóm Kinh doanh B2B
                      </p>
                      <p className="text-[8.5px] text-slate-500 truncate">
                        minh.nv@email.vn • 0903 456 789
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[8.5px] font-bold text-[#15803D] shrink-0">
                    ISO A4
                  </span>
                </div>

                <div className="grid grid-cols-12 gap-3 pt-0.5">
                  <div className="col-span-4 border-r border-slate-100 pr-2.5 space-y-1.5">
                    <p className="text-[8.5px] font-extrabold text-[#1B499F] uppercase">
                      Chỉ số KPI
                    </p>
                    <div className="rounded bg-[#FAF9F6] border border-slate-200/80 px-1.5 py-1">
                      <p className="text-[10px] font-extrabold text-[#1B499F]">+138%</p>
                      <p className="text-[8px] text-slate-500 leading-tight">Vượt doanh số năm</p>
                    </div>
                    <p className="text-[8.5px] font-extrabold text-[#1B499F] uppercase pt-1">
                      Kỹ năng
                    </p>
                    <p className="text-[8.5px] text-slate-700 leading-snug">
                      • Đàm phán B2B
                      <br />• Quản trị CRM
                      <br />• IELTS 7.0
                    </p>
                  </div>

                  <div className="col-span-8 space-y-1.5">
                    <p className="text-[8.5px] font-extrabold text-[#1B499F] uppercase">
                      Kinh nghiệm làm việc
                    </p>
                    <div>
                      <div className="flex justify-between font-bold text-slate-900 text-[9px]">
                        <span>Trưởng nhóm Kinh doanh</span>
                        <span className="text-slate-400">2023 — Nay</span>
                      </div>
                      <p className="text-[8.5px] font-semibold text-slate-600">
                        Công ty Cổ phần Giải pháp Số Nam Việt
                      </p>
                      <p className="text-[8.5px] text-slate-600 leading-snug mt-0.5">
                        • Mở mới 42 doanh nghiệp B2B, duy trì tỷ lệ tái ký hợp đồng đạt 94%.
                        <br />• Đào tạo đội ngũ 8 chuyên viên tư vấn đạt chuẩn KPI quý.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <ul className="space-y-2 text-xs sm:text-[13px] text-slate-700">
              <li className="flex items-start gap-2">
                <Check size={15} className="text-[#15803D] shrink-0 mt-0.5" />
                <span>Giữ nguyên bố cục, phông chữ và khoảng cách dòng trên mọi máy tính, điện thoại.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check size={15} className="text-[#15803D] shrink-0 mt-0.5" />
                <span>Quản lý rõ ràng Trang 1 và Trang 2, căn lề khổ giấy A4 chính xác đến từng milimet.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check size={15} className="text-[#15803D] shrink-0 mt-0.5" />
                <span>Đổi mẫu khác hoặc nhân bản hồ sơ cho nhiều vị trí ứng tuyển chỉ trong vài giây.</span>
              </li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}

const faqs = [
  [
    'Hồ sơ xuất từ CVify Pro có vượt qua được phần mềm lọc CV (ATS) của doanh nghiệp không?',
    'Có. Toàn bộ mẫu CV và các tiện ích mở rộng (KPI, Người tham chiếu, Thông tin ứng tuyển...) đều xuất ra lớp văn bản chuẩn ngữ nghĩa UTF-8, không biến chữ thành ảnh nên hệ thống ATS và nhà tuyển dụng đều đọc, tìm kiếm từ khóa chính xác.',
  ],
  [
    'Tôi có bị chèn logo mờ (watermark) khi tải file PDF miễn phí không?',
    'Không. Bạn được toàn quyền thiết kế, thêm các thành phần mở rộng, tùy chỉnh màu sắc và xuất bản in PDF khổ A4 sắc nét hoàn toàn miễn phí mà không bị đóng dấu mờ.',
  ],
  [
    'Khi đổi sang mẫu CV khác, nội dung tôi đã nhập có bị mất không?',
    'Bạn có 2 lựa chọn rõ ràng khi chọn mẫu mới: giữ nguyên nội dung để áp sang bố cục mới hoặc sử dụng nội dung gợi ý sẵn của mẫu để biên tập nhanh theo ngành nghề.',
  ],
  [
    'Hệ thống đối chiếu việc làm bên ngoài hoạt động như thế nào?',
    'Tại khu vực Cộng đồng & Tìm việc, bạn có thể chọn bất kỳ bản CV nào đã lưu để đối chiếu tin tuyển dụng thực tế từ TopCV, CareerLink, VietnamWorks hoặc đăng ký nhận thông báo qua Chuông & Gmail khi có việc mới khớp vị trí.',
  ],
  [
    'Thông tin cá nhân trong hồ sơ của tôi có được giữ riêng tư không?',
    'Mặc định mọi bản CV bạn tạo trong mục Quản lý CV đều là riêng tư, chỉ tài khoản của bạn mới xem và chỉnh sửa được. Hồ sơ chỉ hiển thị công khai khi chính bạn chủ động chia sẻ lên Bảng tin cộng đồng.',
  ],
];

function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <section className="section faq-section reveal-on-scroll" id="faq">
      <div className="faq-aside">
        <span className="eyebrow">CÂU HỎI THƯỜNG GẶP</span>
        <h2>Giải đáp nhanh trước khi bạn bắt đầu.</h2>
        <p>
          Những thắc mắc phổ biến nhất của ứng viên khi chuẩn bị hồ sơ xin việc và xuất file PDF gửi nhà tuyển dụng.
        </p>
        <div className="mentor-card">
          <div className="flex items-center mb-3.5">
            {[
              { src: '/images/candidates/tran-thu-ha.jpg', alt: 'Chuyên viên kế toán Trần Thu Hà' },
              { src: '/images/candidates/dang-hoang-khang.jpg', alt: 'Chuyên viên kinh doanh Đặng Hoàng Khang' },
              { src: '/images/candidates/vo-ngoc-minh-thu.jpg', alt: 'Chuyên viên truyền thông Võ Ngọc Minh Thư' },
            ].map((av, i) => (
              <img
                key={av.src}
                src={av.src}
                alt={av.alt}
                loading="lazy"
                className={`w-10 h-10 rounded-full object-cover border-2 border-white shadow-2xs ${
                  i > 0 ? '-ml-2.5' : ''
                }`}
              />
            ))}
          </div>
          <div>
            <b>Cần góp ý cách trình bày hồ sơ?</b>
            <p>
              Chia sẻ bản CV lên góc Cộng đồng nghề nghiệp để nhận đánh giá thực tế từ các thành viên và nhà tuyển dụng.
            </p>
            <a href="#community">
              Đến góc Cộng đồng <ArrowRight size={14} />
            </a>
          </div>
        </div>
      </div>
      <div className="accordion">
        {faqs.map(([question, answer], index) => (
          <div
            className={`faq-item ${open === index ? 'open' : ''}`}
            key={question}
          >
            <button
              type="button"
              onClick={() => setOpen(open === index ? -1 : index)}
              aria-expanded={open === index}
            >
              <span>{String(index + 1).padStart(2, '0')}</span>
              <b>{question}</b>
              <i>
                <ChevronDown size={16} />
              </i>
            </button>
            <div className="faq-answer">
              <p>{answer}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Footer() {
  const columns = [
    [
      'Mẫu CV Theo Ngành',
      'Nhân Viên Kinh Doanh',
      'Kỹ Sư Phần Mềm IT',
      'Nhân Viên Kế Toán',
      'Chuyên Viên Marketing',
    ],
    [
      'Công Cụ Hồ Sơ',
      'Trình Thiết Kế Khổ A4',
      'Kho Tiện Ích KPI & QR',
      'Kiểm Tra Chuẩn Trình Bày',
      'Xuất Bản PDF Vector',
    ],
    [
      'Kết Nối Tuyển Dụng',
      'Bảng Tin Cộng Đồng',
      'Đối Chiếu Việc Làm',
      'Tham Khảo CV Cùng Ngành',
      'Bảng Xếp Hạng Hồ Sơ',
    ],
    [
      'Thông Tin Hệ Thống',
      'Hướng Dẫn Sử Dụng',
      'Bảo Mật Hồ Sơ Cá Nhân',
      'Chuẩn Giấy In ISO 216 A4',
      'hotro@cvify.vn',
    ],
  ];
  return (
    <footer className="figma-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <Logo />
          <p>
            Nền tảng thiết kế, chuẩn hóa và quản lý hồ sơ ứng tuyển trực quan giúp ứng viên tự tin chinh phục nhà tuyển dụng Việt Nam.
          </p>
          <div className="footer-badge">
            <ShieldCheck size={15} /> Hồ sơ riêng tư &amp; Xuất PDF chuẩn A4
          </div>
        </div>
        {columns.map(([title, ...items]) => (
          <div className="footer-column" key={title}>
            <h3>{title}</h3>
            {items.map((item) => (
              <a href="#templates" key={item}>
                {item}
              </a>
            ))}
          </div>
        ))}
      </div>
      <div className="footer-bottom">
        <span>© 2026 CVify Pro • Hệ thống thiết kế và quản lý CV trực quan chuẩn ATS.</span>
        <span>Tiếng Việt (UTF-8) · Khổ chuẩn ISO 216 A4</span>
      </div>
    </footer>
  );
}

export const TrangChu = ({
  onChuyenTrinhThietKe,
  onChonMauTrucTiep,
  onMoDangNhap,
  onMoDangKy,
  daDangNhap = false,
  onDangXuat,
  tenNguoiDung = 'Người Dùng',
  avatarNguoiDung,
  anHeader = false,
}: TrangChuProps) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { cv, apDungMauCV, doiNgonNguCV } = useKhoLuuTruCV();

  const handleChonMauTuTrangChu = (mau: MauCVItem) => {
    if (onChonMauTrucTiep) {
      onChonMauTrucTiep(mau);
      return;
    }
    apDungMauCV(mau.mauHeThongId, true);
    if ((cv.dinhDang.ngonNgu || 'vi') !== mau.ngonNgu) {
      doiNgonNguCV(mau.ngonNgu);
    }
    onChuyenTrinhThietKe();
  };

  useEffect(() => {
    const elements = document.querySelectorAll('.reveal-on-scroll');
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -30px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div
      id="top"
      className="min-h-screen bg-[#FAF9F6] text-slate-900 antialiased selection:bg-[#1B499F] selection:text-white"
    >
      {/* 1. Header dự phòng khi không dùng ThanhDauTrang */}
      {!anHeader && (
        <header className="figma-header">
          <nav className="figma-nav">
            <Logo />
            <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
              <a href="#templates" onClick={() => setMenuOpen(false)}>
                Mẫu CV
              </a>
              <a href="#features" onClick={() => setMenuOpen(false)}>
                Công Cụ
              </a>
              <a href="#comparison" onClick={() => setMenuOpen(false)}>
                So Sánh
              </a>
              <a href="#community" onClick={() => setMenuOpen(false)}>
                Cộng Đồng
              </a>
              <a href="#faq" onClick={() => setMenuOpen(false)}>
                Hỏi Đáp
              </a>
            </div>

            <div className="flex items-center gap-3">
              {daDangNhap ? (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#E4E1D9] text-xs font-semibold text-slate-800">
                    <span className="w-5 h-5 rounded-full bg-[#1B499F] text-white flex items-center justify-center text-[10px]">
                      {tenNguoiDung ? tenNguoiDung[0].toUpperCase() : 'U'}
                    </span>
                    <span>{tenNguoiDung}</span>
                  </div>
                  {onDangXuat && (
                    <button
                      type="button"
                      onClick={onDangXuat}
                      className="text-xs text-slate-500 hover:text-rose-600 transition p-1 cursor-pointer"
                    >
                      Đăng xuất
                    </button>
                  )}
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onMoDangNhap}
                    className="text-[13px] font-semibold text-slate-700 hover:text-slate-900 px-2.5 py-1.5 transition cursor-pointer"
                  >
                    Đăng nhập
                  </button>
                  <button
                    type="button"
                    onClick={onMoDangKy}
                    className="text-[13px] font-semibold text-slate-700 hover:text-slate-900 px-2.5 py-1.5 transition cursor-pointer"
                  >
                    Đăng ký
                  </button>
                </div>
              )}

              <Button variant="small" onClick={onChuyenTrinhThietKe}>
                <span>Tạo CV Miễn Phí</span>
                <ArrowRight size={14} className="icon" />
              </Button>
            </div>

            <button
              type="button"
              className="menu-button"
              aria-label="Mở menu điều hướng"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <Menu size={20} />
            </button>
          </nav>
        </header>
      )}

      <main>
        {/* 2. HERO BANNER ĐỘC QUYỀN CVIFY PRO — Phong cách Editorial Bento ấm áp, ảnh đời thực & hồ sơ A4 tương tác */}
        <section className="border-b border-[#E4E1D9] bg-gradient-to-b from-[#FAF8F4] via-white to-[#F6F4EE] pt-8 pb-14 lg:pt-12 lg:pb-18 overflow-hidden">
          <div className="section grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-9 items-center">
            {/* Cột trái: Bản sắc riêng của CVify Pro — gần gũi, thực tế, không sao chép bất kỳ nền tảng nào */}
            <div className="lg:col-span-5 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#DED9CE] shadow-2xs text-xs font-bold text-[#1B499F]">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                <span>Thiết kế hồ sơ A4 &amp; kết nối việc làm thực tế</span>
              </div>

              <h1 className="text-[32px] sm:text-[40px] xl:text-[44px] font-extrabold text-slate-900 tracking-[-0.028em] leading-[1.18]">
                Hồ sơ chỉn chu đúng chuẩn tuyển dụng,{' '}
                <span className="text-[#1B499F]">mở rộng cơ hội phỏng vấn.</span>
              </h1>

              <p className="text-[15.5px] sm:text-base text-slate-600 leading-[1.68] max-w-lg">
                Soạn thảo trực tiếp trên khung giấy in A4 chuẩn tỷ lệ, bổ sung nhanh bảng chỉ số KPI, mã QR Portfolio và đối chiếu ngay với tin tuyển dụng phù hợp ngành nghề của bạn.
              </p>

              {/* 3 điểm khác biệt thực dụng chỉ có trên CVify Pro */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-0.5">
                {[
                  { icon: Printer, nhan: 'Giấy A4 chuẩn 1:1', phu: 'Xuất PDF 300 DPI' },
                  { icon: TrendingUp, nhan: '10+ Tiện ích hồ sơ', phu: 'KPI, QR, Chữ ký' },
                  { icon: Briefcase, nhan: 'Đối chiếu việc làm', phu: 'Khớp đúng vị trí' },
                ].map((diem) => {
                  const Icon = diem.icon;
                  return (
                    <div
                      key={diem.nhan}
                      className="rounded-xl bg-white/90 border border-[#E5E0D5] px-3 py-2.5 flex items-center sm:items-start sm:flex-col gap-2.5 sm:gap-1"
                    >
                      <Icon size={15} className="text-[#1B499F] shrink-0" />
                      <div>
                        <p className="text-xs font-extrabold text-slate-900 leading-tight">
                          {diem.nhan}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{diem.phu}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button onClick={onChuyenTrinhThietKe}>
                  <span>Bắt đầu thiết kế CV</span>
                  <ArrowRight size={17} className="icon" />
                </Button>
                <Button variant="secondary" href="#templates">
                  <span>Khám phá Kho mẫu</span>
                </Button>
              </div>

              {/* Cụm ảnh ứng viên đời thực & cam kết sử dụng */}
              <div className="pt-2 flex flex-wrap items-center gap-3.5 border-t border-[#EAE6DC]">
                <div className="flex items-center">
                  {[
                    { src: '/images/candidates/vo-ngoc-minh-thu.jpg', alt: 'Ứng viên Võ Ngọc Minh Thư' },
                    { src: '/images/candidates/dang-hoang-khang.jpg', alt: 'Ứng viên Đặng Hoàng Khang' },
                    { src: '/images/candidates/tran-thu-ha.jpg', alt: 'Ứng viên Trần Thu Hà' },
                    { src: '/images/candidates/nguyen-van-minh.jpg', alt: 'Ứng viên Nguyễn Văn Minh' },
                  ].map((av, idx) => (
                    <img
                      key={av.src}
                      src={av.src}
                      alt={av.alt}
                      className={`w-9 h-9 rounded-full object-cover border-2 border-white shadow-2xs ${
                        idx > 0 ? '-ml-2.5' : ''
                      }`}
                    />
                  ))}
                </div>
                <div className="text-xs">
                  <p className="font-bold text-slate-900">
                    Hỗ trợ đa ngành nghề &amp; 4 ngôn ngữ (Việt, Anh, Nhật, Trung)
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    Miễn phí tải PDF sắc nét • Không chèn dấu mờ lên hồ sơ
                  </p>
                </div>
              </div>
            </div>

            {/* Cột phải: Bố cục Editorial Bento riêng biệt (Ảnh ứng viên đời thực + Tờ CV A4 chuyển đổi theo ngành) */}
            <div className="lg:col-span-7">
              <KhungTrungBayHeroCVify onBatDau={onChuyenTrinhThietKe} />
            </div>
          </div>
        </section>

        {/* 3. Quy trình 3 bước & Bộ hồ sơ mẫu thực tế theo ngành */}
        <QuyTrinhVaHoSoThucTe onBatDau={onChuyenTrinhThietKe} />

        {/* 4. Kho mẫu CV tuyển chọn */}
        <Templates onSelectTemplate={handleChonMauTuTrangChu} />

        {/* 4b. Bảng xếp hạng Top CV đánh giá cao & Mẫu nhiều người dùng nhất */}
        <TopCVNoiBatSection onChuyenTrinhThietKe={onChuyenTrinhThietKe} />

        {/* 5. Lưới công cụ & tiện ích hồ sơ */}
        <Features />

        {/* 6. So sánh trực quan Word thủ công vs CVify Pro */}
        <Comparison />

        {/* 7. Bảng tin cộng đồng nghề nghiệp & Đối chiếu việc làm */}
        <section
          id="community"
          className="section py-16 border-t border-[#E4E1D9] reveal-on-scroll"
        >
          <BangTinCongDong
            tenNguoiDung={tenNguoiDung}
            avatarNguoiDung={avatarNguoiDung}
            daDangNhap={daDangNhap}
            onYeuCauDangNhap={onMoDangNhap}
            onApDungMauCV={(mauId) => {
              if (onChonMauTrucTiep) {
                const timThay =
                  DANH_SACH_MAU_CV.find((m) => m.mauHeThongId === mauId) ||
                  DANH_SACH_MAU_CV[0];
                if (timThay) {
                  onChonMauTrucTiep({ ...timThay, mauHeThongId: mauId });
                  return;
                }
              }
              onChuyenTrinhThietKe();
            }}
          />
        </section>

        {/* 7b. Khung kêu gọi hành động phong cách Editorial sạch sẽ */}
        <section className="section pb-8 reveal-on-scroll">
          <div className="rounded-2xl bg-[#10244D] text-white p-8 sm:p-12 border border-[#1B3A75] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3.5">
              <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-blue-200">
                SẴN SÀNG CHO ĐỢT ỨNG TUYỂN TIẾP THEO
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
                Hoàn thiện bản CV chỉn chu chỉ trong vài phút soạn thảo.
              </h2>
              <p className="text-sm sm:text-[15px] text-slate-200 leading-relaxed max-w-2xl">
                Bắt đầu từ kho mẫu phân loại sẵn theo ngành hoặc tự tay sắp xếp bố cục trên khổ giấy A4 tiêu chuẩn — miễn phí xuất PDF ngay khi hoàn tất.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5">
              <button
                type="button"
                onClick={onChuyenTrinhThietKe}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 rounded-xl bg-white hover:bg-[#FAF9F6] text-[#10244D] text-sm font-extrabold shadow-sm transition cursor-pointer"
              >
                <span>Tạo CV Miễn Phí Ngay</span>
                <ArrowRight size={16} />
              </button>
              <span className="text-[11.5px] text-blue-200/90 text-center lg:text-right">
                Không đóng dấu mờ · Tải PDF khổ A4 bất kỳ lúc nào
              </span>
            </div>
          </div>
        </section>

        {/* 8. Hỏi đáp FAQ */}
        <FAQ />
      </main>

      {/* 9. Footer */}
      <Footer />
    </div>
  );
};

export default TrangChu;
