import { useState } from "react";
import { Link, router } from "@inertiajs/react";
import { CalendarDays, Eye, FileText, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdminLayout } from "@/layouts/admin-layout";
import { AdminPagination } from "@/components/admin/pagination";

function formatDate(value) {
  if (!value) return "Not scheduled";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

export function AdminBlogPostsPage({ posts = { data: [] }, totalViews = 0, filters = {} }) {
  const [search, setSearch] = useState(filters.search || "");
  const [status, setStatus] = useState(filters.status || "all");

  const applyFilters = (nextStatus = status) => router.get("/admin/blog/posts", {
    search: search || undefined,
    status: nextStatus === "all" ? undefined : nextStatus,
  }, { preserveState: true, preserveScroll: true, replace: true });

  const deletePost = async (post) => {
    if (!window.confirm(`Permanently delete “${post.title}”? Its analytics will also be removed.`)) return;
    try {
      const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "";
      const response = await fetch(`/admin/blog/posts/${post.id}`, {
        method: "DELETE",
        credentials: "same-origin",
        headers: { Accept: "application/json", "X-CSRF-TOKEN": csrf },
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "The post could not be deleted.");
      toast.success("Post deleted.");
      router.reload({ only: ["posts"] });
    } catch (error) {
      toast.error(error.message || "The post could not be deleted.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-bold tracking-[0.18em] text-slate-400 uppercase">Editorial</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">Blog posts</h1><p className="mt-1 text-xs text-slate-500">Write, optimize, schedule, and publish store stories.</p></div>
        <Link href="/admin/blog/posts/create" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-700"><Plus className="size-4" /> Write a story</Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:max-w-lg">
        <div className="rounded-xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500"><FileText className="size-4" /> Total stories</div><p className="mt-2 text-2xl font-extrabold text-slate-900">{posts.total ?? 0}</p></div>
        <div className="rounded-xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500"><Eye className="size-4" /> Page views</div><p className="mt-2 text-2xl font-extrabold text-slate-900">{Number(totalViews).toLocaleString()}</p></div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row">
        <form className="flex flex-1 gap-2" onSubmit={(event) => { event.preventDefault(); applyFilters(); }}>
          <label className="relative min-w-0 flex-1"><span className="sr-only">Search posts</span><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by title…" className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-slate-400" /></label>
          <button className="rounded-lg border border-slate-200 px-4 text-xs font-bold text-slate-700 hover:bg-slate-50">Search</button>
        </form>
        <select aria-label="Filter posts by status" value={status} onChange={(event) => { setStatus(event.target.value); applyFilters(event.target.value); }} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700">
          <option value="all">All statuses</option><option value="published">Published</option><option value="scheduled">Scheduled</option><option value="draft">Draft</option>
        </select>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold tracking-wide text-slate-500 uppercase"><tr><th className="p-4">Story</th><th className="p-4">Category</th><th className="p-4">Publish date</th><th className="p-4">Views</th><th className="p-4">Status</th><th className="p-4 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {(posts.data || []).map((post) => {
                const scheduled = post.status === "published" && post.published_at && new Date(post.published_at) > new Date();
                const label = post.status === "draft" ? "Draft" : scheduled ? "Scheduled" : "Published";
                return (
                  <tr key={post.id} className="hover:bg-slate-50/70">
                    <td className="max-w-sm p-4"><div className="flex items-center gap-3">{post.featured_image ? <img src={post.featured_image} alt="" className="size-12 shrink-0 rounded-lg bg-slate-100 object-cover" /> : <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-[#f3f0e9] text-[#936343]"><FileText className="size-4" /></span>}<div className="min-w-0"><Link href={`/admin/blog/posts/${post.id}/edit`} className="block truncate font-bold text-slate-900 hover:underline">{post.title}</Link><span className="mt-1 block truncate text-[11px] text-slate-400">/blog/{post.slug}</span></div></div></td>
                    <td className="p-4 text-xs text-slate-600">{post.category?.name || "Uncategorized"}</td>
                    <td className="p-4"><span className="inline-flex items-center gap-1.5 text-xs text-slate-600"><CalendarDays className="size-3.5 text-slate-400" />{formatDate(post.published_at)}</span></td>
                    <td className="p-4 font-semibold tabular-nums text-slate-700">{Number(post.views || 0).toLocaleString()}</td>
                    <td className="p-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${label === "Published" ? "bg-emerald-50 text-emerald-700" : label === "Scheduled" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500"}`}>{label}</span></td>
                    <td className="p-4"><div className="flex justify-end gap-1"><Link href={`/admin/blog/posts/${post.id}/edit`} className="rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50">Edit</Link><button type="button" onClick={() => deletePost(post)} aria-label={`Delete ${post.title}`} className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="size-4" /></button></div></td>
                  </tr>
                );
              })}
              {posts.data?.length === 0 && <tr><td colSpan="6" className="p-12 text-center text-sm text-slate-500">No stories match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="p-4"><AdminPagination paginator={posts} /></div>
      </section>
    </div>
  );
}

AdminBlogPostsPage.layout = (page) => <AdminLayout>{page}</AdminLayout>;
export default AdminBlogPostsPage;
