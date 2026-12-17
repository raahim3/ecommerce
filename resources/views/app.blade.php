<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
    <meta name="csrf-token" content="{{ csrf_token() }}" />
    <meta name="theme-color" content="#111111" />
    <link rel="icon" href="{{ asset('favicon.ico') }}" />
    {{-- Server-rendered SEO meta tags --}}
    @if(isset($metaTitle))
      <title>{{ $metaTitle }}</title>
    @endif
    @if(isset($metaDescription))
      <meta name="description" content="{{ $metaDescription }}" data-inertia="description">
    @endif
    @if(isset($metaRobots))
      <meta name="robots" content="{{ $metaRobots }}" data-inertia="robots">
    @endif
    @if(isset($canonicalUrl))
      <link rel="canonical" href="{{ $canonicalUrl }}" data-inertia="canonical">
    @endif
    @if(isset($metaKeywords))
      <meta name="keywords" content="{{ $metaKeywords }}" data-inertia="keywords">
    @endif
    
    {{-- OpenGraph Tags --}}
    @php
      $seoSettings = \App\Models\Setting::get('seo', []);
      $isContentPage = in_array(($ogType ?? null), ['product', 'article'], true);
      if (!$isContentPage && !empty($seoSettings['ogImage'])) {
        $ogImage = $seoSettings['ogImage'];
      }

      $normalizeSocialImage = static function ($image) {
        if (empty($image)) {
          return null;
        }
        if (filter_var($image, FILTER_VALIDATE_URL)) {
          return $image;
        }
        if (str_starts_with($image, '//')) {
          return 'https:' . $image;
        }
        if (str_starts_with($image, '/')) {
          return rtrim(request()->root(), '/') . $image;
        }

        return url($image);
      };

      $normalizedOgImage = $normalizeSocialImage($ogImage ?? null);
      $normalizedOgImage = $normalizedOgImage ?: asset('build/assets/hero.jpg');
      $twitterImageValue = $isContentPage
        ? ($twitterImage ?? $ogImage ?? null)
        : (($seoSettings['twitterImage'] ?? null) ?: (($seoSettings['ogImage'] ?? null) ?: ($twitterImage ?? $ogImage ?? null)));
      $normalizedTwitterImage = $normalizeSocialImage($twitterImageValue) ?: $normalizedOgImage;

      $normalizedOgUrl = null;
      if (!empty($ogUrl)) {
        $normalizedOgUrl = filter_var($ogUrl, FILTER_VALIDATE_URL) ? $ogUrl : (str_starts_with($ogUrl, '/') ? rtrim(request()->root(), '/') . $ogUrl : url($ogUrl));
      }
    @endphp
    @if(isset($ogType))
      <meta property="og:type" content="{{ $ogType }}" data-inertia="og:type">
    @endif
    @if(isset($ogTitle))
      <meta property="og:title" content="{{ $ogTitle }}" data-inertia="og:title">
    @endif
    @if(isset($ogDescription))
      <meta property="og:description" content="{{ $ogDescription }}" data-inertia="og:description">
    @endif
    @if(isset($ogImage))
      <meta property="og:image" content="{{ $normalizedOgImage }}" data-inertia="og:image">
    @endif
    @if(isset($ogUrl))
      <meta property="og:url" content="{{ $normalizedOgUrl ?? $ogUrl }}" data-inertia="og:url">
    @endif
    @if(isset($ogSiteName))
      <meta property="og:site_name" content="{{ $ogSiteName }}" data-inertia="og:site_name">
    @endif
    
    {{-- Twitter Card Tags --}}
    @if(isset($twitterCard))
      <meta name="twitter:card" content="{{ $twitterCard }}" data-inertia="twitter:card">
    @endif
    @if(isset($twitterTitle))
      <meta name="twitter:title" content="{{ $twitterTitle }}" data-inertia="twitter:title">
    @endif
    @if(isset($twitterDescription))
      <meta name="twitter:description" content="{{ $twitterDescription }}" data-inertia="twitter:description">
    @endif
    <meta name="twitter:image" content="{{ $normalizedTwitterImage }}" data-inertia="twitter:image">
    
    {{-- JSON-LD Schema --}}
    @if(isset($jsonLd))
      <script id="structured-data" type="application/ld+json">{!! json_encode($jsonLd, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) !!}</script>
    @endif
    @if(isset($articlePublishedTime))
      <meta property="article:published_time" content="{{ $articlePublishedTime }}">
    @endif
    @if(isset($articleModifiedTime))
      <meta property="article:modified_time" content="{{ $articleModifiedTime }}">
    @endif
    @if(isset($articleAuthor))
      <meta property="article:author" content="{{ $articleAuthor }}">
    @endif
    @if(isset($articleSection))
      <meta property="article:section" content="{{ $articleSection }}">
    @endif

    @php
      $gaId = $seoSettings['googleAnalyticsId'] ?? '';
    @endphp

    @if($gaId)
      <script async src="https://www.googletagmanager.com/gtag/js?id={{ $gaId }}"></script>
      <script>
        window.dataLayer = window.dataLayer || [];
        function gtag(){ dataLayer.push(arguments); }
        gtag('js', new Date());
        gtag('config', '{{ $gaId }}');
      </script>
    @endif
    
    @viteReactRefresh
    @vite(['resources/js/app.jsx', 'resources/css/app.css'])
    @inertiaHead
  </head>
  <body>
    @inertia
  </body>
</html>