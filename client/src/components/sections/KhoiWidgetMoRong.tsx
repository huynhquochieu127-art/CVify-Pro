import React, { useRef, useState } from 'react';
import {
  TrendingUp,
  SlidersHorizontal,
  Tag,
  CheckCircle2,
  GitCommitVertical,
  Quote,
  UserCheck,
  QrCode,
  ClipboardList,
  PenTool,
  SeparatorHorizontal,
  Layers,
  Plus,
  Trash2,
  Star,
  Award,
  ArrowRight,
  X,
  Eraser,
  Check,
} from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useKhoLuuTruCV } from '../../store/khoLuuTruCV';
import type {
  DuLieuWidgetTuyChinh,
  KhoiTuyChinhItem,
  LoaiWidgetTuyChinh,
} from '../../types/cv';
import { SortableKhoi } from './SortableKhoi';

export interface CauHinhDanhMucWidget {
  loai: LoaiWidgetTuyChinh;
  ten: string;
  moTaNgan: string;
  nhom: 'so-lieu' | 'trinh-bay' | 'xac-thuc';
  tuKhoaTimKiem: string;
  icon: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;
  tieuDeMacDinh: string;
}

export const DANH_MUC_WIDGET_MO_RONG: CauHinhDanhMucWidget[] = [
  {
    loai: 'chi-so-kpi',
    ten: 'Chỉ số Thành tích (KPI)',
    moTaNgan: 'Ô số liệu doanh số, dự án nổi bật',
    nhom: 'so-lieu',
    tuKhoaTimKiem: 'chi so kpi thanh tich doanh so con so thong ke metric',
    icon: TrendingUp,
    tieuDeMacDinh: 'Thành tích & Chỉ số KPI',
  },
  {
    loai: 'thanh-muc-do',
    ten: 'Thanh mức độ / Đánh giá',
    moTaNgan: 'Thanh %, chấm điểm hoặc sao ngoại ngữ',
    nhom: 'so-lieu',
    tuKhoaTimKiem: 'thanh tien do muc do danh gia sao ngoai ngu ky nang progress star',
    icon: SlidersHorizontal,
    tieuDeMacDinh: 'Ngoại ngữ & Mức độ thành thạo',
  },
  {
    loai: 'nhan-tu-khoa',
    ten: 'Nhãn / Thẻ Từ khóa',
    moTaNgan: 'Thẻ công cụ, kỹ năng mềm, sở thích',
    nhom: 'so-lieu',
    tuKhoaTimKiem: 'nhan the tu khoa tag badge so thich cong cu',
    icon: Tag,
    tieuDeMacDinh: 'Công cụ & Sở thích',
  },
  {
    loai: 'danh-sach-icon',
    ten: 'Danh sách Điểm mạnh',
    moTaNgan: 'Gạch đầu dòng kèm biểu tượng chuẩn',
    nhom: 'trinh-bay',
    tuKhoaTimKiem: 'danh sach icon diem manh giai thuong bullet check',
    icon: CheckCircle2,
    tieuDeMacDinh: 'Điểm mạnh & Giải thưởng nổi bật',
  },
  {
    loai: 'dong-thoi-gian',
    ten: 'Dòng thời gian Cột mốc',
    moTaNgan: 'Trục mốc thời gian hoạt động, thăng tiến',
    nhom: 'trinh-bay',
    tuKhoaTimKiem: 'dong thoi gian timeline cot moc hoat dong',
    icon: GitCommitVertical,
    tieuDeMacDinh: 'Hoạt động & Cột mốc phát triển',
  },
  {
    loai: 'hop-diem-nhan',
    ten: 'Hộp Điểm nhấn Hồ sơ',
    moTaNgan: 'Khung viền nhấn tóm tắt giá trị cốt lõi',
    nhom: 'trinh-bay',
    tuKhoaTimKiem: 'hop noi bat diem nhan trich dan callout quote',
    icon: Quote,
    tieuDeMacDinh: 'Giá trị cốt lõi mang lại',
  },
  {
    loai: 'thong-tin-ung-tuyen',
    ten: 'Thông tin Ứng tuyển',
    moTaNgan: 'Ngày nhận việc, hình thức, khu vực',
    nhom: 'xac-thuc',
    tuKhoaTimKiem: 'thong tin ung tuyen nhan viec muc luong khu vuc bang key value',
    icon: ClipboardList,
    tieuDeMacDinh: 'Thông tin ứng tuyển bổ sung',
  },
  {
    loai: 'nguoi-tham-chieu',
    ten: 'Người tham chiếu',
    moTaNgan: 'Thông tin quản lý / người xác nhận',
    nhom: 'xac-thuc',
    tuKhoaTimKiem: 'nguoi tham chieu reference quan ly xac nhan lien he',
    icon: UserCheck,
    tieuDeMacDinh: 'Người tham chiếu',
  },
  {
    loai: 'ma-qr-portfolio',
    ten: 'Mã QR Portfolio',
    moTaNgan: 'Mã QR quét nhanh hồ sơ năng lực',
    nhom: 'xac-thuc',
    tuKhoaTimKiem: 'ma qr code portfolio link lien ket du an',
    icon: QrCode,
    tieuDeMacDinh: 'Hồ sơ năng lực (Portfolio)',
  },
  {
    loai: 'chu-ky-cam-ket',
    ten: 'Chữ ký & Cam kết',
    moTaNgan: 'Lời cam kết, ngày tháng & ký tên tay',
    nhom: 'xac-thuc',
    tuKhoaTimKiem: 'chu ky tay cam ket xac nhan signature',
    icon: PenTool,
    tieuDeMacDinh: 'Cam kết thông tin hồ sơ',
  },
  {
    loai: 'khoang-nghi-a4',
    ten: 'Khoảng nghỉ / Đường kẻ',
    moTaNgan: 'Căn khoảng trống trang A4 khi in PDF',
    nhom: 'trinh-bay',
    tuKhoaTimKiem: 'khoang trong khoang nghi duong ke phan cach spacer divider a4',
    icon: SeparatorHorizontal,
    tieuDeMacDinh: 'Khoảng nghỉ căn trang A4',
  },
  {
    loai: 'van-ban',
    ten: 'Hộp Văn bản Tự do',
    moTaNgan: 'Mục soạn thảo tự do chia nhiều cột con',
    nhom: 'trinh-bay',
    tuKhoaTimKiem: 'hop van ban tu do tuy chinh rich text',
    icon: Layers,
    tieuDeMacDinh: 'Mục Tùy Chỉnh',
  },
];

interface ModalVeChuKyProps {
  dangMo: boolean;
  onDong: () => void;
  onLuu: (dataUrl: string) => void;
  mauNetVe: string;
}

const ModalVeChuKy: React.FC<ModalVeChuKyProps> = ({
  dangMo,
  onDong,
  onLuu,
  mauNetVe,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dangVe, setDangVe] = useState(false);
  const [daCoNet, setDaCoNet] = useState(false);

  if (!dangMo) return null;

  const layToaDo = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const pos = layToaDo(e);
    ctx.strokeStyle = mauNetVe || '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    setDangVe(true);
    setDaCoNet(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dangVe) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const pos = layToaDo(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    setDangVe(false);
  };

  const handleXoaTrang = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setDaCoNet(false);
  };

  const handleXacNhan = () => {
    const canvas = canvasRef.current;
    if (!canvas || !daCoNet) {
      onLuu('');
      onDong();
      return;
    }
    onLuu(canvas.toDataURL('image/png'));
    onDong();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4 print:hidden"
      onClick={onDong}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Ký tên trực tiếp lên hồ sơ</h3>
            <p className="text-[11px] text-slate-500">
              Dùng chuột hoặc màn hình cảm ứng để ký chữ ký của bạn
            </p>
          </div>
          <button
            type="button"
            onClick={onDong}
            aria-label="Đóng khung ký tên"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5">
          <canvas
            ref={canvasRef}
            width={440}
            height={160}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="w-full h-40 bg-[#FAF9F6] border border-dashed border-slate-300 rounded-xl cursor-crosshair touch-none"
          />
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleXoaTrang}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition cursor-pointer"
          >
            <Eraser size={13} />
            <span>Ký lại</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onDong}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200/70 transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleXacNhan}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-[#1B499F] hover:bg-[#163B82] transition cursor-pointer"
            >
              <Check size={13} />
              <span>Áp dụng chữ ký</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface KhoangNghiA4ItemProps {
  item: KhoiTuyChinhItem;
  mauChuDao: string;
  capNhatDuLieu: (phanCapNhat: Partial<DuLieuWidgetTuyChinh>) => void;
  onXoa: () => void;
}

const KhoangNghiA4Sortable: React.FC<KhoangNghiA4ItemProps> = ({
  item,
  mauChuDao,
  capNhatDuLieu,
  onXoa,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const dl: DuLieuWidgetTuyChinh = item.duLieuWidget || {};
  const chieuCao = dl.khoangNghi?.chieuCao ?? 20;
  const hienDuongKe = dl.khoangNghi?.hienDuongKe ?? true;

  return (
    <div
      ref={setNodeRef}
      id={`cv-khoi-${item.id}`}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={`group/spacer relative my-1 rounded-lg transition ${
        isDragging ? 'opacity-50 ring-2 ring-[#1B499F]' : ''
      }`}
    >
      <div
        style={{ height: `${chieuCao}px` }}
        className="w-full flex items-center justify-center relative"
      >
        {hienDuongKe && (
          <hr
            className="w-full border-0 border-t"
            style={{ borderColor: `${mauChuDao}2E` }}
          />
        )}

        {/* Thanh điều khiển mảnh chỉ hiện khi rê chuột vào trên màn hình soạn thảo */}
        <div className="opacity-0 group-hover/spacer:opacity-100 transition-opacity absolute inset-x-0 flex items-center justify-center pointer-events-none print:hidden">
          <div className="pointer-events-auto inline-flex items-center gap-1.5 bg-white border border-slate-200 shadow-xs rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-slate-600">
            <span
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing text-slate-500 hover:text-[#1B499F] pr-1.5 border-r border-slate-200 select-none"
              title="Bấm giữ để kéo đổi vị trí khoảng nghỉ"
            >
              ⋮⋮ Kéo
            </span>
            {[12, 20, 32, 44].map((px) => (
              <button
                key={px}
                type="button"
                onClick={() =>
                  capNhatDuLieu({
                    khoangNghi: { chieuCao: px, hienDuongKe },
                  })
                }
                className={`px-1.5 py-0.5 rounded cursor-pointer transition ${
                  chieuCao === px
                    ? 'bg-slate-900 text-white'
                    : 'hover:bg-slate-100 text-slate-600'
                }`}
              >
                {px}px
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                capNhatDuLieu({
                  khoangNghi: { chieuCao, hienDuongKe: !hienDuongKe },
                })
              }
              className={`px-1.5 py-0.5 rounded cursor-pointer border transition ${
                hienDuongKe
                  ? 'border-blue-200 bg-blue-50 text-[#1B499F]'
                  : 'border-slate-200 text-slate-500'
              }`}
            >
              Đường kẻ
            </button>
            <button
              type="button"
              onClick={onXoa}
              className="text-slate-400 hover:text-rose-600 pl-0.5 cursor-pointer"
              title="Xóa khoảng nghỉ"
            >
              <Trash2 size={11} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface KhoiWidgetMoRongProps {
  item: KhoiTuyChinhItem;
}

export const KhoiWidgetMoRong: React.FC<KhoiWidgetMoRongProps> = ({ item }) => {
  const { cv, suaKhoiTuyChinh, xoaKhoiTuyChinh } = useKhoLuuTruCV();
  const [moKyTen, setMoKyTen] = useState(false);
  const [loiQr, setLoiQr] = useState(false);

  const mauChuDao = cv.dinhDang?.mauChuDao || '#1B499F';
  const loai = item.loaiWidget || 'van-ban';
  const dl: DuLieuWidgetTuyChinh = item.duLieuWidget || {};

  const capNhatDuLieu = (phanCapNhat: Partial<DuLieuWidgetTuyChinh>) => {
    suaKhoiTuyChinh(item.id, {
      duLieuWidget: {
        ...dl,
        ...phanCapNhat,
      },
    });
  };

  if (loai === 'khoang-nghi-a4') {
    return (
      <KhoangNghiA4Sortable
        item={item}
        mauChuDao={mauChuDao}
        capNhatDuLieu={capNhatDuLieu}
        onXoa={() => xoaKhoiTuyChinh(item.id)}
      />
    );
  }

  const cauHinhMeta = DANH_MUC_WIDGET_MO_RONG.find((w) => w.loai === loai);
  const IconTieuDe = cauHinhMeta?.icon || Layers;

  // Render nút thao tác trên thanh tiêu đề tùy theo từng loại widget
  const renderNutThemTrenHeader = () => {
    switch (loai) {
      case 'chi-so-kpi': {
        const soCot = dl.soCotKpi || 3;
        return (
          <div className="inline-flex items-center gap-1 print:hidden">
            <div className="inline-flex items-center bg-slate-100 rounded-md p-0.5 text-[10px] font-semibold">
              {([2, 3, 4] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => capNhatDuLieu({ soCotKpi: n })}
                  className={`px-1.5 py-0.5 rounded cursor-pointer transition ${
                    soCot === n ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                  }`}
                >
                  {n} ô
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                capNhatDuLieu({
                  kpis: [
                    ...(dl.kpis || []),
                    {
                      id: `kpi-${Date.now()}`,
                      conSo: '+25%',
                      nhan: 'Chỉ số kết quả mới',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#1B499F] bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded-full transition cursor-pointer"
            >
              <Plus size={10} />
              <span>Thêm ô</span>
            </button>
          </div>
        );
      }
      case 'thanh-muc-do': {
        const kieu = dl.kieuHienThiMucDo || 'thanh';
        return (
          <div className="inline-flex items-center gap-1 print:hidden">
            <div className="inline-flex items-center bg-slate-100 rounded-md p-0.5 text-[10px] font-semibold">
              {(
                [
                  { id: 'thanh', nhan: 'Thanh' },
                  { id: 'cham', nhan: 'Chấm' },
                  { id: 'sao', nhan: 'Sao' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => capNhatDuLieu({ kieuHienThiMucDo: opt.id })}
                  className={`px-1.5 py-0.5 rounded cursor-pointer transition ${
                    kieu === opt.id ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                  }`}
                >
                  {opt.nhan}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                capNhatDuLieu({
                  mucDos: [
                    ...(dl.mucDos || []),
                    {
                      id: `md-${Date.now()}`,
                      ten: 'Kỹ năng / Ngoại ngữ mới',
                      ghiChu: 'Tốt',
                      capDo: 4,
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#1B499F] bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded-full transition cursor-pointer"
            >
              <Plus size={10} />
              <span>Thêm</span>
            </button>
          </div>
        );
      }
      case 'nhan-tu-khoa':
        return (
          <button
            type="button"
            onClick={() =>
              capNhatDuLieu({
                nhanTags: [
                  ...(dl.nhanTags || []),
                  { id: `tag-${Date.now()}`, ten: 'Từ khóa mới' },
                ],
              })
            }
            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#1B499F] bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded-full transition cursor-pointer print:hidden"
          >
            <Plus size={10} />
            <span>Thêm thẻ</span>
          </button>
        );
      case 'danh-sach-icon': {
        const kieuIc = dl.kieuBulletIcon || 'check';
        return (
          <div className="inline-flex items-center gap-1 print:hidden">
            <div className="inline-flex items-center bg-slate-100 rounded-md p-0.5 text-[10px] font-semibold">
              {(
                [
                  { id: 'check', nhan: 'Tích' },
                  { id: 'award', nhan: 'Huy hiệu' },
                  { id: 'arrow', nhan: 'Mũi tên' },
                  { id: 'star', nhan: 'Sao' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => capNhatDuLieu({ kieuBulletIcon: opt.id })}
                  className={`px-1.5 py-0.5 rounded cursor-pointer transition ${
                    kieuIc === opt.id ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                  }`}
                >
                  {opt.nhan}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                capNhatDuLieu({
                  danhSachIcons: [
                    ...(dl.danhSachIcons || []),
                    {
                      id: `dsi-${Date.now()}`,
                      noiDung: 'Điểm mạnh hoặc thành tích nổi bật tiếp theo...',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#1B499F] bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded-full transition cursor-pointer"
            >
              <Plus size={10} />
              <span>Thêm dòng</span>
            </button>
          </div>
        );
      }
      case 'dong-thoi-gian':
        return (
          <button
            type="button"
            onClick={() =>
              capNhatDuLieu({
                mocThoiGians: [
                  ...(dl.mocThoiGians || []),
                  {
                    id: `tl-${Date.now()}`,
                    moc: '2025',
                    tieuDe: 'Cột mốc / Hoạt động mới',
                    moTa: 'Mô tả ngắn gọn vai trò và kết quả đạt được...',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#1B499F] bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded-full transition cursor-pointer print:hidden"
          >
            <Plus size={10} />
            <span>Thêm mốc</span>
          </button>
        );
      case 'nguoi-tham-chieu':
        return (
          <button
            type="button"
            onClick={() =>
              capNhatDuLieu({
                thamChieus: [
                  ...(dl.thamChieus || []),
                  {
                    id: `ref-${Date.now()}`,
                    hoTen: 'Bà Nguyễn Thị Minh Anh',
                    chucVuCongTy: 'Trưởng phòng Nhân sự — Công ty TNHH Thương mại Á Châu',
                    lienHe: '0912 345 678 • hr@achau.vn',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#1B499F] bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded-full transition cursor-pointer print:hidden"
          >
            <Plus size={10} />
            <span>Thêm người</span>
          </button>
        );
      case 'thong-tin-ung-tuyen':
        return (
          <button
            type="button"
            onClick={() =>
              capNhatDuLieu({
                thongTinUngTuyens: [
                  ...(dl.thongTinUngTuyens || []),
                  {
                    id: `tt-${Date.now()}`,
                    nhan: 'Tiêu chí bổ sung',
                    giaTri: 'Nội dung chi tiết',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#1B499F] bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded-full transition cursor-pointer print:hidden"
          >
            <Plus size={10} />
            <span>Thêm dòng</span>
          </button>
        );
      case 'chu-ky-cam-ket':
        return (
          <button
            type="button"
            onClick={() => setMoKyTen(true)}
            className="inline-flex items-center gap-1 text-[10px] font-bold text-[#1B499F] bg-blue-50 hover:bg-blue-100 px-2.5 py-0.5 rounded-full transition cursor-pointer print:hidden"
          >
            <PenTool size={10} />
            <span>Ký tên tay</span>
          </button>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <SortableKhoi
        id={item.id}
        tieuDe={item.tieuDe || cauHinhMeta?.tieuDeMacDinh || 'Mục Mở Rộng'}
        icon={IconTieuDe}
        onXoaKhoi={() => xoaKhoiTuyChinh(item.id)}
        onDoiTieuDe={(tieuDeMoi) => suaKhoiTuyChinh(item.id, { tieuDe: tieuDeMoi })}
        nutThem={renderNutThemTrenHeader()}
      >
        {/* 1. CHỈ SỐ THÀNH TÍCH (KPI) */}
        {loai === 'chi-so-kpi' && (
          <div
            className="grid gap-2.5 mt-1.5"
            style={{
              gridTemplateColumns: `repeat(${Math.min(
                dl.soCotKpi || 3,
                Math.max(1, (dl.kpis || []).length)
              )}, minmax(0, 1fr))`,
            }}
          >
            {(dl.kpis || []).map((kpi) => (
              <div
                key={kpi.id}
                className="group/kpi relative rounded-lg border p-2.5 bg-slate-50/60 transition"
                style={{
                  borderColor: `${mauChuDao}26`,
                  borderLeftWidth: '3px',
                  borderLeftColor: mauChuDao,
                }}
              >
                {(dl.kpis || []).length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      capNhatDuLieu({
                        kpis: (dl.kpis || []).filter((x) => x.id !== kpi.id),
                      })
                    }
                    className="opacity-0 group-hover/kpi:opacity-100 absolute top-1.5 right-1.5 p-0.5 text-slate-400 hover:text-rose-600 transition cursor-pointer print:hidden"
                    title="Xóa ô chỉ số này"
                  >
                    <Trash2 size={11} />
                  </button>
                )}
                <input
                  type="text"
                  data-style-key={`kpi-val-${kpi.id}`}
                  value={kpi.conSo}
                  onChange={(e) =>
                    capNhatDuLieu({
                      kpis: (dl.kpis || []).map((x) =>
                        x.id === kpi.id ? { ...x, conSo: e.target.value } : x
                      ),
                    })
                  }
                  placeholder="+120%"
                  className="w-full text-base font-extrabold tracking-tight bg-transparent focus:outline-none tabular-nums"
                  style={{ color: mauChuDao }}
                />
                <input
                  type="text"
                  data-style-key={`kpi-lbl-${kpi.id}`}
                  value={kpi.nhan}
                  onChange={(e) =>
                    capNhatDuLieu({
                      kpis: (dl.kpis || []).map((x) =>
                        x.id === kpi.id ? { ...x, nhan: e.target.value } : x
                      ),
                    })
                  }
                  placeholder="Mô tả chỉ số..."
                  className="w-full text-[11px] font-medium text-slate-600 bg-transparent focus:outline-none mt-0.5"
                />
              </div>
            ))}
          </div>
        )}

        {/* 2. THANH MỨC ĐỘ / ĐÁNH GIÁ SAO / CHẤM ĐIỂM */}
        {loai === 'thanh-muc-do' && (
          <div className="space-y-2.5 mt-1.5">
            {(dl.mucDos || []).map((md) => {
              const kieu = dl.kieuHienThiMucDo || 'thanh';
              const capDo = Math.max(1, Math.min(5, md.capDo || 4));
              return (
                <div key={md.id} className="group/md relative">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      data-style-key={`md-ten-${md.id}`}
                      value={md.ten}
                      onChange={(e) =>
                        capNhatDuLieu({
                          mucDos: (dl.mucDos || []).map((x) =>
                            x.id === md.id ? { ...x, ten: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Tên kỹ năng / ngoại ngữ"
                      className="text-xs font-semibold text-slate-800 bg-transparent focus:outline-none flex-1 min-w-0"
                    />
                    <div className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="text"
                        data-style-key={`md-note-${md.id}`}
                        value={md.ghiChu || ''}
                        onChange={(e) =>
                          capNhatDuLieu({
                            mucDos: (dl.mucDos || []).map((x) =>
                              x.id === md.id ? { ...x, ghiChu: e.target.value } : x
                            ),
                          })
                        }
                        placeholder="Trình độ"
                        className="w-20 text-right text-[11px] font-medium text-slate-500 bg-transparent focus:outline-none"
                      />

                      {kieu !== 'thanh' && (
                        <div className="inline-flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((lv) =>
                            kieu === 'sao' ? (
                              <button
                                key={lv}
                                type="button"
                                onClick={() =>
                                  capNhatDuLieu({
                                    mucDos: (dl.mucDos || []).map((x) =>
                                      x.id === md.id ? { ...x, capDo: lv } : x
                                    ),
                                  })
                                }
                                title={`Mức ${lv}/5`}
                                className="cursor-pointer p-0"
                              >
                                <Star
                                  size={12}
                                  fill={lv <= capDo ? mauChuDao : 'transparent'}
                                  stroke={lv <= capDo ? mauChuDao : '#cbd5e1'}
                                />
                              </button>
                            ) : (
                              <button
                                key={lv}
                                type="button"
                                onClick={() =>
                                  capNhatDuLieu({
                                    mucDos: (dl.mucDos || []).map((x) =>
                                      x.id === md.id ? { ...x, capDo: lv } : x
                                    ),
                                  })
                                }
                                title={`Mức ${lv}/5`}
                                className="w-2.5 h-2.5 rounded-full cursor-pointer transition"
                                style={{
                                  backgroundColor:
                                    lv <= capDo ? mauChuDao : '#e2e8f0',
                                }}
                              />
                            )
                          )}
                        </div>
                      )}

                      {(dl.mucDos || []).length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            capNhatDuLieu({
                              mucDos: (dl.mucDos || []).filter((x) => x.id !== md.id),
                            })
                          }
                          className="opacity-0 group-hover/md:opacity-100 p-0.5 text-slate-400 hover:text-rose-600 transition cursor-pointer print:hidden"
                          title="Xóa dòng này"
                        >
                          <Trash2 size={11} />
                        </button>
                      )}
                    </div>
                  </div>

                  {kieu === 'thanh' && (
                    <div className="mt-1 grid grid-cols-5 gap-1">
                      {[1, 2, 3, 4, 5].map((lv) => (
                        <button
                          key={lv}
                          type="button"
                          onClick={() =>
                            capNhatDuLieu({
                              mucDos: (dl.mucDos || []).map((x) =>
                                x.id === md.id ? { ...x, capDo: lv } : x
                              ),
                            })
                          }
                          title={`Đặt mức ${lv * 20}%`}
                          className="h-1.5 rounded-full cursor-pointer transition"
                          style={{
                            backgroundColor: lv <= capDo ? mauChuDao : '#e2e8f0',
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* 3. NHÃN / THẺ TỪ KHÓA (TAGS) */}
        {loai === 'nhan-tu-khoa' && (
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {(dl.nhanTags || []).map((tg) => (
              <span
                key={tg.id}
                className="group/tag inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11.5px] font-semibold border bg-slate-50/70"
                style={{
                  borderColor: `${mauChuDao}33`,
                  color: '#1e293b',
                }}
              >
                <input
                  type="text"
                  data-style-key={`tag-${tg.id}`}
                  value={tg.ten}
                  size={Math.max(4, (tg.ten || '').length)}
                  onChange={(e) =>
                    capNhatDuLieu({
                      nhanTags: (dl.nhanTags || []).map((x) =>
                        x.id === tg.id ? { ...x, ten: e.target.value } : x
                      ),
                    })
                  }
                  className="bg-transparent focus:outline-none min-w-[36px]"
                />
                {(dl.nhanTags || []).length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      capNhatDuLieu({
                        nhanTags: (dl.nhanTags || []).filter((x) => x.id !== tg.id),
                      })
                    }
                    className="opacity-0 group-hover/tag:opacity-100 text-slate-400 hover:text-rose-600 transition cursor-pointer print:hidden"
                    title="Xóa thẻ"
                  >
                    <X size={11} />
                  </button>
                )}
              </span>
            ))}
          </div>
        )}

        {/* 4. DANH SÁCH ĐIỂM MẠNH CÓ ICON */}
        {loai === 'danh-sach-icon' && (
          <div className="space-y-1.5 mt-1.5">
            {(dl.danhSachIcons || []).map((row) => {
              const kieuIc = dl.kieuBulletIcon || 'check';
              return (
                <div
                  key={row.id}
                  className="group/dsi flex items-start gap-2 text-xs text-slate-700"
                >
                  <span
                    className="mt-0.5 shrink-0"
                    style={{ color: mauChuDao }}
                  >
                    {kieuIc === 'award' ? (
                      <Award size={13} />
                    ) : kieuIc === 'arrow' ? (
                      <ArrowRight size={13} />
                    ) : kieuIc === 'star' ? (
                      <Star size={13} />
                    ) : (
                      <CheckCircle2 size={13} />
                    )}
                  </span>
                  <input
                    type="text"
                    data-style-key={`dsi-${row.id}`}
                    value={row.noiDung}
                    onChange={(e) =>
                      capNhatDuLieu({
                        danhSachIcons: (dl.danhSachIcons || []).map((x) =>
                          x.id === row.id ? { ...x, noiDung: e.target.value } : x
                        ),
                      })
                    }
                    placeholder="Nhập nội dung điểm mạnh / thành tích..."
                    className="w-full text-xs text-slate-700 bg-transparent focus:outline-none leading-relaxed"
                  />
                  {(dl.danhSachIcons || []).length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        capNhatDuLieu({
                          danhSachIcons: (dl.danhSachIcons || []).filter(
                            (x) => x.id !== row.id
                          ),
                        })
                      }
                      className="opacity-0 group-hover/dsi:opacity-100 p-0.5 text-slate-400 hover:text-rose-600 transition cursor-pointer print:hidden shrink-0"
                      title="Xóa dòng"
                    >
                      <Trash2 size={11} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* 5. DÒNG THỜI GIAN CỘT MỐC (TIMELINE) */}
        {loai === 'dong-thoi-gian' && (
          <div
            className="relative pl-4 space-y-3 mt-2 border-l-2"
            style={{ borderColor: `${mauChuDao}38` }}
          >
            {(dl.mocThoiGians || []).map((tl) => (
              <div key={tl.id} className="group/tl relative">
                <span
                  className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full ring-2 ring-white"
                  style={{ backgroundColor: mauChuDao }}
                />
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    data-style-key={`tl-title-${tl.id}`}
                    value={tl.tieuDe}
                    onChange={(e) =>
                      capNhatDuLieu({
                        mocThoiGians: (dl.mocThoiGians || []).map((x) =>
                          x.id === tl.id ? { ...x, tieuDe: e.target.value } : x
                        ),
                      })
                    }
                    placeholder="Tên cột mốc / Vai trò"
                    className="text-xs font-bold text-slate-800 bg-transparent focus:outline-none flex-1 min-w-0"
                  />
                  <div className="flex items-center gap-1 shrink-0">
                    <input
                      type="text"
                      data-style-key={`tl-moc-${tl.id}`}
                      value={tl.moc}
                      onChange={(e) =>
                        capNhatDuLieu({
                          mocThoiGians: (dl.mocThoiGians || []).map((x) =>
                            x.id === tl.id ? { ...x, moc: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Thời gian"
                      className="w-24 text-right text-[11px] font-semibold bg-transparent focus:outline-none tabular-nums"
                      style={{ color: mauChuDao }}
                    />
                    {(dl.mocThoiGians || []).length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          capNhatDuLieu({
                            mocThoiGians: (dl.mocThoiGians || []).filter(
                              (x) => x.id !== tl.id
                            ),
                          })
                        }
                        className="opacity-0 group-hover/tl:opacity-100 p-0.5 text-slate-400 hover:text-rose-600 transition cursor-pointer print:hidden"
                        title="Xóa mốc này"
                      >
                        <Trash2 size={11} />
                      </button>
                    )}
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={tl.moTa}
                  onChange={(e) =>
                    capNhatDuLieu({
                      mocThoiGians: (dl.mocThoiGians || []).map((x) =>
                        x.id === tl.id ? { ...x, moTa: e.target.value } : x
                      ),
                    })
                  }
                  placeholder="Mô tả kết quả đạt được..."
                  className="w-full text-[11.5px] text-slate-600 bg-transparent focus:outline-none resize-none leading-relaxed mt-0.5"
                />
              </div>
            ))}
          </div>
        )}

        {/* 6. HỘP ĐIỂM NHẤN (HIGHLIGHT CALLOUT BOX) */}
        {loai === 'hop-diem-nhan' && (
          <div
            className="mt-1.5 rounded-r-lg p-3 border border-l-[3.5px]"
            style={{
              backgroundColor: `${mauChuDao}0A`,
              borderColor: `${mauChuDao}24`,
              borderLeftColor: mauChuDao,
            }}
          >
            <input
              type="text"
              data-style-key={`callout-sub-${item.id}`}
              value={dl.hopDiemNhan?.nhanPhu || ''}
              onChange={(e) =>
                capNhatDuLieu({
                  hopDiemNhan: {
                    nhanPhu: e.target.value,
                    noiDung: dl.hopDiemNhan?.noiDung || '',
                  },
                })
              }
              placeholder="Tiêu đề nhấn mạnh..."
              className="w-full text-[11.5px] font-bold bg-transparent focus:outline-none mb-1"
              style={{ color: mauChuDao }}
            />
            <textarea
              rows={2}
              value={dl.hopDiemNhan?.noiDung || ''}
              onChange={(e) =>
                capNhatDuLieu({
                  hopDiemNhan: {
                    nhanPhu: dl.hopDiemNhan?.nhanPhu || '',
                    noiDung: e.target.value,
                  },
                })
              }
              placeholder="Nhập lời giới thiệu điểm nhấn hoặc cam kết giá trị..."
              className="w-full text-xs text-slate-700 bg-transparent focus:outline-none resize-none leading-relaxed"
            />
          </div>
        )}

        {/* 7. NGƯỜI THAM CHIẾU (REFERENCES) */}
        {loai === 'nguoi-tham-chieu' && (
          <div
            className={`grid gap-2.5 mt-1.5 ${
              (dl.thamChieus || []).length >= 2 ? 'grid-cols-1 sm:grid-cols-2 print:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {(dl.thamChieus || []).map((ref) => (
              <div
                key={ref.id}
                className="group/ref relative rounded-lg border border-slate-200/90 bg-slate-50/50 p-2.5"
              >
                {(dl.thamChieus || []).length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      capNhatDuLieu({
                        thamChieus: (dl.thamChieus || []).filter(
                          (x) => x.id !== ref.id
                        ),
                      })
                    }
                    className="opacity-0 group-hover/ref:opacity-100 absolute top-2 right-2 p-0.5 text-slate-400 hover:text-rose-600 transition cursor-pointer print:hidden"
                    title="Xóa người tham chiếu"
                  >
                    <Trash2 size={11} />
                  </button>
                )}
                <input
                  type="text"
                  data-style-key={`ref-name-${ref.id}`}
                  value={ref.hoTen}
                  onChange={(e) =>
                    capNhatDuLieu({
                      thamChieus: (dl.thamChieus || []).map((x) =>
                        x.id === ref.id ? { ...x, hoTen: e.target.value } : x
                      ),
                    })
                  }
                  placeholder="Họ và tên người tham chiếu"
                  className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
                />
                <input
                  type="text"
                  data-style-key={`ref-role-${ref.id}`}
                  value={ref.chucVuCongTy}
                  onChange={(e) =>
                    capNhatDuLieu({
                      thamChieus: (dl.thamChieus || []).map((x) =>
                        x.id === ref.id
                          ? { ...x, chucVuCongTy: e.target.value }
                          : x
                      ),
                    })
                  }
                  placeholder="Chức vụ — Tên doanh nghiệp"
                  className="w-full text-[11px] font-medium text-slate-600 bg-transparent focus:outline-none mt-0.5"
                />
                <input
                  type="text"
                  data-style-key={`ref-contact-${ref.id}`}
                  value={ref.lienHe}
                  onChange={(e) =>
                    capNhatDuLieu({
                      thamChieus: (dl.thamChieus || []).map((x) =>
                        x.id === ref.id ? { ...x, lienHe: e.target.value } : x
                      ),
                    })
                  }
                  placeholder="Số điện thoại • Email liên hệ"
                  className="w-full text-[11px] font-semibold bg-transparent focus:outline-none mt-1"
                  style={{ color: mauChuDao }}
                />
              </div>
            ))}
          </div>
        )}

        {/* 8. MÃ QR PORTFOLIO / HỒ SƠ NĂNG LỰC */}
        {loai === 'ma-qr-portfolio' && (
          <div className="mt-1.5 flex items-center gap-3 p-2.5 rounded-lg border border-slate-200/90 bg-slate-50/50">
            <div className="w-16 h-16 rounded-md bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0">
              {!loiQr && (dl.maQr?.url || '').trim() ? (
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&margin=2&data=${encodeURIComponent(
                    (dl.maQr?.url || 'https://cvify.vn').trim()
                  )}`}
                  alt="Mã QR Portfolio"
                  onError={() => setLoiQr(true)}
                  className="w-full h-full object-contain"
                />
              ) : (
                <QrCode size={32} style={{ color: mauChuDao }} />
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <input
                type="text"
                data-style-key={`qr-title-${item.id}`}
                value={dl.maQr?.tieuDe || ''}
                onChange={(e) =>
                  capNhatDuLieu({
                    maQr: {
                      tieuDe: e.target.value,
                      ghiChu: dl.maQr?.ghiChu || '',
                      url: dl.maQr?.url || '',
                    },
                  })
                }
                placeholder="Tiêu đề Portfolio / Dự án"
                className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
              />
              <input
                type="text"
                data-style-key={`qr-note-${item.id}`}
                value={dl.maQr?.ghiChu || ''}
                onChange={(e) =>
                  capNhatDuLieu({
                    maQr: {
                      tieuDe: dl.maQr?.tieuDe || '',
                      ghiChu: e.target.value,
                      url: dl.maQr?.url || '',
                    },
                  })
                }
                placeholder="Mô tả ngắn nội dung đính kèm..."
                className="w-full text-[11px] text-slate-500 bg-transparent focus:outline-none"
              />
              <input
                type="text"
                data-style-key={`qr-url-${item.id}`}
                value={dl.maQr?.url || ''}
                onChange={(e) => {
                  setLoiQr(false);
                  capNhatDuLieu({
                    maQr: {
                      tieuDe: dl.maQr?.tieuDe || '',
                      ghiChu: dl.maQr?.ghiChu || '',
                      url: e.target.value,
                    },
                  });
                }}
                placeholder="https://behance.net/... hoặc link Google Drive"
                className="w-full text-[11px] font-semibold bg-transparent focus:outline-none truncate"
                style={{ color: mauChuDao }}
              />
            </div>
          </div>
        )}

        {/* 9. THÔNG TIN ỨNG TUYỂN MỞ RỘNG (KEY-VALUE HR TABLE) */}
        {loai === 'thong-tin-ung-tuyen' && (
          <div className="mt-1.5 divide-y divide-slate-100 border-t border-b border-slate-100">
            {(dl.thongTinUngTuyens || []).map((row) => (
              <div
                key={row.id}
                className="group/kv py-1.5 flex items-center justify-between gap-2 text-xs"
              >
                <input
                  type="text"
                  data-style-key={`kv-lbl-${row.id}`}
                  value={row.nhan}
                  onChange={(e) =>
                    capNhatDuLieu({
                      thongTinUngTuyens: (dl.thongTinUngTuyens || []).map((x) =>
                        x.id === row.id ? { ...x, nhan: e.target.value } : x
                      ),
                    })
                  }
                  placeholder="Tiêu chí"
                  className="w-2/5 text-[11.5px] font-medium text-slate-500 bg-transparent focus:outline-none"
                />
                <div className="flex items-center gap-1 flex-1 min-w-0">
                  <input
                    type="text"
                    data-style-key={`kv-val-${row.id}`}
                    value={row.giaTri}
                    onChange={(e) =>
                      capNhatDuLieu({
                        thongTinUngTuyens: (dl.thongTinUngTuyens || []).map((x) =>
                          x.id === row.id ? { ...x, giaTri: e.target.value } : x
                        ),
                      })
                    }
                    placeholder="Giá trị"
                    className="w-full text-right text-[11.5px] font-semibold text-slate-800 bg-transparent focus:outline-none"
                  />
                  {(dl.thongTinUngTuyens || []).length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        capNhatDuLieu({
                          thongTinUngTuyens: (dl.thongTinUngTuyens || []).filter(
                            (x) => x.id !== row.id
                          ),
                        })
                      }
                      className="opacity-0 group-hover/kv:opacity-100 p-0.5 text-slate-400 hover:text-rose-600 transition cursor-pointer print:hidden shrink-0"
                      title="Xóa dòng"
                    >
                      <Trash2 size={11} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 10. CHỮ KÝ & CAM KẾT HỒ SƠ */}
        {loai === 'chu-ky-cam-ket' && (
          <div className="mt-1.5 space-y-2.5">
            <textarea
              rows={2}
              value={dl.chuKy?.loiCamKet || ''}
              onChange={(e) =>
                capNhatDuLieu({
                  chuKy: {
                    loiCamKet: e.target.value,
                    diaDiemNgay: dl.chuKy?.diaDiemNgay || '',
                    hoTenKy: dl.chuKy?.hoTenKy || '',
                    anhChuKy: dl.chuKy?.anhChuKy || '',
                  },
                })
              }
              placeholder="Lời cam kết thông tin hồ sơ..."
              className="w-full text-[11.5px] italic text-slate-600 bg-transparent focus:outline-none resize-none leading-relaxed"
            />

            <div className="flex justify-end">
              <div className="w-72 max-w-full text-center space-y-1">
                <input
                  type="text"
                  data-style-key={`sig-date-${item.id}`}
                  value={dl.chuKy?.diaDiemNgay || ''}
                  onChange={(e) =>
                    capNhatDuLieu({
                      chuKy: {
                        loiCamKet: dl.chuKy?.loiCamKet || '',
                        diaDiemNgay: e.target.value,
                        hoTenKy: dl.chuKy?.hoTenKy || '',
                        anhChuKy: dl.chuKy?.anhChuKy || '',
                      },
                    })
                  }
                  placeholder="TP.HCM, ngày ... tháng ... năm ..."
                  className="w-full text-center text-[11px] text-slate-500 bg-transparent focus:outline-none"
                />
                <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                  Người khai hồ sơ
                </p>

                <div
                  onClick={() => setMoKyTen(true)}
                  title="Nhấn để vẽ hoặc cập nhật chữ ký tay"
                  className="h-14 flex items-center justify-center rounded-lg border border-dashed border-transparent hover:border-slate-300 cursor-pointer transition"
                >
                  {dl.chuKy?.anhChuKy ? (
                    <img
                      src={dl.chuKy.anhChuKy}
                      alt="Chữ ký ứng viên"
                      className="max-h-12 object-contain"
                    />
                  ) : (
                    <span
                      className="text-lg italic font-serif select-none"
                      style={{ color: mauChuDao }}
                    >
                      {dl.chuKy?.hoTenKy || 'Ký tên'}
                    </span>
                  )}
                </div>

                <input
                  type="text"
                  data-style-key={`sig-name-${item.id}`}
                  value={dl.chuKy?.hoTenKy || ''}
                  onChange={(e) =>
                    capNhatDuLieu({
                      chuKy: {
                        loiCamKet: dl.chuKy?.loiCamKet || '',
                        diaDiemNgay: dl.chuKy?.diaDiemNgay || '',
                        hoTenKy: e.target.value,
                        anhChuKy: dl.chuKy?.anhChuKy || '',
                      },
                    })
                  }
                  placeholder="Họ và tên đầy đủ"
                  className="w-full text-center text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}
      </SortableKhoi>

      <ModalVeChuKy
        dangMo={moKyTen}
        onDong={() => setMoKyTen(false)}
        mauNetVe={mauChuDao}
        onLuu={(dataUrl) =>
          capNhatDuLieu({
            chuKy: {
              loiCamKet: dl.chuKy?.loiCamKet || '',
              diaDiemNgay: dl.chuKy?.diaDiemNgay || '',
              hoTenKy: dl.chuKy?.hoTenKy || '',
              anhChuKy: dataUrl,
            },
          })
        }
      />
    </>
  );
};
