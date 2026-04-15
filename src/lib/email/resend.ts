import { Resend } from 'resend'

export const resend = new Resend(process.env.RESEND_API_KEY)

const FROM = process.env.RESEND_FROM_EMAIL ?? 'onboarding@resend.dev'
const APP_NAME = 'LinkAethr'
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

// ─── OTP email ────────────────────────────────────────────────────────────────

export async function sendOtpEmail(to: string, code: string) {
  return resend.emails.send({
    from: `${APP_NAME} <${FROM}>`,
    to,
    subject: 'Your LinkAethr sign-in code',
    html: otpTemplate(code),
  })
}

// ─── Welcome email ────────────────────────────────────────────────────────────

export async function sendWelcomeEmail(to: string, name?: string) {
  return resend.emails.send({
    from: `${APP_NAME} <${FROM}>`,
    to,
    subject: `Welcome to ${APP_NAME} — your AI marketing agent is ready`,
    html: welcomeTemplate(name),
  })
}

// ─── Templates ────────────────────────────────────────────────────────────────

function otpTemplate(code: string): string {
  return shell(`
    <tr><td align="center" style="padding-bottom:24px;">
      <div style="background:linear-gradient(135deg,#6366f1,#9333ea);width:48px;height:48px;
        border-radius:12px;display:inline-block;line-height:48px;text-align:center;">
        <span style="color:#fff;font-size:22px;">✦</span>
      </div>
      <div style="font-size:20px;font-weight:700;color:#111827;margin-top:12px;">${APP_NAME}</div>
    </td></tr>

    <tr><td style="padding-bottom:8px;">
      <p style="margin:0;font-size:16px;color:#374151;font-weight:600;">Your sign-in code</p>
      <p style="margin:8px 0 0;font-size:14px;color:#6b7280;">
        Enter this code to complete your sign-in. It expires in <strong>10 minutes</strong>.
      </p>
    </td></tr>

    <tr><td align="center" style="padding:24px 0;">
      <div style="background:#f3f4f6;border-radius:12px;padding:20px 40px;
        font-size:36px;font-weight:800;letter-spacing:10px;color:#111827;font-family:monospace;">
        ${code}
      </div>
    </td></tr>

    <tr><td>
      <p style="margin:0;font-size:13px;color:#9ca3af;text-align:center;">
        If you didn't request this, you can safely ignore this email.
      </p>
    </td></tr>
  `)
}

function welcomeTemplate(name?: string): string {
  const displayName = name ? escHtml(name) : 'there'

  return shell(`
    <tr><td align="center" style="padding-bottom:24px;">
      <div style="background:linear-gradient(135deg,#6366f1,#9333ea);width:48px;height:48px;
        border-radius:12px;display:inline-block;line-height:48px;text-align:center;">
        <span style="color:#fff;font-size:22px;">✦</span>
      </div>
      <div style="font-size:20px;font-weight:700;color:#111827;margin-top:12px;">${APP_NAME}</div>
    </td></tr>

    <tr><td style="padding-bottom:20px;">
      <p style="margin:0;font-size:16px;color:#374151;font-weight:600;">Hey ${displayName}, welcome! 🎉</p>
      <p style="margin:8px 0 0;font-size:14px;color:#6b7280;line-height:1.6;">
        Your 24/7 AI social media marketing agent is ready. Here's what you can do right away:
      </p>
    </td></tr>

    <tr><td style="padding-bottom:24px;">
      <table width="100%" cellpadding="0" cellspacing="0">
        ${featureRow('💬', 'WhatsApp agent', 'Send tasks from WhatsApp — the AI plans and executes automatically')}
        ${featureRow('📊', 'Live dashboard', 'Watch tasks run in real time, approve plans from the web')}
        ${featureRow('📣', 'Multi-platform posts', 'Compose once, publish to LinkedIn, Instagram & Facebook')}
      </table>
    </td></tr>

    <tr><td align="center">
      <a href="${SITE_URL}/dashboard"
        style="display:inline-block;background:linear-gradient(135deg,#6366f1,#9333ea);color:#fff;
          text-decoration:none;font-size:14px;font-weight:600;padding:12px 28px;border-radius:8px;">
        Open Dashboard →
      </a>
    </td></tr>
  `)
}

// ─── Layout ───────────────────────────────────────────────────────────────────

function shell(rows: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f9fafb;font-family:'Segoe UI',system-ui,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;padding:40px 16px;">
    <tr><td align="center">
      <table width="480" cellpadding="0" cellspacing="0"
        style="background:#fff;border-radius:16px;border:1px solid #e5e7eb;padding:40px 32px;">
        ${rows}
        <tr><td style="padding-top:32px;border-top:1px solid #f3f4f6;margin-top:24px;">
          <p style="margin:0;font-size:12px;color:#9ca3af;text-align:center;">
            ${APP_NAME} · AI Social Media Marketing Dashboard<br>
            <a href="${SITE_URL}" style="color:#6366f1;text-decoration:none;">${SITE_URL.replace('https://', '').replace('http://', '')}</a>
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}

function featureRow(icon: string, title: string, desc: string): string {
  return `<tr>
    <td style="padding:6px 0;vertical-align:top;width:32px;font-size:18px;">${icon}</td>
    <td style="padding:6px 0 6px 10px;">
      <p style="margin:0;font-size:13px;font-weight:600;color:#111827;">${title}</p>
      <p style="margin:2px 0 0;font-size:12px;color:#6b7280;">${desc}</p>
    </td>
  </tr>`
}

function escHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}
