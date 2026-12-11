"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { FileDropZone } from "@/components/files/file-drop-zone";
import { FilePreview } from "@/components/files/file-preview";
import { uploadFile } from "@/lib/api/files";
import { extensionOf } from "@/lib/files/format";
import { fileError } from "@/lib/files/messages";
import { baseNameOf } from "@/lib/files/slug";

const inputClass =
  "w-full border border-neutral-400 bg-surface px-3 py-2 text-sm text-text outline-none focus:border-accent";

/** Upload form (FR-64, FR-69). The name follows the file name until the admin types a name. */
export function FileUploadForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [nameEdited, setNameEdited] = useState(false);
  const [detail, setDetail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  // The preview is a local object URL. It is released when a newer one replaces it or the form unmounts.
  useEffect(() => {
    if (!previewUrl) return;
    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFile(next: File) {
    setFile(next);
    setPreviewUrl(URL.createObjectURL(next));
    setError(null);
    if (!nameEdited) setName(baseNameOf(next.name));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNameError(null);
    if (!file) {
      setError("Choose a file to upload.");
      return;
    }
    const form = new FormData();
    form.append("file", file);
    if (name.trim().length > 0) form.append("name", name.trim());
    if (detail.trim().length > 0) form.append("detail", detail.trim());

    setBusy(true);
    try {
      const created = await uploadFile(form);
      router.push(`/file/${String(created.id)}`);
    } catch (err) {
      const mapped = fileError(err);
      if (mapped.field === "name") setNameError(mapped.message);
      else setError(mapped.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex w-full max-w-xl flex-col gap-5">
      <h2 className="text-xl">New file</h2>

      <div className="flex flex-col gap-2 text-sm">
        <span>File</span>
        <FileDropZone onFile={handleFile} disabled={busy} />
        {error ? (
          <p role="alert" className="text-accent-700">
            {error}
          </p>
        ) : null}
        {file ? (
          <FilePreview
            name={file.name}
            extension={extensionOf(file.name)}
            sizeBytes={file.size}
            src={previewUrl}
          />
        ) : null}
      </div>

      <label className="flex flex-col gap-1 text-sm">
        Name (optional)
        <input
          type="text"
          name="name"
          maxLength={255}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setNameEdited(true);
            setNameError(null);
          }}
          className={inputClass}
        />
        {nameError ? (
          <span role="alert" className="text-accent-700">
            {nameError}
          </span>
        ) : null}
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Detail (optional)
        <textarea
          name="detail"
          rows={4}
          maxLength={2000}
          value={detail}
          onChange={(event) => {
            setDetail(event.target.value);
          }}
          className={inputClass}
        />
      </label>

      <button
        type="submit"
        disabled={busy}
        className="self-start px-4 py-2 text-sm font-semibold text-accent hover:bg-accent-100 disabled:opacity-45"
      >
        {busy ? "Uploading…" : "Upload"}
      </button>
    </form>
  );
}
