import { describe, expect, it } from "vitest";
import { baseNameOf, extensionOf, slugify } from "../src/services/file.service.js";

describe("slugify (UA-21)", () => {
  it("removes accents, lowercases and joins words with '-'", () => {
    expect(slugify("Hình ảnh bìa")).toBe("hinh-anh-bia");
  });

  it("maps đ and Đ to d", () => {
    expect(slugify("Đường đi")).toBe("duong-di");
  });

  it("collapses other characters into a single '-' and trims the ends", () => {
    expect(slugify("  Báo cáo!!  2026 ")).toBe("bao-cao-2026");
  });

  it("returns 'file' when nothing usable is left", () => {
    expect(slugify("!!!")).toBe("file");
    expect(slugify("   ")).toBe("file");
  });

  it("cuts the slug to 100 characters without a trailing '-'", () => {
    const slug = slugify("a".repeat(99) + " b");
    expect(slug.length).toBeLessThanOrEqual(100);
    expect(slug.endsWith("-")).toBe(false);
  });
});

describe("extensionOf and baseNameOf", () => {
  it("reads the lower-case extension", () => {
    expect(extensionOf("Anh.PNG")).toBe("png");
  });

  it("returns an empty extension for a name without a dot", () => {
    expect(extensionOf("README")).toBe("");
    expect(baseNameOf("README")).toBe("README");
  });

  it("keeps dots inside the base name", () => {
    expect(baseNameOf("bao.cao.2026.pdf")).toBe("bao.cao.2026");
  });
});
