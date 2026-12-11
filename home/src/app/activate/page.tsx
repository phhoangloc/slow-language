import { Suspense } from "react";
import { ActivateView } from "@/components/auth/activate-view";

type SearchParams = Promise<{ token?: string | string[] }>;

/** Reads the token from the URL at request time (FR-45). Kept in its own component so the page shell can prerender. */
async function ActivateFromQuery({ searchParams }: { searchParams: SearchParams }) {
  const { token } = await searchParams;
  const value = Array.isArray(token) ? (token[0] ?? "") : (token ?? "");
  return <ActivateView token={value} />;
}

/** Activation page. The token comes from the email link (FR-45). */
export default function ActivatePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-1 items-start justify-center px-6 py-14">
      <Suspense
        fallback={
          <div className="flex w-full max-w-sm flex-col gap-4 bg-card p-6">
            <h1 className="text-xl">Activate account</h1>
            <p role="status" className="text-body">
              Activating your account…
            </p>
          </div>
        }
      >
        <ActivateFromQuery searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
