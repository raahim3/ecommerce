import { Link } from "@inertiajs/react";
import { ArrowLeft, ArrowRight, CalendarDays, Clock3 } from "lucide-react";
import { SiteLayout } from "@/layouts/site-layout";

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en", { month: "long", day: "numeric", year: "numeric" }).format(new Date(value));
}

function readingMinutes(body = "") {
  const words = body.replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export function BlogDetail({ post, relatedPosts = [], breadcrumb = [] }) {
  return (
    <main className="min-h-screen bg-[#f8f7f3] pb-14 pt-28 text-[#20231f] sm:pt-32">
      <article className="shell max-w-5xl">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[11px] text-[#777a71]">
          {breadcrumb.map((item, index) => (
            <span key={`${item.name}-${index}`} className="inline-flex items-center gap-2">
              {index > 0 && <span aria-hidden="true">/</span>}
              {index === breadcrumb.length - 1 ? <span aria-current="page" className="max-w-56 truncate text-[#20231f]">{item.name}</span> : <Link href={item.url} className="hover:text-[#936343]">{item.name}</Link>}
            </span>
          ))}
        </nav>

        <header className="mx-auto max-w-4xl pb-6 pt-7 text-center sm:pb-8 sm:pt-9">
          {post.category && <Link href={`/blog/category/${post.category.slug}`} className="text-[10px] font-bold tracking-[0.25em] text-[#936343] uppercase">{post.category.name}</Link>}
          <h1 className="mt-4 font-serif text-4xl leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:text-7xl">{post.title}</h1>
          {post.excerpt && <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-[#666a62] sm:text-lg">{post.excerpt}</p>}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-[#777a71]">
            <span className="inline-flex items-center gap-2"><CalendarDays className="size-3.5" /><time dateTime={post.published_at}>{formatDate(post.published_at)}</time></span>
            <span className="inline-flex items-center gap-2"><Clock3 className="size-3.5" />{readingMinutes(post.body)} min read</span>
            {post.author?.name && <span>Words by {post.author.name}</span>}
          </div>
        </header>

        {post.featured_image && (
          <figure className="overflow-hidden bg-[#e8e4dc]">
            <img src={post.featured_image} alt={post.featured_image_alt || post.title} className="max-h-[42rem] w-full object-cover" />
          </figure>
        )}

        <div className="mx-auto mt-8 max-w-3xl">
          <div className="blog-prose text-[15px] leading-7 text-[#3d403a] [&_a]:text-[#936343] [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:my-6 [&_blockquote]:border-l-2 [&_blockquote]:border-[#9b6848] [&_blockquote]:pl-5 [&_blockquote]:font-serif [&_blockquote]:text-xl [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:leading-tight [&_h3]:mb-3 [&_h3]:mt-6 [&_h3]:font-serif [&_h3]:text-2xl [&_li]:ml-5 [&_li]:list-disc [&_ol_li]:list-decimal [&_p]:mb-4 [&_table]:my-6 [&_table]:w-full [&_td]:border [&_td]:border-[#20231f]/15 [&_td]:p-2 [&_th]:border [&_th]:border-[#20231f]/15 [&_th]:p-2 [&_th]:text-left [&_ul]:mb-4 [&_ol]:mb-4" dangerouslySetInnerHTML={{ __html: post.body }} />
          <div className="mt-8 border-y border-[#20231f]/15 py-4">
            <Link href="/blog" className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.1em] uppercase"><ArrowLeft className="size-4" /> Back to the journal</Link>
          </div>
        </div>
      </article>

      {relatedPosts.length > 0 && (
        <section className="shell mt-12 max-w-6xl">
          <div className="flex items-end justify-between border-b border-[#20231f]/15 pb-5">
            <div><p className="text-[10px] font-bold tracking-[0.25em] text-[#777a71] uppercase">Keep exploring</p><h2 className="mt-2 font-serif text-3xl sm:text-4xl">More from the Journal</h2></div>
            <Link href="/blog" className="hidden items-center gap-2 text-xs font-bold uppercase sm:inline-flex">All stories <ArrowRight className="size-4" /></Link>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedPosts.map((related) => (
              <Link key={related.id} href={`/blog/${related.slug}`} className="group border border-[#20231f]/10 bg-white">
                <div className="aspect-[1.55] overflow-hidden bg-[#e8e4dc]">
                  {related.featured_image ? <img src={related.featured_image} alt={related.featured_image_alt || related.title} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.035]" /> : <div className="grid size-full place-items-center font-serif text-6xl text-[#9b6848]/45">J.</div>}
                </div>
                <div className="p-5"><p className="text-[10px] font-semibold tracking-wide text-[#777a71] uppercase">{related.category?.name || "Journal"}</p><h3 className="mt-2 font-serif text-xl leading-tight">{related.title}</h3></div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

BlogDetail.layout = (page) => <SiteLayout>{page}</SiteLayout>;
export default BlogDetail;
