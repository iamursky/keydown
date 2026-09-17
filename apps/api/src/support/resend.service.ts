import { Resend } from "resend";
import { Injectable, Logger } from "@nestjs/common";

export interface ISendEmailParams {
  to: string | string[];
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

@Injectable()
export class ResendService {
  private readonly logger = new Logger("Resend");
  private client: Resend | null = null;

  async send({ to, subject, text, html, replyTo }: ISendEmailParams): Promise<void> {
    if (!this.client) {
      const apiKey = process.env.RESEND_API_KEY;

      if (!apiKey) {
        this.logger.warn("RESEND_API_KEY is not set — dropping outgoing e-mail");
        return;
      }

      this.client = new Resend(apiKey);
    }

    try {
      const { error } = await this.client.emails.send({
        to,
        from: "KeyDown <noreply@keydown.io>",
        subject,
        text,
        html,
        replyTo,
      });

      if (error) {
        this.logger.error(`Failed to send email: ${JSON.stringify(error)}`);
      }
    } catch (error) {
      this.logger.error(`Failed to send email: ${String(error)}`);
    }
  }
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
