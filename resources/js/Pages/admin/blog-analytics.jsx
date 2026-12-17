import { router } from "@inertiajs/react";
import { ArrowUpRight, BarChart3, BookOpen, CalendarDays, Clock3, Eye, FileText } from "lucide-react";
import { AdminLayout } from "@/layouts/admin-layout";

function TrendChart({ data = [] }) {
  const width = 760;
  const height = 220;
  const padding = { top: 16, right: 12, bottom: 30, left: 12 };
  const max = Math.max(1, ...data.map((item) => Number(item.views)));
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const points = data.map((item, index) => {
    const x = padding.left + (data.length < 2 ? plotWidth / 2 : (index / (data.length - 1)) * plotWidth);
    const y = padding.top + plotHeight - (Number(item.views) / max) * plotHeight;
    return { x, y, item };
  });
  const line = points.map(({ x, y }) => `${x},${y}`).join(" ");
  const area = points.length ? `M ${points[0].x},${height - padding.bottom} L ${points.map(({ x, y }) => `${x},${y}`).join(" L ")} L ${points[points.length - 1].x},${height - padding.bottom} Z` : "";
  const labelStep = Math.max(1, Math.ceil(data.length / 7));

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between text-[10px] text-slate-400"><span>Daily views</span><span>Peak: {max.toLocaleString()}</span></div>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Daily blog post views" className="mt-2 h-52 w-full overflow-visible">
        {[0, 0.5, 1].map((step) => <line key={step} x1={padding.left} x2={width - padding.right} y1={padding.top + plotHeight * step} y2={padding.top + plotHeight * step} stroke="#e2e8f0" strokeDasharray="4 5" />)}
        {area && <path d={area} fill="url(#blog-analytics-gradient)" />}
        <defs><linearGradient id="blog-analytics-gradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#9b6848" stopOpacity="0.22" /><stop offset="100%" stopColor="#9b6848" stopOpacity="0.01" /></linearGradient></defs>
        {line && <polyline points={line} fill="none" stroke="#9b6848" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
        {points.map(({ x, y, item }, index) => index % labelStep === 0 || index === points.length - 1 ? <text key={item.date} x={x} y={height - 7} textAnchor="middle" fill="#94a3b8" fontSize="10">{item.label}</text> : null)}
      </svg>
      {data.every((item) => Number(item.views) === 0) && <p className="mt-1 text-center text-xs text-slate-400">No post views recorded for this period yet.</p>}
    </div>
  );
}

function Metric({ icon: Icon, label, value, note, accent = false }) {
  return (
    <div className={`rounded-xl border p-4 ${accent ? "border-[#eadfd4] bg-[#f7f3ed]" : "border-slate-200 bg-white"}`}>
      <div className="flex items-center justify-between"><span className="text-[11px] font-semibold text-slate-500">{label}</span><Icon className={`size-4 ${accent ? "text-[#936343]" : "text-slate-400"}`} /></div>
      <p className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">{Number(value || 0).toLocaleString()}</p>
      {note && <p className="mt-1 text-[10px] text-slate-400">{note}</p>}
    </div>
  );
}

export function AdminBlogAnalyticsPage({ period = 30, metrics = {}, trend = [], topPosts = [], topCategories = [] }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-bold tracking-[0.18em] text-slate-400 uppercase">Editorial performance</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">Blog analytics</h1><p className="mt-1 text-xs text-slate-500">Understand which stories are reaching readers and when they visit.</p></div>
        <div className="inline-flex w-fit rounded-lg border border-slate-200 bg-white p-1">
          {[7, 30, 90].map((days) => <button key={days} type="button" onClick={() => router.get("/admin/blog/analytics", { period: days }, { preserveState: true, preserveScroll: true, replace: true })} className={`rounded-md px-3 py-1.5 text-[11px] font-bold ${Number(period) === days ? "bg-slate-900 text-white" : "text-slate-500 hover:bg-slate-50"}`}>{days} days</button>)}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Metric icon={Eye} label="Views in selected period" value={metrics.periodViews} accent />
        <Metric icon={BarChart3} label="All-time tracked views" value={metrics.totalViews} />
        <Metric icon={BookOpen} label="Published stories" value={metrics.publishedPosts} />
        <Metric icon={FileText} label="Draft stories" value={metrics.draftPosts} />
        <Metric icon={Clock3} label="Scheduled stories" value={metrics.scheduledPosts} />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="flex items-center gap-2"><CalendarDays className="size-4 text-[#936343]" /><div><h2 className="text-sm font-bold text-slate-900">Traffic over time</h2><p className="mt-0.5 text-[10px] text-slate-400">Daily article views for the most recent {period} days.</p></div></div>
        <TrendChart data={trend} />
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-4"><h2 className="text-sm font-bold text-slate-900">Most-read stories</h2><p className="mt-1 text-[10px] text-slate-400">Ranked by all-time recorded views.</p></div>
          <div className="divide-y divide-slate-100">
            {topPosts.map((post, index) => (
              <div key={post.id} className="flex items-center gap-3 px-4 py-3.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-slate-50 text-[10px] font-bold text-slate-500">{String(index + 1).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-slate-800">{post.title}</p><p className="mt-1 text-[10px] text-slate-400">{post.category?.name || "Uncategorized"}</p></div>
                <span className="shrink-0 text-xs font-extrabold tabular-nums text-slate-700">{Number(post.views || 0).toLocaleString()} <span className="font-normal text-slate-400">views</span></span>
                {post.status === "published" && <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer" aria-label={`Open ${post.title}`} className="grid size-7 shrink-0 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-800"><ArrowUpRight className="size-4" /></a>}
              </div>
            ))}
            {topPosts.length === 0 && <p className="p-8 text-center text-xs text-slate-500">No stories to rank yet.</p>}
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-4"><h2 className="text-sm font-bold text-slate-900">Category reach</h2><p className="mt-1 text-[10px] text-slate-400">All-time views attributed to each category.</p></div>
          <div className="space-y-4 p-4">
            {topCategories.map((category, index) => {
              const max = Math.max(1, Number(topCategories[0]?.views || 0));
              const percentage = Math.round((Number(category.views) / max) * 100);
              return <div key={category.id}><div className="mb-1.5 flex items-center justify-between gap-2"><span className="truncate text-xs font-semibold text-slate-700">{category.name}</span><span className="shrink-0 text-[11px] font-bold tabular-nums text-slate-600">{Number(category.views).toLocaleString()}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${index === 0 ? "bg-[#9b6848]" : "bg-slate-400"}`} style={{ width: `${percentage}%` }} /></div></div>;
            })}
            {topCategories.length === 0 && <p className="py-8 text-center text-xs text-slate-500">Categories will appear here once they have stories.</p>}
          </div>
        </section>
      </div>
      <p className="text-[10px] leading-5 text-slate-400">Views count each public article request; administrator visits are excluded. No visitor identity or IP address is stored.</p>
    </div>
  );
}

AdminBlogAnalyticsPage.layout = (page) => <AdminLayout>{page}</AdminLayout>;
export default AdminBlogAnalyticsPage;
