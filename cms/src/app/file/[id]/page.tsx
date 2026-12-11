import { Suspense } from "react";
import { FileDetailLoader } from "@/components/files/file-detail-form";

type Params = Promise<{ id: string }>;

/** Reads the id from the URL at request time. Kept apart so the page shell can render. */
async function DetailFromParams({ params }: { params: Params }) {
  const { id } = await params;
  const numeric = Number(id);
  if (!Number.isInteger(numeric) || numeric < 1) {
    return (
      <p role="alert" className="text-sm">
        File not found
      </p>
    );
  }
  return <FileDetailLoader id={numeric} />;
}

/** The file detail page (FR-66). */
export default function FileDetailPage({ params }: { params: Params }) {
  return (
    <div className="flex flex-col gap-6 p-6">
      <Suspense fallback={<p className="text-sm">Loading file…</p>}>
        <DetailFromParams params={params} />
      </Suspense>
    </div>
  );
}
