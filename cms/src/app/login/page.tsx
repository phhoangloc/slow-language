import { LoginForm } from "@/components/auth/login-form";

/**
 * The sign-in page. It renders without the sidebar and header (FR-25, AD-09).
 * Layout follows the Claude Design project "Admin Dashboard Organic" (Login).
 */
export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <header className="flex h-[84px] shrink-0 items-center gap-3 border-b border-neutral-400">
        <div className="grid h-[83px] w-[83px] shrink-0 place-items-center self-start border-r border-neutral-400 bg-accent text-[32px] font-bold text-bg">
          A
        </div>
        <span className="text-xl font-extrabold uppercase tracking-[0.12em]">Admin</span>
      </header>

      <main className="grid flex-1 grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))]">
        <section className="flex flex-col justify-end gap-3 border-b border-r border-neutral-400 px-6 py-8">
          <span className="text-[13px] font-bold uppercase tracking-[0.12em] text-accent">
            Admin system
          </span>
          <h1 className="m-0 text-[clamp(36px,5vw,56px)] leading-[1.05] font-bold tracking-[-0.02em] text-balance">
            Log in to continue managing the site.
          </h1>
        </section>

        <section className="flex flex-col border-b border-neutral-400">
          <div className="flex w-full max-w-[480px] flex-1 flex-col justify-center gap-6 px-6 py-8">
            <LoginForm />
          </div>
        </section>
      </main>

      <footer className="flex h-14 flex-wrap items-center gap-4 px-6 text-[13px] text-neutral-700">
        <span>© 2026 Admin</span>
      </footer>
    </div>
  );
}
