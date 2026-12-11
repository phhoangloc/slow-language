"use client";

import { type ClipboardEvent, type DragEvent, type RefObject, useEffect, useState } from "react";
import { getApiBaseUrl } from "@/lib/config/env";
import { uploadBlogImage } from "@/lib/api/blog";

interface RichTextBoxProps {
  /** The contenteditable box; the form reads its HTML as the post body (FR-103). */
  editorRef: RefObject<HTMLDivElement | null>;
  /** HTML the box starts with, for a post being edited (FR-109). */
  initialHtml?: string;
}

/** Heading levels offered in the toolbar (FR-103). */
const HEADINGS = ["h1", "h2", "h3", "h4", "h5"] as const;

/** Absolute URL of a stored blog image, so the body still works on the home site. */
function absoluteUrl(url: string): string {
  return `${getApiBaseUrl()}${url}`;
}

/** Places the caret where a drop happened, when the browser can tell (Chromium and Firefox). */
function placeCaretAt(x: number, y: number) {
  const doc = document as Document & {
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
  };
  const range = doc.caretRangeFromPoint?.(x, y);
  if (!range) return;
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
}

/**
 * The rich-text box of the blog body (BLOG-01, FR-103). The toolbar uses `document.execCommand`,
 * which is deprecated but supported by the major browsers (UA-78). Pasted content is inserted as
 * plain text, so the body holds only what the toolbar makes.
 */
export function RichTextBox({ editorRef, initialHtml = "" }: RichTextBoxProps) {
  const [message, setMessage] = useState<string | null>(null);

  // Set once, when the box mounts: the typing after that belongs to the browser, not to React.
  useEffect(() => {
    if (editorRef.current && initialHtml) editorRef.current.innerHTML = initialHtml;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the first value is used
  }, []);

  function run(command: string, value?: string) {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
  }

  function heading(level: (typeof HEADINGS)[number]) {
    run("formatBlock", level);
  }

  function link() {
    const address = window.prompt("Link address (https://…)");
    if (address) run("createLink", address);
  }

  function image() {
    const address = window.prompt("Image address (https://…)");
    if (address) run("insertImage", address);
  }

  async function insertUploaded(file: File, x?: number, y?: number) {
    if (!file.type.startsWith("image/")) {
      setMessage("Only image files can be dropped into the body.");
      return;
    }
    setMessage("Uploading image…");
    try {
      const { url } = await uploadBlogImage(file);
      editorRef.current?.focus();
      if (x !== undefined && y !== undefined) placeCaretAt(x, y);
      document.execCommand("insertImage", false, absoluteUrl(url));
      setMessage(null);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "The image could not be uploaded.");
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) void insertUploaded(file, event.clientX, event.clientY);
  }

  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    event.preventDefault();
    const text = event.clipboardData.getData("text/plain");
    document.execCommand("insertText", false, text);
  }

  const button = "border border-default px-2 py-1 font-mono text-[12px] hover:bg-sunken";

  return (
    <div className="flex flex-col gap-2">
      <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-2 text-sm">
        {HEADINGS.map((level) => (
          <button
            key={level}
            type="button"
            className={button}
            onClick={() => {
              heading(level);
            }}
          >
            {level}
          </button>
        ))}
        <button
          type="button"
          className={button}
          onClick={() => {
            run("bold");
          }}
        >
          B
        </button>
        <button
          type="button"
          className={button}
          onClick={() => {
            run("italic");
          }}
        >
          I
        </button>
        <button
          type="button"
          className={button}
          onClick={() => {
            run("underline");
          }}
        >
          U
        </button>
        <button type="button" className={button} onClick={link}>
          URL
        </button>
        <button type="button" className={button} onClick={image}>
          IMG
        </button>
      </div>
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Blog body"
        onDragOver={(event) => {
          event.preventDefault();
        }}
        onDrop={handleDrop}
        onPaste={handlePaste}
        className="min-h-[240px] border border-default bg-raised p-4 font-serif text-[17px] leading-relaxed outline-none"
      />
      {message ? (
        <p role="status" className="text-sm text-subtle">
          {message}
        </p>
      ) : null}
    </div>
  );
}
