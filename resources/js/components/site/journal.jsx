import { ArrowRight, ArrowUpRight, CalendarDays } from "lucide-react";
import { Link } from "@inertiajs/react";
import { Reveal } from "./reveal";

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

export function Journal({ posts = [] }) {
  return (
    <section className="relative overflow-hidden bg-[#f3f0e9] py-12 text-[#20231f] lg:py-16">
      <div className="pointer-events-none absolute -right-20 top-0 size-80 rounded-full border border-[#20231f]/[0.07] lg:size-[30rem]" />
      <div className="shell relative">
        <Reveal>
          <div className="flex flex-col gap-6 border-b border-[#20231f]/15 pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-[0.28em] text-[#777a71] uppercase">Notes from the store</p>
              <h2 className="mt-3 max-w-xl font-serif text-4xl leading-[0.98] tracking-[-0.045em] sm:text-5xl lg:text-6xl">The Journal<span className="text-[#9b6848]">.</span></h2>
            </div>
            <Link href="/blog" className="group inline-flex items-center gap-2 text-sm font-semibold">
              <span className="border-b border-[#20231f]/35 pb-1">Explore all stories</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>

        {posts.length > 0 ? (
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {posts.map((post, index) => (
              <Reveal key={post.id} delay={index * 80}>
                <article className={`group h-full ${index === 0 ? "md:col-span-2" : ""}`}>
                  <Link href={`/blog/${post.slug}`} className="block h-full">
                    <div className={`relative overflow-hidden bg-[#e5e0d6] ${index === 0 ? "aspect-[1.8] md:aspect-[2.15]" : "aspect-[1.45]"}`}>
                      {post.featured_image ? (
                        <img src={post.featured_image} alt={post.featured_image_alt || post.title} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.035]" />
                      ) : (
                        <div className="grid size-full place-items-center font-serif text-6xl text-[#9b6848]/50">J.</div>
                      )}
                      <span className="absolute left-4 top-4 bg-[#f3f0e9] px-3 py-1.5 text-[10px] font-bold tracking-[0.15em] uppercase">{post.category?.name || "Journal"}</span>
                      <ArrowUpRight className="absolute bottom-4 right-4 size-9 rounded-full bg-[#f3f0e9] p-2 transition-transform group-hover:rotate-45" />
                    </div>
                    <div className="pt-4">
                      <div className="flex items-center gap-2 text-[11px] text-[#777a71]">
                        <CalendarDays className="size-3.5" />
                        <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
                      </div>
                      <h3 className={`mt-2 font-serif leading-tight tracking-[-0.025em] ${index === 0 ? "text-2xl sm:text-3xl" : "text-xl"}`}>{post.title}</h3>
                      {post.excerpt && <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-6 text-[#686b63]">{post.excerpt}</p>}
                    </div>
                  </Link>
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-6 border border-dashed border-[#20231f]/20 px-6 py-8 text-center">
            <p className="font-serif text-2xl">Good things take a little time.</p>
            <p className="mt-2 text-sm text-[#686b63]">Our first stories are on their way.</p>
          </div>
        )}
      </div>
    </section>
  );
}
