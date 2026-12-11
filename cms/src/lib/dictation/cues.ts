/** One sentence of a WebVTT subtitle: its times as written in the text, and its text (FR-85). */
export interface Cue {
  start: string;
  end: string;
  text: string;
}

const TIMING = /^(\S+)\s+-->\s+(\S+)/;

/**
 * Reads the cues of a WebVTT subtitle. Returns `null` when the text does not start with `WEBVTT`,
 * which is how a dictation created before the timed subtitle (UA-54) is recognised.
 */
export function parseCues(vtt: string): Cue[] | null {
  const normalized = vtt.replace(/\r\n?/g, "\n").trim();
  if (!normalized.startsWith("WEBVTT")) return null;

  const cues: Cue[] = [];
  for (const block of normalized.split(/\n\s*\n/).slice(1)) {
    const lines = block.split("\n");
    const index = lines.findIndex((line) => line.includes("-->"));
    const match = TIMING.exec(lines[index] ?? "");
    if (!match) continue;
    cues.push({
      start: match[1] ?? "",
      end: match[2] ?? "",
      text: lines
        .slice(index + 1)
        .join(" ")
        .trim(),
    });
  }
  return cues;
}

/** WebVTT text for the cues: `WEBVTT`, then one `start --> end` block per cue (UA-57). */
export function buildVtt(cues: readonly Cue[]): string {
  const blocks = cues.map((cue) => `${cue.start} --> ${cue.end}\n${cue.text}`);
  return ["WEBVTT", ...blocks].join("\n\n");
}

/** Seconds of a WebVTT time such as `00:01:02.500` or `02.500`; `NaN` when it cannot be read. */
export function timeToSeconds(time: string): number {
  const parts = time.split(":");
  const seconds = Number(parts.pop());
  const minutes = parts.length > 0 ? Number(parts.pop()) : 0;
  const hours = parts.length > 0 ? Number(parts.pop()) : 0;
  return hours * 3600 + minutes * 60 + seconds;
}
