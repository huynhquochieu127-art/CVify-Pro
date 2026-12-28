import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import {
  X,
  FileText,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Columns2,
  Columns3,
  LayoutGrid,
  Square,
  Upload,
  Database,
  AlertCircle,
  FileUp,
} from 'lucide-react';
import { useKhoLuuTruCV } from '../../store';
import type { CheDoBoCuc } from '../../types/cv';
import { LOCAL_SAVED_CVS_KEY } from './ThanhCongCu';
import {
  parseExternalCVText,
  type DuLieuCVTrinhXuat,
} from '../../utils/boPhanTichCVTho';

import { apiUrl } from '../../config/api';
interface ModalNhapDuLieuCVProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabNguon = 'file' | 'cv-noi-bo';

export const ModalNhapDuLieuCV: React.FC<ModalNhapDuLieuCVProps> = ({
  isOpen,
  onClose,
}) => {
  const { cv, nhapNoiDungTuCVCụ } = useKhoLuuTruCV();

  const [tabHienTai, setTabHienTai] = useState<TabNguon>('file');
  const [fileDaChon, setFileDaChon] = useState<File | null>(null);
  const [dangXuLy, setDangXuLy] = useState(false);
  const [tienTrinhPhanTich, setTienTrinhPhanTich] = useState(0);
  const [buocPhanTich, setBuocPhanTich] = useState('');
  const [loiThongBao, setLoiThongBao] = useState<string | null>(null);
  const [duLieuBocTach, setDuLieuBocTach] = useState<DuLieuCVTrinhXuat | any | null>(null);

  const [danhSachCVNoiBo, setDanhSachCVNoiBo] = useState<any[]>([]);
  const [dangTaiCVNoiBo, setDangTaiCVNoiBo] = useState(false);
  const [cvNoiBoDuocChon, setCvNoiBoDuocChon] = useState<string | number | null>(null);

  const [layoutMoiChon, setLayoutMoiChon] = useState<CheDoBoCuc | 'giu-nguyen'>('giu-nguyen');
  const [thongBaoThanhCong, setThongBaoThanhCong] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTabHienTai('file');
      setFileDaChon(null);
      setDuLieuBocTach(null);
      setLoiThongBao(null);
      setTienTrinhPhanTich(0);
      setBuocPhanTich('');
      setThongBaoThanhCong(false);
      setLayoutMoiChon('giu-nguyen');
      taiDanhSachCVNoiBo();
    }
  }, [isOpen]);

  const taiDanhSachCVNoiBo = async () => {
    setDangTaiCVNoiBo(true);
    let serverList: any[] = [];
    let localList: any[] = [];

    try {
      const rawLocal = localStorage.getItem(LOCAL_SAVED_CVS_KEY);
      if (rawLocal) {
        localList = JSON.parse(rawLocal).map((item: any) => ({
          ...item,
          loai: 'Lưu trên máy',
        }));
      }
    } catch (e) {
      console.error('Lỗi đọc local CV:', e);
    }

    const token = sessionStorage.getItem('token');
    if (token) {
      try {
        const res = await axios.get(apiUrl('/api/cv'), {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?.thanh_cong) {
          serverList = (res.data.danh_sach || []).map((item: any) => ({
            ...item,
            loai: 'Tài khoản',
          }));
        }
      } catch (err) {
        console.error('Lỗi khi tải danh sách CV từ server:', err);
      }
    }

    setDanhSachCVNoiBo([...serverList, ...localList]);
    setDangTaiCVNoiBo(false);
  };

  const chayTienTrinhBocTach = async (tacVuDocFile: () => Promise<any>) => {
    setDangXuLy(true);
    setDuLieuBocTach(null);
    setLoiThongBao(null);
    setTienTrinhPhanTich(12);
    setBuocPhanTich('Đang đọc tệp CV...');

    let current = 12;
    const interval = setInterval(() => {
      current = Math.min(88, current + 14);
      setTienTrinhPhanTich(current);
      if (current < 40) {
        setBuocPhanTich('Đang phân tích cấu trúc tài liệu...');
      } else if (current < 70) {
        setBuocPhanTich('Đang nhận diện thông tin cá nhân & học vấn...');
      } else {
        setBuocPhanTich('Đang bóc tách kinh nghiệm, kỹ năng & dự án...');
      }
    }, 180);

    try {
      const [ketQua] = await Promise.all([
        tacVuDocFile(),
        new Promise((r) => setTimeout(r, 800)),
      ]);
      clearInterval(interval);
      setTienTrinhPhanTich(100);
      setBuocPhanTich('Hoàn tất bóc tách dữ liệu');
      await new Promise((r) => setTimeout(r, 180));
      if (ketQua) setDuLieuBocTach(ketQua);
    } catch (err: any) {
      clearInterval(interval);
      setLoiThongBao(err?.message || 'Không thể trích xuất nội dung từ tệp này.');
    } finally {
      setDangXuLy(false);
    }
  };

  const handleChonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileDaChon(file);
    const fileName = file.name.toLowerCase();

    await chayTienTrinhBocTach(async () => {
      if (fileName.endsWith('.json')) {
        const text = await file.text();
        try {
          const parsed = JSON.parse(text || '{}');
          return parsed.noi_dung_cv || parsed;
        } catch {
          throw new Error('Tệp JSON không hợp lệ.');
        }
      }

      if (fileName.endsWith('.txt') || fileName.endsWith('.md')) {
        const raw = await file.text();
        const parsed = parseExternalCVText(raw);
        if (!parsed) {
          throw new Error('Không trích xuất được thông tin từ tệp văn bản này.');
        }
        return parsed;
      }

      const formData = new FormData();
      formData.append('file', file);

      try {
        const res = await axios.post(
          apiUrl('/api/cv/parse-external-cv'),
          formData,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
        if (res.data?.thanh_cong && res.data?.du_lieu_cv) {
          return res.data.du_lieu_cv;
        }
        throw new Error(res.data?.thong_bao || 'Không thể trích xuất nội dung từ tệp này.');
      } catch (err: any) {
        throw new Error(
          err.response?.data?.thong_bao ||
            err.message ||
            'Không thể đọc tệp này. Vui lòng thử lại với tệp PDF hoặc DOCX chuẩn.'
        );
      }
    });
  };

  const handleChonCVNoiBo = (item: any) => {
    setCvNoiBoDuocChon(item.id);
    if (item.noi_dung_cv) {
      setDuLieuBocTach(item.noi_dung_cv);
    }
  };

  const handleXacNhanDoDuLieu = () => {
    if (!duLieuBocTach) return;
    const cheDoDich = layoutMoiChon !== 'giu-nguyen' ? layoutMoiChon : undefined;
    nhapNoiDungTuCVCụ(duLieuBocTach, cheDoDich);
    setThongBaoThanhCong(true);
    setTimeout(() => onClose(), 750);
  };

  if (!isOpen) return null;

  const soCotHienTai =
    cv.boCuc?.danhSachCot?.length || (cv.boCuc?.cheDo === '1-cot' ? 1 : 2);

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
            <FileUp size={18} strokeWidth={1.75} className="text-[#1B499F] shrink-0" />
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-slate-900 truncate">
                Nhập nội dung từ CV cũ
              </h2>
              <p className="text-xs text-slate-500 truncate">
                Tự động bóc tách dữ liệu từ PDF, DOCX, TXT/JSON hoặc bản CV đã lưu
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

        {thongBaoThanhCong ? (
          <div className="py-12 px-6 text-center space-y-2.5">
            <div className="w-11 h-11 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 size={22} strokeWidth={1.75} />
            </div>
            <h3 className="text-sm font-semibold text-slate-900">
              Đã đưa nội dung vào bố cục thành công
            </h3>
          </div>
        ) : (
          <>
            {/* Tab gạch chân phẳng */}
            <div className="px-6 border-b border-slate-200 flex items-center gap-6 shrink-0">
              <button
                type="button"
                onClick={() => setTabHienTai('file')}
                className={`py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer -mb-px ${
                  tabHienTai === 'file'
                    ? 'border-[#1B499F] text-[#1B499F]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileUp size={14} strokeWidth={1.75} />
                <span>Tải tệp CV</span>
              </button>

              <button
                type="button"
                onClick={() => setTabHienTai('cv-noi-bo')}
                className={`py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer -mb-px ${
                  tabHienTai === 'cv-noi-bo'
                    ? 'border-[#1B499F] text-[#1B499F]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Database size={14} strokeWidth={1.75} />
                <span>CV đã lưu</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {loiThongBao && (
                <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  <AlertCircle size={14} className="shrink-0 mt-0.5 text-rose-600" />
                  <span>{loiThongBao}</span>
                </div>
              )}

              {tabHienTai === 'file' && (
                <div className="space-y-3">
                  <label className="flex flex-col items-center justify-center p-8 border border-dashed border-slate-300 hover:border-[#1B499F] rounded-xl bg-[#FAF9F6]/70 hover:bg-slate-50 transition-colors cursor-pointer text-center">
                    <input
                      type="file"
                      accept=".pdf,.docx,.txt,.json,.md"
                      onChange={handleChonFile}
                      disabled={dangXuLy}
                      className="hidden"
                    />
                    <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 text-[#1B499F] flex items-center justify-center mb-3">
                      <Upload size={18} strokeWidth={1.75} />
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-slate-800">
                      {fileDaChon
                        ? fileDaChon.name
                        : 'Chọn tệp CV từ máy tính (PDF, DOCX, TXT, JSON)'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Hệ thống tự nhận diện thông tin cá nhân, học vấn, kinh nghiệm và kỹ năng
                    </p>
                  </label>

                  {dangXuLy && (
                    <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-800 flex items-center gap-2">
                          <Loader2 size={13} className="animate-spin text-[#1B499F]" />
                          <span>{buocPhanTich}</span>
                        </span>
                        <span className="font-semibold text-[#1B499F] tabular-nums">
                          {tienTrinhPhanTich}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#1B499F] rounded-full transition-all duration-150"
                          style={{ width: `${tienTrinhPhanTich}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {tabHienTai === 'cv-noi-bo' && (
                <div className="max-h-56 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-200">
                  {dangTaiCVNoiBo ? (
                    <div className="py-10 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
                      <Loader2 size={15} className="animate-spin text-[#1B499F]" />
                      <span>Đang tải danh sách CV...</span>
                    </div>
                  ) : danhSachCVNoiBo.length === 0 ? (
                    <div className="py-10 text-center text-slate-500 text-xs">
                      Chưa có bản CV nào được lưu.
                    </div>
                  ) : (
                    danhSachCVNoiBo.map((item) => {
                      const dangChon = String(cvNoiBoDuocChon) === String(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleChonCVNoiBo(item)}
                          className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                            dangChon ? 'bg-blue-50/60' : 'bg-white hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <FileText
                              size={16}
                              strokeWidth={1.75}
                              className={dangChon ? 'text-[#1B499F]' : 'text-slate-400'}
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-900 truncate">
                                {item.tieu_de_cv || 'CV chưa đặt tên'}
                              </p>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                {item.loai} ·{' '}
                                {item.ngay_sua
                                  ? new Date(item.ngay_sua).toLocaleDateString('vi-VN')
                                  : 'Gần đây'}
                              </p>
                            </div>
                          </div>
                          {dangChon && (
                            <CheckCircle2 size={16} className="text-[#1B499F] shrink-0" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              )}

              {duLieuBocTach && (
                <div className="rounded-xl border border-slate-200 divide-y divide-slate-200 overflow-hidden">
                  <div className="p-4 bg-[#FAF9F6] space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                      <CheckCircle2 size={14} className="text-emerald-600" />
                      <span>
                        Đã nhận diện: {duLieuBocTach.thongTinCaNhan?.hoTen || 'Ứng viên'}
                        {duLieuBocTach.thongTinCaNhan?.viTriUngTuyen
                          ? ` — ${duLieuBocTach.thongTinCaNhan.viTriUngTuyen}`
                          : ''}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-[11px]">
                      {[
                        ['Kinh nghiệm', duLieuBocTach.kinhNghiem?.length || 0],
                        ['Học vấn', duLieuBocTach.hocVan?.length || 0],
                        ['Kỹ năng', duLieuBocTach.kyNang?.length || 0],
                        ['Dự án', duLieuBocTach.duAn?.length || 0],
                        ['Chứng chỉ', duLieuBocTach.chungChi?.length || 0],
                      ].map(([lbl, count]) => (
                        <div
                          key={String(lbl)}
                          className="px-2.5 py-1.5 rounded-md bg-white border border-slate-200 flex items-center justify-between"
                        >
                          <span className="text-slate-500">{lbl}</span>
                          <strong className="text-slate-900 tabular-nums">{count}</strong>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 bg-white space-y-2.5">
                    <p className="text-xs font-semibold text-slate-800">
                      Chọn bố cục đích
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {[
                        {
                          id: 'giu-nguyen' as const,
                          ten: `Giữ hiện tại (${soCotHienTai} cột)`,
                          icon: FileText,
                        },
                        { id: '1-cot' as const, ten: '1 Cột ATS', icon: Square },
                        { id: '2-cot' as const, ten: '2 Cột (35-65)', icon: Columns2 },
                        { id: '2-cot-deu' as const, ten: '2 Cột (50-50)', icon: LayoutGrid },
                        { id: '3-cot' as const, ten: '3 Cột', icon: Columns3 },
                        { id: '4-cot' as const, ten: '4 Cột', icon: LayoutGrid },
                      ].map((opt) => {
                        const Icon = opt.icon;
                        const active = layoutMoiChon === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setLayoutMoiChon(opt.id)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                              active
                                ? 'border-[#1B499F] bg-blue-50/70 text-[#1B499F] font-semibold'
                                : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium'
                            }`}
                          >
                            <Icon size={14} strokeWidth={1.75} className="shrink-0" />
                            <span className="truncate">{opt.ten}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleXacNhanDoDuLieu}
                disabled={!duLieuBocTach}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1B499F] hover:bg-[#14387C] disabled:opacity-40 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
              >
                <span>Áp dụng vào bố cục</span>
                <ArrowRight size={13} strokeWidth={1.75} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body
  );
};

export default ModalNhapDuLieuCV;
