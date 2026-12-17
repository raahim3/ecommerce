@php
    $storeName = $storeName ?: 'Store';
@endphp
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex,nofollow">
    <meta name="theme-color" content="#f7f6f2">
    <title>Page Not Found | {{ $storeName }}</title>
    <style>
        :root {
            color-scheme: light;
            font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            color: #171717;
            background: #f7f6f2;
            font-synthesis: none;
            text-rendering: optimizeLegibility;
        }

        * { box-sizing: border-box; }
        body { margin: 0; min-height: 100vh; background: radial-gradient(ellipse at 75% 15%, #e9e3d6 0, transparent 34%), #f7f6f2; }
        a { color: inherit; text-decoration: none; }
        .shell { width: min(1120px, calc(100% - 48px)); margin: 0 auto; }
        .topbar { height: 82px; display: flex; align-items: center; border-bottom: 1px solid #e6e3dc; }
        .brand { display: inline-flex; align-items: center; gap: 12px; font-size: 15px; font-weight: 800; letter-spacing: -.04em; }
        .brand-mark { width: 34px; height: 34px; display: grid; place-items: center; border-radius: 50%; background: #171717; color: #fff; font-family: Georgia, serif; font-size: 18px; font-weight: 400; }
        .brand-logo { display: block; max-width: 180px; max-height: 48px; object-fit: contain; object-position: left center; }
        main { min-height: calc(100vh - 83px); display: grid; place-items: center; padding: 64px 0 84px; }
        .content { width: min(720px, 100%); text-align: center; }
        .eyebrow { margin: 0; color: #8a7652; font-size: 10px; font-weight: 800; letter-spacing: .22em; text-transform: uppercase; }
        .number { margin: 30px 0 20px; color: rgba(23, 23, 23, .055); font-size: clamp(150px, 29vw, 310px); font-weight: 900; letter-spacing: -.12em; line-height: .72; user-select: none; }
        h1 { margin: 30px 0 0; font-family: Georgia, "Times New Roman", serif; font-size: clamp(40px, 7vw, 70px); font-weight: 400; letter-spacing: -.055em; line-height: 1.02; }
        .message { max-width: 470px; margin: 20px auto 0; color: #6d6a64; font-size: 15px; line-height: 1.8; }
        .actions { display: flex; justify-content: center; flex-wrap: wrap; gap: 12px; margin-top: 32px; }
        .button { min-height: 48px; display: inline-flex; align-items: center; justify-content: center; gap: 10px; padding: 0 22px; border: 1px solid #d9d6ce; border-radius: 999px; font-size: 12px; font-weight: 750; transition: transform .18s ease, background .18s ease, border-color .18s ease; }
        .button:hover { transform: translateY(-2px); }
        .button-primary { border-color: #171717; background: #171717; color: #fff; }
        .button-primary:hover { border-color: #8a7652; background: #8a7652; }
        .button-secondary:hover { border-color: #aaa59a; background: rgba(255,255,255,.55); }
        .footer-note { margin: 52px 0 0; color: #99958c; font-size: 9px; font-weight: 700; letter-spacing: .18em; text-transform: uppercase; }

        @media (max-width: 560px) {
            .shell { width: min(100% - 32px, 1120px); }
            .topbar { height: 68px; }
            main { min-height: calc(100vh - 69px); padding: 52px 0 64px; }
            .number { margin-top: 38px; }
            .actions { flex-direction: column; }
            .button { width: 100%; }
            .brand-logo { max-width: 150px; max-height: 42px; }
        }
    </style>
</head>
<body>
    <header class="topbar">
        <div class="shell">
            <a class="brand" href="/" aria-label="{{ $storeName }} home">
                @if(!empty($logo))
                    <img class="brand-logo" src="{{ $logo }}" alt="{{ $storeName }}">
                @else
                    <span class="brand-mark" aria-hidden="true">{{ mb_substr($storeName, 0, 1) }}</span>
                    <span>{{ $storeName }}</span>
                @endif
            </a>
        </div>
    </header>
    <main>
        <section class="content" aria-labelledby="not-found-title">
            <p class="eyebrow">A little off the map</p>
            <p class="number" aria-hidden="true">404</p>
            <h1 id="not-found-title">This page has gone elsewhere.</h1>
            <p class="message">The link may be out of date, or the page may have moved. Let&apos;s get you back to something worth finding.</p>
            <div class="actions">
                <a class="button button-primary" href="/">Back to home <span aria-hidden="true">&rarr;</span></a>
                <a class="button button-secondary" href="/shop"><span aria-hidden="true">&larr;</span> Explore the shop</a>
            </div>
            <p class="footer-note">{{ $storeName }} &middot; Made for the moments that matter</p>
        </section>
    </main>
</body>
</html>
