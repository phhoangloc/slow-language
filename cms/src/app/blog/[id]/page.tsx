import { Suspense } from "react";
import { BlogEditPage } from "@/components/blog/blog-edit-page";

type Params = Promise<{ id: string }>;

/** Reads the id from the URL at request time. Kept apart so the page shell can render. */
async function EditFromParams({ params }: { params: Params }) {
  const { id } = await params;
  const numeric = Number(id);
  if (!Number.isInteger(numeric) || numeric < 1) {
    return (
      <p role="alert" className="text-sm">
        Blog post not found.
      </p>
    );
  }
  return <BlogEditPage id={numeric} />;
}

/** Edit one blog post (BLOG-03, FR-109). Delete is on this page too (BLOG-04, FR-110). */
export default function EditBlogPage({ params }: { params: Params }) {
  return (
    <div className="flex flex-col gap-6 p-6">
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <EditFromParams params={params} />
      </Suspense>
    </div>
  );
}
