import { describe, expect, it } from "vitest";
import { NodemailerMailer } from "../src/services/mailer.service.js";

interface Sent {
  from: string;
  to: string;
  subject: string;
  text: string;
}

function capturingMailer(): { mailer: NodemailerMailer; sent: Sent[] } {
  const sent: Sent[] = [];
  const transport = {
    sendMail: (message: Sent) => {
      sent.push(message);
      return Promise.resolve({});
    },
  };
  return { mailer: new NodemailerMailer(transport, "slow english <sender@example.com>"), sent };
}

describe("NodemailerMailer.sendProfileCode (USER-07, NFR-10)", () => {
  it("sends the code to the given address with the sender from settings", async () => {
    const { mailer, sent } = capturingMailer();

    await mailer.sendProfileCode("lan@example.com", "482913");

    expect(sent).toHaveLength(1);
    expect(sent[0]?.to).toBe("lan@example.com");
    expect(sent[0]?.from).toBe("slow english <sender@example.com>");
    expect(sent[0]?.text).toContain("482913");
    expect(sent[0]?.text).toContain("15 minutes");
  });

  it("does not put a password or a token in the mail", async () => {
    const { mailer, sent } = capturingMailer();

    await mailer.sendProfileCode("lan@example.com", "111222");

    expect(sent[0]?.text.toLowerCase()).not.toContain("password");
    expect(sent[0]?.text.toLowerCase()).not.toContain("token");
  });
});
