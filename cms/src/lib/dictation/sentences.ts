/**
 * Splits a subtitle into sentences after `.`, `!` or `?` followed by a space (UA-50). Line breaks
 * are treated as spaces, so they are not kept.
 */
export function splitSentences(text: string): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized === "") return [];
  return normalized.split(/(?<=[.!?])\s+/);
}

/** Joins the sentences with one space again, dropping empty ones (UA-50). */
export function joinSentences(sentences: readonly string[]): string {
  return sentences
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence !== "")
    .join(" ");
}
