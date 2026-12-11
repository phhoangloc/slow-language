"use client";

import { Upload } from "lucide-react";
import { type DragEvent, type KeyboardEvent, useRef, useState } from "react";
import { FILE_ACCEPT } from "@/lib/files/format";

interface FileDropZoneProps {
  /** Called with the one file that was dropped or picked. */
  onFile: (file: File) => void;
  disabled?: boolean;
  label?: string;
  /** Types the picker offers. Defaults to every file type the file feature accepts. */
  accept?: string;
}

/**
 * A drop zone for one file (FR-69, FR-72, FR-77). Drop a file on it, or click it or press Enter to
 * open the file picker.
 */
export function FileDropZone({
  onFile,
  disabled = false,
  label = "Drop a file here, or click to choose one",
  accept = FILE_ACCEPT,
}: FileDropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function pick(files: FileList | null) {
    const file = files?.[0];
    if (file) onFile(file);
  }

  function openPicker() {
    if (!disabled) inputRef.current?.click();
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (!disabled) pick(event.dataTransfer.files);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPicker();
    }
  }

  const tone = dragging ? "border-accent bg-accent-100" : "border-neutral-400 bg-surface";
  const state = disabled ? "cursor-default opacity-60" : "cursor-pointer";

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      onClick={openPicker}
      onKeyDown={handleKeyDown}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => {
        setDragging(false);
      }}
      onDrop={handleDrop}
      className={`flex flex-col items-center justify-center gap-2 border border-dashed px-6 py-8 text-sm ${tone} ${state}`}
    >
      <Upload size={20} aria-hidden="true" />
      <span>{label}</span>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={disabled}
        tabIndex={-1}
        className="hidden"
        onChange={(event) => {
          pick(event.target.files);
          // Clear the input so the same file can be picked again.
          event.target.value = "";
        }}
      />
    </div>
  );
}
