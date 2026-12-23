const nodemailer = require('nodemailer');

/**
 * Creates a Nodemailer transporter using environment variables.
 * Defaults to Gmail when EMAIL_HOST is not provided; supports custom SMTP otherwise.
 */
const createTransporter = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass) {
    const err = new Error(
      'Email service is not configured. Please set EMAIL_USER and EMAIL_PASS in backend/.env.'
    );
    err.statusCode = 500;
    err.code = 'EMAIL_NOT_CONFIGURED';
    throw err;
  }

  if (process.env.EMAIL_HOST) {
    const port = Number(process.env.EMAIL_PORT) || 587;
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });
};

const sendEmail = async ({ to, subject, text, html }) => {
  const transporter = createTransporter();
  const from = process.env.EMAIL_FROM || `Quizify <${process.env.EMAIL_USER}>`;

  return transporter.sendMail({
    from,
    to,
    subject,
    text,
    html,
  });
};

const buildPasswordResetEmail = ({ name, resetUrl, expiresMinutes = 15 }) => {
  const safeName = name ? name.replace(/[<>]/g, '') : 'Student';
  const subject = 'Quizify — Reset Your Password';
  const text = [
    `Hi ${safeName},`,
    '',
    'We received a request to reset the password for your Quizify student account.',
    `Click the link below to choose a new password (this link expires in ${expiresMinutes} minutes and can only be used once):`,
    '',
    resetUrl,
    '',
    'If you did not request a password reset, you can safely ignore this email.',
    '',
    '— The Quizify Team',
  ].join('\n');

  const html = `
  <!doctype html>
  <html>
    <body style="margin:0;padding:0;background:#f4f6fb;font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 10px 30px rgba(79,70,229,0.08);">
              <tr>
                <td style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:28px 32px;text-align:center;">
                  <div style="display:inline-block;font-size:26px;font-weight:800;color:#ffffff;letter-spacing:-0.5px;">
                    Quiz<span style="color:#c7d2fe;">ify</span>
                  </div>
                  <p style="margin:6px 0 0;font-size:12px;color:#e0e7ff;">Learn Smarter. Play Better. Score Higher.</p>
                </td>
              </tr>
              <tr>
                <td style="padding:32px;">
                  <h1 style="margin:0 0 12px;font-size:20px;font-weight:700;color:#0f172a;">Password Reset Request</h1>
                  <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#475569;">
                    Hi <strong>${safeName}</strong>,<br/>
                    We received a request to reset the password for your Quizify student account. Click the button below to set a new password.
                  </p>
                  <div style="text-align:center;margin:28px 0;">
                    <a href="${resetUrl}" style="display:inline-block;padding:13px 28px;border-radius:12px;background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;">
                      Reset Password
                    </a>
                  </div>
                  <p style="margin:0 0 12px;font-size:12px;line-height:1.6;color:#64748b;">
                    This single-use link expires in <strong>${expiresMinutes} minutes</strong>. If the button doesn't work, copy and paste this URL into your browser:
                  </p>
                  <p style="margin:0 0 20px;word-break:break-all;font-size:12px;color:#4f46e5;">
                    <a href="${resetUrl}" style="color:#4f46e5;">${resetUrl}</a>
                  </p>
                  <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;"/>
                  <p style="margin:0;font-size:12px;line-height:1.5;color:#94a3b8;">
                    If you didn't request this password reset, you can safely ignore this email—your account remains secure.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>
  `;

  return { subject, text, html };
};

module.exports = { sendEmail, buildPasswordResetEmail };
