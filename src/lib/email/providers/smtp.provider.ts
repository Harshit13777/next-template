import nodemailer from 'nodemailer';
import { EmailPayload, IEmailProvider } from '../email.interface';
import { serverEnv } from '@/config/env';

export class SmtpEmailProvider implements IEmailProvider {
  async sendEmail(payload: EmailPayload): Promise<void> {
    const transporter = nodemailer.createTransport({
      host: serverEnv.SMTP_HOST,
      port: Number(serverEnv.SMTP_PORT || 587),
      secure: Number(serverEnv.SMTP_PORT) === 465,
      auth: {
        user: serverEnv.SMTP_USER,
        pass: serverEnv.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: serverEnv.EMAIL_FROM || serverEnv.SMTP_USER,
      to: payload.to,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
    });
  }
}
