import type { BlogPost } from "@/types/api";
import { apiRequest } from "./client";

/** The fields the blog form sends to the create and edit APIs (FR-100, FR-106). */
export interface BlogBody {
  name: string;
  detail: string;
  category: string;
  keyword: string;
  description: string;
  imageUrl: string | null;
  dictationId: number | null;
}

/** POST /api/v1/admin/blogs: creates a post (FR-100). */
export function createBlog(body: BlogBody): Promise<BlogPost> {
  return apiRequest<BlogPost>("/api/v1/admin/blogs", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

/** GET /api/v1/admin/blogs: every post, newest first (FR-104). */
export function listBlogs(): Promise<BlogPost[]> {
  return apiRequest<BlogPost[]>("/api/v1/admin/blogs");
}

/** GET /api/v1/admin/blogs/:id: one post (FR-105). */
export function getBlog(id: number): Promise<BlogPost> {
  return apiRequest<BlogPost>(`/api/v1/admin/blogs/${String(id)}`);
}

/** PATCH /api/v1/admin/blogs/:id: changes a post (FR-106). */
export function updateBlog(id: number, body: BlogBody): Promise<BlogPost> {
  return apiRequest<BlogPost>(`/api/v1/admin/blogs/${String(id)}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

/** DELETE /api/v1/admin/blogs/:id: removes a post (FR-107). */
export function deleteBlog(id: number): Promise<{ id: number }> {
  return apiRequest<{ id: number }>(`/api/v1/admin/blogs/${String(id)}`, { method: "DELETE" });
}

/** POST /api/v1/admin/blogs/images: uploads one image and returns its URL (FR-101). */
export function uploadBlogImage(file: File): Promise<{ url: string }> {
  const form = new FormData();
  form.append("file", file);
  return apiRequest<{ url: string }>("/api/v1/admin/blogs/images", { method: "POST", body: form });
}
