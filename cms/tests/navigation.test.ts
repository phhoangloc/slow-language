import { describe, expect, it } from "vitest";
import { navigation, titleForPath } from "@/lib/navigation";

describe("navigation (FR-81)", () => {
  it("lists dictation after file, linking to /dictation", () => {
    const labels = navigation.map((item) => item.label);
    expect(labels.slice(-3)).toEqual(["file", "dictation", "blog"]);
    expect(navigation.find((item) => item.label === "dictation")?.href).toBe("/dictation");
    expect(navigation.find((item) => item.label === "blog")?.href).toBe("/blog");
  });

  it("titles the blog pages as blog", () => {
    expect(titleForPath("/blog/new")).toBe("blog");
  });

  it("titles the dictation pages as dictation", () => {
    expect(titleForPath("/dictation")).toBe("dictation");
    expect(titleForPath("/dictation/new")).toBe("dictation");
  });
});
