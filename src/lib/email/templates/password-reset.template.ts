import { EmailPayload } from '../email.interface';
import { escapeHtml, wrapEmailLayout } from './base.template';

export function buildPasswordResetEmailTemplate(
  resetUrl: string
): Omit<EmailPayload, 'to'> {
  const safeUrl = escapeHtml(resetUrl);

  return {
    subject: 'Reset Your Password',
    text: `Click the link below to reset your password (valid for 15 minutes): ${resetUrl}`,
    html: wrapEmailLayout({
      title: 'Reset your password',
      bodyHtml: `
        <p style="margin: 0 0 20px 0; color: #475569; font-size: 14px; line-height: 1.6;">
          Click the button below to set a new password. This link expires in 15 minutes.
        </p>
        <div style="margin: 24px 0; text-align: center;">
          <a href="${safeUrl}" style="display: inline-block; padding: 12px 24px; background: #06b6d4; color: #ffffff; text-decoration: none; font-weight: bold; border-radius: 10px;">
            Reset Password
          </a>
        </div>
        <p style="margin: 0; color: #64748b; font-size: 12px; word-break: break-all;">
          Or copy this link: ${safeUrl}
        </p>
      `,
    }),
  };
}
