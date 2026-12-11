import { DICTATION_NOT_FOUND_MESSAGE } from "@/lib/dictation/messages";

/** Shown for an unknown dictation slug (FR-96). */
export default function DictationNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-[680px] flex-1 flex-col px-6 py-16">
      <p className="font-serif text-[19px] text-muted italic">{DICTATION_NOT_FOUND_MESSAGE}</p>
    </main>
  );
}
