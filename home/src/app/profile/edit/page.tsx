import { ProfileEditForm } from "@/components/profile/profile-edit-form";

/** Edits the username and the email with a confirm code (FR-54). */
export default function ProfileEditPage() {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-1 items-start justify-center px-6 py-14">
      <ProfileEditForm />
    </main>
  );
}
