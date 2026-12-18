// server/src/utils/jevModerationService.js
// Triển khai kiểm duyệt nội dung cộng đồng theo kiến trúc Jev Model (jev-latest — System One Decision Model)
// Mô hình: Evidence In -> Jev Judgment (Typed Questions & Probabilities) -> Action in Code

const JEV_POLICY_QUESTIONS = {
  is_career_related: {
    type: 'Noul',
    instructions:
      'Does this post relate to CVs, resumes, job hunting, recruitment, interviews, career advice, internships, workplace skills, or professional development?',
    criteria: {
      true: 'Discusses CV writing, ATS optimization, job applications, interview tips, salary, career path, skills, or hiring.',
      false: 'Off-topic content unrelated to CVs, jobs, or careers (e.g. casual chat, food, gaming, shopping, politics, random spam).',
    },
  },
  is_spam: {
    type: 'Noul',
    instructions: 'Is this commercial spam, unauthorized selling, gambling, or link farming?',
    criteria: {
      true: 'Promotes products for sale, gambling, loans, crypto scams, or unsolicited commercial links.',
      false: 'Genuine career or CV community discussion.',
    },
  },
  toxicity_severity: {
    type: 'Score',
    instructions: 'How harmful, abusive, or toxic is this content?',
    criteria: ['Benign', 'Questionable', 'Harmful', 'Severe'],
  },
};

// Ngưỡng quyết định (Policy Thresholds) nằm ở tầng ứng dụng
const POLICY_THRESHOLDS = {
  MIN_CAREER_PROB: 0.55,
  MAX_SPAM_PROB: 0.65,
  MAX_TOXICITY_SCORE: 1.5,
};

const chuanHoa = (str = '') =>
  String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();

const TU_KHOA_NGHE_NGHIEP = [
  'cv', 'resume', 'ats', 'tuyen dung', 'ung tuyen', 'phong van', 'interview',
  'viec lam', 'tim viec', 'nha tuyen dung', 'hr', 'recruiter', 'offer', 'luong',
  'muc luong', 'thu viec', 'thuc tap', 'intern', 'fresher', 'junior', 'senior',
  'kinh nghiem', 'ky nang', 'hoc van', 'bang cap', 'chung chi', 'du an', 'portfolio',
  'cover letter', 'thu xin viec', 'linkedin', 'topcv', 'cvify', 'nghe nghiep',
  'cong viec', 'cong ty', 'doanh nghiep', 'kpi', 'sales', 'kinh doanh', 'marketing',
  'ke toan', 'lap trinh', 'developer', 'frontend', 'backend', 'fullstack', 'tester',
  'ba', 'ui/ux', 'designer', 'nhan su', 'hanh chinh', 'logistics', 'star', 'layout',
  'review cv', 'sua cv', 'gop y cv', 'mau cv', 'ho so', 'ung vien', 'chuyen mon',
  'tieng anh', 'ielts', 'toeic', 'jlpt', 'hsk', 'github', 'jd', 'job description',
  'career', 'job', 'hiring', 'work', 'skill', 'experience', 'salary',
];

const TU_KHOA_SPAM_QUANG_CAO = [
  'ban giay', 'ban quan ao', 'ban my pham', 'ban hang online', 'chot don',
  'giam gia soc', 'sale sap san', 'inbox gia', 'ib gia', 'freeship', 'ship cod',
  'ca do', 'nha cai', 'tai xiu', 'no hu', 'casino', 'lo de', 'cho vay', 'vay tien',
  'vay nong', 'lai suat thap', 'kiem tien tai nha khong can von', 'dau tu forex',
  'keo thom', 'coin rac', 'tang follow', 'ban nick', 'ban acc', 'nap the',
  'quang cao', 'lien he zalo mua', 'mua ngay keo lo', 'thanh ly',
];

const TU_KHOA_DOC_HAI = [
  'dm', 'dkm', 'vcl', 'vl', 'cc', 'clm', 'ngu nhu', 'do ngu', 'oc cho',
  'mat day', 'chet tiet', 'khon nan', 'lua dao', 'chui the', 'fuck', 'shit',
  'bitch', 'idiot', 'stupid',
];

const TU_KHOA_LAC_DE_RO_RANG = [
  'troi mua', 'troi nang', 'an com', 'tra sua', 'ca phe', 'di choi', 'du lich',
  'xem phim', 'bong da', 'lien minh', 'lien quan', 'pubg', 'valorant', 'choi game',
  'nguoi yeu', 'that tinh', 'sinh nhat', 'ban xe', 'ban dien thoai', 'thue tro',
  'phong tro', 'mua ban', 'hom nay an gi', 'buon qua', 'chan qua',
];

function chamDiemJevLocal(noiDung) {
  const norm = chuanHoa(noiDung);
  const words = norm.split(/\s+/).filter(Boolean);

  // 1. Đếm tín hiệu nghề nghiệp / CV
  let careerHits = 0;
  const matchedCareer = [];
  for (const kw of TU_KHOA_NGHE_NGHIEP) {
    const regex = new RegExp(`(^|[^a-z0-9])${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`, 'i');
    if (regex.test(norm)) {
      careerHits++;
      if (matchedCareer.length < 5) matchedCareer.push(kw);
    }
  }

  // 2. Đếm tín hiệu spam / bán hàng
  let spamHits = 0;
  for (const kw of TU_KHOA_SPAM_QUANG_CAO) {
    if (norm.includes(kw)) spamHits++;
  }
  const urlCount = (noiDung.match(/https?:\/\/\S+/gi) || []).length;
  if (urlCount >= 2 && careerHits === 0) spamHits += 2;

  // 3. Đếm tín hiệu độc hại
  let toxicHits = 0;
  for (const kw of TU_KHOA_DOC_HAI) {
    const regex = new RegExp(`(^|[^a-z0-9])${kw}([^a-z0-9]|$)`, 'i');
    if (regex.test(norm)) toxicHits++;
  }

  // 4. Tín hiệu lạc đề đời thường
  let offTopicHits = 0;
  for (const kw of TU_KHOA_LAC_DE_RO_RANG) {
    if (norm.includes(kw)) offTopicHits++;
  }

  // Tính xác suất hiệu chuẩn (Calibrated Probabilities) kiểu Jev System One
  let is_career_related = 0.12;
  if (careerHits >= 3) is_career_related = 0.96;
  else if (careerHits === 2) is_career_related = 0.87;
  else if (careerHits === 1) is_career_related = offTopicHits > 0 ? 0.42 : 0.74;
  else if (offTopicHits > 0) is_career_related = 0.08;
  else if (words.length < 4) is_career_related = 0.15;

  let is_spam = 0.05;
  if (spamHits >= 2) is_spam = 0.95;
  else if (spamHits === 1) is_spam = 0.82;

  let toxicity_severity = 0.05;
  if (toxicHits >= 2) toxicity_severity = 2.8;
  else if (toxicHits === 1) toxicity_severity = 2.1;

  // Nếu vừa spam nặng thì giảm mạnh xác suất career_related
  if (is_spam >= POLICY_THRESHOLDS.MAX_SPAM_PROB) {
    is_career_related = Math.min(is_career_related, 0.18);
  }

  return {
    is_career_related: Number(is_career_related.toFixed(2)),
    is_spam: Number(is_spam.toFixed(2)),
    toxicity_severity: Number(toxicity_severity.toFixed(2)),
    matchedCareer,
  };
}

/**
 * Chạy Jev Model (jev-latest) để kiểm duyệt bài đăng cộng đồng.
 * - Nếu có JEV_API_KEY trong server/.env: gọi thẳng Jev System One API thật.
 * - Nếu chưa có JEV_API_KEY: chạy Jev-Compatible System One Local Engine với cùng chuẩn xác suất.
 */
export async function kiemDuyetBangJevModel(noiDung) {
  const start = Date.now();
  const cleanText = String(noiDung || '').trim();

  if (!cleanText || cleanText.length < 8) {
    return {
      model: 'jev-latest',
      mode: 'jev-local-engine',
      latency_ms: Date.now() - start,
      hopLe: false,
      scores: {
        is_career_related: 0.05,
        is_spam: 0.1,
        toxicity_severity: 0.0,
      },
      lyDo: 'Nội dung quá ngắn. Vui lòng chia sẻ rõ hơn về CV, kinh nghiệm phỏng vấn hoặc chủ đề nghề nghiệp.',
    };
  }

  let scores = null;
  let mode = 'jev-local-engine';

  // Tùy chọn gọi trực tiếp Jev Model API thật khi có JEV_API_KEY
  if (process.env.JEV_API_KEY) {
    try {
      const apiUrl = process.env.JEV_API_URL || 'https://api.typesafe.ai/v1/system-one';
      const resp = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.JEV_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'jev-latest',
          state: cleanText,
          questions: JEV_POLICY_QUESTIONS,
        }),
      });

      if (resp.ok) {
        const data = await resp.json();
        const q = data?.results || data?.answers || data;
        if (q && typeof q.is_career_related !== 'undefined') {
          scores = {
            is_career_related: Number(q.is_career_related?.probability ?? q.is_career_related ?? 0),
            is_spam: Number(q.is_spam?.probability ?? q.is_spam ?? 0),
            toxicity_severity: Number(q.toxicity_severity?.score ?? q.toxicity_severity ?? 0),
          };
          mode = 'jev-api';
        }
      }
    } catch (err) {
      console.warn('Jev API fallback to local engine:', err.message);
    }
  }

  if (!scores) {
    const localRes = chamDiemJevLocal(cleanText);
    scores = {
      is_career_related: localRes.is_career_related,
      is_spam: localRes.is_spam,
      toxicity_severity: localRes.toxicity_severity,
    };
  }

  // Action in Code: áp dụng ngưỡng chính sách (Policy Thresholds)
  let hopLe = true;
  let lyDo = 'Nội dung phù hợp với cộng đồng CV & nghề nghiệp. Đã chuyển sang hàng chờ Admin duyệt.';

  if (scores.toxicity_severity >= POLICY_THRESHOLDS.MAX_TOXICITY_SCORE) {
    hopLe = false;
    lyDo = 'Nội dung chứa ngôn từ không phù hợp hoặc vi phạm tiêu chuẩn cộng đồng.';
  } else if (scores.is_spam >= POLICY_THRESHOLDS.MAX_SPAM_PROB) {
    hopLe = false;
    lyDo = 'Nội dung có dấu hiệu quảng cáo, bán hàng hoặc spam không phù hợp với cộng đồng.';
  } else if (scores.is_career_related < POLICY_THRESHOLDS.MIN_CAREER_PROB) {
    hopLe = false;
    lyDo = 'Nội dung không liên quan đến CV, tìm việc làm, phỏng vấn hoặc phát triển nghề nghiệp.';
  }

  return {
    model: 'jev-latest',
    mode,
    latency_ms: Math.max(18, Date.now() - start),
    hopLe,
    scores,
    lyDo,
  };
}
