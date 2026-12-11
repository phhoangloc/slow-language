import { BlogForm } from "@/components/blog/blog-form";

/** Create a blog post (BLOG-01, FR-102). */
export default function NewBlogPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <BlogForm />
    </div>
  );
}
