import nodemailer from "nodemailer";

/** Sends the mails of the application. Services depend on this interface, not on SMTP (DIP). */
export interface Mailer {
  /** Sends the account activation mail with the link to the home site (FR-38). */
  sendActivation(to: string, link: string): Promise<void>;
  /** Sends the one-time code that confirms a profile change (USER-07). The mail holds only the code. */
  sendProfileCode(to: string, code: string): Promise<void>;
}

/** The part of a mail transport the mailer uses. Tests pass a fake with only this method. */
export interface MailTransport {
  sendMail(message: { from: string; to: string; subject: string; text: string }): Promise<unknown>;
}

export interface SmtpSettings {
  host: string;
  port: number;
  user: string;
  password: string;
  from: string;
}

/**
 * Used when SMTP is not fully configured. Sending fails, so registration returns 503 and the new
 * account is removed (FR-38). The app still starts without SMTP.
 */
export class UnconfiguredMailer implements Mailer {
  sendActivation(): Promise<void> {
    return Promise.reject(
      new Error("SMTP is not configured (SMTP_HOST, SMTP_USER, SMTP_PASSWORD, MAIL_FROM)"),
    );
  }

  sendProfileCode(): Promise<void> {
    return Promise.reject(
      new Error("SMTP is not configured (SMTP_HOST, SMTP_USER, SMTP_PASSWORD, MAIL_FROM)"),
    );
  }
}

/** SMTP implementation built with nodemailer. Credentials come from `.env` only (NFR-10). */
export class NodemailerMailer implements Mailer {
  private readonly transport: MailTransport;
  private readonly from: string;

  constructor(transport: MailTransport, from: string) {
    this.transport = transport;
    this.from = from;
  }

  /** Builds the mailer from SMTP settings. Port 465 uses TLS from the first byte. */
  static fromSmtp(settings: SmtpSettings): NodemailerMailer {
    const transport = nodemailer.createTransport({
      host: settings.host,
      port: settings.port,
      secure: settings.port === 465,
      auth: { user: settings.user, pass: settings.password },
    });
    return new NodemailerMailer(transport, settings.from);
  }

  async sendActivation(to: string, link: string): Promise<void> {
    await this.transport.sendMail({
      from: this.from,
      to,
      subject: "Confirm your slow english account",
      text: `Open this link to activate your account. It expires in 24 hours.\n\n${link}\n`,
    });
  }

  async sendProfileCode(to: string, code: string): Promise<void> {
    await this.transport.sendMail({
      from: this.from,
      to,
      subject: "Your slow english confirm code",
      text: `Your confirm code is ${code}. It expires in 15 minutes.\n\nIf you did not ask to change your account, ignore this mail.\n`,
    });
  }
}
