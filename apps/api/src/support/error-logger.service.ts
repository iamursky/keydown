import type { Firestore } from "firebase-admin/firestore";

import { Inject, Injectable, Logger } from "@nestjs/common";

import { FIREBASE_FIRESTORE } from "../firebase/firebase.tokens.js";
import { escapeHtml, ResendService } from "./resend.service.js";

interface ILogErrorParams {
  error: {
    message: string;
    stack?: string;
  };
  context?: Record<string, string>;
}

@Injectable()
export class ErrorLoggerService {
  private readonly logger = new Logger("ErrorLogger");

  constructor(
    @Inject(FIREBASE_FIRESTORE) private readonly firestore: Firestore,
    private readonly resend: ResendService,
  ) {}

  async log({ error, context }: ILogErrorParams): Promise<void> {
    if (process.env.NODE_ENV !== "production") {
      this.logger.error(`Server error: ${error.message} ${JSON.stringify(context)}`);
      return;
    }

    const docName = buildErrorDocName();

    try {
      await this.firestore
        .collection("errors")
        .doc(docName)
        .set({
          error: { message: error.message, stack: error.stack ?? null },
          context,
        });
    } catch (writeError) {
      this.logger.error(`Failed to write error doc: ${String(writeError)}`);
    }

    const contextLines = context
      ? Object.entries(context).map(([key, value]) => `${key}: ${value}`)
      : [];

    const subject = `Error: ${error.message.slice(0, 30)}`;

    const text = [
      error.message,
      "",
      error.stack ?? "(no stack)",
      "",
      "---",
      "Source: server",
      ...contextLines,
    ].join("\n");

    const html = `<p><strong>${escapeHtml(error.message)}</strong></p><pre>${escapeHtml(error.stack ?? "(no stack)")}</pre><hr><pre>${escapeHtml(["Source: server", ...contextLines].join("\n"))}</pre>`;

    /* Alerts are opt-in: without a recipient the error is still stored and logged. */
    const alertRecipient = process.env.ERROR_ALERT_EMAIL;

    if (!alertRecipient) return;

    await this.resend.send({
      to: alertRecipient,
      subject,
      text,
      html,
    });
  }
}

function buildErrorDocName(): string {
  const pad = (n: number) => String(n).padStart(2, "0");

  const now = new Date();
  const date = `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(now.getUTCDate())}`;
  const time = `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(now.getUTCSeconds())}`;
  const random = Math.random().toString(36).substring(2, 8);

  return `${date}-${time}-${random}`;
}
