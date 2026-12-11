import type { Cue } from "@/lib/dictation/cues";

/**
 * The sentences of a subtitle with their times (FR-95, FR-96, FR-98). Rows are plain text unless
 * `onSelect` is given, in which case each row is a button with a play icon, and the playing row
 * shows a pause icon while `playing` is true.
 */
export function SentenceList({
  cues,
  activeIndex = null,
  playing = false,
  onSelect,
}: {
  cues: readonly Cue[];
  activeIndex?: number | null;
  playing?: boolean;
  onSelect?: (cue: Cue, index: number) => void;
}) {
  return (
    <ol className="flex flex-col divide-y divide-default border-y border-default">
      {cues.map((cue, index) => {
        const isActive = index === activeIndex;
        const body = (
          <>
            <span className="font-mono text-[12px] text-subtle">
              {cue.start} → {cue.end}
            </span>
            <span className="font-serif text-[17px] leading-[1.6] text-reading">{cue.text}</span>
          </>
        );
        return (
          <li key={index}>
            {onSelect ? (
              <button
                type="button"
                onClick={() => {
                  onSelect(cue, index);
                }}
                aria-pressed={isActive}
                aria-label={
                  isActive && playing
                    ? `Pause sentence ${String(index + 1)}`
                    : `Play sentence ${String(index + 1)}`
                }
                className={`flex w-full items-start gap-3 py-3 text-left hover:bg-hover ${isActive ? "bg-selected" : ""}`}
              >
                <span aria-hidden="true" className="mt-1 w-4 shrink-0 text-link">
                  {isActive && playing ? "⏸" : "▶"}
                </span>
                <span className="flex flex-col gap-1">{body}</span>
              </button>
            ) : (
              <div className="flex flex-col gap-1 py-3">{body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
