import { describe, expect, it } from "vitest";
import {
  GeminiSubtitleGenerator,
  SUBTITLE_PROMPT,
  parseCues,
  type SubtitleGenerator,
  stripCodeFence,
  toWebVtt,
  UnconfiguredSubtitleGenerator,
} from "../src/services/subtitle-generator.js";

const MP3 = Buffer.from("fake-mp3-bytes");
const MP3_MEDIA = { buffer: MP3, mimeType: "audio/mp3" };
const VTT = "WEBVTT\n\n00:00:00.000 --> 00:00:02.000\nHello there.";
/** What Gemini answers: one entry per sentence, times in seconds (FR-75). */
const TIMED_ANSWER = JSON.stringify([{ start: 0, end: 2, text: "Hello there." }]);

interface RecordedCall {
  url: string;
  init: RequestInit;
}

/** A fake `fetch` that records each call and answers with `respond()`. */
function fakeFetch(respond: () => Promise<Response>) {
  const calls: RecordedCall[] = [];
  const impl = (url: string, init?: RequestInit): Promise<Response> => {
    calls.push({ url, init: init ?? {} });
    return respond();
  };
  return { fetch: impl as unknown as typeof fetch, calls };
}

function geminiAnswer(text: string, status = 200): Promise<Response> {
  const body = { candidates: [{ content: { parts: [{ text }] } }] };
  return Promise.resolve(
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    }),
  );
}

function generatorWith(respond: () => Promise<Response>) {
  const fake = fakeFetch(respond);
  const generator = new GeminiSubtitleGenerator(
    { apiKey: "test-key", model: "gemini-test-model" },
    fake.fetch,
  );
  return { generator, calls: fake.calls };
}

describe("GeminiSubtitleGenerator (DICTATION-01, FR-75)", () => {
  it("returns WebVTT with timestamps built from the timed sentences Gemini answers", async () => {
    const { generator } = generatorWith(() => geminiAnswer(TIMED_ANSWER));
    await expect(generator.createSubtitle(MP3_MEDIA)).resolves.toBe(VTT);
  });

  it("calls the model endpoint with the key in a header and the mp3 as inline audio", async () => {
    const { generator, calls } = generatorWith(() => geminiAnswer(TIMED_ANSWER));
    await generator.createSubtitle(MP3_MEDIA);
    const [call] = calls;
    expect(call?.url).toBe(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-test-model:generateContent",
    );
    const headers = call?.init.headers as Record<string, string>;
    expect(headers["x-goog-api-key"]).toBe("test-key");
    const rawBody = call?.init.body;
    expect(typeof rawBody).toBe("string");
    const sent = JSON.parse(rawBody as string) as {
      contents: { parts: { inline_data?: { mime_type: string; data: string } }[] }[];
    };
    const inline = sent.contents[0]?.parts.find((p) => p.inline_data)?.inline_data;
    expect(inline).toEqual({ mime_type: "audio/mp3", data: MP3.toString("base64") });
  });

  it("removes a Markdown code fence around the answer", async () => {
    const { generator } = generatorWith(() => geminiAnswer("```json\n" + TIMED_ANSWER + "\n```"));
    await expect(generator.createSubtitle(MP3_MEDIA)).resolves.toBe(VTT);
  });

  it("asks Gemini for timed sentences as a JSON list (UA-56)", async () => {
    const { generator, calls } = generatorWith(() => geminiAnswer(TIMED_ANSWER));
    await generator.createSubtitle(MP3_MEDIA);
    expect(calls.at(-1)?.init.body).toEqual(expect.stringContaining("JSON array"));
  });

  it("asks Gemini to start a new entry after every period", async () => {
    const { generator, calls } = generatorWith(() => geminiAnswer(TIMED_ANSWER));
    await generator.createSubtitle(MP3_MEDIA);
    expect(calls.at(-1)?.init.body).toEqual(expect.stringContaining("after every period (.)"));
  });

  it("throws SUBTITLE_FAILED (502) when Gemini answers with an error status", async () => {
    const { generator } = generatorWith(() => geminiAnswer("{}", 404));
    await expect(generator.createSubtitle(MP3_MEDIA)).rejects.toMatchObject({
      statusCode: 502,
      code: "SUBTITLE_FAILED",
    });
  });

  it("throws SUBTITLE_FAILED when the answer has no text", async () => {
    const { generator } = generatorWith(() => geminiAnswer(""));
    await expect(generator.createSubtitle(MP3_MEDIA)).rejects.toMatchObject({
      code: "SUBTITLE_FAILED",
    });
  });

  it("throws SUBTITLE_FAILED when the answer is not a list of timed sentences (FR-75)", async () => {
    const { generator } = generatorWith(() => geminiAnswer("Hello there, friend."));
    await expect(generator.createSubtitle(MP3_MEDIA)).rejects.toMatchObject({
      code: "SUBTITLE_FAILED",
    });
  });

  it("throws SUBTITLE_FAILED when a sentence ends before it starts", async () => {
    const bad = JSON.stringify([{ start: 3, end: 1, text: "Backwards." }]);
    const { generator } = generatorWith(() => geminiAnswer(bad));
    await expect(generator.createSubtitle(MP3_MEDIA)).rejects.toMatchObject({
      code: "SUBTITLE_FAILED",
    });
  });

  it("throws SUBTITLE_FAILED when the request does not complete (timeout or network)", async () => {
    const { generator } = generatorWith(() => Promise.reject(new Error("timed out")));
    await expect(generator.createSubtitle(MP3_MEDIA)).rejects.toMatchObject({
      statusCode: 502,
      code: "SUBTITLE_FAILED",
    });
  });
});

describe("stripCodeFence", () => {
  it("leaves plain text as it is, trimmed", () => {
    expect(stripCodeFence("  WEBVTT\n  ")).toBe("WEBVTT");
  });

  it("removes a fence with a language tag", () => {
    expect(stripCodeFence("```webvtt\nWEBVTT\n```")).toBe("WEBVTT");
  });

  it("removes a fence without a language tag", () => {
    expect(stripCodeFence("```\nWEBVTT\n```")).toBe("WEBVTT");
  });
});

describe("UnconfiguredSubtitleGenerator", () => {
  it("answers 503 SERVICE_UNAVAILABLE when GEMINI_API_KEY is not set", async () => {
    const generator: SubtitleGenerator = new UnconfiguredSubtitleGenerator();
    await expect(generator.createSubtitle(MP3_MEDIA)).rejects.toMatchObject({
      statusCode: 503,
      code: "SERVICE_UNAVAILABLE",
    });
  });
});

describe("parseCues and toWebVtt (FR-75)", () => {
  it("formats times as HH:MM:SS.mmm and keeps the sentence order", () => {
    const vtt = toWebVtt([
      { start: 0.091, end: 0.391, text: "Hello." },
      { start: 3661.5, end: 3662, text: "Later." },
    ]);
    expect(vtt).toBe(
      "WEBVTT\n\n00:00:00.091 --> 00:00:00.391\nHello.\n\n01:01:01.500 --> 01:01:02.000\nLater.",
    );
  });

  it("reads the cues back from a JSON answer", () => {
    expect(parseCues('[{"start": 1.25, "end": 2.5, "text": "Hi."}]')).toEqual([
      { start: 1.25, end: 2.5, text: "Hi." },
    ]);
  });

  it("returns null for an empty list, a missing field or invalid JSON", () => {
    expect(parseCues("[]")).toBeNull();
    expect(parseCues('[{"start": 1, "text": "No end."}]')).toBeNull();
    expect(parseCues("not json")).toBeNull();
  });
});

/**
 * A fake of the Gemini Files API: the upload start returns an upload URL, the finalize returns the
 * stored file, and generateContent answers with TIMED_ANSWER (UA-61).
 */
function filesFetch(state = "ACTIVE") {
  const calls: RecordedCall[] = [];
  const impl = (url: string, init?: RequestInit): Promise<Response> => {
    calls.push({ url, init: init ?? {} });
    if (url.endsWith("/upload/v1beta/files")) {
      return Promise.resolve(
        new Response("", {
          status: 200,
          headers: { "x-goog-upload-url": "https://upload.example/session-1" },
        }),
      );
    }
    if (url === "https://upload.example/session-1") {
      const file = {
        name: "files/abc",
        uri: "https://generativelanguage.googleapis.com/v1beta/files/abc",
        state,
      };
      return Promise.resolve(new Response(JSON.stringify({ file }), { status: 200 }));
    }
    if (url.endsWith(":generateContent")) return geminiAnswer(TIMED_ANSWER);
    return Promise.resolve(new Response("{}", { status: 200 }));
  };
  const generator = new GeminiSubtitleGenerator(
    { apiKey: "test-key", model: "gemini-test-model", inlineMaxBytes: 0 },
    impl as unknown as typeof fetch,
  );
  return { generator, calls };
}

describe("GeminiSubtitleGenerator with the Files API (UA-61)", () => {
  const VIDEO = { buffer: Buffer.from("fake-mp4-bytes"), mimeType: "video/mp4" };

  it("uploads media above the inline limit and asks with a file reference", async () => {
    const { generator, calls } = filesFetch();
    await expect(generator.createSubtitle(VIDEO)).resolves.toBe(VTT);

    const start = calls.find((c) => c.url.endsWith("/upload/v1beta/files"));
    const startHeaders = start?.init.headers as Record<string, string>;
    expect(startHeaders["X-Goog-Upload-Protocol"]).toBe("resumable");
    expect(startHeaders["X-Goog-Upload-Header-Content-Type"]).toBe("video/mp4");

    const generate = calls.find((c) => c.url.endsWith(":generateContent"));
    const sent = JSON.parse(generate?.init.body as string) as {
      contents: { parts: { file_data?: { mime_type: string; file_uri: string } }[] }[];
    };
    const fileData = sent.contents[0]?.parts.find((p) => p.file_data)?.file_data;
    expect(fileData).toEqual({
      mime_type: "video/mp4",
      file_uri: "https://generativelanguage.googleapis.com/v1beta/files/abc",
    });
  });

  it("deletes the uploaded file after the answer", async () => {
    const { generator, calls } = filesFetch();
    await generator.createSubtitle(VIDEO);
    const remove = calls.find((c) => c.init.method === "DELETE");
    expect(remove?.url).toBe("https://generativelanguage.googleapis.com/v1beta/files/abc");
  });

  it("throws SUBTITLE_FAILED and still deletes the file when Gemini fails to process it", async () => {
    const { generator, calls } = filesFetch("FAILED");
    await expect(generator.createSubtitle(VIDEO)).rejects.toMatchObject({
      statusCode: 502,
      code: "SUBTITLE_FAILED",
    });
    expect(calls.some((c) => c.init.method === "DELETE")).toBe(true);
  });
});

describe("SUBTITLE_PROMPT timing rules (UA-62)", () => {
  it("asks for times on the media timeline and no stretched entries", () => {
    expect(SUBTITLE_PROMPT).toContain("media's own timeline");
    expect(SUBTITLE_PROMPT).toContain("never later than the length of the media");
    expect(SUBTITLE_PROMPT).toContain("do not stretch an entry over silence");
  });
});

describe("GeminiSubtitleGenerator with a transcribe model (UA-63)", () => {
  const TRANSCRIBE_MODEL = "gemini-3.5-transcribe";

  function transcribeFetch(words: unknown[]) {
    const calls: RecordedCall[] = [];
    const impl = (url: string, init?: RequestInit): Promise<Response> => {
      calls.push({ url, init: init ?? {} });
      const body = { candidates: [{ content: { parts: [{ audioTranscription: { words } }] } }] };
      return Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));
    };
    const generator = new GeminiSubtitleGenerator(
      { apiKey: "test-key", model: TRANSCRIBE_MODEL },
      impl as unknown as typeof fetch,
    );
    return { generator, calls };
  }

  const WORDS = [
    { word: "Hello", startOffset: "0.100s", endOffset: "0.500s" },
    { word: "there.", startOffset: "0.600s", endOffset: "1.200s" },
    { word: "Next", startOffset: "2.000s", endOffset: "2.300s" },
    { word: "one?", startOffset: "2.400s", endOffset: "3.000s" },
  ];

  it("asks for word timestamps and sends no prompt", async () => {
    const { generator, calls } = transcribeFetch(WORDS);
    await generator.createSubtitle(MP3_MEDIA);
    const sent = JSON.parse(calls[0]?.init.body as string) as {
      contents: { parts: Record<string, unknown>[] }[];
      generationConfig: { audioTranscriptionConfig: { wordTimestamp: boolean } };
    };
    expect(sent.generationConfig.audioTranscriptionConfig.wordTimestamp).toBe(true);
    expect(sent.contents[0]?.parts.some((p) => "text" in p)).toBe(false);
  });

  it("joins the words into one cue per sentence with the word times", async () => {
    const { generator } = transcribeFetch(WORDS);
    await expect(generator.createSubtitle(MP3_MEDIA)).resolves.toBe(
      "WEBVTT\n\n00:00:00.100 --> 00:00:01.200\nHello there.\n\n00:00:02.000 --> 00:00:03.000\nNext one?",
    );
  });

  it("throws SUBTITLE_FAILED when the answer has no words", async () => {
    const { generator } = transcribeFetch([]);
    await expect(generator.createSubtitle(MP3_MEDIA)).rejects.toMatchObject({
      code: "SUBTITLE_FAILED",
    });
  });

  it("keeps the last words as a cue when the answer ends without a sentence mark", async () => {
    const { generator } = transcribeFetch([
      { word: "Trailing", startOffset: "1s", endOffset: "1.5s" },
    ]);
    await expect(generator.createSubtitle(MP3_MEDIA)).resolves.toBe(
      "WEBVTT\n\n00:00:01.000 --> 00:00:01.500\nTrailing",
    );
  });
});

describe("GeminiSubtitleGenerator with cut pieces (UA-64)", () => {
  /** Answers the first piece with a word at 0.5 s and the second with a word at 1 s. */
  function pieceFetch() {
    const calls: RecordedCall[] = [];
    let answers = 0;
    const impl = (url: string, init?: RequestInit): Promise<Response> => {
      calls.push({ url, init: init ?? {} });
      answers += 1;
      const word = answers === 1 ? "First." : "Second.";
      const start = answers === 1 ? "0.5s" : "1s";
      const body = {
        candidates: [
          {
            content: {
              parts: [
                { audioTranscription: { words: [{ word, startOffset: start, endOffset: start }] } },
              ],
            },
          },
        ],
      };
      return Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));
    };
    return { impl: impl as unknown as typeof fetch, calls };
  }

  const twoPieces = {
    split: () =>
      Promise.resolve([
        { offsetSeconds: 0, buffer: Buffer.from("piece-0") },
        { offsetSeconds: 600, buffer: Buffer.from("piece-1") },
      ]),
  };

  it("sends each piece inline and adds each piece's start to its word times", async () => {
    const fake = pieceFetch();
    const generator = new GeminiSubtitleGenerator(
      { apiKey: "test-key", model: "gemini-3.5-transcribe" },
      fake.impl,
      twoPieces,
    );
    await expect(generator.createSubtitle(MP3_MEDIA)).resolves.toBe(
      "WEBVTT\n\n00:00:00.500 --> 00:00:00.500\nFirst.\n\n00:10:01.000 --> 00:10:01.000\nSecond.",
    );
    expect(fake.calls).toHaveLength(2);
    const pieceData = JSON.parse(fake.calls[1]?.init.body as string) as {
      contents: { parts: { inline_data?: { mime_type: string; data: string } }[] }[];
    };
    expect(pieceData.contents[0]?.parts[0]?.inline_data).toEqual({
      mime_type: "audio/mp3",
      data: Buffer.from("piece-1").toString("base64"),
    });
  });

  it("throws SUBTITLE_FAILED when the media cannot be cut", async () => {
    const fake = pieceFetch();
    const generator = new GeminiSubtitleGenerator(
      { apiKey: "test-key", model: "gemini-3.5-transcribe" },
      fake.impl,
      { split: () => Promise.reject(new Error("ffmpeg failed")) },
    );
    await expect(generator.createSubtitle(MP3_MEDIA)).rejects.toMatchObject({
      code: "SUBTITLE_FAILED",
    });
    expect(fake.calls).toHaveLength(0);
  });
});
