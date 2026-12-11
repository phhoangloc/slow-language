"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listBlogs } from "@/lib/api/blog";
import type { BlogPost } from "@/types/api";

/** The list of blog posts; a click opens the post for editing (BLOG-02, FR-108). */
export function BlogList() {
  const [rows, setRows] = useState<BlogPost[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    listBlogs().then(
      (list) => {
        if (current) setRows(list);
      },
      (err: unknown) => {
        if (current)
          setError(err instanceof Error ? err.message : "The blog posts could not be loaded.");
      },
    );
    return () => {
      current = false;
    };
  }, []);

  return (
    <div className="flex w-full max-w-4xl flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl">Blog posts</h2>
        <Link href="/blog/new" className="border border-default px-3 py-2 text-sm hover:bg-sunken">
          New blog post
        </Link>
      </div>

      {error ? (
        <p role="alert" className="text-accent-700">
          {error}
        </p>
      ) : null}
      {rows === null && !error ? <p className="text-sm">Loading…</p> : null}
      {rows && rows.length === 0 ? <p className="text-sm">No blog posts yet.</p> : null}

      {rows && rows.length > 0 ? (
        <ul className="flex flex-col divide-y divide-default border-y border-default">
          {rows.map((row) => (
            <li key={row.id}>
              <Link
                href={`/blog/${String(row.id)}`}
                className="flex flex-wrap items-baseline justify-between gap-2 py-3 hover:bg-sunken"
              >
                <span className="font-serif text-[17px]">{row.name}</span>
                <span className="font-mono text-[12px] text-subtle">
                  {row.category ?? "—"} · {new Date(row.updatedAt).toLocaleDateString()}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
