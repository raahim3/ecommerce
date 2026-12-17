import { useState } from "react";
import { router } from "@inertiajs/react";
import { BookOpen, Check, Edit2, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { AdminLayout } from "@/layouts/admin-layout";
import { AdminPagination } from "@/components/admin/pagination";

const EMPTY_CATEGORY = {
  name: "",
  slug: "",
  description: "",
  seo_title: "",
  seo_description: "",
  seo_keywords: "",
  is_active: true,
};

function makeSlug(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function responseMessage(data) {
  if (data.errors) return Object.values(data.errors).flat().join(" ");
  return data.message || "The category could not be saved.";
}

export function AdminBlogCategoriesPage({ categories = { data: [] }, filters = {} }) {
  const [form, setForm] = useState(EMPTY_CATEGORY);
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState(filters.search || "");
  const [status, setStatus] = useState(filters.status || "all");
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY_CATEGORY);
    setModalOpen(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description || "",
      seo_title: category.seo_title || "",
      seo_description: category.seo_description || "",
      seo_keywords: category.seo_keywords || "",
      is_active: Boolean(category.is_active),
    });
    setModalOpen(true);
  };

  const applyFilters = () => router.get("/admin/blog/categories", {
    search: search || undefined,
    status: status === "all" ? undefined : status,
  }, { preserveState: true, preserveScroll: true, replace: true });

  const saveCategory = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "";
      const response = await fetch(editing ? `/admin/blog/categories/${editing.id}` : "/admin/blog/categories", {
        method: editing ? "PATCH" : "POST",
        credentials: "same-origin",
        headers: { Accept: "application/json", "Content-Type": "application/json", "X-CSRF-TOKEN": csrf },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(responseMessage(data));
      toast.success(editing ? "Category updated." : "Category created.");
      setModalOpen(false);
      router.reload({ only: ["categories"] });
    } catch (error) {
      toast.error(error.message || "The category could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  const deleteCategory = async (category) => {
    if (!window.confirm(`Delete “${category.name}”? This category must not contain posts.`)) return;
    try {
      const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "";
      const response = await fetch(`/admin/blog/categories/${category.id}`, {
        method: "DELETE",
        credentials: "same-origin",
        headers: { Accept: "application/json", "X-CSRF-TOKEN": csrf },
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "The category could not be deleted.");
      toast.success("Category deleted.");
      router.reload({ only: ["categories"] });
    } catch (error) {
      toast.error(error.message || "The category could not be deleted.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-bold tracking-[0.18em] text-slate-400 uppercase">Editorial</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">Blog categories</h1><p className="mt-1 text-xs text-slate-500">Organize stories and give each category its own search preview.</p></div>
        <button type="button" onClick={openNew} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-700"><Plus className="size-4" /> New category</button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row">
        <form className="flex flex-1 gap-2" onSubmit={(event) => { event.preventDefault(); applyFilters(); }}>
          <label className="relative min-w-0 flex-1"><span className="sr-only">Search categories</span><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search categories…" className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-slate-400" /></label>
          <button className="rounded-lg border border-slate-200 px-4 text-xs font-bold text-slate-700 hover:bg-slate-50">Search</button>
        </form>
        <select aria-label="Filter by status" value={status} onChange={(event) => { setStatus(event.target.value); router.get("/admin/blog/categories", { search: search || undefined, status: event.target.value === "all" ? undefined : event.target.value }, { preserveState: true, preserveScroll: true, replace: true }); }} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700">
          <option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option>
        </select>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold tracking-wide text-slate-500 uppercase"><tr><th className="p-4">Category</th><th className="p-4">Search preview</th><th className="p-4 text-center">Posts</th><th className="p-4">Status</th><th className="p-4 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {(categories.data || []).map((category) => (
                <tr key={category.id} className="hover:bg-slate-50/70">
                  <td className="p-4"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-lg bg-[#f3f0e9] text-[#936343]"><BookOpen className="size-4" /></span><div><p className="font-bold text-slate-900">{category.name}</p><p className="mt-0.5 text-[11px] text-slate-400">/blog/category/{category.slug}</p></div></div></td>
                  <td className="max-w-xs p-4"><p className="truncate text-xs font-semibold text-slate-700">{category.seo_title || category.name}</p><p className="mt-1 line-clamp-1 text-[11px] text-slate-400">{category.seo_description || category.description || "No meta description yet"}</p></td>
                  <td className="p-4 text-center font-semibold tabular-nums text-slate-700">{category.posts_count}</td>
                  <td className="p-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${category.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{category.is_active ? "Active" : "Hidden"}</span></td>
                  <td className="p-4"><div className="flex justify-end gap-1"><button type="button" onClick={() => openEdit(category)} aria-label={`Edit ${category.name}`} className="grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"><Edit2 className="size-4" /></button><button type="button" onClick={() => deleteCategory(category)} aria-label={`Delete ${category.name}`} className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="size-4" /></button></div></td>
                </tr>
              ))}
              {categories.data?.length === 0 && <tr><td colSpan="5" className="p-12 text-center text-sm text-slate-500">No blog categories found. Create your first category to get started.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="p-4"><AdminPagination paginator={categories} /></div>
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto p-4" role="presentation">
          <button type="button" aria-label="Close category editor" onClick={() => setModalOpen(false)} className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]" />
          <form onSubmit={saveCategory} className="relative z-10 my-auto max-h-[92vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between"><div><p className="text-[10px] font-bold tracking-[0.2em] text-[#936343] uppercase">Journal setup</p><h2 className="mt-1 text-xl font-extrabold text-slate-900">{editing ? "Edit category" : "Create category"}</h2></div><button type="button" onClick={() => setModalOpen(false)} className="grid size-8 place-items-center rounded-full hover:bg-slate-100"><X className="size-4" /></button></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">Name<input required maxLength={255} value={form.name} onChange={(event) => setForm((value) => ({ ...value, name: event.target.value, slug: value.slug === makeSlug(value.name) || !value.slug ? makeSlug(event.target.value) : value.slug }))} className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-slate-400" /></label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">URL slug<input required maxLength={255} pattern="[A-Za-z0-9_-]+" value={form.slug} onChange={(event) => setForm((value) => ({ ...value, slug: makeSlug(event.target.value) }))} className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-slate-400" /><span className="block text-[10px] font-normal text-slate-400">Use a short, readable URL phrase.</span></label>
            </div>
            <label className="block space-y-1.5 text-xs font-semibold text-slate-700">Description<textarea rows="3" maxLength={5000} value={form.description} onChange={(event) => setForm((value) => ({ ...value, description: event.target.value }))} className="w-full rounded-lg border border-slate-200 p-3 text-sm font-normal outline-none focus:border-slate-400" /></label>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <h3 className="text-xs font-bold text-slate-800">Search and social preview</h3>
              <label className="mt-3 block space-y-1.5 text-xs font-semibold text-slate-700">SEO title<input maxLength={255} value={form.seo_title} onChange={(event) => setForm((value) => ({ ...value, seo_title: event.target.value }))} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal outline-none focus:border-slate-400" /><span className="text-[10px] font-normal text-slate-400">{form.seo_title.length}/60 characters recommended</span></label>
              <label className="mt-3 block space-y-1.5 text-xs font-semibold text-slate-700">Meta description<textarea rows="2" maxLength={320} value={form.seo_description} onChange={(event) => setForm((value) => ({ ...value, seo_description: event.target.value }))} className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm font-normal outline-none focus:border-slate-400" /><span className="text-[10px] font-normal text-slate-400">{form.seo_description.length}/160 characters recommended</span></label>
              <label className="mt-3 block space-y-1.5 text-xs font-semibold text-slate-700">Keywords<input maxLength={1000} value={form.seo_keywords} onChange={(event) => setForm((value) => ({ ...value, seo_keywords: event.target.value }))} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal outline-none focus:border-slate-400" /></label>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700"><input type="checkbox" checked={form.is_active} onChange={(event) => setForm((value) => ({ ...value, is_active: event.target.checked }))} className="size-4 accent-slate-900" />Make category visible in the journal</label>
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={() => setModalOpen(false)} className="h-10 rounded-lg border border-slate-200 px-4 text-xs font-bold text-slate-600">Cancel</button><button disabled={saving} className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-5 text-xs font-bold text-white disabled:opacity-50"><Check className="size-4" />{saving ? "Saving…" : "Save category"}</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

AdminBlogCategoriesPage.layout = (page) => <AdminLayout>{page}</AdminLayout>;
export default AdminBlogCategoriesPage;
