import { DictationCreateForm } from "@/components/dictation/dictation-create-form";

/** Create a dictation from an mp3 file (DICTATION-01, FR-77). */
export default function NewDictationPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <DictationCreateForm />
    </div>
  );
}
