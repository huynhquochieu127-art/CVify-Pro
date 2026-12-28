// server/src/config/mail.js
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Khởi tạo Transporter SMTP dự phòng (dùng khi chạy localhost chưa có Brevo API)
export const transporter = nodemailer.createTransport({
  service: 'gmail',
  connectionTimeout: 5000,
  greetingTimeout: 5000,
  socketTimeout: 7000,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Gửi email ưu tiên qua Brevo HTTP API (cổng HTTPS 443 - không bị Render Free chặn).
 * Tự động dự phòng về Gmail SMTP khi không có BREVO_API_KEY (ví dụ: localhost).
 */
async function sendEmail({ toEmail, subject, html, fromName = 'CVify Pro' }) {
  const recipients = (Array.isArray(toEmail) ? toEmail : String(toEmail || '').split(','))
    .map((e) => e.trim())
    .filter(Boolean);

  if (recipients.length === 0) {
    throw new Error('Không có địa chỉ email người nhận hợp lệ.');
  }

  const brevoApiKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail =
    process.env.BREVO_SENDER_EMAIL?.trim() || process.env.EMAIL_USER?.trim();

  if (brevoApiKey) {
    if (!senderEmail) {
      throw new Error('Thiếu BREVO_SENDER_EMAIL (email đã xác thực trên Brevo).');
    }

    // Brevo API yêu cầu mảng đối tượng { email }, không nhận chuỗi ghép dấu phẩy.
    // Khi gửi nhiều người cùng lúc -> dùng bcc để không lộ email người dùng khác.
    const bccList = recipients.filter(
      (email) => email.toLowerCase() !== senderEmail.toLowerCase()
    );
    const recipientPayload =
      recipients.length > 1
        ? {
            to: [{ email: senderEmail }],
            ...(bccList.length > 0 ? { bcc: bccList.map((email) => ({ email })) } : {}),
          }
        : {
            to: [{ email: recipients[0] }],
          };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'api-key': brevoApiKey,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          sender: { name: fromName, email: senderEmail },
          ...recipientPayload,
          subject,
          htmlContent: html,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Brevo API lỗi (${response.status}): ${errText}`);
      }
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error('Máy chủ chưa cấu hình BREVO_API_KEY hoặc EMAIL_USER / EMAIL_PASS.');
  }

  return transporter.sendMail({
    from: `"${fromName}" <${process.env.EMAIL_USER}>`,
    to: recipients.length > 1 ? process.env.EMAIL_USER : recipients[0],
    bcc: recipients.length > 1 ? recipients.join(', ') : undefined,
    subject,
    html,
  });
}

export function isMailConfigured() {
  return Boolean(
    (process.env.BREVO_API_KEY?.trim() &&
      (process.env.BREVO_SENDER_EMAIL?.trim() || process.env.EMAIL_USER?.trim())) ||
      (process.env.EMAIL_USER?.trim() && process.env.EMAIL_PASS?.trim())
  );
}

/**
 * Hàm gửi email chứa mã OTP đăng ký với giao diện HTML chuyên nghiệp
 * @param {string} toEmail - Địa chỉ Gmail người nhận
 * @param {string} otp - Mã OTP 6 chữ số
 */
export const guiMailOTP = async (toEmail, otp) => {
  const subject = '[CVify Pro] Mã xác thực đăng ký tài khoản của bạn';
  const html = `
      <!DOCTYPE html>
      <html lang="vi">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Mã Xác Thực OTP - CVify Pro</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #1e293b; }
          .container { max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05); border: 1px solid #e2e8f0; }
          .header { background: linear-gradient(135deg, #0a66c2 0%, #004182 100%); padding: 32px 24px; text-align: center; }
          .header h1 { color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px; }
          .header p { color: #bfdbfe; margin: 6px 0 0; font-size: 13px; }
          .body { padding: 32px 28px; }
          .greeting { font-size: 15px; font-weight: 600; color: #334155; margin-bottom: 12px; }
          .desc { font-size: 14px; color: #64748b; line-height: 1.6; margin-bottom: 24px; }
          .otp-card { background: #f0f7ff; border: 2px dashed #0a66c2; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px; }
          .otp-label { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #0a66c2; margin-bottom: 8px; }
          .otp-code { font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #0a66c2; font-family: 'Courier New', monospace; margin: 0; }
          .warning { font-size: 13px; color: #e11d48; background: #fff1f2; padding: 12px 16px; border-radius: 8px; margin-bottom: 24px; border-left: 4px solid #f43f5e; }
          .footer { padding: 20px 28px; background: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #94a3b8; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>CVify Pro</h1>
            <p>Hệ thống Thiết kế & Quản lý CV Chuyên nghiệp</p>
          </div>
          <div class="body">
            <div class="greeting">Xin chào bạn,</div>
            <p class="desc">
              Cảm ơn bạn đã đăng ký tài khoản tại <strong>CVify Pro</strong>. Để hoàn tất việc kích hoạt tài khoản của bạn, vui lòng nhập mã xác thực OTP dưới đây:
            </p>
            <div class="otp-card">
              <div class="otp-label">MÃ XÁC THỰC OTP CỦA BẠN</div>
              <div class="otp-code">${otp}</div>
            </div>
            <div class="warning">
              ⏱ <strong>Lưu ý:</strong> Mã xác thực có hiệu lực trong vòng <strong>5 phút</strong>. Tuyệt đối không chia sẻ mã này cho bất kỳ ai!
            </div>
            <p style="font-size: 13px; color: #64748b; line-height: 1.5; margin: 0;">
              Nếu bạn không yêu cầu mã này, bạn có thể an tâm bỏ qua email này.
            </p>
          </div>
          <div class="footer">
            © 2026 CVify Pro. Mọi quyền được bảo lưu.<br>
            Email này được gửi tự động, vui lòng không phản hồi.
          </div>
        </div>
      </body>
      </html>
  `;

  return sendEmail({
    toEmail,
    subject,
    html,
    fromName: 'CVify Pro Support',
  });
};

/**
 * Hàm gửi email thông báo từ Quản trị viên CVify Pro (duyệt bài / thông báo hệ thống)
 */
export const guiMailThongBao = async ({ toEmail, tieuDe, noiDung, nhanTrangThai = '' }) => {
  if (!isMailConfigured() || !toEmail) return null;

  const badgeHtml = nhanTrangThai
    ? `<div style="display:inline-block;padding:4px 12px;border-radius:999px;background:#eff6ff;color:#1a91f0;font-size:12px;font-weight:700;margin-bottom:14px;">${nhanTrangThai}</div>`
    : '';

  const subject = `[CVify Pro] ${tieuDe}`;
  const html = `
      <!DOCTYPE html>
      <html lang="vi">
      <head><meta charset="UTF-8" /></head>
      <body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;background:#f8fafc;margin:0;padding:20px;color:#1e293b;">
        <div style="max-width:540px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
          <div style="background:linear-gradient(135deg,#1a91f0 0%,#016fd0 100%);padding:24px;text-align:center;">
            <h1 style="color:#ffffff;margin:0;font-size:22px;font-weight:800;">CVify Pro</h1>
            <p style="color:#dbeafe;margin:6px 0 0;font-size:12px;">Thông báo từ Quản trị viên hệ thống</p>
          </div>
          <div style="padding:28px;">
            ${badgeHtml}
            <h2 style="margin:0 0 12px;font-size:17px;color:#0f172a;">${tieuDe}</h2>
            <p style="font-size:14px;color:#475569;line-height:1.65;margin:0 0 20px;white-space:pre-line;">${noiDung}</p>
            <div style="padding-top:16px;border-top:1px solid #f1f5f9;font-size:12px;color:#94a3b8;">
              Trân trọng,<br/><strong>Đội ngũ Quản trị CVify Pro</strong>
            </div>
          </div>
        </div>
      </body>
      </html>
  `;

  return sendEmail({
    toEmail,
    subject,
    html,
    fromName: 'CVify Pro Admin',
  });
};

/**
 * Hàm gửi email thông báo khi có bài tuyển dụng mới phù hợp với CV người dùng
 */
export const guiMailViecLamPhuHop = async ({
  toEmail,
  tenNguoiDung = 'bạn',
  tenCV = 'CV của bạn',
  viTriMucTieu = '',
  danhSachViec = [],
}) => {
  if (!isMailConfigured() || !toEmail || !danhSachViec.length) {
    return null;
  }

  const cardsHtml = danhSachViec
    .slice(0, 5)
    .map((job) => {
      const skillsHtml = (job.kyNangKhop || [])
        .slice(0, 4)
        .map(
          (sk) =>
            `<span style="display:inline-block;padding:2px 8px;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-size:11px;font-weight:600;margin:0 4px 4px 0;">${sk}</span>`
        )
        .join('');

      return `
        <div style="border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:12px;background:#ffffff;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span style="display:inline-block;padding:3px 10px;border-radius:999px;background:#ecfdf5;color:#047857;font-size:11px;font-weight:700;">Phù hợp ${job.diemPhuHop}% với CV</span>
            <span style="font-size:11px;color:#64748b;font-weight:600;">Nguồn: ${job.nguon}</span>
          </div>
          <h3 style="margin:6px 0 4px;font-size:15px;color:#0f172a;line-height:1.4;">${job.tieuDe}</h3>
          <p style="margin:0 0 8px;font-size:13px;color:#475569;"><strong>${job.congTy}</strong> • ${job.diaDiem || 'Việt Nam'} • ${job.mucLuong || 'Thỏa thuận'}</p>
          ${skillsHtml ? `<div style="margin-bottom:10px;">${skillsHtml}</div>` : ''}
          <a href="${job.urlGoc}" target="_blank" style="display:inline-block;padding:8px 16px;border-radius:8px;background:#1d4ed8;color:#ffffff;font-size:12px;font-weight:700;text-decoration:none;">Xem tin tuyển dụng &amp; Ứng tuyển →</a>
        </div>
      `;
    })
    .join('');

  const subject = `[CVify Pro] Có ${danhSachViec.length} tin tuyển dụng mới phù hợp với ${tenCV}`;
  const html = `
      <!DOCTYPE html>
      <html lang="vi">
      <head><meta charset="UTF-8" /></head>
      <body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;background:#f8fafc;margin:0;padding:20px;color:#1e293b;">
        <div style="max-width:580px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
          <div style="background:linear-gradient(135deg,#0f172a 0%,#1d4ed8 100%);padding:24px;text-align:center;">
            <h1 style="color:#ffffff;margin:0;font-size:21px;font-weight:800;">CVify Pro</h1>
            <p style="color:#bfdbfe;margin:6px 0 0;font-size:12.5px;">Thông báo việc làm phù hợp theo hồ sơ của bạn</p>
          </div>
          <div style="padding:24px;">
            <p style="margin:0 0 10px;font-size:14px;color:#0f172a;">Xin chào <strong>${tenNguoiDung}</strong>,</p>
            <p style="margin:0 0 18px;font-size:13.5px;color:#475569;line-height:1.6;">
              Hệ thống vừa ghi nhận <strong>${danhSachViec.length} cơ hội việc làm mới</strong> khớp với hồ sơ <strong>"${tenCV}"</strong>${viTriMucTieu ? ` (vị trí: <strong>${viTriMucTieu}</strong>)` : ''}:
            </p>
            ${cardsHtml}
            <p style="margin:18px 0 0;padding-top:14px;border-top:1px solid #f1f5f9;font-size:12px;color:#94a3b8;line-height:1.6;">
              Bạn có thể bật/tắt hoặc thay đổi CV theo dõi bất kỳ lúc nào tại mục <strong>Tìm việc theo CV</strong> trên Bảng Tin Cộng Đồng CVify Pro.
            </p>
          </div>
        </div>
      </body>
      </html>
  `;

  return sendEmail({
    toEmail,
    subject,
    html,
    fromName: 'CVify Pro Tuyển Dụng',
  });
};

export default transporter;
