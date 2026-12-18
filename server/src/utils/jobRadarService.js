// server/src/utils/jobRadarService.js
import crypto from 'crypto';

/**
 * Chuẩn hóa chuỗi tiếng Việt không dấu để so khớp từ khóa linh hoạt
 */
export function chuanHoaKhongDau(str = '') {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9+#.\s/-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function taoHashUrl(url = '') {
  return crypto.createHash('md5').update(String(url).trim().toLowerCase()).digest('hex');
}

export function taoSlug(str = '') {
  return chuanHoaKhongDau(str)
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-') || 'viec-lam';
}

function decodeHtmlEntities(str = '') {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function khopTuNguyen(textNorm, kw) {
  const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(textNorm);
}

const BAN_DO_DONG_NGHIA = [
  { nhom: ['kinh doanh', 'sales', 'sale', 'b2b', 'ban hang', 'account executive', 'business development', 'tu van ban hang', 'trinh duoc vien'], en: 'sales', tag: 'sales' },
  { nhom: ['marketing', 'digital marketing', 'content', 'seo', 'social media', 'truyen thong', 'pr'], en: 'marketing', tag: 'marketing' },
  { nhom: ['ke toan', 'accountant', 'tai chinh', 'finance', 'kiem toan', 'thu ngan'], en: 'accountant', tag: 'finance' },
  { nhom: ['nhan su', 'hr', 'tuyen dung', 'recruiter', 'hanh chinh', 'c&b'], en: 'hr recruiter', tag: 'hr' },
  { nhom: ['frontend', 'front-end', 'react', 'reactjs', 'vue', 'angular', 'ui developer'], en: 'frontend developer', tag: 'frontend' },
  { nhom: ['backend', 'back-end', 'nodejs', 'node.js', 'java', 'spring', 'dotnet', 'python', 'php', 'golang'], en: 'backend developer', tag: 'backend' },
  { nhom: ['mobile', 'flutter', 'react native', 'ios', 'android'], en: 'mobile developer', tag: 'mobile' },
  { nhom: ['lap trinh vien', 'developer', 'software engineer', 'coder', 'ky su phan mem', 'fullstack', 'full stack'], en: 'software developer', tag: 'dev' },
  { nhom: ['tester', 'qa', 'qc', 'kiem thu', 'automation test'], en: 'qa engineer', tag: 'qa' },
  { nhom: ['data analyst', 'data scientist', 'phan tich du lieu', 'business analyst'], en: 'data analyst', tag: 'data' },
  { nhom: ['thiet ke', 'designer', 'ui/ux', 'ui ux', 'do hoa', 'graphic'], en: 'ui ux designer', tag: 'design' },
  { nhom: ['quan ly du an', 'project manager', 'product manager', 'scrum'], en: 'product manager', tag: 'product' },
];

function timTuKhoaTiengAnh(viTri = '', kyNang = []) {
  const roleNorm = chuanHoaKhongDau(viTri);
  // Ưu tiên khớp theo CHỨC DANH trước
  for (const item of BAN_DO_DONG_NGHIA) {
    if (item.nhom.some((kw) => khopTuNguyen(roleNorm, kw))) {
      return { en: item.en, tag: item.tag };
    }
  }
  const tongHop = chuanHoaKhongDau(`${viTri} ${kyNang.join(' ')}`);
  for (const item of BAN_DO_DONG_NGHIA) {
    if (item.nhom.some((kw) => khopTuNguyen(tongHop, kw))) {
      return { en: item.en, tag: item.tag };
    }
  }
  return { en: 'sales', tag: 'business' };
}

/**
 * 1. Đọc & phân tích hồ sơ CV để rút trích thông tin tìm việc
 */
export function phanTichCVChoRadar(cvRecord) {
  const noiDung = cvRecord?.noi_dung_cv || cvRecord || {};
  const caNhan = noiDung.thongTinCaNhan || {};
  const hoTen = String(caNhan.hoTen || 'Ứng viên').trim();
  const viTri = String(caNhan.viTriUngTuyen || cvRecord?.tieu_de_cv || '').trim();
  const diaChi = String(caNhan.diaChi || 'TP. Hồ Chí Minh').trim();
  const gioiThieu = String(noiDung.gioiThieu || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

  const kyNangRaw = Array.isArray(noiDung.kyNang) ? noiDung.kyNang : [];
  const kyNang = kyNangRaw
    .map((k) => (typeof k === 'string' ? k : k?.ten || k?.tenKyNang || ''))
    .map((s) => String(s || '').trim())
    .filter((s) => s.length >= 2)
    .slice(0, 15);

  const kinhNghiem = Array.isArray(noiDung.kinhNghiem) ? noiDung.kinhNghiem : [];
  const duAn = Array.isArray(noiDung.duAn) ? noiDung.duAn : [];
  const hocVan = Array.isArray(noiDung.hocVan) ? noiDung.hocVan : [];

  // Suy luận chức danh nếu ứng viên chưa điền rõ vị trí ứng tuyển
  let viTriChuan = viTri
    .replace(/^cv\s*[-–:]?\s*/i, '')
    .trim();

  if (
    !viTriChuan ||
    chuanHoaKhongDau(viTriChuan).includes('chua dat ten') ||
    chuanHoaKhongDau(viTriChuan).includes('vi du')
  ) {
    const knDau = kinhNghiem.find((k) => k?.viTri && String(k.viTri).trim().length > 2);
    viTriChuan = knDau ? String(knDau.viTri).trim() : (kyNang[0] ? `Chuyên viên ${kyNang[0]}` : 'Nhân viên kinh doanh');
  }

  const { en: tuKhoaEn, tag: tagEn } = timTuKhoaTiengAnh(viTriChuan, kyNang);

  return {
    hoTen,
    viTri: viTriChuan,
    diaChi,
    gioiThieu,
    kyNang,
    soKinhNghiem: kinhNghiem.filter((k) => k?.congTy || k?.viTri).length,
    soDuAn: duAn.filter((d) => d?.tenDuAn).length,
    soHocVan: hocVan.filter((h) => h?.truong).length,
    kinhNghiem,
    duAn,
    tuKhoaEn,
    tagEn,
  };
}

/**
 * 2. Chấm điểm % phù hợp tập trung chủ yếu vào ĐÚNG VỊ TRÍ ỨNG TUYỂN
 * (không ép khắt khe yêu cầu kỹ năng để người dùng tự đọc mô tả chi tiết)
 */
export function chamDiemPhuHopViecLam(cvProfile, job) {
  const titleNorm = chuanHoaKhongDau(job.tieuDe || '');
  const descNorm = chuanHoaKhongDau(`${job.tieuDe || ''} ${job.congTy || ''} ${job.moTaNgan || ''} ${(job.tags || []).join(' ')}`);
  const roleNorm = chuanHoaKhongDau(cvProfile.viTri || '');

  // Các tin từ nguồn tìm theo đúng từ khóa vị trí tại Việt Nam (TopCV / CareerLink / VietnamWorks) có điểm nền cao
  const laNguonVN = ['TopCV', 'CareerLink', 'VietnamWorks'].includes(job.nguon);
  let diem = laNguonVN ? 68 : 42;
  const kyNangKhop = [];

  // A. Khớp trực tiếp vị trí ứng tuyển trong tiêu đề (tối đa +26 điểm)
  if (roleNorm && titleNorm.includes(roleNorm)) {
    diem += 26;
  } else {
    const roleWords = roleNorm.split(/\s+/).filter((w) => w.length >= 2 && !['nhan', 'vien', 'chuyen'].includes(w));
    const coreWords = roleWords.length > 0 ? roleWords : roleNorm.split(/\s+/).filter((w) => w.length >= 2);
    let hits = 0;
    for (const w of coreWords) {
      if (titleNorm.includes(w)) hits++;
    }
    if (coreWords.length > 0 && hits > 0) {
      diem += Math.min(22, Math.round((hits / coreWords.length) * 22));
    }
  }

  // Khớp đồng nghĩa ngành nghề (VD: Nhân viên kinh doanh <-> Sales / Business Development)
  for (const item of BAN_DO_DONG_NGHIA) {
    const cvThuocNhom = item.nhom.some((kw) => khopTuNguyen(roleNorm, kw));
    const jobThuocNhom = item.nhom.some((kw) => khopTuNguyen(titleNorm, kw));
    if (cvThuocNhom && jobThuocNhom) {
      diem += 10;
      break;
    }
  }

  // B. Cộng điểm thưởng nhẹ nếu có khớp kỹ năng trong CV (không bắt buộc)
  for (const skill of cvProfile.kyNang || []) {
    const skNorm = chuanHoaKhongDau(skill);
    if (skNorm.length >= 2 && descNorm.includes(skNorm)) {
      kyNangKhop.push(skill);
    }
  }
  if (kyNangKhop.length > 0) {
    diem += Math.min(8, kyNangKhop.length * 4);
  }

  const diemCuoi = Math.min(98, Math.max(45, diem));
  return {
    diemPhuHop: diemCuoi,
    kyNangKhop: [...new Set(kyNangKhop)].slice(0, 5),
  };
}

/**
 * Helper fetch có timeout an toàn
 */
async function fetchAnToan(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7',
        ...(options.headers || {}),
      },
    });
    return resp;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Nguồn 1: TopCV (https://www.topcv.vn/tim-viec-lam-<slug>)
 * Đọc trực tiếp danh sách tin thật theo đúng vị trí (hỗ trợ mở rộng qua SERPAPI_KEY nếu có)
 */
async function quetTopCV(cvProfile) {
  const slug = taoSlug(cvProfile.viTri || 'nhan-vien-kinh-doanh');
  const searchUrl = `https://www.topcv.vn/tim-viec-lam-${slug}?ref=you`;

  // Nếu người dùng đã điền SERPAPI_KEY trong server/.env -> ưu tiên lấy qua Google Jobs
  if (process.env.SERPAPI_KEY && process.env.SERPAPI_KEY.trim()) {
    try {
      const q = encodeURIComponent(`${cvProfile.viTri} Vietnam`);
      const apiUrl = `https://serpapi.com/search.json?engine=google_jobs&q=${q}&hl=vi&api_key=${encodeURIComponent(process.env.SERPAPI_KEY.trim())}`;
      const resp = await fetchAnToan(apiUrl, {}, 8000);
      if (resp.ok) {
        const data = await resp.json();
        const jobs = (data.jobs_results || []).slice(0, 10).map((j) => {
          const applyLink = j.apply_options?.[0]?.link || j.related_links?.[0]?.link || searchUrl;
          const via = String(j.via || 'TopCV').replace(/^via\s+/i, '');
          return {
            tieuDe: j.title || cvProfile.viTri,
            congTy: j.company_name || 'Nhà tuyển dụng',
            mucLuong: j.detected_extensions?.salary || 'Thỏa thuận',
            diaDiem: j.location || 'Việt Nam',
            nguon: via,
            urlGoc: applyLink,
            moTaNgan: String(j.description || '').slice(0, 180),
            ngayDang: new Date().toISOString(),
            tags: [],
          };
        });
        if (jobs.length > 0) return { nguon: 'TopCV', ok: true, jobs, searchUrl };
      }
    } catch {
      // Fallback sang đọc trang công khai TopCV
    }
  }

  try {
    const resp = await fetchAnToan(
      `https://www.topcv.vn/tim-viec-lam-${slug}`,
      { headers: { Accept: 'text/html,application/xhtml+xml' } },
      14000
    );
    if (!resp.ok) return { nguon: 'TopCV', ok: false, jobs: [], searchUrl };
    const html = await resp.text();

    const jobs = [];
    const seen = new Set();

    // Tách theo từng khối job-item-search-result trên TopCV để lấy đủ Tiêu đề + Công ty + Lương + Địa điểm
    const blocks = html.split(/class=["'][^"']*job-item-search-result[^"']*["']/i).slice(1, 25);
    for (const block of blocks) {
      const linkMatch = block.match(/href=["'](https:\/\/www\.topcv\.vn\/viec-lam\/[^"']+\.html[^"']*)["'][^>]*>([\s\S]{1,400}?)<\/a>/i);
      if (!linkMatch) continue;

      const cleanUrl = linkMatch[1].split('?')[0];
      if (seen.has(cleanUrl)) continue;

      const rawTitle = decodeHtmlEntities(linkMatch[2].replace(/<[^>]+>/g, ' '));
      if (!rawTitle || rawTitle.length < 5) continue;
      seen.add(cleanUrl);

      const companyMatch =
        block.match(/class=["'][^"']*company-name[^"']*["'][^>]*>([\s\S]{1,250}?)<\/a>/i) ||
        block.match(/class=["'][^"']*company[^"']*["'][^>]*title=["']([^"']{3,150})["']/i);
      const congTy = companyMatch
        ? decodeHtmlEntities(companyMatch[1].replace(/<[^>]+>/g, ' '))
        : 'Doanh nghiệp trên TopCV';

      const salaryMatch = block.match(/class=["'][^"']*title-salary[^"']*["'][^>]*>([\s\S]{1,120}?)<\/label>/i) ||
        block.match(/class=["'][^"']*salary[^"']*["'][^>]*>([\s\S]{1,120}?)<\/(?:label|span|div)>/i);
      const mucLuong = salaryMatch
        ? decodeHtmlEntities(salaryMatch[1].replace(/<[^>]+>/g, ' '))
        : 'Thỏa thuận';

      const locMatch = block.match(/class=["'][^"']*address[^"']*["'][^>]*>([\s\S]{1,150}?)<\/(?:label|span|div)>/i);
      const diaDiem = locMatch
        ? decodeHtmlEntities(locMatch[1].replace(/<[^>]+>/g, ' '))
        : 'Việt Nam';

      const logoMatch = block.match(/(?:data-src|src)=["'](https:\/\/[^"']+?company_logos[^"']+?)["']/i);
      const logoCongTy = logoMatch ? logoMatch[1] : null;

      jobs.push({
        tieuDe: rawTitle,
        congTy: congTy || 'Doanh nghiệp trên TopCV',
        logoCongTy,
        mucLuong: mucLuong || 'Thỏa thuận',
        diaDiem: diaDiem || 'Việt Nam',
        nguon: 'TopCV',
        urlGoc: cleanUrl,
        moTaNgan: `Tin tuyển dụng vị trí ${rawTitle} trên TopCV.`,
        ngayDang: new Date().toISOString(),
        tags: [cvProfile.viTri],
      });
      if (jobs.length >= 10) break;
    }

    // Fallback nếu cấu trúc class thay đổi: lấy trực tiếp các thẻ <a> trỏ tới /viec-lam/*.html
    if (jobs.length === 0) {
      const aRegex = /href=["'](https:\/\/www\.topcv\.vn\/viec-lam\/[^"']+\.html[^"']*)["'][^>]*>([\s\S]{1,350}?)<\/a>/gi;
      let m;
      while ((m = aRegex.exec(html)) !== null && jobs.length < 10) {
        const cleanUrl = m[1].split('?')[0];
        if (seen.has(cleanUrl)) continue;
        const title = decodeHtmlEntities(m[2].replace(/<[^>]+>/g, ' '));
        if (title.length < 8) continue;
        seen.add(cleanUrl);
        jobs.push({
          tieuDe: title,
          congTy: 'Doanh nghiệp trên TopCV',
          mucLuong: 'Thỏa thuận',
          diaDiem: 'Việt Nam',
          nguon: 'TopCV',
          urlGoc: cleanUrl,
          moTaNgan: `Tin tuyển dụng vị trí ${title} trên TopCV.`,
          ngayDang: new Date().toISOString(),
          tags: [cvProfile.viTri],
        });
      }
    }

    return { nguon: 'TopCV', ok: jobs.length > 0, jobs, searchUrl };
  } catch {
    return { nguon: 'TopCV', ok: false, jobs: [], searchUrl };
  }
}

/**
 * Nguồn 2: CareerLink (https://www.careerlink.vn/vieclam/list?keyword_use=A&keyword=...)
 */
async function quetCareerLink(cvProfile) {
  const kw = encodeURIComponent(cvProfile.viTri || 'nhân viên kinh doanh');
  const searchUrl = `https://www.careerlink.vn/vieclam/list?keyword_use=A&keyword=${kw}`;
  try {
    const resp = await fetchAnToan(searchUrl, { headers: { Accept: 'text/html,application/xhtml+xml' } }, 10000);
    if (!resp.ok) return { nguon: 'CareerLink', ok: false, jobs: [], searchUrl };
    const html = await resp.text();

    const jobs = [];
    const seen = new Set();

    // Tách từng thẻ li.list-group-item chứa bài tuyển dụng trên CareerLink
    const cards = html.split(/class=["'][^"']*job-item[^"']*["']/i).slice(1, 25);
    for (const card of cards) {
      const linkMatch =
        card.match(/href=["'](\/tim-viec-lam\/[^"']+\/\d+)["'][^>]*title=["']([^"']{5,180})["']/i) ||
        card.match(/title=["']([^"']{5,180})["'][^>]*href=["'](\/tim-viec-lam\/[^"']+\/\d+)["']/i);
      if (!linkMatch) continue;

      const isTitleFirst = !linkMatch[1].startsWith('/');
      const path = isTitleFirst ? linkMatch[2] : linkMatch[1];
      const title = decodeHtmlEntities(isTitleFirst ? linkMatch[1] : linkMatch[2]);
      if (seen.has(path) || title.length < 5) continue;
      seen.add(path);

      const compMatch = card.match(/class=["'][^"']*job-company[^"']*["'][^>]*>([\s\S]{1,200}?)<\/a>/i);
      const congTy = compMatch
        ? decodeHtmlEntities(compMatch[1].replace(/<[^>]+>/g, ' '))
        : 'Doanh nghiệp trên CareerLink';

      const salMatch = card.match(/class=["'][^"']*job-salary[^"']*["'][^>]*>([\s\S]{1,120}?)<\/span>/i);
      const mucLuong = salMatch
        ? decodeHtmlEntities(salMatch[1].replace(/<[^>]+>/g, ' '))
        : 'Cạnh tranh / Thỏa thuận';

      const locMatch = card.match(/class=["'][^"']*job-location[^"']*["'][^>]*>([\s\S]{1,150}?)<\/div>/i);
      const diaDiem = locMatch
        ? decodeHtmlEntities(locMatch[1].replace(/<[^>]+>/g, ' '))
        : 'Việt Nam';

      const logoMatch = card.match(/(?:data-src|src)=["'](https:\/\/[^"']+?(?:logo|company)[^"']+?\.(?:png|jpg|jpeg|webp)[^"']*)["']/i);
      const logoCongTy = logoMatch ? logoMatch[1] : null;

      jobs.push({
        tieuDe: title,
        congTy: congTy || 'Doanh nghiệp trên CareerLink',
        logoCongTy,
        mucLuong: mucLuong || 'Thỏa thuận',
        diaDiem: diaDiem || 'Việt Nam',
        nguon: 'CareerLink',
        urlGoc: `https://www.careerlink.vn${path}`,
        moTaNgan: `Tin tuyển dụng vị trí ${title} trên CareerLink.`,
        ngayDang: new Date().toISOString(),
        tags: [cvProfile.viTri],
      });
      if (jobs.length >= 10) break;
    }

    // Fallback nếu cấu trúc thẻ bọc khác: quét trực tiếp link /tim-viec-lam/.../id
    if (jobs.length === 0) {
      const aRegex = /href=["'](\/tim-viec-lam\/[^"']+\/\d+)["'][^>]*>([\s\S]{1,260}?)<\/a>/gi;
      let m;
      while ((m = aRegex.exec(html)) !== null && jobs.length < 10) {
        const path = m[1];
        if (seen.has(path)) continue;
        const title = decodeHtmlEntities(m[2].replace(/<[^>]+>/g, ' '));
        if (title.length < 6) continue;
        seen.add(path);
        jobs.push({
          tieuDe: title,
          congTy: 'Doanh nghiệp trên CareerLink',
          mucLuong: 'Thỏa thuận',
          diaDiem: 'Việt Nam',
          nguon: 'CareerLink',
          urlGoc: `https://www.careerlink.vn${path}`,
          moTaNgan: `Tin tuyển dụng vị trí ${title} trên CareerLink.`,
          ngayDang: new Date().toISOString(),
          tags: [cvProfile.viTri],
        });
      }
    }

    return { nguon: 'CareerLink', ok: jobs.length > 0, jobs, searchUrl };
  } catch {
    return { nguon: 'CareerLink', ok: false, jobs: [], searchUrl };
  }
}

/**
 * Nguồn 3: VietnamWorks Public Search API (Miễn phí 100%, không cần API Key, dữ liệu Việt Nam chuẩn xác)
 */
async function quetVietnamWorks(cvProfile) {
  const kw = cvProfile.viTri || 'nhân viên kinh doanh';
  const searchUrl = `https://www.vietnamworks.com/viec-lam?q=${encodeURIComponent(kw)}`;
  try {
    const resp = await fetchAnToan(
      'https://ms.vietnamworks.com/job-search/v1.0/search',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          query: kw,
          hitsPerPage: 10,
          page: 0,
        }),
      },
      8000
    );
    if (!resp.ok) return { nguon: 'VietnamWorks', ok: false, jobs: [], searchUrl };
    const data = await resp.json();
    const jobs = (data.data || []).slice(0, 10).map((j) => {
      const cities = (j.workingLocations || [])
        .map((l) => l.cityNameVI || l.cityName)
        .filter(Boolean);
      return {
        tieuDe: j.jobTitle || kw,
        congTy: j.companyName || 'Doanh nghiệp trên VietnamWorks',
        logoCongTy: j.companyLogo && String(j.companyLogo).startsWith('http') ? j.companyLogo : null,
        mucLuong: j.prettySalary || 'Thỏa thuận',
        diaDiem: cities.length > 0 ? [...new Set(cities)].slice(0, 2).join(', ') : 'Việt Nam',
        nguon: 'VietnamWorks',
        urlGoc: j.jobUrl || searchUrl,
        moTaNgan: String(j.jobDescription || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 180),
        ngayDang: j.approvedOn || new Date().toISOString(),
        tags: (j.skills || []).map((s) => s.skillName).filter(Boolean),
      };
    });
    return { nguon: 'VietnamWorks', ok: jobs.length > 0, jobs, searchUrl };
  } catch {
    return { nguon: 'VietnamWorks', ok: false, jobs: [], searchUrl };
  }
}

/**
 * 3. Tổng hợp quét nhiều nguồn Việt Nam song song (TopCV, CareerLink, VietnamWorks), chống trùng lặp
 */
export async function quetViecLamTuNguonNgoai(cvProfile, nguonChoPhep = ['topcv', 'careerlink', 'vietnamworks']) {
  const dsNguon = Array.isArray(nguonChoPhep) && nguonChoPhep.length > 0
    ? nguonChoPhep.map((s) => String(s).toLowerCase())
    : ['topcv', 'careerlink', 'vietnamworks'];

  const tasks = [];
  if (dsNguon.includes('topcv')) tasks.push(quetTopCV(cvProfile));
  if (dsNguon.includes('careerlink')) tasks.push(quetCareerLink(cvProfile));
  if (dsNguon.includes('vietnamworks') || dsNguon.includes('open-api')) {
    tasks.push(quetVietnamWorks(cvProfile));
  }

  const results = await Promise.allSettled(tasks);
  const rawJobs = [];
  const thongKeNguon = [];

  for (const r of results) {
    if (r.status === 'fulfilled' && r.value) {
      thongKeNguon.push({
        nguon: r.value.nguon,
        ketNoiDuoc: r.value.ok,
        soTin: r.value.jobs.length,
        searchUrl: r.value.searchUrl || null,
      });
      rawJobs.push(...r.value.jobs);
    }
  }

  // Lọc trùng theo URL và chấm điểm theo vị trí ứng tuyển
  const seen = new Set();
  const scoredJobs = [];
  for (const job of rawJobs) {
    if (!job.urlGoc) continue;
    const hash = taoHashUrl(job.urlGoc);
    if (seen.has(hash)) continue;
    seen.add(hash);

    const { diemPhuHop, kyNangKhop } = chamDiemPhuHopViecLam(cvProfile, job);
    scoredJobs.push({
      ...job,
      hashUrl: hash,
      diemPhuHop,
      kyNangKhop,
    });
  }

  // Sắp xếp điểm cao nhất lên đầu, đồng thời xen kẽ đều các nguồn (TopCV, CareerLink, VietnamWorks)
  scoredJobs.sort((a, b) => b.diemPhuHop - a.diemPhuHop);

  const kwEncoded = encodeURIComponent(cvProfile.viTri || 'nhân viên kinh doanh');
  const slug = taoSlug(cvProfile.viTri || 'nhan-vien-kinh-doanh');

  return {
    danhSachViec: scoredJobs.slice(0, 18),
    thongKeNguon,
    lienKetTimNhanh: [
      {
        ten: 'TopCV',
        moTa: `Xem toàn bộ tin "${cvProfile.viTri}" trên TopCV`,
        url: `https://www.topcv.vn/tim-viec-lam-${slug}?ref=you`,
      },
      {
        ten: 'CareerLink',
        moTa: `Xem toàn bộ tin "${cvProfile.viTri}" trên CareerLink`,
        url: `https://www.careerlink.vn/vieclam/list?keyword_use=A&keyword=${kwEncoded}`,
      },
    ],
  };
}

/**
 * 4. Tạo bản CV Tham Khảo ấn tượng hơn dựa trên chính thông tin CV người dùng + gợi ý mẫu đẹp cùng ngành
 */
export async function taoGoiYCVThamKhao(cvRecord, danhSachMauDb = []) {
  const profile = phanTichCVChoRadar(cvRecord);
  const roleNorm = chuanHoaKhongDau(profile.viTri);

  const diemCanCaiThien = [];
  let diemHienTai = 58;

  if (!profile.gioiThieu || profile.gioiThieu.length < 70) {
    diemCanCaiThien.push('Phần giới thiệu bản thân còn ngắn, chưa nêu rõ mục tiêu và giá trị nổi bật theo vị trí ứng tuyển.');
  } else {
    diemHienTai += 10;
  }

  if (profile.kyNang.length < 5) {
    diemCanCaiThien.push('Danh sách kỹ năng chuyên môn còn ít — nên bổ sung 6 đến 8 kỹ năng cốt lõi sát với mô tả công việc.');
  } else {
    diemHienTai += 12;
  }

  if (profile.soKinhNghiem === 0 && profile.soDuAn === 0) {
    diemCanCaiThien.push('Chưa có mục Kinh nghiệm làm việc hoặc Dự án nổi bật kèm kết quả đo lường cụ thể (%, doanh số, số người dùng).');
  } else {
    diemHienTai += 10;
    const coSoLieu = JSON.stringify(profile.kinhNghiem).match(/\d+\s*(%|trieu|triệu|nguoi|người|khach|khách|du an|dự án|\+)/i);
    if (!coSoLieu) {
      diemCanCaiThien.push('Mô tả kinh nghiệm/dự án chưa lượng hóa bằng con số cụ thể (theo phương pháp STAR).');
    } else {
      diemHienTai += 6;
    }
  }

  const topSkills = profile.kyNang.length > 0 ? profile.kyNang.slice(0, 5).join(', ') : 'tư duy giải quyết vấn đề, giao tiếp và làm việc nhóm';
  let gioiThieuNangCap =
    `${profile.viTri} chủ động, có nền tảng vững chắc về ${topSkills}. ` +
    `Tập trung tạo ra kết quả đo lường được trong công việc, tối ưu quy trình vận hành và luôn sẵn sàng đóng góp vào mục tiêu tăng trưởng của doanh nghiệp ngay từ những tuần đầu tiên.`;

  let gachDauDongKinhNghiemMau = [
    `Phụ trách triển khai các hạng mục chính ở vai trò ${profile.viTri}, ứng dụng ${topSkills} giúp nâng cao hiệu suất công việc thêm 25%.`,
    `Phối hợp chặt chẽ với các bộ phận liên quan để chuẩn hóa quy trình làm việc, rút ngắn 20% thời gian xử lý và đảm bảo đúng tiến độ cam kết.`,
    `Chủ động phân tích dữ liệu phản hồi thực tế để đề xuất cải tiến, góp phần nâng cao chất lượng sản phẩm/dịch vụ và trải nghiệm khách hàng.`,
  ];

  // Nếu người dùng đã cấu hình GEMINI_API_KEY trong .env -> nâng cấp thêm câu chữ mượt mà hơn
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()) {
    try {
      const prompt =
        `Bạn là chuyên gia tư vấn CV tại Việt Nam. Hãy viết lại 1 đoạn Giới thiệu bản thân (tối đa 3 câu) và 3 gạch đầu dòng kinh nghiệm chuẩn STAR có số liệu mẫu cho ứng viên tên "${profile.hoTen}", vị trí "${profile.viTri}", kỹ năng: ${topSkills}. ` +
        `Trả về JSON thuần theo cấu trúc {"gioiThieu":"...","kinhNghiem":["...","...","..."]}.`;
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY.trim())}`;
      const resp = await fetchAnToan(
        geminiUrl,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        },
        7000
      );
      if (resp.ok) {
        const data = await resp.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (parsed.gioiThieu) gioiThieuNangCap = parsed.gioiThieu;
          if (Array.isArray(parsed.kinhNghiem) && parsed.kinhNghiem.length >= 2) {
            gachDauDongKinhNghiemMau = parsed.kinhNghiem.slice(0, 4);
          }
        }
      }
    } catch {
      // Giữ bản nâng cấp cục bộ ổn định
    }
  }

  const mauMacDinh = [
    {
      id: 'mau-sang-tao',
      tenMau: 'Ấn Tượng Hiện Đại (2 Cột Cân Đối)',
      phongCach: 'Ấn tượng',
      viTri: 'Lập trình viên • Marketing • Thiết kế',
      mauChuDao: '#2563eb',
      boCuc: '2 Cột (35-65)',
      lyDoDeXuat: 'Tạo điểm nhấn thị giác ngay ở phần đầu, giúp nổi bật kỹ năng cốt lõi và dự án thực tế.',
    },
    {
      id: 'mau-chuyen-nghiep',
      tenMau: 'Chuyên Nghiệp Doanh Nghiệp (Executive)',
      phongCach: 'Chuyên nghiệp',
      viTri: 'Kinh doanh • Quản lý • Tài chính',
      mauChuDao: '#0f766e',
      boCuc: '2 Cột (35-65)',
      lyDoDeXuat: 'Bố cục rõ ràng, làm nổi bật thành tích KPI và quá trình công tác theo trình tự thời gian.',
    },
    {
      id: 'mau-tieu-chuan',
      tenMau: 'Tinh Gọn Chuẩn ATS (1 Cột)',
      phongCach: 'Đơn giản',
      viTri: 'Mọi ngành nghề • Tập đoàn lớn',
      mauChuDao: '#0f172a',
      boCuc: '1 Cột ATS',
      lyDoDeXuat: 'Tối ưu 100% cho hệ thống lọc hồ sơ tự động ATS, dễ đọc nhanh trong 6 giây đầu.',
    },
  ];

  const mauTuDb = (danhSachMauDb || []).map((m) => ({
    id: m.mau_he_thong_id || 'mau-hien-dai',
    tenMau: m.ten_mau,
    phongCach: m.loai_phong_cach === 'an-tuong' ? 'Ấn tượng' : m.loai_phong_cach === 'chuyen-nghiep' ? 'Chuyên nghiệp' : 'Đơn giản',
    viTri: m.vi_tri_ung_tuyen || 'Mọi ngành nghề',
    mauChuDao: m.mau_chu_dao || '#1a91f0',
    boCuc: m.so_cot || '2 Cột (35-65)',
    anhXemTruoc: m.anh_xem_truoc || null,
    lyDoDeXuat: m.mo_ta || `Thiết kế tối ưu cho vị trí ${m.vi_tri_ung_tuyen || profile.viTri}.`,
    khopViTri: chuanHoaKhongDau(m.vi_tri_ung_tuyen || '').includes(roleNorm.split(' ')[0] || ''),
  }));

  mauTuDb.sort((a, b) => Number(b.khopViTri) - Number(a.khopViTri));
  const mauDeXuat = [...mauTuDb.slice(0, 3), ...mauMacDinh].slice(0, 3);

  // Liên kết 3 nguồn CV tham khảo bên ngoài theo đúng vị trí CV của người dùng:
  // 1. TopCV (topcv.vn)  2. CVwizard (cvwizard.com/vi/mẫu-cv-xin-việc)  3. Việc Làm 24h (vieclam24h.vn/mau-cv)
  const roleSlug = taoSlug(profile.viTri || 'nhan-vien-kinh-doanh');
  const cvwizardRolePath =
    roleNorm.includes('lap trinh') || roleNorm.includes('developer') || roleNorm.includes('it')
      ? 'https://www.cvwizard.com/vi/v%C3%AD-d%E1%BB%A5-cv/it'
      : roleNorm.includes('ngan hang') || roleNorm.includes('tai chinh') || roleNorm.includes('ke toan')
      ? 'https://www.cvwizard.com/vi/v%C3%AD-d%E1%BB%A5-cv/ng%C3%A2n-h%C3%A0ng'
      : 'https://www.cvwizard.com/vi/m%E1%BA%ABu-cv-xin-vi%E1%BB%87c';

  let topcvRoleUrl = `https://www.topcv.vn/mau-cv-${roleSlug}`;
  let topcvThumb = null;

  // Lấy trực tiếp đường dẫn & ảnh xem trước CV đúng vị trí trên TopCV (timeout nhanh 5s)
  try {
    const respTop = await fetchAnToan(
      topcvRoleUrl,
      { headers: { Accept: 'text/html' } },
      5000
    );
    if (respTop.ok) {
      const htmlTop = await respTop.text();
      const snapMatch = htmlTop.match(
        /https:\/\/www\.topcv\.vn\/cv\/snapshot\/template-cv\/[^\s"'<>\\]+\.webp/i
      );
      if (snapMatch) topcvThumb = snapMatch[0];
    } else {
      topcvRoleUrl = 'https://www.topcv.vn/mau-cv-tieng-viet/mau-an-tuong';
    }
  } catch {
    topcvRoleUrl = 'https://www.topcv.vn/mau-cv-tieng-viet/mau-an-tuong';
  }

  const nguonThamKhaoNgoai = [
    {
      nguon: 'TopCV.vn',
      tieuDe: `Mẫu CV "${profile.viTri}" chuẩn ATS trên TopCV`,
      moTa: `Xem trực tiếp các mẫu CV thực tế dành riêng cho vị trí ${profile.viTri} cùng cách trình bày kinh nghiệm & kỹ năng trên TopCV.`,
      url: topcvRoleUrl,
      anhXemTruoc: topcvThumb,
      nhanNut: 'Xem mẫu CV',
      mauNhan: '#00b14f',
      kieuCot: '1-cot',
    },
    {
      nguon: 'CVwizard.com',
      tieuDe: `Mẫu CV xin việc "${profile.viTri}" trên CVwizard`,
      moTa: `Tham khảo bộ mẫu CV chuyên nghiệp và ví dụ nội dung thực tế cho vị trí ${profile.viTri} trên CVwizard Tiếng Việt.`,
      url: cvwizardRolePath,
      anhXemTruoc: null,
      nhanNut: 'Xem mẫu CV',
      mauNhan: '#2563eb',
      kieuCot: '2-cot',
    },
    {
      nguon: 'Việc Làm 24h',
      tieuDe: `Kho mẫu CV "${profile.viTri}" trên Việc Làm 24h`,
      moTa: `Khám phá các mẫu CV đẹp, bố cục hiện đại theo ngành nghề ${profile.viTri} trên Việc Làm 24h.`,
      url: 'https://vieclam24h.vn/mau-cv',
      anhXemTruoc: null,
      nhanNut: 'Xem mẫu CV',
      mauNhan: '#6d28d9',
      kieuCot: '2-cot',
    },
  ];

  return {
    hoSoPhanTich: {
      hoTen: profile.hoTen,
      viTri: profile.viTri,
      kyNang: profile.kyNang,
      diemHienTai: Math.min(92, diemHienTai),
      diemSauNangCap: Math.min(98, Math.max(90, diemHienTai + 18)),
    },
    diemCanCaiThien:
      diemCanCaiThien.length > 0
        ? diemCanCaiThien
        : ['Hồ sơ đã khá đầy đủ — có thể nâng cấp câu chữ theo hướng nhấn mạnh số liệu kết quả để tăng tỷ lệ gọi phỏng vấn.'],
    cvThamKhaoNangCap: {
      hoTen: profile.hoTen,
      viTri: profile.viTri,
      gioiThieuHienTai: profile.gioiThieu || '(Chưa nhập phần giới thiệu bản thân)',
      gioiThieuNangCap,
      kyNangGoiY:
        profile.kyNang.length >= 4
          ? profile.kyNang.slice(0, 8)
          : [...profile.kyNang, 'Giải quyết vấn đề', 'Giao tiếp & Phối hợp nhóm', 'Quản lý thời gian'].slice(0, 8),
      kinhNghiemMauSTAR: gachDauDongKinhNghiemMau,
    },
    mauDeXuat,
    nguonThamKhaoNgoai,
  };
}
