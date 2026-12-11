import { BlogList } from "@/components/blog/blog-list";

/** The list of blog posts (BLOG-02, FR-108). */
export default function BlogPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <BlogList />
    </div>
  );
}
