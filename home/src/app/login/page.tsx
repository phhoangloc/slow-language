import { LoginForm } from "@/components/auth/login-form";

/** Log-in page (FR-44). */
export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-1 items-start justify-center px-6 py-14">
      <LoginForm />
    </main>
  );
}
