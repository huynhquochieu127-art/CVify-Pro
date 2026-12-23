import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Printer,
  Mail,
  Phone,
  MapPin,
  Globe,
  User,
  AlertTriangle,
  Check,
  Award,
  ArrowRight,
  Star,
} from 'lucide-react';
import {
  useKhoLuuTruCV,
  BAN_DICH_NGON_NGU,
  DANH_SACH_HINH_NEN,
} from '../../store/khoLuuTruCV';
import type { KhoiTuyChinhItem } from '../../types/cv';

interface ModalXemTruocCVProps {
  isOpen: boolean;
  onClose: () => void;
}

class PreviewErrorBoundary extends Component<
  { children: ReactNode; onClose: () => void },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode; onClose: () => void }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Lỗi hiển thị dữ liệu CV' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Lỗi khi kết xuất bản xem trước CV:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-md my-12 p-6 bg-white border border-slate-200 rounded-xl text-center space-y-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto">
            <AlertTriangle size={20} strokeWidth={1.75} />
          </div>
          <h3 className="text-sm font-semibold text-slate-900">
            Không thể hiển thị đầy đủ bản xem trước
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Một số dữ liệu nhập từ tệp ngoài có định dạng chưa chuẩn ({this.state.message}). Bạn vẫn có thể tiếp tục chỉnh sửa bình thường trên trang thiết kế.
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, message: '' });
              this.props.onClose();
            }}
            className="px-4 py-2 rounded-lg bg-[#1B499F] hover:bg-[#14387C] text-white text-xs font-semibold transition cursor-pointer"
          >
            Quay lại chỉnh sửa
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function chuanHoaCongNghe(raw: unknown): string {
  if (Array.isArray(raw)) {
    return raw
      .map((item) => (typeof item === 'string' ? item.trim() : String(item ?? '').trim()))
      .filter(Boolean)
      .join(', ');
  }
  if (typeof raw === 'string') {
    return raw.trim();
  }
  return '';
}

function layTenKyNang(item: unknown): string {
  if (typeof item === 'string') return item.trim();
  if (item && typeof item === 'object' && 'ten' in item) {
    return String((item as { ten?: unknown }).ten ?? '').trim();
  }
  return '';
}

function renderQrImageUrl(url: string): string {
  const safeUrl = (url || 'https://github.com').trim();
  return `https://api.qrserver.com/v1/create-qr-code/?size=110x110&margin=4&data=${encodeURIComponent(
    safeUrl
  )}`;
}

export const ModalXemTruocCV: React.FC<ModalXemTruocCVProps> = ({
  isOpen,
  onClose,
}) => {
  const { cv } = useKhoLuuTruCV();

  if (!isOpen) return null;

  const dinhDang = cv?.dinhDang || ({} as typeof cv.dinhDang);
  const thongTinCaNhan = cv?.thongTinCaNhan || ({} as typeof cv.thongTinCaNhan);
  const gioiThieu = typeof cv?.gioiThieu === 'string' ? cv.gioiThieu : '';
  const kinhNghiem = Array.isArray(cv?.kinhNghiem) ? cv.kinhNghiem : [];
  const hocVan = Array.isArray(cv?.hocVan) ? cv.hocVan : [];
  const kyNang = Array.isArray(cv?.kyNang) ? cv.kyNang : [];
  const duAn = Array.isArray(cv?.duAn) ? cv.duAn : [];
  const chungChi = Array.isArray(cv?.chungChi) ? cv.chungChi : [];
  const khoiTuyChinh = Array.isArray(cv?.khoiTuyChinh) ? cv.khoiTuyChinh : [];
  const anHienKhoi = cv?.anHienKhoi || {};
  const thuTuKhoi = Array.isArray(cv?.thuTuKhoi) ? cv.thuTuKhoi : [];
  const boCuc = cv?.boCuc;

  const ngonNgu = dinhDang.ngonNgu || 'vi';
  const banDich = BAN_DICH_NGON_NGU[ngonNgu] || BAN_DICH_NGON_NGU['vi'];
  const mau = dinhDang.mauChuDao || '#1B499F';
  const hinhNenConfig =
    DANH_SACH_HINH_NEN.find((bg) => bg.id === (dinhDang.hinhNen || 'trang-tron')) ||
    DANH_SACH_HINH_NEN[0];

  const layTieuDe = (id: string, macDinh: string) =>
    dinhDang.tieuDeKhoi?.[id] || banDich?.tieuDeKhoi?.[id] || macDinh;

  const danhSachCot =
    Array.isArray(boCuc?.danhSachCot) && boCuc.danhSachCot.length > 0
      ? boCuc.danhSachCot
      : boCuc?.cheDo === '1-cot'
      ? [{ id: 'cot-1', ten: 'Cột chính', doRong: 100, khoiIds: thuTuKhoi }]
      : [
          {
            id: 'cot-trai',
            ten: 'Cột 1',
            doRong: 35,
            khoiIds: Array.isArray(boCuc?.cotTrai) ? boCuc.cotTrai : ['hoc-van', 'ky-nang'],
          },
          {
            id: 'cot-phai',
            ten: 'Cột 2',
            doRong: 65,
            khoiIds: Array.isArray(boCuc?.cotPhai) ? boCuc.cotPhai : ['gioi-thieu', 'kinh-nghiem'],
          },
        ];

  const laNhieuCot = boCuc?.cheDo !== '1-cot' && danhSachCot.length > 1;

  const renderTieuDeMuc = (title: string) => (
    <h3
      className="text-[11px] font-bold uppercase tracking-wider pb-1.5 mb-2.5 border-b"
      style={{ color: mau, borderColor: `${mau}35` }}
    >
      {title}
    </h3>
  );

  const renderRichText = (raw: unknown, extraClass = '') => {
    if (typeof raw !== 'string' || !raw.trim()) return null;
    const hasHtml = /<[a-z][\s\S]*>/i.test(raw);
    if (!hasHtml) {
      return (
        <p className={`text-slate-700 whitespace-pre-line ${extraClass}`}>
          {raw}
        </p>
      );
    }

    let safeHtml = raw.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
    if (/<li[\s>]/i.test(safeHtml) && !/<(ul|ol)[\s>]/i.test(safeHtml)) {
      safeHtml = `<ul>${safeHtml}</ul>`;
    }

    return (
      <div
        className={`text-slate-700 leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-1 [&_li]:my-0.5 [&_p]:my-1 ${extraClass}`}
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      />
    );
  };

  const renderWidgetReadOnly = (custom: KhoiTuyChinhItem) => {
    const loai = custom.loaiWidget || 'van-ban';
    const dw = custom.duLieuWidget || {};

    if (loai === 'khoang-nghi-a4') {
      const h = dw.khoangNghi?.chieuCao ?? 20;
      return (
        <div
          key={custom.id}
          style={{ height: `${h}px` }}
          className="flex items-center w-full"
        >
          {dw.khoangNghi?.hienDuongKe && (
            <div className="w-full border-t border-slate-300" />
          )}
        </div>
      );
    }

    const renderBodyWidget = () => {
      switch (loai) {
        case 'chi-so-kpi': {
          const items = Array.isArray(dw.kpis) ? dw.kpis : [];
          if (items.length === 0) return null;
          const cols = dw.soCotKpi || 3;
          const gridCls =
            cols === 2 ? 'grid-cols-2' : cols === 4 ? 'grid-cols-4' : 'grid-cols-3';
          return (
            <div className={`grid ${gridCls} gap-2`}>
              {items.map((kpi) => (
                <div
                  key={kpi.id}
                  className="p-2.5 rounded-md border border-slate-200 bg-slate-50/60 text-center"
                >
                  <p className="text-sm font-bold leading-tight" style={{ color: mau }}>
                    {kpi.conSo}
                  </p>
                  <p className="text-[10px] text-slate-600 mt-0.5">{kpi.nhan}</p>
                </div>
              ))}
            </div>
          );
        }

        case 'thanh-muc-do': {
          const items = Array.isArray(dw.mucDos) ? dw.mucDos : [];
          const kieu = dw.kieuHienThiMucDo || 'thanh';
          return (
            <div className="space-y-2">
              {items.map((m) => {
                const cap = Math.max(1, Math.min(5, Number(m.capDo) || 3));
                return (
                  <div key={m.id} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-800">{m.ten}</span>
                      {m.ghiChu && <span className="text-[10px] text-slate-500">{m.ghiChu}</span>}
                    </div>
                    {kieu === 'thanh' && (
                      <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${(cap / 5) * 100}%`, backgroundColor: mau }}
                        />
                      </div>
                    )}
                    {kieu === 'cham' && (
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((d) => (
                          <span
                            key={d}
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: d <= cap ? mau : '#E2E8F0' }}
                          />
                        ))}
                      </div>
                    )}
                    {kieu === 'sao' && (
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            size={12}
                            style={s <= cap ? { color: mau, fill: mau } : { color: '#CBD5E1' }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        }

        case 'nhan-tu-khoa': {
          const items = Array.isArray(dw.nhanTags) ? dw.nhanTags : [];
          return (
            <div className="flex flex-wrap gap-1.5">
              {items.map((t) => (
                <span
                  key={t.id}
                  className="px-2.5 py-0.5 rounded border text-xs font-medium bg-slate-50 text-slate-800 border-slate-200"
                >
                  {t.ten}
                </span>
              ))}
            </div>
          );
        }

        case 'danh-sach-icon': {
          const items = Array.isArray(dw.danhSachIcons) ? dw.danhSachIcons : [];
          const kieu = dw.kieuBulletIcon || 'check';
          const IconComp =
            kieu === 'award'
              ? Award
              : kieu === 'arrow'
              ? ArrowRight
              : kieu === 'star'
              ? Star
              : Check;
          return (
            <ul className="space-y-1.5">
              {items.map((it) => (
                <li key={it.id} className="flex items-start gap-2 text-xs text-slate-700">
                  <IconComp size={12} className="shrink-0 mt-0.5" style={{ color: mau }} />
                  <span>{it.noiDung}</span>
                </li>
              ))}
            </ul>
          );
        }

        case 'dong-thoi-gian': {
          const items = Array.isArray(dw.mocThoiGians) ? dw.mocThoiGians : [];
          return (
            <div className="space-y-2.5 border-l pl-3.5" style={{ borderColor: `${mau}50` }}>
              {items.map((m) => (
                <div key={m.id} className="relative">
                  <span
                    className="w-2 h-2 rounded-full absolute -left-[18.5px] top-1.5"
                    style={{ backgroundColor: mau }}
                  />
                  <p className="text-[10px] font-semibold" style={{ color: mau }}>
                    {m.moc}
                  </p>
                  <p className="text-xs font-semibold text-slate-900">{m.tieuDe}</p>
                  {m.moTa && <p className="text-[11px] text-slate-600">{m.moTa}</p>}
                </div>
              ))}
            </div>
          );
        }

        case 'hop-diem-nhan': {
          const hd = dw.hopDiemNhan;
          if (!hd?.noiDung) return null;
          return (
            <div
              className="pl-3 py-2 pr-3 border-l-2 bg-slate-50/70 rounded-r-md"
              style={{ borderColor: mau }}
            >
              {hd.nhanPhu && (
                <p className="text-[10px] font-bold uppercase tracking-wider mb-0.5" style={{ color: mau }}>
                  {hd.nhanPhu}
                </p>
              )}
              <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                {hd.noiDung}
              </p>
            </div>
          );
        }

        case 'nguoi-tham-chieu': {
          const items = Array.isArray(dw.thamChieus) ? dw.thamChieus : [];
          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {items.map((r) => (
                <div key={r.id} className="p-2.5 rounded-md border border-slate-200 bg-white">
                  <p className="text-xs font-bold text-slate-900">{r.hoTen}</p>
                  <p className="text-[11px]" style={{ color: mau }}>
                    {r.chucVuCongTy}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{r.lienHe}</p>
                </div>
              ))}
            </div>
          );
        }

        case 'ma-qr-portfolio': {
          const qr = dw.maQr;
          if (!qr) return null;
          return (
            <div className="flex items-center gap-3 p-2.5 rounded-md border border-slate-200 bg-slate-50/60">
              <img
                src={renderQrImageUrl(qr.url)}
                alt={qr.tieuDe || 'QR Portfolio'}
                className="w-16 h-16 rounded border border-slate-200 bg-white p-0.5 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900">{qr.tieuDe}</p>
                {qr.ghiChu && <p className="text-[11px] text-slate-600 mt-0.5">{qr.ghiChu}</p>}
                {qr.url && (
                  <p className="text-[10.5px] font-medium truncate mt-0.5" style={{ color: mau }}>
                    {qr.url}
                  </p>
                )}
              </div>
            </div>
          );
        }

        case 'thong-tin-ung-tuyen': {
          const items = Array.isArray(dw.thongTinUngTuyens) ? dw.thongTinUngTuyens : [];
          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {items.map((it) => (
                <div key={it.id} className="text-xs flex items-baseline gap-1.5">
                  <span className="text-slate-500">{it.nhan}:</span>
                  <span className="font-semibold text-slate-900">{it.giaTri}</span>
                </div>
              ))}
            </div>
          );
        }

        case 'chu-ky-cam-ket': {
          const ck = dw.chuKy;
          if (!ck) return null;
          return (
            <div className="space-y-2.5">
              {ck.loiCamKet && (
                <p className="text-[11px] italic text-slate-600 leading-relaxed">{ck.loiCamKet}</p>
              )}
              <div className="flex flex-col items-end pt-1">
                {ck.diaDiemNgay && (
                  <p className="text-[11px] text-slate-500">{ck.diaDiemNgay}</p>
                )}
                {ck.anhChuKy ? (
                  <img
                    src={ck.anhChuKy}
                    alt="Chữ ký"
                    className="h-12 object-contain my-1"
                  />
                ) : (
                  <p
                    className="text-xl italic my-1"
                    style={{ color: mau, fontFamily: 'Georgia, serif' }}
                  >
                    {ck.hoTenKy}
                  </p>
                )}
                {ck.hoTenKy && (
                  <p className="text-xs font-bold text-slate-900">{ck.hoTenKy}</p>
                )}
              </div>
            </div>
          );
        }

        default:
          return (
            <>
              {custom.noiDung && renderRichText(custom.noiDung)}
              {Array.isArray(custom.danhSachCotCon) && custom.danhSachCotCon.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                  {custom.danhSachCotCon.map((cotCon) => (
                    <div key={cotCon.id}>
                      {cotCon.tieuDeCot && (
                        <h4 className="font-bold text-slate-900">{cotCon.tieuDeCot}</h4>
                      )}
                      {cotCon.noiDung && renderRichText(cotCon.noiDung)}
                    </div>
                  ))}
                </div>
              )}
            </>
          );
      }
    };

    return (
      <section key={custom.id} className="mb-5">
        {renderTieuDeMuc(custom.tieuDe || 'Mục tùy chỉnh')}
        {renderBodyWidget()}
      </section>
    );
  };

  const renderKhoiReadOnly = (khoiId: string) => {
    if (anHienKhoi[khoiId] === false) return null;

    switch (khoiId) {
      case 'gioi-thieu':
        if (!gioiThieu.trim()) return null;
        return (
          <section key="gioi-thieu" className="mb-5">
            {renderTieuDeMuc(layTieuDe('gioi-thieu', 'Mục tiêu nghề nghiệp'))}
            {renderRichText(gioiThieu)}
          </section>
        );

      case 'hoc-van':
        if (hocVan.length === 0) return null;
        return (
          <section key="hoc-van" className="mb-5">
            {renderTieuDeMuc(layTieuDe('hoc-van', 'Học vấn & Bằng cấp'))}
            <div className="space-y-3">
              {hocVan.map((hv, idx) => (
                <div key={hv?.id || `hv-${idx}`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-bold text-slate-900">
                      {hv?.chuyenNganh || hv?.truong}
                    </h4>
                    {hv?.thoiGian && (
                      <span className="text-[11px] text-slate-500 shrink-0">{hv.thoiGian}</span>
                    )}
                  </div>
                  {hv?.truong && hv?.chuyenNganh && (
                    <p className="font-medium" style={{ color: mau }}>
                      {hv.truong}
                    </p>
                  )}
                  {(hv?.diemSo || hv?.gpa) && (
                    <p className="text-xs text-slate-600 mt-0.5">{hv.diemSo || hv.gpa}</p>
                  )}
                  {hv?.thanhTich && renderRichText(hv.thanhTich, 'text-slate-600 mt-1')}
                </div>
              ))}
            </div>
          </section>
        );

      case 'kinh-nghiem':
        if (kinhNghiem.length === 0) return null;
        return (
          <section key="kinh-nghiem" className="mb-5">
            {renderTieuDeMuc(layTieuDe('kinh-nghiem', 'Kinh nghiệm làm việc'))}
            <div className="space-y-3.5">
              {kinhNghiem.map((kn, idx) => (
                <div key={kn?.id || `kn-${idx}`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-bold text-slate-900">{kn?.viTri}</h4>
                    {kn?.thoiGian && (
                      <span className="text-[11px] text-slate-500 shrink-0">{kn.thoiGian}</span>
                    )}
                  </div>
                  {kn?.congTy && (
                    <p className="font-semibold text-xs mb-1" style={{ color: mau }}>
                      {kn.congTy}
                    </p>
                  )}
                  {kn?.moTa && renderRichText(kn.moTa)}
                </div>
              ))}
            </div>
          </section>
        );

      case 'ky-nang':
        if (kyNang.length === 0) return null;
        return (
          <section key="ky-nang" className="mb-5">
            {renderTieuDeMuc(layTieuDe('ky-nang', 'Kỹ năng chuyên môn'))}
            <div className="flex flex-wrap gap-1.5">
              {kyNang.map((kn, idx) => {
                const label = layTenKyNang(kn);
                if (!label) return null;
                const key =
                  kn && typeof kn === 'object' && 'id' in kn
                    ? String((kn as { id?: unknown }).id || idx)
                    : `skill-${idx}`;
                return (
                  <span
                    key={key}
                    className="px-2.5 py-0.5 rounded text-xs font-medium bg-slate-50 text-slate-800 border border-slate-200"
                  >
                    {label}
                  </span>
                );
              })}
            </div>
          </section>
        );

      case 'du-an':
        if (duAn.length === 0) return null;
        return (
          <section key="du-an" className="mb-5">
            {renderTieuDeMuc(layTieuDe('du-an', 'Dự án nổi bật'))}
            <div className="space-y-3">
              {duAn.map((da, idx) => {
                const techText = chuanHoaCongNghe(da?.congNghe);
                const subLine = [da?.vaiTro, techText].filter(Boolean).join(' • ');
                return (
                  <div key={da?.id || `da-${idx}`}>
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="font-bold text-slate-900">{da?.ten}</h4>
                      {da?.thoiGian && (
                        <span className="text-[11px] text-slate-500 shrink-0">{da.thoiGian}</span>
                      )}
                    </div>
                    {subLine && (
                      <p className="text-xs font-medium mb-1" style={{ color: mau }}>
                        {subLine}
                      </p>
                    )}
                    {da?.moTa && renderRichText(da.moTa)}
                  </div>
                );
              })}
            </div>
          </section>
        );

      case 'chung-chi':
        if (chungChi.length === 0) return null;
        return (
          <section key="chung-chi" className="mb-5">
            {renderTieuDeMuc(layTieuDe('chung-chi', 'Chứng chỉ & Giải thưởng'))}
            <div className="space-y-2">
              {chungChi.map((cc, idx) => (
                <div
                  key={cc?.id || `cc-${idx}`}
                  className="flex items-baseline justify-between gap-2"
                >
                  <div>
                    <span className="font-semibold text-slate-900">{cc?.ten}</span>
                    {cc?.toChuc && <span className="text-slate-600"> — {cc.toChuc}</span>}
                  </div>
                  {cc?.nam && (
                    <span className="text-[11px] text-slate-500 shrink-0">{cc.nam}</span>
                  )}
                </div>
              ))}
            </div>
          </section>
        );

      default: {
        const custom = khoiTuyChinh.find((k) => k?.id === khoiId);
        if (!custom) return null;
        return renderWidgetReadOnly(custom);
      }
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] bg-slate-950/45 flex items-center justify-center p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#F1F0EC] rounded-2xl max-w-4xl w-full max-h-[94vh] border border-slate-200 shadow-[0_14px_40px_rgba(15,23,42,0.14)] flex flex-col overflow-hidden">
        {/* Header phẳng tối giản */}
        <div className="bg-white px-5 h-13 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <h2 className="text-sm font-semibold text-slate-900 truncate">
              Xem trước bản in
            </h2>
            <span className="hidden sm:inline-block text-[11px] text-slate-500 border border-slate-200 bg-slate-50 px-2 py-0.5 rounded">
              Khổ giấy A4 (210 × 297 mm)
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                setTimeout(() => window.print(), 150);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1B499F] hover:bg-[#14387C] text-white text-xs font-medium transition-colors cursor-pointer"
            >
              <Printer size={14} strokeWidth={1.75} />
              <span>Tải PDF / In</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              title="Đóng xem trước"
            >
              <X size={17} strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Vùng hiển thị tờ giấy A4 thực tế */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8">
          <PreviewErrorBoundary onClose={onClose}>
            <div
              style={{
                fontFamily: dinhDang.fontChu || 'Inter, sans-serif',
                fontSize: dinhDang.coChu
                  ? String(dinhDang.coChu).endsWith('px')
                    ? dinhDang.coChu
                    : `${dinhDang.coChu}px`
                  : '14px',
                lineHeight: dinhDang.khoangCachDong || 1.45,
              }}
              className={`mx-auto w-full max-w-[794px] min-h-[1060px] h-auto p-8 sm:p-11 ${hinhNenConfig.canvasClass} border border-slate-300/80 shadow-[0_2px_10px_rgba(15,23,42,0.06)] text-[#1e2532] flex flex-col justify-between`}
            >
              <div>
                {/* Header Thông tin cá nhân */}
                <div
                  className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pb-5 mb-6 border-b-2"
                  style={{ borderColor: mau }}
                >
                  {thongTinCaNhan.avatarUrl ? (
                    <img
                      src={thongTinCaNhan.avatarUrl}
                      alt={thongTinCaNhan.hoTen || 'Ảnh đại diện'}
                      className="w-22 h-22 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-22 h-22 rounded-lg bg-slate-100 border border-slate-200 text-slate-400 flex items-center justify-center shrink-0">
                      <User size={34} strokeWidth={1.5} />
                    </div>
                  )}

                  <div className="flex-1 text-center sm:text-left min-w-0">
                    <h1
                      className="text-2xl sm:text-[26px] font-bold tracking-tight uppercase leading-tight"
                      style={{ color: mau }}
                    >
                      {thongTinCaNhan.hoTen || 'HỌ VÀ TÊN'}
                    </h1>
                    {thongTinCaNhan.viTriUngTuyen && (
                      <p className="text-sm font-medium text-slate-700 mt-1">
                        {thongTinCaNhan.viTriUngTuyen}
                      </p>
                    )}

                    <div className="flex flex-wrap justify-center sm:justify-start gap-x-4 gap-y-1.5 mt-3 text-xs text-slate-600">
                      {thongTinCaNhan.email && (
                        <span className="inline-flex items-center gap-1.5">
                          <Mail size={12} style={{ color: mau }} />
                          {thongTinCaNhan.email}
                        </span>
                      )}
                      {thongTinCaNhan.soDienThoai && (
                        <span className="inline-flex items-center gap-1.5">
                          <Phone size={12} style={{ color: mau }} />
                          {thongTinCaNhan.soDienThoai}
                        </span>
                      )}
                      {thongTinCaNhan.diaChi && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={12} style={{ color: mau }} />
                          {thongTinCaNhan.diaChi}
                        </span>
                      )}
                      {thongTinCaNhan.website && (
                        <span className="inline-flex items-center gap-1.5">
                          <Globe size={12} style={{ color: mau }} />
                          {thongTinCaNhan.website}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Nội dung CV theo đúng bố cục cột */}
                {laNhieuCot ? (
                  <div className="flex flex-col sm:flex-row gap-6 items-start">
                    {danhSachCot.map((cot) => (
                      <div
                        key={cot.id}
                        style={{ width: `${cot.doRong}%` }}
                        className="w-full sm:w-auto min-w-0"
                      >
                        {(cot.khoiIds || []).map((kId) => renderKhoiReadOnly(kId))}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div>{thuTuKhoi.map((kId) => renderKhoiReadOnly(kId))}</div>
                )}
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-4 mt-8 border-t border-slate-200">
                <span>{banDich?.nhanFooter?.banQuyen || 'CVify Pro'}</span>
                <span>{banDich?.nhanFooter?.trang ? banDich.nhanFooter.trang(1, 1) : 'Trang 1 / 1'}</span>
              </div>
            </div>
          </PreviewErrorBoundary>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ModalXemTruocCV;
