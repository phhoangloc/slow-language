import { describe, expect, it } from "vitest";
import { AppError } from "../src/errors/app-error.js";
import { buildBlogStack, PNG_BYTES } from "./helpers/blog-fixtures.js";

const BASE = {
  detail: "<h1>Hello</h1>",
  category: null,
  keyword: null,
  description: null,
  imageUrl: null,
  dictationId: null,
};

async function codeOf(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
  } catch (err) {
    if (err instanceof AppError) return err.code;
    throw err;
  }
  return "no error";
}

describe("BlogService.create (BLOG-01, FR-100)", () => {
  it("stores the post with the slug made from the name", async () => {
    const { service } = buildBlogStack();
    const view = await service.create({ ...BASE, name: "My First Post!" });
    expect(view.slug).toBe("my-first-post");
    expect(view.name).toBe("My First Post!");
    expect(view.dictation).toBeNull();
  });

  it("refuses a name whose slug is already used (UA-74)", async () => {
    const { service } = buildBlogStack();
    await service.create({ ...BASE, name: "Same Name" });
    expect(await codeOf(service.create({ ...BASE, name: "same name" }))).toBe("BLOG_NAME_TAKEN");
  });

  it("refuses a name with no letter or digit", async () => {
    const { service } = buildBlogStack();
    expect(await codeOf(service.create({ ...BASE, name: "!!!" }))).toBe("BAD_REQUEST");
  });

  it("links an existing dictation and returns its name and file", async () => {
    const { service, dictations } = buildBlogStack();
    const dictation = await dictations.create({
      name: "Episode 1",
      slug: "episode-1",
      fileUrl: "/file/dictation/episode-1.mp3",
      imageUrl: null,
      subtitle: "WEBVTT",
    });
    const view = await service.create({ ...BASE, name: "Linked", dictationId: dictation.id });
    expect(view.dictation).toEqual({
      id: dictation.id,
      name: "Episode 1",
      fileUrl: "/file/dictation/episode-1.mp3",
    });
  });

  it("refuses a dictation that does not exist", async () => {
    const { service } = buildBlogStack();
    expect(await codeOf(service.create({ ...BASE, name: "Orphan", dictationId: 999 }))).toBe(
      "DICTATION_NOT_FOUND",
    );
  });
});

describe("BlogService.uploadImage (FR-101, UA-75)", () => {
  it("stores a PNG under a new name and returns its URL", async () => {
    const { service, images } = buildBlogStack();
    const { url } = await service.uploadImage(PNG_BYTES);
    expect(url).toMatch(/^\/file\/blog\/[0-9a-f-]+\.png$/);
    const name = url.replace("/file/blog/", "");
    expect(images.stored.get(name)).toEqual(PNG_BYTES);
  });

  it("accepts a JPEG by its first bytes, whatever the file name says", async () => {
    const { service } = buildBlogStack();
    const { url } = await service.uploadImage(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0]));
    expect(url.endsWith(".jpg")).toBe(true);
  });

  it("refuses a file that is not an image", async () => {
    const { service } = buildBlogStack();
    expect(await codeOf(service.uploadImage(Buffer.from("plain text here")))).toBe("BAD_REQUEST");
  });
});

describe("BlogService list, detail, update and delete (BLOG-02 … BLOG-04, FR-104 … FR-107)", () => {
  it("lists every post, newest first", async () => {
    const { service } = buildBlogStack();
    const first = await service.create({ ...BASE, name: "First" });
    const second = await service.create({ ...BASE, name: "Second" });
    const rows = await service.list();
    expect(rows.map((r) => r.id)).toEqual([second.id, first.id]);
  });

  it("returns an empty list when there are no posts", async () => {
    const { service } = buildBlogStack();
    expect(await service.list()).toEqual([]);
  });

  it("gets one post by id, and refuses an unknown id with BLOG_NOT_FOUND", async () => {
    const { service } = buildBlogStack();
    const created = await service.create({ ...BASE, name: "Found" });
    expect((await service.get(created.id)).name).toBe("Found");
    expect(await codeOf(service.get(999))).toBe("BLOG_NOT_FOUND");
  });

  it("updates the fields and keeps the slug (UA-80)", async () => {
    const { service } = buildBlogStack();
    const created = await service.create({ ...BASE, name: "Old Title" });
    const updated = await service.update(created.id, {
      ...BASE,
      name: "New Title",
      category: "news",
    });
    expect(updated.name).toBe("New Title");
    expect(updated.category).toBe("news");
    expect(updated.slug).toBe("old-title");
  });

  it("refuses an update with an unknown id or an unknown dictation", async () => {
    const { service } = buildBlogStack();
    const created = await service.create({ ...BASE, name: "Edit Me" });
    expect(await codeOf(service.update(999, { ...BASE, name: "x" }))).toBe("BLOG_NOT_FOUND");
    expect(await codeOf(service.update(created.id, { ...BASE, name: "x", dictationId: 999 }))).toBe(
      "DICTATION_NOT_FOUND",
    );
  });

  it("deletes a post; the post is no longer readable and its images stay", async () => {
    const { service, images } = buildBlogStack();
    const { url } = await service.uploadImage(PNG_BYTES);
    const created = await service.create({ ...BASE, name: "Gone", imageUrl: url });
    expect(await service.remove(created.id)).toEqual({ id: created.id });
    expect(await codeOf(service.get(created.id))).toBe("BLOG_NOT_FOUND");
    expect(images.stored.size).toBe(1);
  });

  it("refuses to delete an unknown post with BLOG_NOT_FOUND", async () => {
    const { service } = buildBlogStack();
    expect(await codeOf(service.remove(999))).toBe("BLOG_NOT_FOUND");
  });
});
