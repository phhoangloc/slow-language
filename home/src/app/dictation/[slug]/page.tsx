import { notFound } from "next/navigation";
import { DictationView } from "@/components/dictation/dictation-view";
import { ApiError } from "@/lib/api/client";
import { getDictation } from "@/lib/api/dictation";
import type { PublicDictationDetail } from "@/types/api";

/**
 * Page `/dictation/<slug>` (DICTATION-06, FR-96): one saved dictation. The dictation is read on the server, so
 * an unknown slug gives a real 404 with the not-found page. The route sits under `/dictation/`, so it
 * cannot clash with `/login` or the other home pages (UA-72).
 */
/** The saved dictations change at any time: this route is blocking and rendered per request (instant). */
export const instant = false;

export default async function DictationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let dictation: PublicDictationDetail;
  try {
    dictation = await getDictation(slug);
  } catch (err) {
    if (err instanceof ApiError && err.code === "DICTATION_NOT_FOUND") notFound();
    throw err;
  }
  return (
    <main className="flex flex-1 flex-col">
      <DictationView dictation={dictation} />
    </main>
  );
}
