export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

interface EmailLayoutOptions {
  title: string;
  bodyHtml: string;
  footerNote?: string;
}

export function wrapEmailLayout({
  title,
  bodyHtml,
  footerNote = 'If you did not request this email, you can safely ignore it.',
}: EmailLayoutOptions): string {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #0f172a;">
      <div style="border: 1px solid #e2e8f0; border-radius: 16px; padding: 28px; background: #ffffff;">
        <h2 style="margin: 0 0 12px 0; font-size: 20px; font-weight: 700; color: #0f172a;">
          ${escapeHtml(title)}
        </h2>
        ${bodyHtml}
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0 16px 0;" />
        <p style="margin: 0; color: #64748b; font-size: 12px; line-height: 1.5;">
          ${escapeHtml(footerNote)}
        </p>
      </div>
    </div>
  `.trim();
}
