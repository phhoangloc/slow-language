import type { Mailer } from "../../src/services/mailer.service.js";

export interface SentActivation {
  to: string;
  link: string;
}

export interface SentProfileCode {
  to: string;
  code: string;
}

/** In-memory Mailer for tests. Records sends; can be told to fail, like an unreachable SMTP server. */
export class FakeMailer implements Mailer {
  readonly sent: SentActivation[] = [];
  readonly sentCodes: SentProfileCode[] = [];
  private failing = false;

  setFailing(failing: boolean): void {
    this.failing = failing;
  }

  sendActivation(to: string, link: string): Promise<void> {
    if (this.failing) return Promise.reject(new Error("SMTP connection refused"));
    this.sent.push({ to, link });
    return Promise.resolve();
  }

  sendProfileCode(to: string, code: string): Promise<void> {
    if (this.failing) return Promise.reject(new Error("SMTP connection refused"));
    this.sentCodes.push({ to, code });
    return Promise.resolve();
  }
}
