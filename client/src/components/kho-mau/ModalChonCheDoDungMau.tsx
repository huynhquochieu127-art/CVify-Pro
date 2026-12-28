// client/src/components/kho-mau/ModalChonCheDoDungMau.tsx
import React from 'react';
import { FileText, PenLine, X, ArrowRight } from 'lucide-react';
import { useKhoLuuTruCV } from '../../store/khoLuuTruCV';
import type { MauCVItem } from './KhoCVMau';
import type { ThongTinCV } from '../../types/cv';

/**
 * Tạo nội dung CV mẫu chi tiết khớp sát từng mẫu CV (Tiêu chuẩn, Tiêu chuẩn ít kinh nghiệm, Thanh lịch, hoặc mẫu mới do Admin thêm)
 */
export function taoNoiDungMauDayDu(mau: MauCVItem): Partial<ThongTinCV> {
  const tenLower = (mau.ten || '').toLowerCase();

  if (tenLower.includes('ít kinh nghiệm')) {
    return {
      thongTinCaNhan: {
        hoTen: 'Nguyễn Minh Trang',
        viTriUngTuyen: 'Thực tập sinh Kiểm toán (Audit Intern)',
        email: 'minhtrang.cv@gmail.com',
        soDienThoai: '(024) 6680 5588',
        diaChi: 'Thanh Xuân, Hà Nội',
        website: 'linkedin.com/in/nguyenminhtrang',
        avatarUrl: '',
        coverColor: mau.mauChuDao || '#334155',
      },
      gioiThieu:
        'Là một sinh viên năm cuối Trường Đại học Ngoại Thương, tự tin với khả năng nghiên cứu, phân tích và tổng hợp thông tin. Có tinh thần trách nhiệm cao, ham học hỏi và luôn chủ động trong công việc.\n• Mục tiêu ngắn hạn: Tích lũy kinh nghiệm thực tiễn trong lĩnh vực Kiểm toán và Tài chính.\n• Mục tiêu dài hạn: Trở thành Trợ lý Kiểm toán chuyên nghiệp và chinh phục chứng chỉ ACCA.',
      hocVan: [
        {
          id: 'hv-mau-1',
          truong: 'Đại học Ngoại thương Hà Nội',
          chuyenNganh: 'Ngân hàng và Tài chính quốc tế',
          thoiGian: '2021 - 2025',
          thanhTich: 'Xếp loại Giỏi (GPA: 3.6/4.0) • Học bổng khuyến khích học tập 3 kỳ liên tiếp',
        },
      ],
      kinhNghiem: [
        {
          id: 'kn-mau-1',
          congTy: 'Cửa hàng Thời trang & Phụ kiện',
          viTri: 'Nhân viên Bán hàng part-time',
          thoiGian: '2024 - Nay',
          moTa: '• Tư vấn sản phẩm, chăm sóc khách hàng và hỗ trợ kiểm kê doanh thu cuối ca chính xác 100%.\n• Đạt doanh số cá nhân vượt 115% chỉ tiêu trong 3 tháng liên tiếp.',
        },
        {
          id: 'kn-mau-2',
          congTy: 'CLB Nghiên cứu khoa học sinh viên',
          viTri: 'Thành viên Ban Chuyên môn',
          thoiGian: '2022 - 2024',
          moTa: '• Tham gia xây dựng nội dung và tổ chức thành công 2 hội thảo học thuật quy mô hơn 500 sinh viên.\n• Hỗ trợ phân tích số liệu tài chính cho 3 đề tài nghiên cứu cấp trường.',
        },
      ],
      kyNang: [
        { id: 'sk-1', ten: 'Tin học văn phòng (Excel nâng cao)', mucDo: 'Thành thạo' },
        { id: 'sk-2', ten: 'Phân tích báo cáo tài chính', mucDo: 'Khá tốt' },
        { id: 'sk-3', ten: 'Tiếng Anh giao tiếp & đọc hiểu (IELTS 7.0)', mucDo: 'Thành thạo' },
        { id: 'sk-4', ten: 'Làm việc nhóm & Quản lý thời gian', mucDo: 'Tốt' },
      ],
      chungChi: [
        { id: 'cc-1', ten: 'IELTS 7.0 Academic', toChuc: 'British Council', nam: '2024' },
      ],
      duAn: [],
    };
  }

  if (tenLower.includes('thanh lịch')) {
    return {
      thongTinCaNhan: {
        hoTen: 'Nguyễn Quỳnh Như',
        viTriUngTuyen: 'Quản lý Nhà hàng / Dịch vụ',
        email: 'quynhnhu.cv@gmail.com',
        soDienThoai: '(024) 6680 5588',
        diaChi: 'Cầu Giấy, Hà Nội',
        website: 'linkedin.com/in/nguyenquynhnhu',
        avatarUrl: '',
        coverColor: mau.mauChuDao || '#b91c1c',
      },
      gioiThieu:
        'Quản lý nhà hàng với hơn 5 năm kinh nghiệm trong lĩnh vực F&B và Dịch vụ khách hàng. Có thế mạnh trong việc vận hành quy trình, đào tạo đội ngũ 20+ nhân sự và tối ưu trải nghiệm khách hàng, giúp tăng trưởng doanh thu bền vững.',
      hocVan: [
        {
          id: 'hv-mau-1',
          truong: 'Đại học Thương Mại',
          chuyenNganh: 'Quản trị Khách sạn & Nhà hàng',
          thoiGian: '2016 - 2020',
          thanhTich: 'Tốt nghiệp loại Giỏi • GPA: 3.5/4.0',
        },
      ],
      kinhNghiem: [
        {
          id: 'kn-mau-1',
          congTy: 'Hệ thống Nhà hàng & Ẩm thực ABC',
          viTri: 'Quản lý Nhà hàng',
          thoiGian: '06/2022 - Hiện tại',
          moTa: '• Quản lý vận hành hàng ngày và điều phối đội ngũ 25 nhân viên phục vụ, bếp, thu ngân.\n• Kiểm soát định mức nguyên vật liệu, giảm tỷ lệ hao hụt xuống dưới 2% và tăng doanh thu 30% so với cùng kỳ.\n• Xử lý kịp thời phản hồi của khách hàng, duy trì mức đánh giá trung bình 4.8/5 sao.',
        },
        {
          id: 'kn-mau-2',
          congTy: 'Chuỗi Coffee & Tea House',
          viTri: 'Trợ lý Quản lý Cửa hàng',
          thoiGian: '09/2020 - 05/2022',
          moTa: '• Lập lịch ca làm việc, đào tạo nhân viên mới theo bộ tiêu chuẩn phục vụ.\n• Phối hợp bộ phận Marketing triển khai các chương trình ưu đãi theo mùa giúp tăng 20% lượng khách quay lại.',
        },
      ],
      kyNang: [
        { id: 'sk-1', ten: 'Quản lý vận hành F&B', mucDo: 'Xuất sắc' },
        { id: 'sk-2', ten: 'Đào tạo & Dẫn dắt đội ngũ', mucDo: 'Thành thạo' },
        { id: 'sk-3', ten: 'Kiểm soát chi phí & KPI doanh thu', mucDo: 'Thành thạo' },
        { id: 'sk-4', ten: 'Chăm sóc khách hàng & Xử lý tình huống', mucDo: 'Xuất sắc' },
      ],
      chungChi: [
        { id: 'cc-1', ten: 'Chứng chỉ Nghiệp vụ Quản lý Nhà hàng', toChuc: 'Học viện Quản trị Dịch vụ', nam: '2021' },
      ],
      duAn: [],
    };
  }

  if (tenLower.includes('tiêu chuẩn')) {
    return {
      thongTinCaNhan: {
        hoTen: 'Lê Quang Dũng',
        viTriUngTuyen: 'Business Development Executive',
        email: 'quangdung.sales@gmail.com',
        soDienThoai: '0901 234 567',
        diaChi: 'Quận Hoàng Mai, Hà Nội',
        website: 'linkedin.com/in/lequangdung',
        avatarUrl: '',
        coverColor: mau.mauChuDao || '#1f2937',
      },
      gioiThieu:
        'Với hơn 4 năm kinh nghiệm công tác ở vị trí Nhân viên Phát triển Kinh doanh tại các doanh nghiệp lớn, tôi có thế mạnh trong việc xây dựng mạng lưới khách hàng B2B và mở rộng thị phần. Trong năm 2025, tôi đã đóng góp vào việc tăng trưởng 15% doanh thu và hoàn thành 130% KPI quý. Mong muốn đồng hành phát triển cùng quý công ty.',
      hocVan: [
        {
          id: 'hv-mau-1',
          truong: 'Trường Đại học Ngoại Thương',
          chuyenNganh: 'Quản trị Kinh doanh',
          thoiGian: '2016 - 2020',
          thanhTich: 'Xếp loại Xuất sắc (GPA: 3.7/4.0) • Giải Nhì cuộc thi Business Case Competition',
        },
      ],
      kinhNghiem: [
        {
          id: 'kn-mau-1',
          congTy: 'Công ty TNHH ABC',
          viTri: 'Business Development Executive',
          thoiGian: '06/2022 - Hiện tại',
          moTa: '• Thu thập, phân tích thông tin thị trường và đề xuất chiến lược mở rộng tệp khách hàng doanh nghiệp.\n• Mở rộng hơn 50 khách hàng B2B mới, đóng góp tăng trưởng 15% doanh thu toàn khu vực.\n• Quản lý pipeline bán hàng trên hệ thống CRM, rút ngắn thời gian chốt hợp đồng từ 45 ngày xuống 30 ngày.',
        },
        {
          id: 'kn-mau-2',
          congTy: 'Công ty Cổ phần XYZ',
          viTri: 'Nhân viên Kinh doanh',
          thoiGian: '08/2020 - 05/2022',
          moTa: '• Tìm kiếm, tiếp cận và tư vấn giải pháp cho hơn 120 khách hàng doanh nghiệp vừa và nhỏ.\n• Duy trì tỷ lệ gia hạn hợp đồng đạt 88% và hoàn thành 115% chỉ tiêu doanh số năm.',
        },
      ],
      kyNang: [
        { id: 'sk-1', ten: 'Phát triển khách hàng B2B', mucDo: 'Xuất sắc' },
        { id: 'sk-2', ten: 'Đàm phán & Thương thuyết hợp đồng', mucDo: 'Thành thạo' },
        { id: 'sk-3', ten: 'Quản trị hệ thống CRM & Pipeline', mucDo: 'Thành thạo' },
        { id: 'sk-4', ten: 'Phân tích thị trường & Lập kế hoạch KPI', mucDo: 'Tốt' },
      ],
      chungChi: [],
      duAn: [],
    };
  }

  // Mặc định cho các mẫu mới khác Admin tải lên sau này
  const viTri = mau.viTriUngTuyen || 'Chuyên viên';
  return {
    thongTinCaNhan: {
      hoTen: 'Nguyễn Văn An',
      viTriUngTuyen: viTri,
      email: 'nguyenvanan.cv@gmail.com',
      soDienThoai: '0901 234 567',
      diaChi: 'TP. Hồ Chí Minh',
      website: 'linkedin.com/in/nguyenvanan',
      avatarUrl: '',
      coverColor: mau.mauChuDao || '#1a91f0',
    },
    gioiThieu: `${viTri} có kinh nghiệm thực chiến, tư duy hệ thống và định hướng kết quả rõ ràng. Luôn chủ động học hỏi công nghệ và quy trình mới để mang lại giá trị thiết thực cho doanh nghiệp.`,
    hocVan: [
      {
        id: 'hv-mau-1',
        truong: 'Đại học Công Nghệ TP.HCM (HUTECH)',
        chuyenNganh: viTri,
        thoiGian: '2019 - 2023',
        thanhTich: 'Tốt nghiệp loại Giỏi • GPA: 3.5/4.0',
      },
    ],
    kinhNghiem: [
      {
        id: 'kn-mau-1',
        congTy: 'Công ty Cổ phần Công Nghệ Việt',
        viTri,
        thoiGian: '2023 - Hiện tại',
        moTa: '• Phụ trách triển khai các dự án trọng điểm, đạt 120% chỉ tiêu KPI đề ra.\n• Phối hợp chặt chẽ cùng đội ngũ tối ưu quy trình làm việc, rút ngắn 20% thời gian thực hiện.',
      },
    ],
    kyNang: [
      { id: 'sk-1', ten: 'Chuyên môn ' + viTri, mucDo: 'Thành thạo' },
      { id: 'sk-2', ten: 'Giao tiếp & Phối hợp nhóm', mucDo: 'Tốt' },
      { id: 'sk-3', ten: 'Giải quyết vấn đề', mucDo: 'Tốt' },
    ],
    chungChi: [],
    duAn: [],
  };
}

/**
 * Áp dụng mẫu CV vào Zustand Store theo 1 trong 2 chế độ người dùng chọn:
 * - 'giu-noi-dung-mau': Nạp đầy đủ nội dung mẫu thực tế của mẫu CV đó để sửa nhanh
 * - 'tao-tu-dau': Giữ bố cục + màu của mẫu nhưng xóa trống nội dung để tự viết từ đầu
 */
export function apDungMauVoiCheDo(mau: MauCVItem, cheDo: 'giu-noi-dung-mau' | 'tao-tu-dau') {
  const store = useKhoLuuTruCV.getState();

  // Áp dụng cấu trúc mẫu cơ sở (không giữ dữ liệu cũ bị lẫn)
  store.apDungMauCV(mau.mauHeThongId, false);
  store.chuyenCheDoBoCuc(mau.kieuCot || '1-cot');
  store.capNhatDinhDang({
    mauChuDao: mau.mauChuDao || '#1a91f0',
    ngonNgu: mau.ngonNgu || 'vi',
  });

  if (cheDo === 'giu-noi-dung-mau') {
    const duLieuMau = taoNoiDungMauDayDu(mau);
    useKhoLuuTruCV.setState((state) => ({
      idCVHienTai: null,
      tieuDeCVHienTai: `CV ${mau.ten}`,
      cv: {
        ...state.cv,
        ...duLieuMau,
        thongTinCaNhan: {
          ...state.cv.thongTinCaNhan,
          ...(duLieuMau.thongTinCaNhan || {}),
        },
        anHienKhoi: {
          ...state.cv.anHienKhoi,
          'gioi-thieu': true,
          'hoc-van': true,
          'kinh-nghiem': true,
          'ky-nang': true,
          'chung-chi': (duLieuMau.chungChi?.length || 0) > 0,
          'du-an': (duLieuMau.duAn?.length || 0) > 0,
        },
      },
    }));
  } else {
    // Tạo lại từ đầu (trống hoàn toàn, chỉ giữ khung bố cục & màu chủ đạo của mẫu)
    useKhoLuuTruCV.setState((state) => ({
      idCVHienTai: null,
      tieuDeCVHienTai: `CV ${mau.ten}`,
      cv: {
        ...state.cv,
        thongTinCaNhan: {
          hoTen: '',
          viTriUngTuyen: '',
          email: '',
          soDienThoai: '',
          diaChi: '',
          website: '',
          avatarUrl: '',
          coverColor: mau.mauChuDao || '#1a91f0',
        },
        gioiThieu: '',
        hocVan: [],
        kinhNghiem: [],
        kyNang: [],
        duAn: [],
        chungChi: [],
      },
    }));
  }
}

interface ModalChonCheDoDungMauProps {
  mauChon: MauCVItem | null;
  onClose: () => void;
  onXacNhan: (mau: MauCVItem, cheDo: 'giu-noi-dung-mau' | 'tao-tu-dau') => void;
}

export const ModalChonCheDoDungMau: React.FC<ModalChonCheDoDungMauProps> = ({
  mauChon,
  onClose,
  onXacNhan,
}) => {
  if (!mauChon) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-[0_14px_40px_rgba(15,23,42,0.12)] border border-slate-200 max-w-md w-full p-6 relative space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer transition-colors"
          aria-label="Đóng"
        >
          <X size={17} strokeWidth={1.75} />
        </button>

        <div className="pr-6">
          <span className="inline-block text-[11px] font-semibold text-[#1B499F] bg-[#EEF3FB] border border-[#CFDDF4] px-2.5 py-0.5 rounded mb-2">
            Mẫu CV: {mauChon.ten}
          </span>
          <h3 className="text-base font-semibold text-slate-900">
            Bạn muốn bắt đầu với mẫu này như thế nào?
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Chọn giữ nguyên nội dung gợi ý của mẫu để sửa nhanh hoặc bắt đầu với trang trống.
          </p>
        </div>

        <div className="space-y-2.5">
          {/* Option 1: Dùng nội dung của mẫu CV */}
          <button
            type="button"
            onClick={() => onXacNhan(mauChon, 'giu-noi-dung-mau')}
            className="w-full p-4 rounded-xl border border-[#1B499F] bg-[#EEF3FB]/50 hover:bg-[#EEF3FB] text-left transition-colors cursor-pointer group flex items-start gap-3"
          >
            <div className="w-9 h-9 rounded-lg bg-[#1B499F] text-white flex items-center justify-center shrink-0">
              <FileText size={17} strokeWidth={1.75} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">
                  Giữ nội dung CV mẫu để sửa nhanh
                </p>
                <ArrowRight size={14} className="text-[#1B499F] shrink-0" />
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Hiển thị đầy đủ mục tiêu, học vấn, kinh nghiệm và kỹ năng mẫu có sẵn để bạn tham khảo và thay bằng thông tin của mình.
              </p>
            </div>
          </button>

          {/* Option 2: Tạo lại từ đầu (trang trống theo khung mẫu) */}
          <button
            type="button"
            onClick={() => onXacNhan(mauChon, 'tao-tu-dau')}
            className="w-full p-4 rounded-2xl border border-slate-200 hover:border-slate-400 bg-white hover:bg-slate-50 text-left transition cursor-pointer group flex items-start gap-3.5"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
              <PenLine size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-extrabold text-slate-900">
                  Tạo lại từ đầu (Trang trống)
                </p>
                <ArrowRight size={15} className="text-slate-400 group-hover:translate-x-0.5 transition shrink-0" />
              </div>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Giữ đúng bố cục và màu sắc của mẫu này, xóa trống toàn bộ nội dung để bạn tự điền mới hoàn toàn.
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalChonCheDoDungMau;
