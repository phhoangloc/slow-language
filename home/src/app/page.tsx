import { DictationCreatePanel } from "@/components/dictation/dictation-create-panel";
import { SavedDictations } from "@/components/dictation/saved-dictations";

/**
 * Home page at `/`: the dictation area (create a subtitle without saving it, and the
 * saved dictations, DICTATION-06). It calls the public dictation API (FR-93, FR-94).
 */
export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="flex min-h-screen w-full flex-col items-center justify-center">
        <div className="mx-auto flex w-full max-w-[960px] flex-col">
          <DictationCreatePanel />
          <SavedDictations />
        </div>
      </section>
    </main>
  );
}
