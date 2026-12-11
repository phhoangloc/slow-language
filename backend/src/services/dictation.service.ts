import { AppError } from "../errors/app-error.js";
import type { DictationRecord, DictationRepository } from "../repositories/dictation.repository.js";
import { baseNameOf, extensionOf, slugify, storedNameOf } from "./file.service.js";
import type { FileStorage } from "./file-storage.js";
import type { SubtitleGenerator } from "./subtitle-generator.js";
import { isYoutubeUrl, type YoutubeDownloader } from "./youtube-downloader.js";

/** Folder under FILE_UPLOAD_DIR that holds dictation audio; served at /file/dictation/… (UA-34). */
export const DICTATION_FOLDER = "dictation";

/** The file types a dictation accepts, with the MIME type sent to Gemini (UA-35, UA-61). */
export const DICTATION_MIME_TYPES: Readonly<Record<string, string>> = {
  mp3: "audio/mp3",
  mp4: "video/mp4",
};

/** The dictation as the API returns it (dictation-requirement.md §6.3). */
export interface DictationView {
  id: number;
  name: string;
  slug: string;
  fileUrl: string;
  imageUrl: string | null;
  subtitle: string;
  createdAt: Date;
  updatedAt: Date;
}

/** A saved dictation in the public list: no subtitle (FR-93). */
export interface PublicDictationSummary {
  id: number;
  name: string;
  slug: string;
  fileUrl: string;
}

/** One saved dictation for the public page, with its subtitle (FR-93). */
export interface PublicDictationDetail {
  name: string;
  slug: string;
  fileUrl: string;
  subtitle: string;
}

/** A subtitle made for the public preview: nothing is stored (FR-94, UA-70). */
export interface DictationPreview {
  name: string;
  subtitle: string;
}

/** A YouTube preview with the audio the modal plays (FR-98, UA-73). */
export interface YoutubePreview extends DictationPreview {
  audio: { buffer: Buffer; mimeType: string };
}

/** An uploaded mp3 or mp4 as received from the request. */
export interface DictationUpload {
  originalName: string;
  buffer: Buffer;
}

export interface CreateDictationInput {
  name?: string;
}

/** Fields an admin may change (FR-84). Absent fields keep their value. */
export interface UpdateDictationInput {
  name?: string;
  subtitle?: string;
}

export interface DictationServiceOptions {
  /** Largest accepted file in bytes (UA-35, DICTATION_MAX_BYTES). */
  maxBytes: number;
}

/** MIME type of an accepted extension, or undefined (UA-35). */
function mimeTypeOf(extension: string): string | undefined {
  return Object.hasOwn(DICTATION_MIME_TYPES, extension)
    ? DICTATION_MIME_TYPES[extension]
    : undefined;
}

/**
 * Admin rules for dictations (DICTATION-01). The route calls this service; it knows no HTTP.
 * The order matters: checks first, then the Gemini call, then the writes, so a refused or failed
 * request stores nothing.
 */
export class DictationService {
  constructor(
    private readonly dictations: DictationRepository,
    private readonly storage: FileStorage,
    private readonly subtitles: SubtitleGenerator,
    private readonly options: DictationServiceOptions,
    /** Downloads the audio of a YouTube link (FR-92). */
    private readonly downloader: YoutubeDownloader,
  ) {}

  /** Creates a dictation from an mp3 or mp4 and its generated subtitle (FR-74, FR-75, FR-76). */
  async create(upload: DictationUpload, input: CreateDictationInput): Promise<DictationView> {
    const extension = extensionOf(upload.originalName);
    const mimeType = mimeTypeOf(extension);
    if (mimeType === undefined) {
      throw new AppError(400, "BAD_REQUEST", "File must be an mp3 or mp4 file");
    }
    const name = input.name ?? baseNameOf(upload.originalName);
    return this.store(name, extension, mimeType, upload.buffer);
  }

  /**
   * Creates a dictation from one YouTube video (FR-89, DICTATION-05). The link is checked before
   * anything is downloaded (UA-65). The audio is stored as an mp3 (UA-66); the name defaults to the
   * video title (UA-67).
   */
  async createFromYoutube(url: string, input: CreateDictationInput): Promise<DictationView> {
    if (!isYoutubeUrl(url)) {
      throw new AppError(400, "BAD_REQUEST", "The link must be a YouTube video link");
    }
    const audio = await this.downloader.download(url);
    const name = input.name ?? (audio.title || "YouTube video");
    return this.store(name, "mp3", DICTATION_MIME_TYPES.mp3 ?? "audio/mp3", audio.buffer);
  }

  /**
   * The steps every create shares, in this order (UA-59): size, name, subtitle, file, row. A refused
   * or failed request stores nothing.
   */
  private async store(
    name: string,
    extension: string,
    mimeType: string,
    buffer: Buffer,
  ): Promise<DictationView> {
    this.assertSize(buffer);

    const slug = slugify(name);
    if (await this.dictations.findBySlug(slug)) {
      throw new AppError(409, "DICTATION_NAME_TAKEN", "A dictation with this name already exists");
    }

    const subtitle = await this.subtitles.createSubtitle({ buffer, mimeType });

    const storedName = storedNameOf(slug, extension);
    await this.storage.write(storedName, buffer);
    try {
      const row = await this.dictations.create({
        name,
        slug,
        fileUrl: `/file/${DICTATION_FOLDER}/${storedName}`,
        imageUrl: null,
        subtitle,
      });
      return toView(row);
    } catch (err) {
      // The row was not saved, so the stored mp3 must not stay behind.
      await this.storage.remove(storedName);
      throw err;
    }
  }

  /**
   * Changes the name and/or the subtitle (FR-84, DICTATION-03). A new name is checked against the
   * slug of the other dictations; the slug and the mp3 file stay as they are (UA-49).
   */
  async update(id: number, input: UpdateDictationInput): Promise<DictationView> {
    const current = await this.dictations.findById(id);
    if (!current) throw new AppError(404, "DICTATION_NOT_FOUND", "Dictation not found");

    if (input.name !== undefined && input.name !== current.name) {
      const taken = await this.dictations.findBySlug(slugify(input.name));
      if (taken && taken.id !== id) {
        throw new AppError(
          409,
          "DICTATION_NAME_TAKEN",
          "A dictation with this name already exists",
        );
      }
    }

    return toView(await this.dictations.update(id, input));
  }

  /**
   * Deletes one dictation (FR-87, DICTATION-04): the row first, then its mp3 (UA-59). A missing
   * file is not an error.
   */
  async remove(id: number): Promise<{ id: number }> {
    const current = await this.dictations.findById(id);
    if (!current) throw new AppError(404, "DICTATION_NOT_FOUND", "Dictation not found");
    await this.dictations.delete(id);
    // The stored name is the last part of fileUrl (it keeps the mp3 or mp4 extension).
    await this.storage.remove(current.fileUrl.slice(current.fileUrl.lastIndexOf("/") + 1));
    return { id };
  }

  /** Every dictation, newest first (FR-79). */
  async list(): Promise<DictationView[]> {
    return (await this.dictations.findAll()).map(toView);
  }

  /**
   * Makes a subtitle from an mp3 or mp4 for the public preview (FR-94). The checks and the
   * Gemini call are the same as for create, but nothing is stored (UA-70).
   */
  async previewFile(upload: DictationUpload): Promise<DictationPreview> {
    const extension = extensionOf(upload.originalName);
    const mimeType = mimeTypeOf(extension);
    if (mimeType === undefined) {
      throw new AppError(400, "BAD_REQUEST", "File must be an mp3 or mp4 file");
    }
    this.assertSize(upload.buffer);
    const subtitle = await this.subtitles.createSubtitle({ buffer: upload.buffer, mimeType });
    return { name: baseNameOf(upload.originalName), subtitle };
  }

  /**
   * Makes a subtitle from one YouTube link for the public preview (FR-94). The link is checked
   * before anything is downloaded (UA-65). Nothing is stored (UA-70).
   */
  async previewYoutube(url: string): Promise<YoutubePreview> {
    if (!isYoutubeUrl(url)) {
      throw new AppError(400, "BAD_REQUEST", "The link must be a YouTube video link");
    }
    const audio = await this.downloader.download(url);
    this.assertSize(audio.buffer);
    const subtitle = await this.subtitles.createSubtitle({
      buffer: audio.buffer,
      mimeType: DICTATION_MIME_TYPES.mp3 ?? "audio/mp3",
    });
    return {
      name: audio.title || "YouTube video",
      subtitle,
      audio: { buffer: audio.buffer, mimeType: "audio/mpeg" },
    };
  }

  /** Refuses a file above the configured size (FILE_TOO_LARGE, UA-35). */
  private assertSize(buffer: Buffer): void {
    if (buffer.length > this.options.maxBytes) {
      throw new AppError(413, "FILE_TOO_LARGE", "File is larger than the allowed size");
    }
  }

  /** Saved dictations for the public home site, newest first (FR-93). No token needed. */
  async listSaved(): Promise<PublicDictationSummary[]> {
    return (await this.dictations.findAll()).map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      fileUrl: row.fileUrl,
    }));
  }

  /** One saved dictation by its slug, for the public page (FR-93). An unknown slug is 404. */
  async getBySlug(slug: string): Promise<PublicDictationDetail> {
    const row = await this.dictations.findBySlug(slug);
    if (!row) throw new AppError(404, "DICTATION_NOT_FOUND", "Dictation not found");
    return { name: row.name, slug: row.slug, fileUrl: row.fileUrl, subtitle: row.subtitle };
  }

  /** One dictation (FR-80). */
  async get(id: number): Promise<DictationView> {
    const row = await this.dictations.findById(id);
    if (!row) throw new AppError(404, "DICTATION_NOT_FOUND", "Dictation not found");
    return toView(row);
  }
}

function toView(row: DictationRecord): DictationView {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    fileUrl: row.fileUrl,
    imageUrl: row.imageUrl,
    subtitle: row.subtitle,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
