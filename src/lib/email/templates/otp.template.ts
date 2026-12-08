import { EmailPayload } from '../email.interface';
import { escapeHtml, wrapEmailLayout } from './base.template';

export function buildOtpEmailTemplate(otp: string): Omit<EmailPayload, 'to'> {
  const safeOtp = escapeHtml(otp);

  return {
    subject: 'Your Verification Code',
    text: `Your 6-digit verification code is: ${otp}. It is valid for 10 minutes.`,
    html: wrapEmailLayout({
      title: 'Verify your email address',
      bodyHtml: `
        <p style="margin: 0 0 16px 0; color: #475569; font-size: 14px; line-height: 1.6;">
          Use the 6-digit verification code below to complete your sign-in:
        </p>
        <div style="margin: 20px 0; padding: 16px; background: #0f172a; color: #22d3ee; font-size: 28px; font-weight: bold; letter-spacing: 6px; text-align: center; border-radius: 12px;">
          ${safeOtp}
        </div>
        <p style="margin: 0; color: #64748b; font-size: 12px;">
          This code is valid for up to 10 minutes.
        </p>
      `,
    }),
  };
}
