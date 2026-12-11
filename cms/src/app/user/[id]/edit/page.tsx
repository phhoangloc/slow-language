import { Suspense } from "react";
import { UserEditLoader } from "@/components/users/user-edit-form";

type Params = Promise<{ id: string }>;

/** Reads the id from the URL at request time. Kept apart so the page shell can prerender. */
async function EditFromParams({ params }: { params: Params }) {
  const { id } = await params;
  const numeric = Number(id);
  if (!Number.isInteger(numeric) || numeric < 1) {
    return (
      <p role="alert" className="text-sm">
        Invalid user id.
      </p>
    );
  }
  return <UserEditLoader id={numeric} />;
}

/** Edits one user (FR-48, FR-49). */
export default function EditUserPage({ params }: { params: Params }) {
  return (
    <div className="flex flex-col gap-6 p-6">
      <Suspense fallback={<p className="text-sm">Loading user…</p>}>
        <EditFromParams params={params} />
      </Suspense>
    </div>
  );
}
