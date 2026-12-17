import { Head, usePage } from "@inertiajs/react";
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
  const pageMeta = {
    "/": { title: seo.metaTitle, description: seo.metaDescription },
    "/shop": { title: `Shop Curated Essentials | ${storeName}`, description: `Explore ${storeName}'s curated collection of modern essentials, from precision timepieces and audio to fashion and home goods.` },
    "/about": { title: `Our Story | ${storeName}`, description: `Discover ${storeName}'s approach to considered design, enduring materials and responsible craftsmanship.` },
    "/contact": { title: `Contact ${storeName} Client Care`, description: `Get help with orders, shipping, returns, sizing and product questions from ${storeName} Client Care.` },
    "/order-tracking": { title: `Track Your ${storeName} Order`, description: `Track your ${storeName} order and view the latest delivery status.` },
  }[path] || {};

  const pageTitle = pageMeta.title || seo.metaTitle || `${storeName} — Modern Essentials`;
  const pageDescription = pageMeta.description || seo.metaDescription || "Curated audio, timepieces, Mongolian cashmere knitwear, and artisanal home goods.";
  const canonicalUrl = typeof window !== "undefined" ? `${window.location.origin}${path}` : "/";
  const isPrivatePage = ["/checkout", "/account", "/wishlist", "/login", "/register", "/forgot-password"].includes(path)
    || path.startsWith("/reset-password");
  const socialImageValue = seo.ogImage || general.logoDark || general.logoLight || "/build/assets/hero.jpg";
  const socialImage = typeof window !== "undefined"
    ? new URL(socialImageValue, window.location.origin).href
    : socialImageValue;
  const twitterImageValue = seo.twitterImage || socialImageValue;
  const twitterImage = typeof window !== "undefined"
    ? new URL(twitterImageValue, window.location.origin).href
    : twitterImageValue;

  const pixelId = seo.facebookPixelId || "";

  return (
    <>
      <Head>
        <title head-key="title">{pageTitle}</title>
        <meta head-key="description" name="description" content={pageDescription} />
        <meta head-key="robots" name="robots" content={isPrivatePage ? "noindex,nofollow" : "index,follow"} />
        <link head-key="canonical" rel="canonical" href={canonicalUrl} />
        {seo.metaKeywords && <meta head-key="keywords" name="keywords" content={seo.metaKeywords} />}
        <meta head-key="og:type" property="og:type" content="website" />
        <meta head-key="og:site_name" property="og:site_name" content={storeName} />
        <meta head-key="og:url" property="og:url" content={canonicalUrl} />
        <meta head-key="og:title" property="og:title" content={seo.ogTitle || pageTitle} />
        <meta head-key="og:description" property="og:description" content={seo.ogDescription || pageDescription} />
        <meta head-key="og:image" property="og:image" content={socialImage} />
        <meta head-key="twitter:card" name="twitter:card" content="summary_large_image" />
        <meta head-key="twitter:title" name="twitter:title" content={seo.ogTitle || pageTitle} />
        <meta head-key="twitter:description" name="twitter:description" content={seo.ogDescription || pageDescription} />
        <meta head-key="twitter:image" name="twitter:image" content={twitterImage} />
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
