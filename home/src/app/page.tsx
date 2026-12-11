import { DictationCreatePanel } from "@/components/dictation/dictation-create-panel";

/**
 * Home page at `/`: the create area, which makes a subtitle without saving it (DICTATION-06,
 * FR-94). The saved dictations are not listed here; each is still reached at `/dictation/<slug>`.
 */
export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="flex min-h-screen w-full flex-col items-center justify-center">
        <div className="mx-auto flex w-full max-w-[960px] flex-col">
          <DictationCreatePanel />
        </div>
      </section>
    </main>
  );
}
