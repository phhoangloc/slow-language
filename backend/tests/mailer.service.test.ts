import { describe, expect, it } from "vitest";
import { type MailTransport, NodemailerMailer } from "../src/services/mailer.service.js";

interface SentMessage {
  from: string;
  to: string;
  subject: string;
  text: string;
}

function fakeTransport(): MailTransport & { sent: SentMessage[] } {
  const sent: SentMessage[] = [];
  return {
    sent,
    sendMail(message) {
      sent.push(message);
      return Promise.resolve({ messageId: "test" });
    },
  };
}

describe("NodemailerMailer", () => {
  it("sends the activation link to the recipient from the configured sender", async () => {
    const transport = fakeTransport();
    const mailer = new NodemailerMailer(transport, "slow english <sender@example.com>");

    await mailer.sendActivation("lan@example.com", "http://localhost:3000/activate?token=abc");

    expect(transport.sent).toHaveLength(1);
    expect(transport.sent[0]).toMatchObject({
      from: "slow english <sender@example.com>",
      to: "lan@example.com",
    });
    expect(transport.sent[0]?.text).toContain("http://localhost:3000/activate?token=abc");
  });

  it("propagates a transport failure so the caller can roll back", async () => {
    const transport: MailTransport = {
      sendMail: () => Promise.reject(new Error("SMTP connection refused")),
    };
    const mailer = new NodemailerMailer(transport, "sender@example.com");

    await expect(mailer.sendActivation("lan@example.com", "http://x")).rejects.toThrow(
      "SMTP connection refused",
    );
  });
});
