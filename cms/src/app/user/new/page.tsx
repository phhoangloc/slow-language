import { UserCreateForm } from "@/components/users/user-create-form";

/** Creates a user (FR-47). */
export default function NewUserPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <UserCreateForm />
    </div>
  );
}
