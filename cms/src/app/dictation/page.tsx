import { Suspense } from "react";
import { DictationList } from "@/components/dictation/dictation-list";

/** The dictation list page (FR-82). */
export default function DictationPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <DictationList />
      </Suspense>
    </div>
  );
}
