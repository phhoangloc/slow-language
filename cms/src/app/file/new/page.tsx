import { FileUploadForm } from "@/components/files/file-upload-form";

/** Upload a new file (FR-64). */
export default function NewFilePage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <FileUploadForm />
    </div>
  );
}
