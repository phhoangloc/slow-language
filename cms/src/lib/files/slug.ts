/**
 * The slug rule of the backend (file-requirement.md UA-21): strip accents, map đ/Đ to d, lowercase,
 * turn every run of other characters into "-", trim "-" from both ends, cut to 100 characters.
 * Used only to preview the public URL while the admin types; the server decides the saved slug.
 */
export function slugify(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/g, "");
  return slug.length > 0 ? slug : "file";
}

/** The public path a file is served at (FR-62), for a name and an extension. */
export function publicPathFor(name: string, extension: string): string {
  return `/file/${slugify(name)}.${extension}`;
}

/** Extensions shown as an image preview (FR-65). */
export const IMAGE_EXTENSIONS: readonly string[] = ["png", "jpg", "jpeg", "gif", "webp"];

/** The file name without its extension, used as the default name in the upload form (FR-64). */
export function baseNameOf(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot > 0 ? fileName.slice(0, dot) : fileName;
}
