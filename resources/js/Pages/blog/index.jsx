import { Link } from "@inertiajs/react";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Clock3 } from "lucide-react";
import { SiteLayout } from "@/layouts/site-layout";

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en", { month: "long", day: "numeric", year: "numeric" }).format(new Date(value));
}

function PostCard({ post, featured = false }) {
  return (
    <article className={`group overflow-hidden border border-[#272a25]/10 bg-white ${featured ? "lg:grid lg:grid-cols-[1.1fr_0.9fr]" : ""}`}>
      <Link href={`/blog/${post.slug}`} className={`relative block overflow-hidden bg-[#e8e4dc] ${featured ? "aspect-[1.45] lg:aspect-auto lg:min-h-[25rem]" : "aspect-[1.45]"}`}>
        {post.featured_image ? (
          <img src={post.featured_image} alt={post.featured_image_alt || post.title} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.035]" />
        ) : (
          <div className="grid size-full place-items-center font-serif text-7xl text-[#9b6848]/45">J.</div>
        )}
        {post.category && <span className="absolute left-4 top-4 bg-[#f3f0e9] px-3 py-1.5 text-[10px] font-bold tracking-[0.16em] uppercase">{post.category.name}</span>}
      </Link>
      <div className={`flex flex-col ${featured ? "justify-center p-5 sm:p-7 lg:p-9" : "p-4 sm:p-5"}`}>
        <div className="flex items-center gap-2 text-[11px] tracking-wide text-[#777a71]">
          <CalendarDays className="size-3.5" />
          <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
        </div>
        <h2 className={`mt-3 font-serif leading-[1.05] tracking-[-0.035em] ${featured ? "text-3xl sm:text-4xl lg:text-5xl" : "text-2xl"}`}>
          <Link href={`/blog/${post.slug}`} className="transition-colors group-hover:text-[#936343]">{post.title}</Link>
        </h2>
        {post.excerpt && <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#666a62]">{post.excerpt}</p>}
        <Link href={`/blog/${post.slug}`} className="mt-4 inline-flex items-center gap-2 self-start text-xs font-bold tracking-[0.12em] uppercase">
          Read story <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </article>
  );
}

function Pagination({ links = [] }) {
  if (links.length < 4) return null;
  return (
    <nav aria-label="Blog pages" className="mt-8 flex items-center justify-center gap-2">
      {links.map((link, index) => {
        const label = link.label.replace("&laquo; Previous", "Previous").replace("Next &raquo;", "Next");
        const isArrow = index === 0 || index === links.length - 1;
        const Icon = index === 0 ? ChevronLeft : ChevronRight;
        return link.url ? (
          <Link
            key={`${link.label}-${index}`}
            href={link.url}
            preserveScroll
            aria-current={link.active ? "page" : undefined}
            aria-label={isArrow ? label : `Page ${label}`}
            className={`inline-flex h-10 min-w-10 items-center justify-center border px-3 text-xs font-semibold transition-colors ${link.active ? "border-[#20231f] bg-[#20231f] text-white" : "border-[#20231f]/15 bg-white hover:border-[#20231f]"} ${link.active ? "" : "text-[#20231f]"}`}
          >
            {isArrow ? <><Icon className="size-4" /> <span className="hidden sm:inline">{label}</span></> : label}
          </Link>
        ) : (
          <span key={`${link.label}-${index}`} className="inline-flex h-10 min-w-10 items-center justify-center px-2 text-xs text-[#8a8b84]" aria-hidden="true">
            {isArrow ? <Icon className="size-4" /> : label}
          </span>
        );
      })}
    </nav>
  );
}

export function BlogIndex({ posts = { data: [], links: [] }, categories = [], activeCategory = null, blogPage = {} }) {
  const entries = posts.data || [];
  const [featured, ...rest] = entries;
  const pageTitle = blogPage.title || "The Journal";
  const pageDescription = blogPage.description || "Thoughtful guides, quiet discoveries, and the stories behind the things we choose to live with.";

  return (
    <main className="min-h-screen bg-[#f8f7f3] pb-14 pt-28 text-[#20231f] sm:pt-32">
      <header className="shell">
        <div className="border-b border-[#20231f]/15 pb-6 pt-2 sm:pb-8">
          <p className="text-[10px] font-bold tracking-[0.28em] text-[#777a71] uppercase">{blogPage.eyebrow || "A considered point of view"}</p>
          <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="font-serif text-5xl leading-[0.95] tracking-[-0.05em] sm:text-7xl">{activeCategory?.name || pageTitle}<span className="text-[#9b6848]">.</span></h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-[#666a62]">
                {activeCategory?.description || pageDescription}
              </p>
            </div>
            {blogPage.supportingText && <p className="flex items-center gap-2 text-xs text-[#777a71]"><Clock3 className="size-4" /> {blogPage.supportingText}</p>}
          </div>
        </div>
        <nav aria-label="Journal categories" className="flex gap-2 overflow-x-auto py-3">
          <Link href="/blog" className={`shrink-0 border px-4 py-2 text-[11px] font-semibold tracking-wide ${!activeCategory ? "border-[#20231f] bg-[#20231f] text-white" : "border-[#20231f]/15 hover:border-[#20231f]"}`}>All stories</Link>
          {categories.map((category) => (
            <Link key={category.id} href={`/blog/category/${category.slug}`} className={`shrink-0 border px-4 py-2 text-[11px] font-semibold tracking-wide ${activeCategory?.id === category.id ? "border-[#20231f] bg-[#20231f] text-white" : "border-[#20231f]/15 hover:border-[#20231f]"}`}>
              {category.name}<span className="ml-2 text-[10px] opacity-60">{category.posts_count}</span>
            </Link>
          ))}
        </nav>
      </header>

      <section className="shell mt-2">
        {featured ? (
          <>
            <PostCard post={featured} featured />
            {rest.length > 0 && <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{rest.map((post) => <PostCard key={post.id} post={post} />)}</div>}
            <Pagination links={posts.links} />
          </>
        ) : (
          <div className="border border-dashed border-[#20231f]/20 bg-white px-6 py-12 text-center">
            <p className="font-serif text-3xl">No stories here just yet.</p>
            <p className="mt-3 text-sm text-[#666a62]">Please check back soon for something worth reading.</p>
            {activeCategory && <Link href="/blog" className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase">Browse all stories <ArrowRight className="size-4" /></Link>}
          </div>
        )}
      </section>
    </main>
  );
}

BlogIndex.layout = (page) => <SiteLayout>{page}</SiteLayout>;
export default BlogIndex;
