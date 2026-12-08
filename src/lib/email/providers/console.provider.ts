import { EmailPayload, IEmailProvider } from '../email.interface';

export class ConsoleEmailProvider implements IEmailProvider {
  async sendEmail(payload: EmailPayload): Promise<void> {
    console.info(
      `\n================ [DEV EMAIL FALLBACK] ================\nTo: ${payload.to}\nSubject: ${payload.subject}\n${payload.text}\n======================================================\n`
    );
  }
}
