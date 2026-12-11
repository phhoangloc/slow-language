import { Suspense } from "react";
import { DictationEditForm } from "@/components/dictation/dictation-edit-form";
import { DICTATION_NOT_FOUND_MESSAGE } from "@/lib/dictation/messages";

type Params = Promise<{ id: string }>;

/** Reads the id from the URL at request time. Kept apart so the page shell can render. */
async function EditFromParams({ params }: { params: Params }) {
  const { id } = await params;
  const numeric = Number(id);
  if (!Number.isInteger(numeric) || numeric < 1) {
    return (
      <p role="alert" className="text-sm">
        {DICTATION_NOT_FOUND_MESSAGE}
      </p>
    );
  }
  return <DictationEditForm id={numeric} />;
}

/** The edit page of one dictation (DICTATION-03, FR-85). */
export default function DictationEditPage({ params }: { params: Params }) {
  return (
    <div className="flex flex-col gap-6 p-6">
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <EditFromParams params={params} />
      </Suspense>
    </div>
  );
}
