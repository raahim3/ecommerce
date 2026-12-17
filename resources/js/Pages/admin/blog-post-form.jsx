import { useMemo, useRef, useState } from "react";
import { Link, router } from "@inertiajs/react";
import { ArrowLeft, CalendarClock, Check, Eye, ImagePlus, Save, SearchCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdminLayout } from "@/layouts/admin-layout";
import { RichTextEditor } from "@/components/admin/RichTextEditor";

function makeSlug(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function localDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function responseMessage(data) {
  if (data.errors) return Object.values(data.errors).flat().join(" ");
  return data.message || "The story could not be saved.";
}

export function AdminBlogPostFormPage({ post = null, categories = [] }) {
  const isEditing = Boolean(post);
  const fileInput = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    blog_category_id: post?.blog_category_id ? String(post.blog_category_id) : "",
    title: post?.title || "",
    slug: post?.slug || "",
    excerpt: post?.excerpt || "",
    body: post?.body || "",
    featured_image: post?.featured_image || "",
    featured_image_alt: post?.featured_image_alt || "",
    status: post?.status || "draft",
    published_at: localDateTime(post?.published_at),
    seo_title: post?.seo_title || "",
    seo_description: post?.seo_description || "",
    seo_keywords: post?.seo_keywords || "",
    canonical_url: post?.canonical_url || "",
    og_image: post?.og_image || "",
  });
  const wordCount = useMemo(() => form.body.replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length, [form.body]);

  const setField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const uploadCover = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file for the cover.");
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      body.append("folder", "blog");
      const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "";
      const response = await fetch("/admin/api/upload", {
        method: "POST",
        credentials: "same-origin",
        headers: { Accept: "application/json", "X-CSRF-TOKEN": csrf },
        body,
      });
      const data = await response.json();
      if (!response.ok || !data.success || !data.url) throw new Error(data.message || "The image could not be uploaded.");
      setForm((current) => ({ ...current, featured_image: data.url, og_image: current.og_image || data.url }));
      toast.success("Cover image uploaded.");
    } catch (error) {
      toast.error(error.message || "The image could not be uploaded.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const savePost = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      blog_category_id: form.blog_category_id || null,
      published_at: form.published_at || null,
    };
    try {
      const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "";
      const response = await fetch(isEditing ? `/admin/blog/posts/${post.id}` : "/admin/blog/posts", {
        method: isEditing ? "PATCH" : "POST",
        credentials: "same-origin",
        headers: { Accept: "application/json", "Content-Type": "application/json", "X-CSRF-TOKEN": csrf },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(responseMessage(data));
      toast.success(form.status === "published" ? "Story published or scheduled." : "Draft saved.");
      router.visit("/admin/blog/posts");
    } catch (error) {
      toast.error(error.message || "The story could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  const clearImage = () => setForm((current) => ({ ...current, featured_image: "", featured_image_alt: "" }));

  return (
    <form onSubmit={savePost} className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Link href="/admin/blog/posts" aria-label="Back to posts" className="mt-1 grid size-9 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"><ArrowLeft className="size-4" /></Link>
          <div><p className="text-xs font-bold tracking-[0.18em] text-slate-400 uppercase">Editorial studio</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">{isEditing ? "Edit story" : "Write a story"}</h1><p className="mt-1 text-xs text-slate-500">Build a useful article, then refine how it appears in search and social feeds.</p></div>
        </div>
        <div className="flex items-center gap-2 pl-12 sm:pl-0">
          {post?.status === "published" && <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 hover:bg-slate-50"><Eye className="size-4" /> Preview</a>}
          <button type="submit" disabled={saving || uploading} className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-700 disabled:cursor-wait disabled:opacity-50"><Save className="size-4" />{saving ? "Saving…" : form.status === "published" ? "Publish story" : "Save draft"}</button>
        </div>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
            <label className="block space-y-2"><span className="text-xs font-bold text-slate-700">Story title</span><input required maxLength={255} value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value, slug: current.slug === makeSlug(current.title) || !current.slug ? makeSlug(event.target.value) : current.slug }))} placeholder="Give the story a clear, compelling title" className="h-12 w-full rounded-lg border border-slate-200 px-4 text-lg font-semibold outline-none placeholder:text-slate-300 focus:border-slate-400" /></label>
            <label className="block space-y-1.5"><span className="text-xs font-bold text-slate-700">URL slug</span><div className="flex h-10 items-center rounded-lg border border-slate-200 focus-within:border-slate-400"><span className="pl-3 text-xs text-slate-400">/blog/</span><input required maxLength={255} pattern="[A-Za-z0-9_-]+" value={form.slug} onChange={(event) => setField("slug", makeSlug(event.target.value))} className="h-full min-w-0 flex-1 bg-transparent px-2 text-sm outline-none" /></div><p className="text-[10px] text-slate-400">Short, descriptive, lowercase URL. Keep it stable after publication.</p></label>
            <label className="block space-y-1.5"><span className="text-xs font-bold text-slate-700">Excerpt <span className="font-normal text-slate-400">— used in cards and search previews</span></span><textarea rows="3" maxLength={1000} value={form.excerpt} onChange={(event) => setField("excerpt", event.target.value)} placeholder="Summarize what readers will learn in one or two sentences." className="w-full rounded-lg border border-slate-200 p-3 text-sm leading-6 outline-none placeholder:text-slate-300 focus:border-slate-400" /><span className="block text-right text-[10px] text-slate-400">{form.excerpt.length}/160 recommended</span></label>
          </section>

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-6"><div><h2 className="text-sm font-bold text-slate-900">Article body</h2><p className="mt-0.5 text-[10px] text-slate-400">{wordCount.toLocaleString()} words · approx. {Math.max(1, Math.ceil(wordCount / 220))} min read</p></div><SearchCheck className="size-4 text-slate-400" /></div>
            <RichTextEditor value={form.body} onChange={(value) => setField("body", value)} placeholder="Start with a useful idea. Use headings to make longer stories easy to scan." height={400} />
          </section>

          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
            <div><h2 className="text-sm font-bold text-slate-900">Search appearance</h2><p className="mt-1 text-[11px] leading-5 text-slate-500">Use an accurate title and a specific summary. Search engines may rewrite these snippets.</p></div>
            <label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-700">SEO title</span><input maxLength={255} value={form.seo_title} onChange={(event) => setField("seo_title", event.target.value)} placeholder={form.title || "Defaults to your article title"} className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-slate-400" /><span className={`block text-right text-[10px] ${form.seo_title.length > 60 ? "text-amber-600" : "text-slate-400"}`}>{form.seo_title.length}/60 characters recommended</span></label>
            <label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-700">Meta description</span><textarea rows="3" maxLength={320} value={form.seo_description} onChange={(event) => setField("seo_description", event.target.value)} placeholder="Describe the main benefit of reading this story." className="w-full rounded-lg border border-slate-200 p-3 text-sm leading-6 outline-none focus:border-slate-400" /><span className={`block text-right text-[10px] ${form.seo_description.length > 160 ? "text-amber-600" : "text-slate-400"}`}>{form.seo_description.length}/160 characters recommended</span></label>
            <label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-700">Keywords <span className="font-normal text-slate-400">— optional, not a Google ranking factor</span></span><input maxLength={1000} value={form.seo_keywords} onChange={(event) => setField("seo_keywords", event.target.value)} placeholder="Separate phrases with commas" className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-slate-400" /></label>
            <label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-700">Canonical URL <span className="font-normal text-slate-400">— leave blank to use this article URL</span></span><input type="url" maxLength={2048} value={form.canonical_url} onChange={(event) => setField("canonical_url", event.target.value)} placeholder="https://example.com/original-article" className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-slate-400" /></label>
          </section>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-5">
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="text-sm font-bold text-slate-900">Publishing</h2>
            <label className="block space-y-1.5 text-xs font-semibold text-slate-700">Status<select value={form.status} onChange={(event) => setField("status", event.target.value)} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal"><option value="draft">Draft</option><option value="published">Published / scheduled</option></select></label>
            {form.status === "published" && <label className="block space-y-1.5 text-xs font-semibold text-slate-700"><span className="inline-flex items-center gap-1.5"><CalendarClock className="size-3.5" /> Publish date and time</span><input type="datetime-local" value={form.published_at} onChange={(event) => setField("published_at", event.target.value)} className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" /><span className="block text-[10px] font-normal text-slate-400">A future time schedules publication automatically.</span></label>}
            <label className="block space-y-1.5 text-xs font-semibold text-slate-700">Category<select value={form.blog_category_id} onChange={(event) => setField("blog_category_id", event.target.value)} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal"><option value="">Uncategorized</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          </section>

          <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <div><h2 className="text-sm font-bold text-slate-900">Cover image</h2><p className="mt-1 text-[10px] leading-4 text-slate-500">Choose a high-quality image that reflects the article. Add descriptive alt text.</p></div>
            <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={uploadCover} />
            {form.featured_image ? (
              <div className="relative overflow-hidden rounded-lg border border-slate-200">
                <img src={form.featured_image} alt={form.featured_image_alt || ""} className="aspect-[1.55] w-full object-cover" />
                <button type="button" onClick={clearImage} aria-label="Remove cover image" className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 text-slate-600 hover:bg-red-50 hover:text-red-600"><Trash2 className="size-4" /></button>
              </div>
            ) : <button type="button" onClick={() => fileInput.current?.click()} disabled={uploading} className="flex aspect-[1.8] w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 text-xs font-semibold text-slate-500 hover:bg-slate-100 disabled:opacity-50"><ImagePlus className="size-5" />{uploading ? "Uploading…" : "Upload cover"}</button>}
            {form.featured_image && <label className="block space-y-1.5 text-xs font-semibold text-slate-700">Image alt text<input maxLength={255} value={form.featured_image_alt} onChange={(event) => setField("featured_image_alt", event.target.value)} placeholder="Describe the image for accessibility" className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" /></label>}
            <label className="block space-y-1.5 text-xs font-semibold text-slate-700">Social image URL <span className="font-normal text-slate-400">— optional override</span><input maxLength={2048} value={form.og_image} onChange={(event) => setField("og_image", event.target.value)} placeholder="Defaults to cover image" className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" /></label>
          </section>
          <div className="rounded-xl border border-[#e5ded2] bg-[#f3f0e9] p-4 text-[11px] leading-5 text-[#5f625b]"><p className="font-bold text-[#20231f]">Quick SEO checklist</p><ul className="mt-2 list-inside list-disc space-y-1"><li>One clear topic and descriptive title</li><li>Useful headings that structure the story</li><li>Concise, unique search description</li><li>Descriptive alt text for the cover</li></ul></div>
        </aside>
      </div>

      <div className="flex justify-end gap-2 border-t border-slate-200 pt-4"><Link href="/admin/blog/posts" className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600">Cancel</Link><button type="submit" disabled={saving || uploading} className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-5 text-xs font-bold text-white disabled:opacity-50"><Check className="size-4" />{saving ? "Saving…" : form.status === "published" ? "Publish story" : "Save draft"}</button></div>
    </form>
  );
}

AdminBlogPostFormPage.layout = (page) => <AdminLayout>{page}</AdminLayout>;
export default AdminBlogPostFormPage;
