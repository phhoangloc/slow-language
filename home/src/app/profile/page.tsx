import { ProfileView } from "@/components/profile/profile-view";

/** The signed-in user's profile (FR-51). */
export default function ProfilePage() {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-1 items-start justify-center px-6 py-14">
      <ProfileView />
    </main>
  );
}
