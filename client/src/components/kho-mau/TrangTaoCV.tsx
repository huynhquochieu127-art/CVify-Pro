import React from 'react';
import {
  PenLine,
  LayoutTemplate,
  ArrowRight,
  FileText,
  Sparkles,
  Briefcase,
  Globe,
  Check,
  Layers,
  Printer,
} from 'lucide-react';
import type { LoaiPhongCachCV } from './KhoCVMau';
import { useKhoMauAdmin } from '../../store/khoMauAdmin';
import { CVMiniPreview, taoDuLieuXemTruocChoMau } from '../common/CVMiniPreview';

interface TrangTaoCVProps {
  onTaoCVTuViet: () => void;
  onChonKhoMau: (loaiMacDinh?: LoaiPhongCachCV | 'tat-ca') => void;
}

export const TrangTaoCV: React.FC<TrangTaoCVProps> = ({
  onTaoCVTuViet,
  onChonKhoMau,
}) => {
  const { mauTuServer } = useKhoMauAdmin();
  const baMauDaiDien = mauTuServer.slice(0, 3);

  const previewTuViet = taoDuLieuXemTruocChoMau({
    ten: 'Đặng Hoàng Khang',
    viTriUngTuyen: 'Chuyên viên Phát triển Kinh doanh',
    ngonNgu: 'vi',
    kieuCot: '2-cot',
    mauChuDao: '#1B499F',
  });

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 animate-fade-in">
      {/* Header trang Tạo CV — Điểm nhấn tinh tế nhưng chuẩn Basic */}
      <div className="relative overflow-hidden rounded-2xl bg-white border border-[#E2DED4] p-6 sm:p-8 shadow-[0_6px_24px_rgba(15,23,42,0.04)]">
        <div className="h-1.5 w-full bg-[#1B499F] absolute top-0 left-0 right-0" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1B499F] bg-[#EEF3FB] border border-[#CFDDF4] px-3 py-1 rounded-md">
              KHỞI TẠO HỒ SƠ ỨNG TUYỂN
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Chọn cách bắt đầu bản CV mới của bạn
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Tự do trình bày từng mục trên tờ giấy A4 chuẩn tỷ lệ in ấn hoặc chọn nhanh một mẫu hồ sơ thực tế đã được căn chỉnh sẵn theo ngành nghề.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-slate-600 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#E4E1D9]">
              <Layers size={14} className="text-[#1B499F]" />
              10+ Tiện ích KPI &amp; QR
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#E4E1D9]">
              <Printer size={14} className="text-[#15803D]" />
              Xuất PDF A4 300 DPI
            </span>
          </div>
        </div>
      </div>

      {/* 2 Lựa chọn lớn có Minh họa tờ CV thực tế nổi bật */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LỰA CHỌN 1: TỰ VIẾT TRÊN KHUNG A4 */}
        <div
          onClick={onTaoCVTuViet}
          className="group bg-white rounded-2xl border border-[#E2DED4] hover:border-[#1B499F] shadow-[0_6px_22px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_34px_rgba(27,73,159,0.1)] transition-all duration-200 cursor-pointer overflow-hidden flex flex-col justify-between"
        >
          <div>
            {/* Minh họa trực quan khung giấy A4 thực tế */}
            <div className="bg-[#EFEDE7] border-b border-[#E4E1D9] px-6 pt-6 pb-4 flex items-center justify-between gap-4 relative overflow-hidden">
              <div className="space-y-2 z-10 max-w-[55%]">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#DCD7CC] text-[11px] font-bold text-[#1B499F]">
                  <PenLine size={12} /> Lựa chọn 01 • Tự thiết kế
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 group-hover:text-[#1B499F] transition leading-snug">
                  Tạo CV mới &amp; Tự viết trên giấy A4
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Mở ngay trình soạn thảo A4 sạch sẽ để tự tay nhập thông tin và kéo thả các mục.
                </p>
              </div>

              <div className="w-[128px] sm:w-[142px] shrink-0 transform group-hover:-translate-y-1 transition duration-200">
                <CVMiniPreview
                  noiDung={{
                    ...previewTuViet.noiDung,
                    thongTinCaNhan: {
                      ...previewTuViet.noiDung.thongTinCaNhan,
                      avatarUrl: '/images/candidates/dang-hoang-khang.jpg',
                    },
                  }}
                  dinhDang={previewTuViet.dinhDang}
                  tieuDeFallback="Đặng Hoàng Khang"
                  size="sm"
                  className="shadow-md border border-slate-200"
                />
              </div>
            </div>

            <div className="p-6 space-y-3">
              {[
                'Chủ động chia 1 cột, 2 cột, 3 cột và điều chỉnh tỷ lệ độ rộng từng cột',
                'Chèn nhanh bảng Chỉ số KPI, Người tham chiếu, Mã QR Portfolio, Chữ ký tay',
                'Đổi sang bất kỳ mẫu CV nào khác sau khi nhập xong mà không mất chữ',
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-slate-700">
                  <span className="mt-0.5 w-4 h-4 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803D] flex items-center justify-center shrink-0">
                    <Check size={10} strokeWidth={2.6} />
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="px-6 pb-6">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTaoCVTuViet();
              }}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#1B499F] hover:bg-[#14377A] text-white text-sm font-bold transition shadow-2xs cursor-pointer"
            >
              <span>Mở Trình Thiết Kế CV Ngay</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* LỰA CHỌN 2: CHỌN TỪ KHO MẪU THỰC TẾ */}
        <div
          onClick={() => onChonKhoMau('tat-ca')}
          className="group bg-white rounded-2xl border border-[#E2DED4] hover:border-[#0F172A] shadow-[0_6px_22px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_34px_rgba(15,23,42,0.1)] transition-all duration-200 cursor-pointer overflow-hidden flex flex-col justify-between"
        >
          <div>
            {/* Minh họa xấp 3 mẫu CV thực tế */}
            <div className="bg-[#EFEDE7] border-b border-[#E4E1D9] px-6 pt-6 pb-4 flex items-center justify-between gap-4 relative overflow-hidden">
              <div className="space-y-2 z-10 max-w-[54%]">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#DCD7CC] text-[11px] font-bold text-[#15803D]">
                  <LayoutTemplate size={12} /> Lựa chọn 02 • Theo mẫu sẵn
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 group-hover:text-[#1B499F] transition leading-snug">
                  Chọn từ Kho Mẫu CV Tuyển Chọn
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Có sẵn nội dung mẫu theo từng vị trí để bạn sửa nhanh trong vài phút.
                </p>
              </div>

              {/* Xấp mẫu CV thật từ Database */}
              <div className="relative w-[144px] sm:w-[162px] h-[176px] shrink-0 flex items-center justify-center">
                {baMauDaiDien.length >= 2 ? (
                  <>
                    <img
                      src={baMauDaiDien[1]?.hinhAnhPreview}
                      alt={baMauDaiDien[1]?.ten || 'Mẫu CV'}
                      className="absolute left-0 top-3 w-[104px] aspect-[210/297] object-cover rounded-md border border-slate-200 shadow-sm -rotate-6 bg-white"
                    />
                    {baMauDaiDien[2]?.hinhAnhPreview && (
                      <img
                        src={baMauDaiDien[2].hinhAnhPreview}
                        alt={baMauDaiDien[2].ten}
                        className="absolute right-0 top-4 w-[104px] aspect-[210/297] object-cover rounded-md border border-slate-200 shadow-sm rotate-6 bg-white"
                      />
                    )}
                    <img
                      src={baMauDaiDien[0]?.hinhAnhPreview}
                      alt={baMauDaiDien[0]?.ten || 'Mẫu CV chính'}
                      className="relative z-10 w-[114px] aspect-[210/297] object-cover rounded-md border border-slate-300 shadow-[0_8px_20px_rgba(15,23,42,0.12)] group-hover:-translate-y-1 transition duration-200 bg-white"
                    />
                  </>
                ) : (
                  <div className="w-[122px]">
                    <CVMiniPreview
                      noiDung={{
                        ...previewTuViet.noiDung,
                        thongTinCaNhan: {
                          ...previewTuViet.noiDung.thongTinCaNhan,
                          hoTen: 'Võ Ngọc Minh Thư',
                          viTriUngTuyen: 'Chuyên viên Marketing',
                          avatarUrl: '/images/candidates/vo-ngoc-minh-thu.jpg',
                        },
                      }}
                      dinhDang={{ mauChuDao: '#0F766E', ngonNgu: 'vi' }}
                      tieuDeFallback="Võ Ngọc Minh Thư"
                      size="sm"
                      className="shadow-[0_8px_20px_rgba(15,23,42,0.1)]"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* 3 nút lọc nhanh theo phong cách */}
            <div className="p-6 space-y-3">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Mở nhanh nhóm phong cách bạn muốn:
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'don-gian' as const, ten: 'Đơn giản', phu: 'Tinh gọn 1 cột', icon: FileText },
                  { id: 'chuyen-nghiep' as const, ten: 'Chuyên nghiệp', phu: 'Chuẩn doanh nghiệp', icon: Briefcase },
                  { id: 'an-tuong' as const, ten: 'Ấn tượng', phu: 'Nổi bật cá tính', icon: Sparkles },
                ].map((st) => {
                  const Ic = st.icon;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onChonKhoMau(st.id);
                      }}
                      className="text-left p-3 rounded-xl bg-[#FAF9F6] hover:bg-[#EEF3FB] border border-[#E4E1D9] hover:border-[#1B499F]/50 transition cursor-pointer"
                    >
                      <Ic size={15} className="text-[#1B499F] mb-1.5" />
                      <p className="text-xs font-bold text-slate-900">{st.ten}</p>
                      <p className="text-[10.5px] text-slate-500 mt-0.5">{st.phu}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="px-6 pb-6">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChonKhoMau('tat-ca');
              }}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-bold transition shadow-2xs cursor-pointer"
            >
              <span>Duyệt Toàn Bộ Kho Mẫu CV</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Thanh thông tin ngôn ngữ hỗ trợ */}
      <div className="bg-white rounded-2xl border border-[#E2DED4] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 shadow-2xs">
        <span className="inline-flex items-center gap-2 font-bold text-slate-800">
          <Globe size={15} className="text-[#1B499F]" />
          Hỗ trợ soạn thảo &amp; chuyển đổi tiêu đề chuẩn đa ngôn ngữ:
        </span>
        <div className="flex flex-wrap items-center gap-2 font-semibold">
          {['VI • Tiếng Việt', 'EN • Tiếng Anh', 'JA • Tiếng Nhật', 'ZH • Tiếng Trung'].map((nn) => (
            <span
              key={nn}
              className="px-2.5 py-1 rounded-lg bg-[#FAF9F6] border border-[#E4E1D9] text-slate-700"
            >
              {nn}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TrangTaoCV;
