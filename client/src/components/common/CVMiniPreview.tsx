// client/src/components/common/CVMiniPreview.tsx
import React from 'react';
import { Star, X, Mail, Phone, MapPin, Globe, ArrowRight, Eye } from 'lucide-react';

export interface TopCVNoiBatItem {
  id: number;
  tieu_de_cv: string;
  diem_trung_binh: number;
  so_luot_danh_gia: number;
  duoc_trung_bay_mau: boolean;
  noi_dung_cv: any;
  dinh_dang_cv: any;
  thu_tu_khoi?: string[];
  ngay_sua?: string;
  tac_gia?: string;
  email_tac_gia?: string;
}

/**
 * Sinh dữ liệu xem trước thực tế cho các Mẫu CV trong Kho Mẫu / Trang Chủ / Tab Đổi mẫu
 * để nhìn thấy giao diện CV hoàn chỉnh (bố cục cột, màu sắc, thông tin mẫu theo đúng ngành)
 */
export function taoDuLieuXemTruocChoMau(mau: {
  ten: string;
  viTriUngTuyen?: string;
  ngonNgu?: string;
  kieuCot?: string;
  mauChuDao?: string;
}) {
  const nn = mau.ngonNgu || 'vi';
  const viTri = mau.viTriUngTuyen || 'Chuyên viên';

  const laEn = nn === 'en';
  const laJa = nn === 'ja';
  const laZh = nn === 'zh';

  const hoTen = laEn
    ? 'Alex Nguyen'
    : laJa
    ? 'Tanaka Kenji'
    : laZh
    ? 'Lin Wei'
    : viTri.toLowerCase().includes('kinh doanh')
    ? 'Trần Minh Quân'
    : viTri.toLowerCase().includes('kế toán')
    ? 'Nguyễn Thu Hà'
    : viTri.toLowerCase().includes('marketing')
    ? 'Lê Khánh Linh'
    : 'Phạm Hoàng Nam';

  const gioiThieu = laEn
    ? `Results-driven ${viTri} with strong experience delivering high-impact projects and measurable growth.`
    : laJa
    ? `${viTri}として3年以上の実務経験を持ち、品質と効率の両立を重視しています。`
    : laZh
    ? `拥有丰富实战经验的${viTri}，擅长跨部门协作与数据驱动业务增长。`
    : `${viTri} có kinh nghiệm thực chiến, tư duy hệ thống và định hướng kết quả rõ ràng trong công việc.`;

  const hocVan = laEn
    ? [{ truong: 'HCMC University of Technology', chuyenNganh: 'Bachelor of Science', thoiGian: '2019 - 2023' }]
    : [{ truong: 'ĐH Công Nghệ TP.HCM (HUTECH)', chuyenNganh: viTri, thoiGian: '2019 - 2023' }];

  const kinhNghiem = laEn
    ? [
        {
          viTri,
          congTy: 'Global Tech Solutions',
          thoiGian: '2023 - Present',
          moTa: '• Led core deliverables and improved team efficiency by 30%.\n• Collaborated cross-functionally to achieve quarterly KPIs.',
        },
      ]
    : [
        {
          viTri,
          congTy: 'Công ty Cổ phần Công Nghệ Việt',
          thoiGian: '2023 - Nay',
          moTa: '• Phụ trách triển khai các dự án trọng điểm, vượt 125% chỉ tiêu KPI quý.\n• Phối hợp nhóm tối ưu quy trình làm việc, rút ngắn 20% thời gian xử lý.',
        },
        {
          viTri: `Chuyên viên ${viTri}`,
          congTy: 'Tập đoàn Thương Mại Nam Việt',
          thoiGian: '2021 - 2023',
          moTa: '• Hỗ trợ vận hành và chăm sóc khách hàng doanh nghiệp B2B.\n• Đạt danh hiệu nhân sự xuất sắc 2 năm liên tiếp.',
        },
      ];

  const kyNang = viTri.toLowerCase().includes('lập trình')
    ? ['React / TypeScript', 'Node.js', 'MySQL', 'Git & CI/CD']
    : viTri.toLowerCase().includes('kinh doanh')
    ? ['Đàm phán B2B', 'Quản lý KPI', 'CRM', 'Tư vấn khách hàng']
    : viTri.toLowerCase().includes('kế toán')
    ? ['MISA / SAP', 'Báo cáo tài chính', 'Thuế GTGT', 'Excel nâng cao']
    : ['Lập kế hoạch', 'Phân tích số liệu', 'Giao tiếp', 'Quản lý dự án'];

  const avatarMacDinh = laEn
    ? '/images/candidates/dang-hoang-khang.jpg'
    : viTri.toLowerCase().includes('kinh doanh')
    ? '/images/candidates/dang-hoang-khang.jpg'
    : viTri.toLowerCase().includes('kế toán')
    ? '/images/candidates/tran-thu-ha.jpg'
    : viTri.toLowerCase().includes('marketing')
    ? '/images/candidates/vo-ngoc-minh-thu.jpg'
    : '/images/candidates/nguyen-van-minh.jpg';

  return {
    noiDung: {
      thongTinCaNhan: {
        hoTen,
        viTriUngTuyen: viTri,
        email: 'contact@cvify.vn',
        soDienThoai: '0901 234 567',
        diaChi: laEn ? 'Ho Chi Minh City' : 'TP. Hồ Chí Minh',
        avatarUrl: avatarMacDinh,
      },
      gioiThieu,
      hocVan,
      kinhNghiem,
      kyNang,
      boCuc: {
        cheDo: mau.kieuCot || '2-cot',
      },
    },
    dinhDang: {
      mauChuDao: mau.mauChuDao || '#1a91f0',
      ngonNgu: nn,
    },
  };
}

function stripHtml(html?: string): string {
  if (!html) return '';
  return String(html)
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<\/li>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

interface CVMiniPreviewProps {
  noiDung?: any;
  dinhDang?: any;
  tieuDeFallback?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Component hiển thị bản thu nhỏ THỰC TẾ của tờ CV (có ảnh đại diện thật, màu chủ đạo,
 * bố cục 1 cột / 2 cột, họ tên, vị trí, mục tiêu, học vấn, kinh nghiệm và kỹ năng thật).
 */
export const CVMiniPreview: React.FC<CVMiniPreviewProps> = ({
  noiDung = {},
  dinhDang = {},
  tieuDeFallback = 'Hồ sơ CV',
  size = 'md',
  className = '',
}) => {
  const caNhan = noiDung?.thongTinCaNhan || {};
  const hoTen = String(caNhan.hoTen || tieuDeFallback || 'Ứng Viên').trim();
  const viTri = String(caNhan.viTriUngTuyen || 'Chuyên viên').trim();
  const avatarUrl = caNhan.avatarUrl || '';
  const email = caNhan.email || '';
  const soDienThoai = caNhan.soDienThoai || '';
  const diaChi = caNhan.diaChi || '';
  const website = caNhan.website || '';

  const mauChuDao = dinhDang?.mauChuDao || '#1a91f0';
  const boCuc = noiDung?.boCuc || { cheDo: '2-cot' };
  const la1Cot = boCuc?.cheDo === '1-cot';

  const gioiThieu = stripHtml(noiDung?.gioiThieu);
  const hocVan: any[] = Array.isArray(noiDung?.hocVan) ? noiDung.hocVan : [];
  const kinhNghiem: any[] = Array.isArray(noiDung?.kinhNghiem) ? noiDung.kinhNghiem : [];
  const kyNang: any[] = Array.isArray(noiDung?.kyNang) ? noiDung.kyNang : [];
  const duAn: any[] = Array.isArray(noiDung?.duAn) ? noiDung.duAn : [];
  const khoiTuyChinh: any[] = Array.isArray(noiDung?.khoiTuyChinh)
    ? noiDung.khoiTuyChinh.filter((k: any) => k && k.loaiWidget !== 'khoang-nghi-a4')
    : [];

  const isLg = size === 'lg';
  const isSm = size === 'sm';

  const renderMiniWidgets = () => {
    if (khoiTuyChinh.length === 0) return null;
    return khoiTuyChinh.slice(0, isLg ? 2 : 1).map((ktc: any, idx: number) => {
      const dl = ktc?.duLieuWidget || {};
      const loai = ktc?.loaiWidget || 'van-ban';
      return (
        <div key={ktc.id || idx}>
          <p
            className={`${isLg ? 'text-xs pb-1 mb-1' : isSm ? 'text-[5px] pb-0.5 mb-0.5' : 'text-[6.5px] pb-0.5 mb-1'} font-extrabold uppercase border-b truncate`}
            style={{ color: mauChuDao, borderColor: `${mauChuDao}35` }}
          >
            {ktc.tieuDe || 'Thông tin thêm'}
          </p>
          {loai === 'chi-so-kpi' && Array.isArray(dl.kpis) ? (
            <div className="grid grid-cols-3 gap-1">
              {dl.kpis.slice(0, 3).map((k: any, i: number) => (
                <div
                  key={i}
                  className="rounded border border-slate-200/80 bg-slate-50 px-1 py-0.5"
                >
                  <p
                    className={`${isLg ? 'text-xs' : 'text-[6px]'} font-extrabold truncate`}
                    style={{ color: mauChuDao }}
                  >
                    {k.conSo}
                  </p>
                  <p className={`${isLg ? 'text-[10px]' : 'text-[4.5px]'} text-slate-500 truncate`}>
                    {k.nhan}
                  </p>
                </div>
              ))}
            </div>
          ) : loai === 'nguoi-tham-chieu' && Array.isArray(dl.thamChieus) ? (
            <p className={`${isLg ? 'text-[11px]' : 'text-[5.2px]'} text-slate-600 truncate`}>
              {dl.thamChieus[0]?.hoTen} — {dl.thamChieus[0]?.chucVuCongTy}
            </p>
          ) : loai === 'thong-tin-ung-tuyen' && Array.isArray(dl.thongTinUngTuyens) ? (
            <div className="space-y-0.5">
              {dl.thongTinUngTuyens.slice(0, 2).map((r: any, i: number) => (
                <div key={i} className="flex justify-between gap-1">
                  <span className={`${isLg ? 'text-[10.5px]' : 'text-[4.8px]'} text-slate-500 truncate`}>
                    {r.nhan}
                  </span>
                  <span className={`${isLg ? 'text-[10.5px]' : 'text-[4.8px]'} font-semibold text-slate-800 truncate`}>
                    {r.giaTri}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className={`${isLg ? 'text-[11px]' : 'text-[5px]'} text-slate-600 line-clamp-2`}>
              {stripHtml(
                ktc.noiDung ||
                  dl.hopDiemNhan?.noiDung ||
                  dl.danhSachIcons?.[0]?.noiDung ||
                  dl.mocThoiGians?.[0]?.tieuDe ||
                  dl.maQr?.url ||
                  dl.chuKy?.hoTenKy ||
                  ''
              )}
            </p>
          )}
        </div>
      );
    });
  };

  const chuCaiDau = hoTen.charAt(0).toUpperCase() || 'U';

  // Bố cục 1 Cột ATS
  if (la1Cot) {
    return (
      <div
        className={`w-full aspect-[210/297] bg-white rounded-lg border border-slate-200/90 shadow-xs overflow-hidden flex flex-col select-none text-left ${className}`}
      >
        <div className="w-full shrink-0" style={{ height: isLg ? 8 : isSm ? 4 : 6, backgroundColor: mauChuDao }} />

        <div className={`${isLg ? 'p-6 space-y-4' : isSm ? 'p-2 space-y-1.5' : 'p-3 space-y-2'} flex-1 overflow-hidden`}>
          {/* Header 1 cột */}
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-200/80">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={hoTen}
                className={`${isLg ? 'w-16 h-16' : isSm ? 'w-7 h-7' : 'w-10 h-10'} rounded-full object-cover border-2 shrink-0`}
                style={{ borderColor: mauChuDao }}
              />
            ) : (
              <div
                className={`${isLg ? 'w-14 h-14 text-lg' : isSm ? 'w-6 h-6 text-[8px]' : 'w-9 h-9 text-xs'} rounded-full text-white font-extrabold flex items-center justify-center shrink-0`}
                style={{ backgroundColor: mauChuDao }}
              >
                {chuCaiDau}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p
                className={`${isLg ? 'text-xl' : isSm ? 'text-[7.5px]' : 'text-[10px]'} font-black uppercase tracking-tight truncate`}
                style={{ color: mauChuDao }}
              >
                {hoTen}
              </p>
              <p className={`${isLg ? 'text-xs' : isSm ? 'text-[6px]' : 'text-[7.5px]'} font-semibold text-slate-600 truncate`}>
                {viTri}
              </p>
              {(email || soDienThoai || diaChi) && (
                <p className={`${isLg ? 'text-[11px] mt-1' : isSm ? 'text-[4.8px]' : 'text-[6px] mt-0.5'} text-slate-400 truncate`}>
                  {[email, soDienThoai, diaChi].filter(Boolean).join(' • ')}
                </p>
              )}
            </div>
          </div>

          {/* Giới thiệu */}
          {gioiThieu && (
            <div>
              <p
                className={`${isLg ? 'text-xs pb-1 mb-1' : isSm ? 'text-[5.5px] pb-0.5 mb-0.5' : 'text-[7px] pb-0.5 mb-1'} font-extrabold uppercase border-b`}
                style={{ color: mauChuDao, borderColor: `${mauChuDao}40` }}
              >
                Mục tiêu nghề nghiệp
              </p>
              <p className={`${isLg ? 'text-xs leading-relaxed line-clamp-4' : isSm ? 'text-[4.8px] leading-tight line-clamp-2' : 'text-[6px] leading-snug line-clamp-3'} text-slate-600`}>
                {gioiThieu}
              </p>
            </div>
          )}

          {/* Kinh nghiệm */}
          {kinhNghiem.length > 0 && (
            <div>
              <p
                className={`${isLg ? 'text-xs pb-1 mb-1.5' : isSm ? 'text-[5.5px] pb-0.5 mb-0.5' : 'text-[7px] pb-0.5 mb-1'} font-extrabold uppercase border-b`}
                style={{ color: mauChuDao, borderColor: `${mauChuDao}40` }}
              >
                Kinh nghiệm làm việc
              </p>
              <div className={isLg ? 'space-y-2.5' : 'space-y-1'}>
                {kinhNghiem.slice(0, isLg ? 3 : 2).map((kn, i) => (
                  <div key={i}>
                    <div className="flex items-center justify-between gap-1">
                      <p className={`${isLg ? 'text-xs' : isSm ? 'text-[5px]' : 'text-[6.5px]'} font-bold text-slate-800 truncate`}>
                        {kn.viTri || 'Chuyên viên'} {kn.congTy ? `— ${kn.congTy}` : ''}
                      </p>
                      {kn.thoiGian && (
                        <span className={`${isLg ? 'text-[10.5px]' : 'text-[5px]'} text-slate-400 shrink-0`}>
                          {kn.thoiGian}
                        </span>
                      )}
                    </div>
                    {kn.moTa && (
                      <p className={`${isLg ? 'text-[11px] leading-relaxed line-clamp-3' : isSm ? 'text-[4.5px] line-clamp-2' : 'text-[5.5px] leading-tight line-clamp-2'} text-slate-500 whitespace-pre-line`}>
                        {stripHtml(kn.moTa)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Học vấn */}
          {hocVan.length > 0 && (
            <div>
              <p
                className={`${isLg ? 'text-xs pb-1 mb-1' : isSm ? 'text-[5.5px] pb-0.5 mb-0.5' : 'text-[7px] pb-0.5 mb-1'} font-extrabold uppercase border-b`}
                style={{ color: mauChuDao, borderColor: `${mauChuDao}40` }}
              >
                Học vấn
              </p>
              {hocVan.slice(0, isLg ? 2 : 1).map((hv, i) => (
                <div key={i} className="flex items-center justify-between gap-1">
                  <p className={`${isLg ? 'text-xs' : isSm ? 'text-[5px]' : 'text-[6.2px]'} font-bold text-slate-800 truncate`}>
                    {hv.truong || 'Đại học'} {hv.chuyenNganh ? `• ${hv.chuyenNganh}` : ''}
                  </p>
                  {hv.thoiGian && (
                    <span className={`${isLg ? 'text-[10.5px]' : 'text-[5px]'} text-slate-400 shrink-0`}>
                      {hv.thoiGian}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Kỹ năng */}
          {kyNang.length > 0 && (
            <div>
              <p
                className={`${isLg ? 'text-xs pb-1 mb-1.5' : isSm ? 'text-[5.5px] pb-0.5 mb-0.5' : 'text-[7px] pb-0.5 mb-1'} font-extrabold uppercase border-b`}
                style={{ color: mauChuDao, borderColor: `${mauChuDao}40` }}
              >
                Kỹ năng chuyên môn
              </p>
              <div className="flex flex-wrap gap-1">
                {kyNang.slice(0, isLg ? 10 : 6).map((kn, i) => (
                  <span
                    key={i}
                    className={`${isLg ? 'px-2 py-0.5 text-[11px]' : isSm ? 'px-1 py-0 text-[4.5px]' : 'px-1.5 py-0.5 text-[5.5px]'} rounded bg-slate-100 text-slate-700 font-semibold truncate max-w-full`}
                  >
                    {typeof kn === 'string' ? kn : kn?.ten || ''}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Các thành phần tiện ích mở rộng */}
          {renderMiniWidgets()}
        </div>
      </div>
    );
  }

  // Bố cục 2 Cột (kiểu thẻ CV sắc nét với cột trái màu nhấn có ảnh đại diện + cột phải nội dung chính)
  return (
    <div
      className={`w-full aspect-[210/297] bg-white rounded-lg border border-slate-200/90 shadow-xs overflow-hidden grid grid-cols-12 select-none text-left ${className}`}
    >
      {/* CỘT TRÁI (5/12): ẢNH ĐẠI DIỆN + TÊN + LIÊN HỆ + MỤC TIÊU + KỸ NĂNG */}
      <div
        className={`col-span-5 text-white flex flex-col overflow-hidden ${isLg ? 'p-5 space-y-4' : isSm ? 'p-1.5 space-y-1.5' : 'p-2.5 space-y-2'}`}
        style={{ backgroundColor: mauChuDao }}
      >
        {/* Ảnh đại diện thật */}
        <div className="flex flex-col items-center text-center">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={hoTen}
              className={`${isLg ? 'w-24 h-24 border-[3px]' : isSm ? 'w-8 h-8 border' : 'w-14 h-14 border-2'} rounded-full object-cover border-white/90 shadow-xs`}
            />
          ) : (
            <div
              className={`${isLg ? 'w-20 h-20 text-2xl border-[3px]' : isSm ? 'w-7 h-7 text-[8px] border' : 'w-12 h-12 text-sm border-2'} rounded-full bg-white/20 border-white/70 text-white font-black flex items-center justify-center`}
            >
              {chuCaiDau}
            </div>
          )}

          <p className={`${isLg ? 'text-base mt-2.5' : isSm ? 'text-[6.5px] mt-1' : 'text-[8.5px] mt-1.5'} font-black leading-tight line-clamp-2`}>
            {hoTen}
          </p>
          <p className={`${isLg ? 'text-xs mt-0.5' : isSm ? 'text-[5px]' : 'text-[6.5px]'} text-white/85 font-medium truncate w-full`}>
            {viTri}
          </p>
        </div>

        {/* Liên hệ */}
        <div className={`border-t border-white/20 ${isLg ? 'pt-3 space-y-1.5 text-[11px]' : isSm ? 'pt-1 space-y-0.5 text-[4.5px]' : 'pt-1.5 space-y-0.5 text-[5.5px]'} text-white/90`}>
          {soDienThoai && (
            <p className="flex items-center gap-1 truncate">
              <Phone size={isLg ? 11 : 6} className="shrink-0 opacity-80" />
              <span className="truncate">{soDienThoai}</span>
            </p>
          )}
          {email && (
            <p className="flex items-center gap-1 truncate">
              <Mail size={isLg ? 11 : 6} className="shrink-0 opacity-80" />
              <span className="truncate">{email}</span>
            </p>
          )}
          {diaChi && (
            <p className="flex items-center gap-1 truncate">
              <MapPin size={isLg ? 11 : 6} className="shrink-0 opacity-80" />
              <span className="truncate">{diaChi}</span>
            </p>
          )}
          {website && isLg && (
            <p className="flex items-center gap-1 truncate">
              <Globe size={11} className="shrink-0 opacity-80" />
              <span className="truncate">{website}</span>
            </p>
          )}
        </div>

        {/* Giới thiệu bản thân */}
        {gioiThieu && (
          <div className={`border-t border-white/20 ${isLg ? 'pt-3' : 'pt-1.5'}`}>
            <p className={`${isLg ? 'text-xs mb-1' : isSm ? 'text-[5px] mb-0.5' : 'text-[6.5px] mb-0.5'} font-extrabold uppercase tracking-wide`}>
              Mục tiêu
            </p>
            <p className={`${isLg ? 'text-[11px] leading-relaxed line-clamp-5' : isSm ? 'text-[4.3px] leading-tight line-clamp-3' : 'text-[5.5px] leading-snug line-clamp-4'} text-white/85`}>
              {gioiThieu}
            </p>
          </div>
        )}

        {/* Kỹ năng */}
        {kyNang.length > 0 && (
          <div className={`border-t border-white/20 ${isLg ? 'pt-3' : 'pt-1.5'}`}>
            <p className={`${isLg ? 'text-xs mb-1.5' : isSm ? 'text-[5px] mb-0.5' : 'text-[6.5px] mb-1'} font-extrabold uppercase tracking-wide`}>
              Kỹ năng
            </p>
            <div className={isLg ? 'space-y-1.5' : 'space-y-1'}>
              {kyNang.slice(0, isLg ? 7 : 4).map((kn, i) => (
                <div key={i}>
                  <p className={`${isLg ? 'text-[11px]' : isSm ? 'text-[4.3px]' : 'text-[5.5px]'} text-white/95 font-semibold truncate`}>
                    {typeof kn === 'string' ? kn : kn?.ten || ''}
                  </p>
                  <div className={`w-full ${isLg ? 'h-1.5 mt-0.5' : 'h-0.5 mt-0.5'} bg-white/25 rounded-full overflow-hidden`}>
                    <div
                      className="h-full bg-white/90 rounded-full"
                      style={{ width: `${Math.min(100, 72 + ((i * 9) % 25))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* CỘT PHẢI (7/12): HỌC VẤN + KINH NGHIỆM + DỰ ÁN */}
      <div className={`col-span-7 bg-white flex flex-col overflow-hidden ${isLg ? 'p-5 space-y-4' : isSm ? 'p-1.5 space-y-1.5' : 'p-2.5 space-y-2'}`}>
        {/* Học vấn */}
        <div>
          <p
            className={`${isLg ? 'text-xs pb-1 mb-1.5' : isSm ? 'text-[5.5px] pb-0.5 mb-0.5' : 'text-[7px] pb-0.5 mb-1'} font-extrabold uppercase border-b`}
            style={{ color: mauChuDao, borderColor: `${mauChuDao}35` }}
          >
            Học vấn
          </p>
          {hocVan.length > 0 ? (
            <div className={isLg ? 'space-y-2' : 'space-y-1'}>
              {hocVan.slice(0, isLg ? 2 : 1).map((hv, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between gap-1">
                    <p className={`${isLg ? 'text-xs' : isSm ? 'text-[4.8px]' : 'text-[6.2px]'} font-bold text-slate-900 truncate`}>
                      {hv.truong || 'Trường Đại học'}
                    </p>
                    {hv.thoiGian && (
                      <span className={`${isLg ? 'text-[10.5px]' : 'text-[4.5px]'} text-slate-400 shrink-0`}>
                        {hv.thoiGian}
                      </span>
                    )}
                  </div>
                  {hv.chuyenNganh && (
                    <p className={`${isLg ? 'text-[11px]' : isSm ? 'text-[4.3px]' : 'text-[5.5px]'} text-slate-600 truncate`}>
                      {hv.chuyenNganh}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-1">
              <div className="h-1.5 w-3/4 rounded bg-slate-100" />
              <div className="h-1 w-1/2 rounded bg-slate-100" />
            </div>
          )}
        </div>

        {/* Kinh nghiệm làm việc */}
        <div>
          <p
            className={`${isLg ? 'text-xs pb-1 mb-1.5' : isSm ? 'text-[5.5px] pb-0.5 mb-0.5' : 'text-[7px] pb-0.5 mb-1'} font-extrabold uppercase border-b`}
            style={{ color: mauChuDao, borderColor: `${mauChuDao}35` }}
          >
            Kinh nghiệm làm việc
          </p>
          {kinhNghiem.length > 0 ? (
            <div className={isLg ? 'space-y-3' : 'space-y-1.5'}>
              {kinhNghiem.slice(0, isLg ? 3 : 2).map((kn, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between gap-1">
                    <p className={`${isLg ? 'text-xs' : isSm ? 'text-[5px]' : 'text-[6.2px]'} font-bold text-slate-900 truncate`}>
                      {kn.viTri || 'Chuyên viên'}
                    </p>
                    {kn.thoiGian && (
                      <span className={`${isLg ? 'text-[10.5px]' : 'text-[4.5px]'} text-slate-400 shrink-0`}>
                        {kn.thoiGian}
                      </span>
                    )}
                  </div>
                  {kn.congTy && (
                    <p className={`${isLg ? 'text-[11px]' : isSm ? 'text-[4.3px]' : 'text-[5.5px]'} font-semibold text-slate-500 truncate`}>
                      {kn.congTy}
                    </p>
                  )}
                  {kn.moTa && (
                    <p className={`${isLg ? 'text-[11px] leading-relaxed line-clamp-3 mt-0.5' : isSm ? 'text-[4.2px] leading-tight line-clamp-2' : 'text-[5.2px] leading-snug line-clamp-3'} text-slate-600 whitespace-pre-line`}>
                      {stripHtml(kn.moTa)}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-1">
              <div className="h-1.5 w-4/5 rounded bg-slate-100" />
              <div className="h-1 w-full rounded bg-slate-100" />
              <div className="h-1 w-2/3 rounded bg-slate-100" />
            </div>
          )}
        </div>

        {/* Dự án nổi bật (nếu có) */}
        {duAn.length > 0 && (
          <div>
            <p
              className={`${isLg ? 'text-xs pb-1 mb-1.5' : isSm ? 'text-[5.5px] pb-0.5 mb-0.5' : 'text-[7px] pb-0.5 mb-1'} font-extrabold uppercase border-b`}
              style={{ color: mauChuDao, borderColor: `${mauChuDao}35` }}
            >
              Dự án nổi bật
            </p>
            {duAn.slice(0, isLg ? 2 : 1).map((da, i) => (
              <div key={i}>
                <p className={`${isLg ? 'text-xs' : isSm ? 'text-[4.8px]' : 'text-[6px]'} font-bold text-slate-900 truncate`}>
                  {da.tenDuAn}
                </p>
                {da.moTa && (
                  <p className={`${isLg ? 'text-[11px] line-clamp-2' : 'text-[5px] line-clamp-2'} text-slate-500`}>
                    {stripHtml(da.moTa)}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Các thành phần tiện ích mở rộng */}
        {renderMiniWidgets()}
      </div>
    </div>
  );
};

interface ModalThamQuanCVProps {
  cvItem: TopCVNoiBatItem | null;
  onClose: () => void;
  onApDungBoCuc?: (cvItem: TopCVNoiBatItem) => void;
}

/**
 * Hộp thoại Tham Quan CV Đánh Giá Cao ở kích thước lớn rõ nét + nút Áp dụng bố cục
 */
export const ModalThamQuanCV: React.FC<ModalThamQuanCVProps> = ({
  cvItem,
  onClose,
  onApDungBoCuc,
}) => {
  if (!cvItem) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-white">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-extrabold">
                <Star size={12} className="fill-amber-400 text-amber-400" />
                {cvItem.diem_trung_binh > 0 ? cvItem.diem_trung_binh.toFixed(1) : '5.0'} ({cvItem.so_luot_danh_gia} đánh giá)
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                <Eye size={13} />
                Chế độ tham quan CV nổi bật
              </span>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 truncate mt-1">
              {cvItem.tieu_de_cv} — {cvItem.tac_gia || 'Thành viên CVify'}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onApDungBoCuc && (
              <button
                type="button"
                onClick={() => {
                  onApDungBoCuc(cvItem);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1a91f0] hover:bg-[#016fd0] text-white text-xs font-bold transition cursor-pointer shadow-xs"
              >
                <span>Dùng bố cục CV này</span>
                <ArrowRight size={14} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Đóng"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-100 p-5 sm:p-8 flex justify-center">
          <div className="w-full max-w-[580px]">
            <CVMiniPreview
              noiDung={cvItem.noi_dung_cv}
              dinhDang={cvItem.dinh_dang_cv}
              tieuDeFallback={cvItem.tieu_de_cv}
              size="lg"
              className="shadow-xl"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CVMiniPreview;
