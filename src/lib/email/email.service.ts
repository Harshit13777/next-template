import { serverEnv } from '@/config/env';
import { IEmailProvider } from './email.interface';
import { AppScriptEmailProvider } from './providers/appscript.provider';
import { SmtpEmailProvider } from './providers/smtp.provider';
import { ConsoleEmailProvider } from './providers/console.provider';
import { buildOtpEmailTemplate } from './templates/otp.template';
import { buildPasswordResetEmailTemplate } from './templates/password-reset.template';

function getEmailProvider(): IEmailProvider {
  if (serverEnv.EMAIL_PROVIDER === 'appscript' && serverEnv.EMAIL_APPS_SCRIPT_URL) {
    return new AppScriptEmailProvider(serverEnv.EMAIL_APPS_SCRIPT_URL);
  }

  if (
    serverEnv.EMAIL_PROVIDER === 'smtp' &&
    serverEnv.SMTP_HOST &&
    serverEnv.SMTP_USER &&
    serverEnv.SMTP_PASS
  ) {
    return new SmtpEmailProvider();
  }

  return new ConsoleEmailProvider();
}

export class EmailService {
  static async sendOtpEmail(to: string, otp: string): Promise<void> {
    const provider = getEmailProvider();
    const template = buildOtpEmailTemplate(otp);
    await provider.sendEmail({ to, ...template });
  }

  static async sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
    const provider = getEmailProvider();
    const template = buildPasswordResetEmailTemplate(resetUrl);
    await provider.sendEmail({ to, ...template });
  }
}
