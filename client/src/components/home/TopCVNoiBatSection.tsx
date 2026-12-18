// client/src/components/home/TopCVNoiBatSection.tsx
import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { Trophy, Star, Eye, ChevronRight, Flame, Users } from 'lucide-react';
import {
  CVMiniPreview,
  ModalThamQuanCV,
  taoDuLieuXemTruocChoMau,
  type TopCVNoiBatItem,
} from '../common/CVMiniPreview';
import { DANH_SACH_MAU_CV, type MauCVItem } from '../kho-mau/KhoCVMau';
import {
  ModalChonCheDoDungMau,
  apDungMauVoiCheDo,
} from '../kho-mau/ModalChonCheDoDungMau';
import { useKhoLuuTruCV } from '../../store/khoLuuTruCV';
import { useKhoMauAdmin } from '../../store/khoMauAdmin';

interface TopCVNoiBatSectionProps {
  onChuyenTrinhThietKe: () => void;
}

export const TopCVNoiBatSection: React.FC<TopCVNoiBatSectionProps> = ({
  onChuyenTrinhThietKe,
}) => {
  const [tabXepHang, setTabXepHang] = useState<'danh-gia-cao' | 'nhieu-nguoi-dung'>('nhieu-nguoi-dung');
  const [danhSachTopCV, setDanhSachTopCV] = useState<TopCVNoiBatItem[]>([]);
  const [cvDangXem, setCvDangXem] = useState<TopCVNoiBatItem | null>(null);
  const [mauDangChonCheDo, setMauDangChonCheDo] = useState<MauCVItem | null>(null);
  const { capNhatDinhDang, chuyenCheDoBoCuc } = useKhoLuuTruCV();
  const { mauTuServer, luotDungMau, tangLuotDungMau } = useKhoMauAdmin();

  useEffect(() => {
    axios
      .get('http://localhost:5000/api/cv-noi-bat')
      .then((res) => {
        if (res.data?.thanh_cong) {
          const list: TopCVNoiBatItem[] = res.data.danh_sach || [];
          setDanhSachTopCV(list);
          if (list.length > 0) {
            setTabXepHang('danh-gia-cao');
          }
        }
      })
      .catch(() => {});
  }, []);

  const topMauNhieuNguoiDung = useMemo(() => {
    return [...mauTuServer, ...DANH_SACH_MAU_CV]
      .sort((a, b) => (luotDungMau[b.id] || 0) - (luotDungMau[a.id] || 0))
      .slice(0, 6);
  }, [mauTuServer, luotDungMau]);

  const handleApDungBoCuc = (item: TopCVNoiBatItem) => {
    const cheDo = item.noi_dung_cv?.boCuc?.cheDo;
    if (cheDo === '1-cot' || cheDo === '2-cot' || cheDo === '2-cot-deu' || cheDo === '3-cot') {
      chuyenCheDoBoCuc(cheDo);
    }
    if (item.dinh_dang_cv) {
      capNhatDinhDang({
        mauChuDao: item.dinh_dang_cv.mauChuDao || '#1a91f0',
        fontChu: item.dinh_dang_cv.fontChu || 'Inter',
        coChu: item.dinh_dang_cv.coChu || '14px',
      });
    }
    onChuyenTrinhThietKe();
  };

  const handleChonMau = (mau: MauCVItem) => {
    setMauDangChonCheDo(mau);
  };

  const handleXacNhanDungMau = (
    mau: MauCVItem,
    cheDo: 'giu-noi-dung-mau' | 'tao-tu-dau'
  ) => {
    tangLuotDungMau(mau.id);
    apDungMauVoiCheDo(mau, cheDo);
    setMauDangChonCheDo(null);
    onChuyenTrinhThietKe();
  };

  return (
    <section className="section py-14 border-t border-slate-100" id="top-cv-noi-bat">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold mb-2">
              <Trophy size={13} />
              <span>Bảng Xếp Hạng Nổi Bật</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Top CV Đánh Giá Cao &amp; Mẫu Nhiều Người Dùng Nhất
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Tham quan các hồ sơ CV được đánh giá cao và những mẫu CV được ứng viên lựa chọn nhiều nhất.
            </p>
          </div>

          {/* 2 Tab chuyển đổi Bảng Xếp Hạng */}
          <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setTabXepHang('danh-gia-cao')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                tabXepHang === 'danh-gia-cao'
                  ? 'bg-white text-amber-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Trophy size={13} />
              <span>Đánh giá cao ({danhSachTopCV.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTabXepHang('nhieu-nguoi-dung')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                tabXepHang === 'nhieu-nguoi-dung'
                  ? 'bg-white text-orange-600 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Flame size={13} />
              <span>Nhiều người dùng nhất</span>
            </button>
          </div>
        </div>

        {/* TAB 1: TOP CV ĐÁNH GIÁ CAO NHẤT (>= 4.0 SAO) */}
        {tabXepHang === 'danh-gia-cao' ? (
          danhSachTopCV.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-10 text-center space-y-2">
              <Trophy size={26} className="mx-auto text-amber-400" />
              <p className="text-sm font-bold text-slate-700">
                Chưa có hồ sơ CV đánh giá cao nào
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {danhSachTopCV.slice(0, 6).map((item, idx) => {
                const viTri =
                  item.noi_dung_cv?.thongTinCaNhan?.viTriUngTuyen || 'Hồ sơ nổi bật';
                const rankBadge =
                  idx === 0
                    ? 'bg-amber-400 text-slate-950'
                    : idx === 1
                    ? 'bg-slate-300 text-slate-900'
                    : idx === 2
                    ? 'bg-amber-700 text-white'
                    : 'bg-slate-900 text-white';

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-lg hover:border-amber-300 transition overflow-hidden flex flex-col group"
                  >
                    <div
                      onClick={() => setCvDangXem(item)}
                      className="bg-slate-100/80 border-b border-slate-100 p-5 flex items-center justify-center relative cursor-pointer"
                    >
                      <span
                        className={`absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-full text-[11px] font-black shadow-xs ${rankBadge}`}
                      >
                        Top #{idx + 1}
                      </span>
                      <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50/95 border border-amber-200 text-amber-700 text-[11px] font-extrabold shadow-2xs">
                        <Star size={11} className="fill-amber-400 text-amber-400" />
                        {item.diem_trung_binh > 0 ? item.diem_trung_binh.toFixed(1) : '5.0'} ({item.so_luot_danh_gia})
                      </span>

                      <div className="w-[220px] transition-transform duration-200 group-hover:scale-[1.03]">
                        <CVMiniPreview
                          noiDung={item.noi_dung_cv}
                          dinhDang={item.dinh_dang_cv}
                          tieuDeFallback={item.tieu_de_cv}
                          size="md"
                          className="shadow-md"
                        />
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900 truncate">
                          {item.tieu_de_cv}
                        </h3>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {viTri} • <strong className="text-slate-700">{item.tac_gia}</strong>
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCvDangXem(item)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition cursor-pointer"
                        >
                          <Eye size={13} />
                          <span>Tham quan</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApDungBoCuc(item)}
                          className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-[#1a91f0] hover:bg-[#016fd0] text-white text-xs font-bold transition cursor-pointer"
                        >
                          <span>Dùng bố cục</span>
                          <ChevronRight size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          /* TAB 2: TOP MẪU CV NHIỀU NGƯỜI SỬ DỤNG NHẤT */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {topMauNhieuNguoiDung.map((mau, idx) => {
              const previewData = taoDuLieuXemTruocChoMau(mau);
              const luot = luotDungMau[mau.id] || 0;
              const rankBadge =
                idx === 0
                  ? 'bg-amber-400 text-slate-950'
                  : idx === 1
                  ? 'bg-slate-300 text-slate-900'
                  : idx === 2
                  ? 'bg-amber-700 text-white'
                  : 'bg-slate-900 text-white';

              return (
                <div
                  key={mau.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-lg hover:border-blue-300 transition overflow-hidden flex flex-col group"
                >
                  <div
                    onClick={() => handleChonMau(mau)}
                    className="bg-slate-100/80 border-b border-slate-100 p-5 flex items-center justify-center relative cursor-pointer"
                  >
                    <span
                      className={`absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-full text-[11px] font-black shadow-xs ${rankBadge}`}
                    >
                      Top #{idx + 1}
                    </span>
                    <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-50/95 border border-orange-200 text-orange-700 text-[11px] font-extrabold shadow-2xs">
                      <Users size={11} />
                      {luot} lượt dùng
                    </span>

                    {mau.hinhAnhPreview ? (
                      <img
                        src={mau.hinhAnhPreview}
                        alt={mau.ten}
                        className="w-[220px] aspect-[210/297] object-cover rounded-lg shadow-md border border-slate-200 group-hover:scale-[1.03] transition"
                      />
                    ) : (
                      <div className="w-[220px] transition-transform duration-200 group-hover:scale-[1.03]">
                        <CVMiniPreview
                          noiDung={previewData.noiDung}
                          dinhDang={previewData.dinhDang}
                          tieuDeFallback={mau.ten}
                          size="md"
                          className="shadow-md"
                        />
                      </div>
                    )}
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900 truncate">
                        {mau.ten}
                      </h3>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {mau.viTriUngTuyen} • {mau.soCot}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleChonMau(mau)}
                      className="w-full inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl bg-[#1a91f0] hover:bg-[#016fd0] text-white text-xs font-bold transition cursor-pointer"
                    >
                      <span>Dùng Mẫu Này</span>
                      <ChevronRight size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ModalThamQuanCV
        cvItem={cvDangXem}
        onClose={() => setCvDangXem(null)}
        onApDungBoCuc={handleApDungBoCuc}
      />

      <ModalChonCheDoDungMau
        mauChon={mauDangChonCheDo}
        onClose={() => setMauDangChonCheDo(null)}
        onXacNhan={handleXacNhanDungMau}
      />
    </section>
  );
};

export default TopCVNoiBatSection;
