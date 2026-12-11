import { PublicDictationController } from "../../src/controllers/public-dictation.controller.js";
import { PreviewAudioStore } from "../../src/services/preview-audio-store.js";
import { AdminDictationController } from "../../src/controllers/admin-dictation.controller.js";
import type {
  DictationRecord,
  DictationRepository,
  DictationUpdate,
  NewDictationRecord,
} from "../../src/repositories/dictation.repository.js";
import { DictationService } from "../../src/services/dictation.service.js";
import type { SubtitleGenerator, SubtitleMedia } from "../../src/services/subtitle-generator.js";
import type { YoutubeAudio, YoutubeDownloader } from "../../src/services/youtube-downloader.js";
import { FakeFileStorage } from "./file-fixtures.js";

/** Upload limit used by the dictation tests (1 MB). */
export const DICTATION_TEST_MAX_BYTES = 1024 * 1024;

/** A WebVTT answer the fake generator returns by default. */
export const SAMPLE_VTT = "WEBVTT\n\n00:00:00.000 --> 00:00:02.000\nHello there.";

/** In-memory `dictation` table. `failCreate` makes the next create throw, to test the rollback. */
export class FakeDictationRepository implements DictationRepository {
  private readonly rows = new Map<number, DictationRecord>();
  private nextId = 1;
  failCreate = false;

  all(): DictationRecord[] {
    return [...this.rows.values()];
  }

  findBySlug(slug: string): Promise<DictationRecord | null> {
    const row = [...this.rows.values()].find((r) => r.slug === slug);
    return Promise.resolve(row ? { ...row } : null);
  }

  findAll(): Promise<DictationRecord[]> {
    const rows = [...this.rows.values()].map((r) => ({ ...r }));
    rows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    return Promise.resolve(rows);
  }

  findById(id: number): Promise<DictationRecord | null> {
    const row = this.rows.get(id);
    return Promise.resolve(row ? { ...row } : null);
  }

  delete(id: number): Promise<void> {
    this.rows.delete(id);
    return Promise.resolve();
  }

  update(id: number, data: DictationUpdate): Promise<DictationRecord> {
    const row = this.rows.get(id);
    if (!row) return Promise.reject(new Error(`no dictation ${String(id)}`));
    const updated: DictationRecord = {
      ...row,
      ...data,
      updatedAt: new Date(Date.now() + this.nextId),
    };
    this.rows.set(id, updated);
    return Promise.resolve({ ...updated });
  }

  create(data: NewDictationRecord): Promise<DictationRecord> {
    if (this.failCreate) {
      this.failCreate = false;
      return Promise.reject(new Error("database write failed"));
    }
    const now = new Date(Date.now() + this.nextId);
    const row: DictationRecord = { id: this.nextId++, ...data, createdAt: now, updatedAt: now };
    this.rows.set(row.id, row);
    return Promise.resolve({ ...row });
  }
}

/** Fake Gemini: counts the calls, remembers the audio, and answers `subtitle` or fails with `failWith`. */
export class FakeSubtitleGenerator implements SubtitleGenerator {
  calls = 0;
  lastAudio: Buffer | null = null;
  lastMimeType: string | null = null;
  subtitle = SAMPLE_VTT;
  failWith: Error | null = null;

  createSubtitle(media: SubtitleMedia): Promise<string> {
    this.calls += 1;
    this.lastAudio = media.buffer;
    this.lastMimeType = media.mimeType;
    if (this.failWith) return Promise.reject(this.failWith);
    return Promise.resolve(this.subtitle);
  }
}

/** Fake YouTube downloader: returns a fixed audio, or fails with `failWith` (FR-92). */
export class FakeYoutubeDownloader implements YoutubeDownloader {
  calls: string[] = [];
  audio: YoutubeAudio = { title: "Lesson from YouTube", buffer: Buffer.from("fake-youtube-mp3") };
  failWith: Error | null = null;

  download(url: string): Promise<YoutubeAudio> {
    this.calls.push(url);
    if (this.failWith) return Promise.reject(this.failWith);
    return Promise.resolve(this.audio);
  }
}

/** Dictation stack for service and route tests: fakes for the table, the disk, Gemini and yt-dlp. */
export function buildDictationStack() {
  const dictations = new FakeDictationRepository();
  const storage = new FakeFileStorage();
  const subtitles = new FakeSubtitleGenerator();
  const downloader = new FakeYoutubeDownloader();
  const service = new DictationService(
    dictations,
    storage,
    subtitles,
    {
      maxBytes: DICTATION_TEST_MAX_BYTES,
    },
    downloader,
  );
  return {
    dictations,
    storage,
    subtitles,
    downloader,
    service,
    controller: new AdminDictationController(service),
    publicController: new PublicDictationController(service, new PreviewAudioStore(60_000)),
  };
}
