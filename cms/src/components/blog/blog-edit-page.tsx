"use client";

import { useEffect, useState } from "react";
import { BlogForm } from "@/components/blog/blog-form";
import { getBlog } from "@/lib/api/blog";
import { ApiError } from "@/lib/api/client";
import type { BlogPost } from "@/types/api";

/** Loads one post and shows its form (BLOG-03, FR-109). An unknown id shows a message. */
export function BlogEditPage({ id }: { id: number }) {
  const [post, setPost] = useState<BlogPost | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    getBlog(id).then(
      (row) => {
        if (current) setPost(row);
      },
      (err: unknown) => {
        if (!current) return;
        setError(
          err instanceof ApiError && err.status === 404
            ? "Blog post not found."
            : "The blog post could not be loaded.",
        );
      },
    );
    return () => {
      current = false;
    };
  }, [id]);

  if (error) {
    return (
      <p role="alert" className="text-sm">
        {error}
      </p>
    );
  }
  if (!post) return <p className="text-sm">Loading…</p>;
  // Keyed by id so opening another post starts a fresh form.
  return <BlogForm key={post.id} initial={post} />;
}
