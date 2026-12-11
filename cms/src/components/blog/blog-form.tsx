"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { RichTextBox } from "@/components/blog/rich-text-box";
import { FileDropZone } from "@/components/files/file-drop-zone";
import { Button } from "@/components/ui/button";
import { type BlogBody, createBlog, deleteBlog, updateBlog, uploadBlogImage } from "@/lib/api/blog";
import { createDictation, listDictations } from "@/lib/api/dictation";
import { getApiBaseUrl } from "@/lib/config/env";
import type { BlogPost, Dictation } from "@/types/api";

/** Only mp3 and mp4 files are offered when creating a dictation from the blog page (DICTATION-01). */
const DICTATION_ACCEPT = ".mp3,.mp4,audio/mpeg,video/mp4";

const field = "flex flex-col gap-2 text-sm";
const input = "border border-default bg-raised px-3 py-2 font-serif text-[15px] outline-none";

interface BlogFormProps {
  /** The saved post when editing (FR-109); absent on the create page (FR-102). */
  initial?: BlogPost;
}

/** Message of a failed call: the API's text when there is one. */
function messageOf(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback;
}

/**
 * The form of a blog post, used by the create page (FR-102) and the edit page (FR-109). Create
 * sends FR-100; edit sends FR-106 and offers Delete with an inline confirmation (FR-110).
 */
export function BlogForm({ initial }: BlogFormProps) {
  const router = useRouter();
  const editorRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [keyword, setKeyword] = useState(initial?.keyword ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [imageUrl, setImageUrl] = useState<string | null>(initial?.imageUrl ?? null);
  const [imageBusy, setImageBusy] = useState(false);
  const [dictations, setDictations] = useState<Dictation[]>([]);
  const [dictationId, setDictationId] = useState<number | null>(initial?.dictation?.id ?? null);
  const [dictationBusy, setDictationBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    listDictations().then(
      (rows) => {
        if (current) setDictations(rows);
      },
      () => {
        if (current) setError("The dictations could not be loaded.");
      },
    );
    return () => {
      current = false;
    };
  }, []);

  async function handleImage(file: File) {
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file for the cover.");
      return;
    }
    setError(null);
    setImageBusy(true);
    try {
      const { url } = await uploadBlogImage(file);
      setImageUrl(url);
    } catch (err) {
      setError(messageOf(err, "The image could not be uploaded."));
    } finally {
      setImageBusy(false);
    }
  }

  async function handleDictationFile(file: File) {
    setError(null);
    setDictationBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const created = await createDictation(form, () => undefined);
      setDictations((rows) => [created, ...rows]);
      setDictationId(created.id);
    } catch (err) {
      setError(messageOf(err, "The dictation could not be created."));
    } finally {
      setDictationBusy(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(null);
    const body: BlogBody = {
      name,
      detail: editorRef.current?.innerHTML ?? "",
      category,
      keyword,
      description,
      imageUrl,
      dictationId,
    };
    setBusy(true);
    try {
      const post = initial ? await updateBlog(initial.id, body) : await createBlog(body);
      setSaved(post.name);
    } catch (err) {
      setError(messageOf(err, "The blog post could not be saved."));
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!initial) return;
    setError(null);
    setBusy(true);
    try {
      await deleteBlog(initial.id);
      router.push("/blog");
    } catch (err) {
      setError(messageOf(err, "The blog post could not be deleted."));
      setConfirmingDelete(false);
      setBusy(false);
    }
  }

  const imagePreview = imageUrl ? `${getApiBaseUrl()}${imageUrl}` : null;

  return (
    <div className="flex w-full max-w-3xl flex-col gap-12">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl">{initial ? "Edit blog post" : "New blog post"}</h2>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save"}
            </Button>
            {initial ? (
              confirmingDelete ? (
                <>
                  <span className="text-sm">Delete this post?</span>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={busy}
                    onClick={() => {
                      void handleDelete();
                    }}
                  >
                    Yes, delete
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={busy}
                    onClick={() => {
                      setConfirmingDelete(false);
                    }}
                  >
                    Cancel
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={busy}
                  onClick={() => {
                    setConfirmingDelete(true);
                  }}
                >
                  Delete
                </Button>
              )
            ) : null}
          </div>
        </header>

        {error ? (
          <p role="alert" className="text-accent-700">
            {error}
          </p>
        ) : null}
        {saved ? (
          <p role="status" className="text-sm">
            Saved: {saved}.{" "}
            {initial ? null : (
              <Link href="/blog/new" className="underline">
                Write another
              </Link>
            )}
          </p>
        ) : null}

        <label className={field}>
          <span>Title</span>
          <input
            className={input}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
            }}
            required
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className={field}>
            <span>Category</span>
            <input
              className={input}
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
              }}
            />
          </label>
          <label className={field}>
            <span>Keyword</span>
            <input
              className={input}
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
              }}
            />
          </label>
          <label className={field}>
            <span>Description</span>
            <input
              className={input}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
              }}
            />
          </label>
        </div>

        <div className={field}>
          <span>Image</span>
          <FileDropZone
            onFile={(file) => {
              void handleImage(file);
            }}
            disabled={imageBusy}
            accept="image/*"
            label={imageBusy ? "Uploading…" : "Drop an image here, or click to choose one"}
          />
          {imagePreview ? (
            // eslint-disable-next-line @next/next/no-img-element -- the image comes from the backend
            <img src={imagePreview} alt="" className="max-h-48 w-fit border border-default" />
          ) : null}
        </div>

        <div className={field}>
          <label htmlFor="blog-dictation">Dictation</label>
          <select
            id="blog-dictation"
            className={input}
            value={dictationId ?? ""}
            onChange={(e) => {
              setDictationId(e.target.value === "" ? null : Number(e.target.value));
            }}
          >
            <option value="">No dictation</option>
            {dictations.map((row) => (
              <option key={row.id} value={row.id}>
                {row.name}
              </option>
            ))}
          </select>
          <FileDropZone
            onFile={(file) => {
              void handleDictationFile(file);
            }}
            disabled={dictationBusy}
            accept={DICTATION_ACCEPT}
            label={dictationBusy ? "Creating dictation…" : "Create a dictation from a file"}
          />
        </div>

        <div className={field}>
          <span>Body</span>
          <RichTextBox editorRef={editorRef} initialHtml={initial?.detail} />
        </div>
      </form>
    </div>
  );
}
