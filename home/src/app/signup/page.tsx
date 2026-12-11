import { SignupForm } from "@/components/auth/signup-form";

/** Sign-up page (FR-43). */
export default function SignupPage() {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-1 items-start justify-center px-6 py-14">
      <SignupForm />
    </main>
  );
}
