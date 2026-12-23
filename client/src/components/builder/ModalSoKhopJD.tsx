import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Target,
  CheckCircle2,
  Plus,
  ArrowRight,
  Copy,
  Check,
  FileSearch,
  Loader2,
  MessageSquareText,
  ChevronDown,
  RotateCw,
  AlertTriangle,
} from 'lucide-react';
import { useKhoLuuTruCV } from '../../store';
import {
  phanTichSoKhopCVVoiJD,
  type KetQuaSoKhopJD,
  type CauHoiPhongVan,
} from '../../utils/boSoKhopJD';

interface ModalSoKhopJDProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabKetQua = 'so-khop' | 'phong-van';
type NhomLocCauHoi = 'tat-ca' | CauHoiPhongVan['nhom'];

const CAC_BUOC_PHAN_TICH = [
  { moc: 0, nhan: 'Đọc và chuẩn hóa nội dung tin tuyển dụng' },
  { moc: 26, nhan: 'Trích xuất chức danh và yêu cầu kỹ năng' },
  { moc: 56, nhan: 'Đối chiếu độ tương thích ATS với CV' },
  { moc: 82, nhan: 'Tổng hợp bộ câu hỏi phỏng vấn dự kiến' },
];

const BO_LOC_NHOM_CAU_HOI: Array<{ id: NhomLocCauHoi; nhan: string }> = [
  { id: 'tat-ca', nhan: 'Tất cả' },
  { id: 'vi-tri', nhan: 'Vị trí' },
  { id: 'chuyen-mon', nhan: 'Chuyên môn' },
  { id: 'ky-nang-thieu', nhan: 'Kỹ năng thiếu' },
  { id: 'tinh-huong', nhan: 'Tình huống' },
];

export const ModalSoKhopJD: React.FC<ModalSoKhopJDProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;
  return <NoiDungModalSoKhopJD onClose={onClose} />;
};

const NoiDungModalSoKhopJD: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { cv, themKyNang, capNhatThongTinCaNhan } = useKhoLuuTruCV();

  const [vanBanJD, setVanBanJD] = useState('');
  const [vanBanJDDaDoc, setVanBanJDDaDoc] = useState('');
  const [dangDocJD, setDangDocJD] = useState(false);
  const [tienTrinhDoc, setTienTrinhDoc] = useState(0);
  const [tabKetQua, setTabKetQua] = useState<TabKetQua>('so-khop');
  const [locNhomCauHoi, setLocNhomCauHoi] = useState<NhomLocCauHoi>('tat-ca');
  const [cauHoiDangMo, setCauHoiDangMo] = useState<Record<string, boolean>>({});
  const [ghiChuTraLoi, setGhiChuTraLoi] = useState<Record<string, string>>({});

  const [thongBaoThanhCong, setThongBaoThanhCong] = useState<string | null>(null);
  const [daCopy, setDaCopy] = useState(false);
  const [daCopyCauHoi, setDaCopyCauHoi] = useState(false);

  const timerRef = useRef<number | null>(null);

  const dungTienTrinh = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => dungTienTrinh();
  }, []);

  const ketQuaSoKhop: KetQuaSoKhopJD | null = useMemo(() => {
    if (!vanBanJDDaDoc.trim()) return null;
    return phanTichSoKhopCVVoiJD(cv, vanBanJDDaDoc);
  }, [cv, vanBanJDDaDoc]);

  const danhSachCauHoiLoc = useMemo(() => {
    if (!ketQuaSoKhop) return [];
    if (locNhomCauHoi === 'tat-ca') return ketQuaSoKhop.cauHoiPhongVan;
    return ketQuaSoKhop.cauHoiPhongVan.filter((q) => q.nhom === locNhomCauHoi);
  }, [ketQuaSoKhop, locNhomCauHoi]);

  const coThayDoiChuaDoc = Boolean(
    vanBanJDDaDoc.trim() && vanBanJD.trim() !== vanBanJDDaDoc.trim()
  );

  const handleBatDauDocJD = () => {
    const noiDungSach = vanBanJD.trim();
    if (!noiDungSach || dangDocJD) return;

    dungTienTrinh();
    setDangDocJD(true);
    setTienTrinhDoc(6);
    setTabKetQua('so-khop');
    setLocNhomCauHoi('tat-ca');

    let tienDo = 6;
    timerRef.current = window.setInterval(() => {
      tienDo = Math.min(100, tienDo + (tienDo < 50 ? 12 : 9));
      setTienTrinhDoc(tienDo);

      if (tienDo >= 100) {
        dungTienTrinh();
        window.setTimeout(() => {
          setVanBanJDDaDoc(noiDungSach);
          setDangDocJD(false);
          // Mở sẵn câu đầu tiên ở form câu hỏi phỏng vấn
          const kq = phanTichSoKhopCVVoiJD(cv, noiDungSach);
          if (kq.cauHoiPhongVan.length > 0) {
            setCauHoiDangMo({ [kq.cauHoiPhongVan[0].id]: true });
          }
        }, 160);
      }
    }, 65);
  };

  const handleHuyDocJD = () => {
    dungTienTrinh();
    setDangDocJD(false);
    setTienTrinhDoc(0);
  };

  const handleXoaJD = () => {
    dungTienTrinh();
    setVanBanJD('');
    setVanBanJDDaDoc('');
    setDangDocJD(false);
    setTienTrinhDoc(0);
    setLocNhomCauHoi('tat-ca');
  };

  const handleThem1KyNang = (tenKyNang: string) => {
    themKyNang(tenKyNang, 'Thành thạo');
    setThongBaoThanhCong(`Đã thêm "${tenKyNang}" vào CV`);
    setTimeout(() => setThongBaoThanhCong(null), 2200);
  };

  const handleThemTatCaKyNang = (danhSach: string[]) => {
    danhSach.forEach((kn) => themKyNang(kn, 'Thành thạo'));
    setThongBaoThanhCong(`Đã thêm ${danhSach.length} kỹ năng vào CV`);
    setTimeout(() => setThongBaoThanhCong(null), 2500);
  };

  const handleDoiViTriCV = (viTriMoi: string) => {
    capNhatThongTinCaNhan({ viTriUngTuyen: viTriMoi });
    setThongBaoThanhCong(`Đã cập nhật vị trí thành "${viTriMoi}"`);
    setTimeout(() => setThongBaoThanhCong(null), 2200);
  };

  const handleSaoChepBaoCao = () => {
    if (!ketQuaSoKhop) return;
    const cauHoiText = ketQuaSoKhop.cauHoiPhongVan
      .map(
        (q, idx) =>
          `${idx + 1}. [${q.nhanNhom}] ${q.cauHoi}\n   Gợi ý: ${q.goiYTraLoi}`
      )
      .join('\n');

    const baoCao = `KẾT QUẢ SO KHỚP CV VỚI TIN TUYỂN DỤNG
- Điểm phù hợp: ${ketQuaSoKhop.tongDiem}% (${ketQuaSoKhop.xepLoai.nhan})
- Vị trí: CV (${ketQuaSoKhop.chiTiet.viTri.viTriCV}) | JD (${ketQuaSoKhop.chiTiet.viTri.viTriJD})
- Kỹ năng khớp (${ketQuaSoKhop.chiTiet.kyNang.kyNangKhop.length}): ${ketQuaSoKhop.chiTiet.kyNang.kyNangKhop.join(', ')}
- Kỹ năng thiếu (${ketQuaSoKhop.chiTiet.kyNang.kyNangThieu.length}): ${ketQuaSoKhop.chiTiet.kyNang.kyNangThieu.join(', ')}

CÂU HỎI PHỎNG VẤN DỰ KIẾN:
${cauHoiText}`;

    navigator.clipboard.writeText(baoCao);
    setDaCopy(true);
    setTimeout(() => setDaCopy(false), 1800);
  };

  const handleSaoChepCauHoi = () => {
    if (!ketQuaSoKhop) return;
    const noiDung = ketQuaSoKhop.cauHoiPhongVan
      .map((q, idx) => {
        const nhap = ghiChuTraLoi[q.id]?.trim();
        return `Câu ${idx + 1} (${q.nhanNhom}): ${q.cauHoi}\nGợi ý: ${q.goiYTraLoi}${
          nhap ? `\nBản nháp của bạn: ${nhap}` : ''
        }`;
      })
      .join('\n\n');

    navigator.clipboard.writeText(
      `BỘ CÂU HỎI PHỎNG VẤN — ${ketQuaSoKhop.chiTiet.viTri.viTriJD.toUpperCase()}\n\n${noiDung}`
    );
    setDaCopyCauHoi(true);
    setTimeout(() => setDaCopyCauHoi(false), 1800);
  };

  const toggleCauHoi = (id: string) => {
    setCauHoiDangMo((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const layNhanNhomCls = (nhom: CauHoiPhongVan['nhom']) => {
    switch (nhom) {
      case 'ky-nang-thieu':
        return 'text-rose-700 bg-rose-50 border-rose-200';
      case 'chuyen-mon':
        return 'text-[#1B499F] bg-blue-50 border-blue-200';
      case 'tinh-huong':
        return 'text-slate-700 bg-slate-100 border-slate-200';
      case 'vi-tri':
      default:
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    }
  };

  const demCauTheoNhom = (nhom: NhomLocCauHoi) => {
    if (!ketQuaSoKhop) return 0;
    if (nhom === 'tat-ca') return ketQuaSoKhop.cauHoiPhongVan.length;
    return ketQuaSoKhop.cauHoiPhongVan.filter((q) => q.nhom === nhom).length;
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/45 p-3 sm:p-5 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-5xl w-full border border-slate-200 shadow-[0_14px_40px_rgba(15,23,42,0.12)] max-h-[92vh] my-auto flex flex-col overflow-hidden">
        {/* Header phẳng */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Target size={18} strokeWidth={1.75} className="text-[#1B499F] shrink-0" />
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-slate-900 truncate">
                So khớp CV & Chuẩn bị phỏng vấn
              </h2>
              <p className="text-xs text-slate-500 truncate">
                Đối chiếu yêu cầu tin tuyển dụng (JD) và luyện trước câu hỏi phỏng vấn thực tế
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {ketQuaSoKhop && !dangDocJD && (
              <button
                type="button"
                onClick={handleSaoChepBaoCao}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                {daCopy ? (
                  <>
                    <Check size={13} className="text-emerald-600" />
                    <span className="text-emerald-700">Đã sao chép</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} strokeWidth={1.75} />
                    <span>Sao chép kết quả</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              title="Đóng"
            >
              <X size={17} strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Thông báo nhanh */}
        {thongBaoThanhCong && (
          <div className="mx-6 mt-3 px-3 py-2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-2 text-xs font-medium shrink-0">
            <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
            <span>{thongBaoThanhCong}</span>
          </div>
        )}

        {/* Thân 2 cột */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 min-h-[420px]">
          {/* CỘT TRÁI (5/12): NHẬP JD */}
          <div className="lg:col-span-5 p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col gap-3 bg-[#FAF9F6]/60">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-800">
                Nội dung tin tuyển dụng (JD)
              </label>
              {vanBanJD && (
                <button
                  type="button"
                  onClick={handleXoaJD}
                  className="text-xs text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  Xóa trắng
                </button>
              )}
            </div>

            <textarea
              value={vanBanJD}
              onChange={(e) => setVanBanJD(e.target.value)}
              placeholder="Dán mô tả công việc, yêu cầu kỹ năng, kinh nghiệm từ tin tuyển dụng vào đây..."
              className="w-full flex-1 p-3.5 text-[13px] text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#1B499F] transition-colors leading-relaxed resize-none placeholder:text-slate-400 min-h-[260px]"
            />

            <button
              type="button"
              disabled={!vanBanJD.trim() || dangDocJD}
              onClick={handleBatDauDocJD}
              className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                !vanBanJD.trim() || dangDocJD
                  ? 'bg-slate-200/80 text-slate-500 cursor-not-allowed'
                  : 'bg-[#1B499F] hover:bg-[#14387C] text-white cursor-pointer'
              }`}
            >
              {dangDocJD ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Đang phân tích ({tienTrinhDoc}%)...</span>
                </>
              ) : coThayDoiChuaDoc ? (
                <>
                  <RotateCw size={14} strokeWidth={1.75} />
                  <span>Phân tích lại tin mới</span>
                </>
              ) : (
                <>
                  <FileSearch size={14} strokeWidth={1.75} />
                  <span>Đọc & Phân tích tin tuyển dụng</span>
                </>
              )}
            </button>

            {coThayDoiChuaDoc && !dangDocJD && (
              <p className="text-[11px] text-amber-700 text-center">
                Nội dung tin vừa thay đổi — nhấn nút trên để cập nhật điểm số.
              </p>
            )}
          </div>

          {/* CỘT PHẢI (7/12): TRẠNG THÁI CHỜ / TIẾN TRÌNH / KẾT QUẢ & FORM PHỎNG VẤN */}
          <div className="lg:col-span-7 flex flex-col bg-white min-w-0">
            {dangDocJD ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8">
                <div className="w-full max-w-sm space-y-5">
                  <div className="flex items-baseline justify-between">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Đang phân tích nội dung JD
                    </h3>
                    <span className="text-sm font-bold text-[#1B499F] tabular-nums">
                      {tienTrinhDoc}%
                    </span>
                  </div>

                  {/* Thanh tiến trình phẳng tối giản */}
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1B499F] rounded-full transition-all duration-100"
                      style={{ width: `${tienTrinhDoc}%` }}
                    />
                  </div>

                  <div className="space-y-2 pt-1">
                    {CAC_BUOC_PHAN_TICH.map((buoc, index) => {
                      const mocKeTiep = CAC_BUOC_PHAN_TICH[index + 1]?.moc ?? 101;
                      const daXong = tienTrinhDoc >= mocKeTiep || tienTrinhDoc === 100;
                      const dangChay =
                        !daXong && tienTrinhDoc >= buoc.moc && tienTrinhDoc < mocKeTiep;

                      return (
                        <div
                          key={buoc.nhan}
                          className="flex items-center gap-2.5 text-xs"
                        >
                          {daXong ? (
                            <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                          ) : dangChay ? (
                            <Loader2 size={14} className="text-[#1B499F] animate-spin shrink-0" />
                          ) : (
                            <span className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0" />
                          )}
                          <span
                            className={
                              daXong
                                ? 'text-slate-700 font-medium'
                                : dangChay
                                ? 'text-slate-900 font-semibold'
                                : 'text-slate-400'
                            }
                          >
                            {buoc.nhan}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleHuyDocJD}
                    className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            ) : !ketQuaSoKhop ? (
              <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
                <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 mb-3">
                  <Target size={20} strokeWidth={1.6} />
                </div>
                <p className="text-sm font-semibold text-slate-800 mb-1">
                  Sẵn sàng phân tích tin tuyển dụng
                </p>
                <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
                  Dán nội dung tuyển dụng ở cột trái và bấm <strong className="text-slate-700">Đọc & Phân tích tin tuyển dụng</strong> để xem mức độ khớp ATS cùng bộ câu hỏi phỏng vấn.
                </p>
              </div>
            ) : (
              <div className="flex flex-col flex-1 min-h-0">
                {/* Thanh Tab gạch chân phẳng */}
                <div className="px-6 border-b border-slate-200 flex items-center gap-6 shrink-0 bg-white">
                  <button
                    type="button"
                    onClick={() => setTabKetQua('so-khop')}
                    className={`py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer -mb-px ${
                      tabKetQua === 'so-khop'
                        ? 'border-[#1B499F] text-[#1B499F]'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Target size={14} strokeWidth={1.75} />
                    <span>Kết quả so khớp</span>
                    <span className="text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                      {ketQuaSoKhop.tongDiem}%
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTabKetQua('phong-van')}
                    className={`py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer -mb-px ${
                      tabKetQua === 'phong-van'
                        ? 'border-[#1B499F] text-[#1B499F]'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <MessageSquareText size={14} strokeWidth={1.75} />
                    <span>Câu hỏi phỏng vấn</span>
                    <span className="text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                      {ketQuaSoKhop.cauHoiPhongVan.length}
                    </span>
                  </button>
                </div>

                {/* Nội dung Tab */}
                <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                  {tabKetQua === 'so-khop' ? (
                    <div className="space-y-5">
                      {/* Tổng điểm phẳng + 4 tiêu chí */}
                      <div className="p-4 rounded-xl border border-slate-200 bg-[#FAF9F6]">
                        <div className="flex items-center justify-between gap-4 pb-3.5 mb-3.5 border-b border-slate-200/80">
                          <div>
                            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                              Mức độ tương thích ATS
                            </p>
                            <h3 className="text-base font-semibold text-slate-900 mt-0.5">
                              {ketQuaSoKhop.xepLoai.nhan}
                            </h3>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-3xl font-bold text-[#1B499F] tabular-nums">
                              {ketQuaSoKhop.tongDiem}%
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                          {[
                            {
                              label: 'Vị trí',
                              diem: ketQuaSoKhop.chiTiet.viTri.diem,
                              toiDa: ketQuaSoKhop.chiTiet.viTri.toiDa,
                            },
                            {
                              label: 'Kỹ năng',
                              diem: ketQuaSoKhop.chiTiet.kyNang.diem,
                              toiDa: ketQuaSoKhop.chiTiet.kyNang.toiDa,
                            },
                            {
                              label: 'Kinh nghiệm',
                              diem: ketQuaSoKhop.chiTiet.kinhNghiem.diem,
                              toiDa: ketQuaSoKhop.chiTiet.kinhNghiem.toiDa,
                            },
                            {
                              label: 'Học vấn',
                              diem: ketQuaSoKhop.chiTiet.hocVanVaChungChi.diem,
                              toiDa: ketQuaSoKhop.chiTiet.hocVanVaChungChi.toiDa,
                            },
                          ].map((tc) => (
                            <div key={tc.label} className="space-y-1.5">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="text-slate-600">{tc.label}</span>
                                <span className="font-semibold text-slate-900 tabular-nums">
                                  {tc.diem}/{tc.toiDa}
                                </span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#1B499F] rounded-full"
                                  style={{
                                    width: `${tc.toiDa > 0 ? (tc.diem / tc.toiDa) * 100 : 0}%`,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Đối chiếu vị trí */}
                      <div className="px-4 py-3 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs min-w-0">
                          <span className="text-slate-500">CV:</span>
                          <strong className="text-slate-900 truncate">
                            {ketQuaSoKhop.chiTiet.viTri.viTriCV}
                          </strong>
                          <ArrowRight size={12} className="text-slate-400 shrink-0" />
                          <span className="text-slate-500">JD:</span>
                          <strong className="text-[#1B499F] truncate">
                            {ketQuaSoKhop.chiTiet.viTri.viTriJD}
                          </strong>
                        </div>

                        {!ketQuaSoKhop.chiTiet.viTri.khopNhau &&
                          ketQuaSoKhop.chiTiet.viTri.viTriJD && (
                            <button
                              type="button"
                              onClick={() =>
                                handleDoiViTriCV(ketQuaSoKhop.chiTiet.viTri.viTriJD)
                              }
                              className="text-xs font-medium px-3 py-1 rounded-md border border-[#1B499F] text-[#1B499F] hover:bg-[#1B499F] hover:text-white transition-colors cursor-pointer shrink-0"
                            >
                              Cập nhật theo JD
                            </button>
                          )}
                      </div>

                      {/* Bảng Kỹ năng khớp / thiếu */}
                      <div className="rounded-xl border border-slate-200 divide-y divide-slate-200">
                        <div className="p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-800">
                              Kỹ năng đã khớp ({ketQuaSoKhop.chiTiet.kyNang.kyNangKhop.length})
                            </span>
                          </div>
                          {ketQuaSoKhop.chiTiet.kyNang.kyNangKhop.length === 0 ? (
                            <p className="text-xs text-slate-400">
                              Chưa phát hiện kỹ năng trùng khớp trực tiếp.
                            </p>
                          ) : (
                            <div className="flex flex-wrap gap-1.5">
                              {ketQuaSoKhop.chiTiet.kyNang.kyNangKhop.map((kn) => (
                                <span
                                  key={kn}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs bg-emerald-50 text-emerald-800 border border-emerald-200/80"
                                >
                                  <Check size={11} className="text-emerald-600" />
                                  {kn}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="p-4 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-800">
                              Kỹ năng còn thiếu ({ketQuaSoKhop.chiTiet.kyNang.kyNangThieu.length})
                            </span>
                            {ketQuaSoKhop.chiTiet.kyNang.kyNangThieu.length > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleThemTatCaKyNang(
                                    ketQuaSoKhop.chiTiet.kyNang.kyNangThieu
                                  )
                                }
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#1B499F] hover:underline cursor-pointer"
                              >
                                <Plus size={12} />
                                <span>Thêm tất cả vào CV</span>
                              </button>
                            )}
                          </div>
                          {ketQuaSoKhop.chiTiet.kyNang.kyNangThieu.length === 0 ? (
                            <p className="text-xs text-emerald-700">
                              Hồ sơ đã bao phủ đầy đủ từ khóa kỹ năng của tin tuyển dụng.
                            </p>
                          ) : (
                            <div className="flex flex-wrap gap-1.5">
                              {ketQuaSoKhop.chiTiet.kyNang.kyNangThieu.map((kn) => (
                                <button
                                  key={kn}
                                  type="button"
                                  onClick={() => handleThem1KyNang(kn)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
                                  title={`Thêm ${kn} vào CV`}
                                >
                                  <span>{kn}</span>
                                  <Plus size={11} />
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Lối tắt sang Form câu hỏi phỏng vấn */}
                      <div className="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            Bộ {ketQuaSoKhop.cauHoiPhongVan.length} câu hỏi phỏng vấn dự kiến đã sẵn sàng
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            Kèm gợi ý trả lời và ô ghi chú luyện tập theo từng câu.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setTabKetQua('phong-van')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-medium transition-colors cursor-pointer shrink-0"
                        >
                          <span>Mở bộ câu hỏi</span>
                          <ArrowRight size={12} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* TAB 2: FORM CÂU HỎI PHỎNG VẤN THIẾT KẾ LẠI PHẲNG, THỰC TẾ, DỄ LUYỆN TẬP */
                    <div className="space-y-4">
                      {/* Header tóm tắt */}
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200">
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                            Bộ câu hỏi luyện phỏng vấn
                          </p>
                          <h3 className="text-sm font-semibold text-slate-900 mt-0.5 truncate">
                            Vị trí: {ketQuaSoKhop.chiTiet.viTri.viTriJD}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={handleSaoChepCauHoi}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors cursor-pointer shrink-0"
                        >
                          {daCopyCauHoi ? (
                            <>
                              <Check size={13} className="text-emerald-600" />
                              <span className="text-emerald-700">Đã sao chép</span>
                            </>
                          ) : (
                            <>
                              <Copy size={13} strokeWidth={1.75} />
                              <span>Sao chép cả bản nháp</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Thanh lọc nhanh theo nhóm câu hỏi */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {BO_LOC_NHOM_CAU_HOI.map((nhom) => {
                          const sl = demCauTheoNhom(nhom.id);
                          if (nhom.id !== 'tat-ca' && sl === 0) return null;
                          const active = locNhomCauHoi === nhom.id;
                          return (
                            <button
                              key={nhom.id}
                              type="button"
                              onClick={() => setLocNhomCauHoi(nhom.id)}
                              className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              {nhom.nhan} ({sl})
                            </button>
                          );
                        })}
                      </div>

                      {/* Danh sách câu hỏi dạng Accordion phẳng kèm ô ghi chú luyện trả lời */}
                      <div className="border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
                        {danhSachCauHoiLoc.map((item, idx) => {
                          const dangMo = Boolean(cauHoiDangMo[item.id]);
                          const soThuTu = String(idx + 1).padStart(2, '0');
                          return (
                            <div key={item.id} className="bg-white">
                              <button
                                type="button"
                                onClick={() => toggleCauHoi(item.id)}
                                className="w-full px-4 py-3.5 text-left flex items-start justify-between gap-3 hover:bg-slate-50/70 transition-colors cursor-pointer"
                              >
                                <div className="flex items-start gap-3 min-w-0">
                                  <span className="text-xs font-bold text-slate-400 tabular-nums pt-0.5 shrink-0">
                                    {soThuTu}
                                  </span>
                                  <div className="space-y-1 min-w-0">
                                    <span
                                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10.5px] font-medium ${layNhanNhomCls(
                                        item.nhom
                                      )}`}
                                    >
                                      {item.nhom === 'ky-nang-thieu' && (
                                        <AlertTriangle size={10} />
                                      )}
                                      {item.nhanNhom}
                                    </span>
                                    <p className="text-[13px] font-semibold text-slate-900 leading-snug">
                                      {item.cauHoi}
                                    </p>
                                  </div>
                                </div>

                                <ChevronDown
                                  size={16}
                                  strokeWidth={1.75}
                                  className={`text-slate-400 shrink-0 mt-1 transition-transform duration-150 ${
                                    dangMo ? 'rotate-180 text-slate-700' : ''
                                  }`}
                                />
                              </button>

                              {dangMo && (
                                <div className="px-4 pb-4 pl-11 space-y-3 bg-white">
                                  {/* Gợi ý trả lời phẳng có viền trái rõ ràng */}
                                  <div className="pl-3 py-2 pr-3 border-l-2 border-[#1B499F] bg-[#F8FAFC] rounded-r-md">
                                    <p className="text-[11px] font-semibold text-[#1B499F] uppercase tracking-wider mb-0.5">
                                      Gợi ý hướng trả lời
                                    </p>
                                    <p className="text-xs text-slate-700 leading-relaxed">
                                      {item.goiYTraLoi}
                                    </p>
                                  </div>

                                  {/* Ô nháp luyện trả lời riêng của ứng viên */}
                                  <div className="space-y-1">
                                    <label className="block text-[11px] font-medium text-slate-500">
                                      Bản nháp câu trả lời của bạn (lưu tạm trong phiên này):
                                    </label>
                                    <textarea
                                      rows={2}
                                      value={ghiChuTraLoi[item.id] || ''}
                                      onChange={(e) =>
                                        setGhiChuTraLoi((prev) => ({
                                          ...prev,
                                          [item.id]: e.target.value,
                                        }))
                                      }
                                      placeholder="Ghi ý chính bạn dự định trả lời cho câu hỏi này..."
                                      className="w-full p-2.5 text-xs text-slate-800 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#1B499F] transition-colors resize-y placeholder:text-slate-400"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ModalSoKhopJD;
