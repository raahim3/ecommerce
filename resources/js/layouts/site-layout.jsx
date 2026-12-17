import { Head, usePage } from "@inertiajs/react";
import { useEffect } from "react";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { CartSidebar } from "@/components/site/cart-sidebar";
import { ScrollToTop } from "@/components/common/scroll-to-top";
import { WhatsAppButton } from "@/components/common/whatsapp-button";
import { replaceStoreNameInContent } from "@/lib/store-branding";

export function SiteLayout({ children }) {
  const { props } = usePage();
  const general = props?.app_settings?.general || {};
  const storeName = general.storeName || "Store";
  const seo = replaceStoreNameInContent(props?.app_settings?.seo || {}, storeName);
  const path = typeof window !== "undefined" ? window.location.pathname : "/";
  const post = props?.post;
  const activeCategory = props?.activeCategory;
  const breadcrumb = props?.breadcrumb || [];
  const isBlogPost = Boolean(post);
  const isBlogCategory = Boolean(activeCategory);
  const blogDescription = (value) => value?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const pageMeta = {
    "/": { title: seo.metaTitle, description: seo.metaDescription },
    "/shop": { title: `Shop Curated Essentials | ${storeName}`, description: `Explore ${storeName}'s curated collection of modern essentials, from precision timepieces and audio to fashion and home goods.` },
    "/about": { title: `Our Story | ${storeName}`, description: `Discover ${storeName}'s approach to considered design, enduring materials and responsible craftsmanship.` },
    "/contact": { title: `Contact ${storeName} Client Care`, description: `Get help with orders, shipping, returns, sizing and product questions from ${storeName} Client Care.` },
    "/order-tracking": { title: `Track Your ${storeName} Order`, description: `Track your ${storeName} order and view the latest delivery status.` },
  }[path] || {};

  const blogTitle = isBlogPost
    ? (post.seo_title || `${post.title} | ${storeName}`)
    : isBlogCategory
      ? (activeCategory.seo_title || `${activeCategory.name} | Journal | ${storeName}`)
      : `Journal | ${storeName}`;
  const blogSummary = isBlogPost
    ? (post.seo_description || post.excerpt || blogDescription(post.body)?.slice(0, 160))
    : isBlogCategory
      ? (activeCategory.seo_description || activeCategory.description || `Explore ${activeCategory.name} stories from ${storeName}.`)
      : `Ideas, guides, and stories from ${storeName}.`;
  const isBlogPage = path === "/blog" || path.startsWith("/blog/");
  const pageTitle = isBlogPage ? blogTitle : (pageMeta.title || seo.metaTitle || `${storeName} — Modern Essentials`);
  const pageDescription = isBlogPage ? blogSummary : (pageMeta.description || seo.metaDescription || "Curated audio, timepieces, Mongolian cashmere knitwear, and artisanal home goods.");
  const blogPageNumber = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("page") : null;
  const blogPageSuffix = blogPageNumber && blogPageNumber !== "1" ? `?page=${encodeURIComponent(blogPageNumber)}` : "";
  const canonicalUrl = isBlogPost
    ? (post.canonical_url || (typeof window !== "undefined" ? `${window.location.origin}${path}` : path))
    : (typeof window !== "undefined" ? `${window.location.origin}${path}${isBlogPage ? blogPageSuffix : window.location.search}` : "/");
  const isPrivatePage = ["/checkout", "/account", "/wishlist", "/login", "/register", "/forgot-password"].includes(path)
    || path.startsWith("/reset-password");
  const socialImageValue = isBlogPost
    ? (post.og_image || post.featured_image || general.logoDark || general.logoLight || "/build/assets/hero.jpg")
    : (seo.ogImage || general.logoDark || general.logoLight || "/build/assets/hero.jpg");
  const socialImage = typeof window !== "undefined"
    ? new URL(socialImageValue, window.location.origin).href
    : socialImageValue;
  const twitterImageValue = isBlogPost ? socialImageValue : (seo.twitterImage || socialImageValue);
  const twitterImage = typeof window !== "undefined"
    ? new URL(twitterImageValue, window.location.origin).href
    : twitterImageValue;
  const articleSchema = isBlogPost ? [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: pageDescription,
      datePublished: post.published_at,
      dateModified: post.updated_at,
      author: { "@type": "Person", name: post.author?.name || storeName },
      image: socialImage,
      mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
      publisher: { "@type": "Organization", name: storeName },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { name: "Home", item: typeof window !== "undefined" ? `${window.location.origin}/` : "/" },
        { name: "Journal", item: typeof window !== "undefined" ? `${window.location.origin}/blog` : "/blog" },
        ...breadcrumb.slice(1).map((item) => ({ name: item.name, item: item.url })),
      ].map((item, index) => ({ "@type": "ListItem", position: index + 1, ...item })),
    },
  ] : null;

  useEffect(() => {
    const existing = document.getElementById("structured-data");
    if (isBlogPage && articleSchema) {
      const script = existing || document.createElement("script");
      script.id = "structured-data";
      script.type = "application/ld+json";
      script.dataset.blogManaged = "true";
      script.textContent = JSON.stringify(articleSchema).replace(/</g, "\\u003c");
      if (!existing) document.head.appendChild(script);
    } else if (existing?.dataset.blogManaged === "true") {
      existing.remove();
    }
  }, [isBlogPage, articleSchema]);

  const pixelId = seo.facebookPixelId || "";

  return (
    <>
      <Head>
        <title head-key="title">{pageTitle}</title>
        <meta head-key="description" name="description" content={pageDescription} />
        <meta head-key="robots" name="robots" content={isPrivatePage ? "noindex,nofollow" : "index,follow"} />
        <link head-key="canonical" rel="canonical" href={canonicalUrl} />
        {(isBlogPage ? (post?.seo_keywords || activeCategory?.seo_keywords) : seo.metaKeywords) && <meta head-key="keywords" name="keywords" content={isBlogPage ? (post?.seo_keywords || activeCategory?.seo_keywords || "") : seo.metaKeywords} />}
        <meta head-key="og:type" property="og:type" content={isBlogPost ? "article" : "website"} />
        <meta head-key="og:site_name" property="og:site_name" content={storeName} />
        <meta head-key="og:url" property="og:url" content={canonicalUrl} />
        <meta head-key="og:title" property="og:title" content={isBlogPage ? pageTitle : (seo.ogTitle || pageTitle)} />
        <meta head-key="og:description" property="og:description" content={isBlogPage ? pageDescription : (seo.ogDescription || pageDescription)} />
        <meta head-key="og:image" property="og:image" content={socialImage} />
        <meta head-key="twitter:card" name="twitter:card" content="summary_large_image" />
        <meta head-key="twitter:title" name="twitter:title" content={isBlogPage ? pageTitle : (seo.ogTitle || pageTitle)} />
        <meta head-key="twitter:description" name="twitter:description" content={isBlogPage ? pageDescription : (seo.ogDescription || pageDescription)} />
        <meta head-key="twitter:image" name="twitter:image" content={twitterImage} />
        {isBlogPost && post.published_at && <meta head-key="article:published_time" property="article:published_time" content={post.published_at} />}
        {isBlogPost && post.updated_at && <meta head-key="article:modified_time" property="article:modified_time" content={post.updated_at} />}
        {isBlogPost && post.category?.name && <meta head-key="article:section" property="article:section" content={post.category.name} />}
        {pixelId && (
          <script>{`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window, document, 'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${pixelId}');
            fbq('track', 'PageView');
          `}</script>
        )}
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: storeName,
          url: typeof window !== "undefined" ? window.location.origin : undefined,
          logo: general.logoLight ? new URL(general.logoLight, canonicalUrl).href : undefined,
        })}</script>
        {general.favicon ? (
          <link rel="icon" type="image/x-icon" href={general.favicon} />
        ) : (
          <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        )}
      </Head>
      <ScrollToTop />
      <Header />
      <CartSidebar />
      {children}
      <Footer />
      <WhatsAppButton />
    </>
  );
}
