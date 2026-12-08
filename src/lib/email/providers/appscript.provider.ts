import { EmailPayload, IEmailProvider } from '../email.interface';

interface AppScriptResponse {
  success?: boolean;
  error?: string;
}

export class AppScriptEmailProvider implements IEmailProvider {
  constructor(private webhookUrl: string) {}

  async sendEmail(payload: EmailPayload): Promise<void> {
    const res = await fetch(this.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      throw new Error(`Apps Script email delivery failed with status ${res.status}`);
    }

    const data = (await res.json().catch(() => null)) as AppScriptResponse | null;
    if (data && data.success === false) {
      throw new Error(data.error || 'Apps Script email delivery failed');
    }
  }
}
