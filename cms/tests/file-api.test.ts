import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import { replaceFileContent, updateFile, uploadFile } from "@/lib/api/files";
import { fileError } from "@/lib/files/messages";
import { publicPathFor, slugify } from "@/lib/files/slug";

const BASE = "http://api.test";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("file API functions (FR-57, FR-60)", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("sends FormData for an upload without forcing a JSON Content-Type", async () => {
    fetchMock.mockResolvedValue(jsonResponse(201, { success: true, data: { id: 7 } }));
    const form = new FormData();
    form.append("file", new Blob(["x"], { type: "text/plain" }), "a.txt");

    const created = await uploadFile(form);

    expect(created).toMatchObject({ id: 7 });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE}/api/v1/admin/files`);
    expect(init.method).toBe("POST");
    expect(init.body).toBe(form);
    const headers = new Headers(init.headers);
    expect(headers.get("Content-Type")).toBeNull();
    expect(init.credentials).toBe("include");
  });

  it("sends the new file as multipart with PUT to the content path (FR-71)", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { success: true, data: { id: 7, extension: "md" } }),
    );
    const form = new FormData();
    form.append("file", new Blob(["# new"]), "moi.md");

    const replaced = await replaceFileContent(7, form);

    expect(replaced).toMatchObject({ id: 7, extension: "md" });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE}/api/v1/admin/files/7/content`);
    expect(init.method).toBe("PUT");
    expect(init.body).toBe(form);
    expect(new Headers(init.headers).get("Content-Type")).toBeNull();
    expect(init.credentials).toBe("include");
  });

  it("sends only the changed fields as JSON with PATCH", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { success: true, data: { id: 7, name: "Moi" } }));

    await updateFile(7, { name: "Moi", detail: null });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.method).toBe("PATCH");
    expect(new Headers(init.headers).get("Content-Type")).toBe("application/json");
    expect(JSON.parse(init.body as string)).toEqual({ name: "Moi", detail: null });
  });
});

describe("slugify (UA-21, the CMS preview)", () => {
  it("matches the backend rule for accents, đ and punctuation", () => {
    expect(slugify("Hình ảnh bìa")).toBe("hinh-anh-bia");
    expect(slugify("Đường đi!!")).toBe("duong-di");
    expect(slugify("   ")).toBe("file");
  });

  it("builds the public path from name and extension", () => {
    expect(publicPathFor("Báo cáo 2026", "pdf")).toBe("/file/bao-cao-2026.pdf");
  });
});

describe("fileError (FR-64, FR-66)", () => {
  it("puts FILE_NAME_TAKEN under the name field", () => {
    const mapped = fileError(new ApiError(409, "FILE_NAME_TAKEN", "x"));
    expect(mapped).toEqual({ message: "A file with this name already exists", field: "name" });
  });

  it("shows the size limit for FILE_TOO_LARGE", () => {
    expect(fileError(new ApiError(413, "FILE_TOO_LARGE", "x")).message).toMatch(/10 MB/);
  });

  it("shows the server message for BAD_REQUEST and a generic message for anything else", () => {
    expect(fileError(new ApiError(400, "BAD_REQUEST", "File type is not allowed")).message).toBe(
      "File type is not allowed",
    );
    expect(fileError(new ApiError(500, "INTERNAL", "raw body")).message).toBe(
      "Something went wrong. Try again.",
    );
    expect(fileError(new Error("boom")).message).toBe("Something went wrong. Try again.");
  });
});
