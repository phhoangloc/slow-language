import { FileList } from "@/components/files/file-list";

/** The file list page (FR-65). */
export default function FilesPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <FileList />
    </div>
  );
}
