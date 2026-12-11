import { UserList } from "@/components/users/user-list";

/** The user list page (FR-46). */
export default function UsersPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <UserList />
    </div>
  );
}
