<?php

namespace App\Http\Middleware;

use App\Models\AdminNotification;
use App\Models\Setting;
use App\Models\Category;
use App\Services\CurrencyService;
use App\Models\ShippingMethod;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Illuminate\Support\Facades\Schema;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $isAdmin = $user && $user->isAdmin();

        // 1. General Branding
        $general = Setting::get('general', [
            'storeName' => '',
            'tagline' => '',
            'supportEmail' => '',
            'phone' => '',
            'currency' => 'USD — US Dollar',
            'timezone' => 'UTC-5 (Eastern Standard)',
            'orderPrefix' => 'ATL',
            'storeCountries' => ['Pakistan'],
            'logoLight' => '',
            'logoDark' => '',
            'favicon' => '',
            'heroEyebrow' => 'New Season / 2026 Collection',
            'heroTitle' => "Discover\nWhat's\nNext.",
            'heroDescription' => 'Curated essentials designed for modern living — made in small runs, built to outlast the season.',
            'heroPrimaryLabel' => 'Shop Collection',
            'heroPrimaryUrl' => '/shop',
            'heroSecondaryLabel' => 'Explore New Arrivals',
            'heroSecondaryUrl' => '/shop?sort=newest',
            'heroImage' => '',
            'heroImageAlt' => 'Model wearing an off-white oversized wool coat against a soft concrete wall',
            'heroEnabled' => true,
            'categoriesEnabled' => true,
            'trendingEnabled' => true,
            'flashSaleEnabled' => true,
            'bestSellerEnabled' => true,
            'editorialEnabled' => true,
            'reviewsEnabled' => true,
            'newsletterEnabled' => true,
            'socialGalleryEnabled' => true,
            'benefitsEnabled' => true,
            'heroEditorEyebrow' => "Editor's pick",
            'heroEditorTitle' => 'Wool Overcoat — Bone',
            'heroEditorPrice' => '420',
            'heroEditorStatus' => 'In stock',
            'heroBadge' => 'Just dropped',
        ]);

        if (empty($general['storeCountries']) || !is_array($general['storeCountries'])) {
            $general['storeCountries'] = ['Pakistan'];
        }
        $storeName = !empty($general['storeName']) ? $general['storeName'] : 'Store';

        // 2. SEO Settings
        $seo = Setting::get('seo', [
            'metaTitle' => '',
            'metaDescription' => 'Curated audio, timepieces, Mongolian cashmere knitwear, and artisanal home goods. Designed in Copenhagen and shipped worldwide.',
            'metaKeywords' => 'luxury essentials, cashmere knitwear, studio headphones, leather accessories, Copenhagen design',
            'ogTitle' => '',
            'ogDescription' => 'Curated essentials for conscious modern living.',
            'ogImage' => '',
            'twitterImage' => '',
        ]);
        if (($general['storeName'] ?? null) && ($seo['metaTitle'] ?? null)) {
            $seo['metaTitle'] = preg_replace('/^ATELIER\\b/', $general['storeName'], $seo['metaTitle']);
        }
        if (($general['storeName'] ?? null) && ($seo['ogTitle'] ?? null)) {
            $seo['ogTitle'] = preg_replace('/^ATELIER\\b/', $general['storeName'], $seo['ogTitle']);
        }

        // 3. Public Payment Settings (excluding secret keys)
        $payments = Setting::get('payments', [
            'stripeEnabled' => true,
            'stripePublishable' => '',
            'paypalEnabled' => true,
            'paypalClientId' => '',
            'codEnabled' => true,
            'testMode' => true,
        ]);
        $navigation = Setting::get('navigation', [
            'marqueeText' => 'Free shipping on orders over {currency}100 • Easy 30-day returns • Use code ATELIER10 for 10% off',
            'headerMenuItems' => [
                ['label' => 'Shop All', 'type' => 'page', 'target' => 'shop'],
                ['label' => 'About', 'type' => 'page', 'target' => 'about'],
                ['label' => 'Contact', 'type' => 'page', 'target' => 'contact'],
            ],
            'footerDescription' => 'Curated essentials for modern living. Designed in Copenhagen, shipped worldwide with sustainable packaging.',
            'footerCopyright' => '© {year} {store} All rights reserved.',
            'footerShopLinks' => [], 'footerServiceLinks' => [], 'footerCompanyLinks' => [],
        ]);

        $publicPayments = [
            'stripeEnabled' => (bool) ($payments['stripeEnabled'] ?? true),
            'stripePublishable' => $payments['stripePublishable'] ?? '',
            'paypalEnabled' => (bool) ($payments['paypalEnabled'] ?? true),
            'paypalClientId' => !empty($payments['paypalClientId'])
                ? $payments['paypalClientId']
                : config('services.paypal.client_id'),
            'codEnabled' => (bool) ($payments['codEnabled'] ?? true),
            'bankTransferEnabled' => (bool) ($payments['bankTransferEnabled'] ?? false),
            'bankName' => $payments['bankName'] ?? '',
            'bankAccountTitle' => $payments['bankAccountTitle'] ?? '',
            'bankAccountNumber' => $payments['bankAccountNumber'] ?? '',
            'bankIban' => $payments['bankIban'] ?? '',
            'bankSwift' => $payments['bankSwift'] ?? '',
            'bankInstructions' => $payments['bankInstructions'] ?? '',
            'testMode' => (bool) ($payments['testMode'] ?? true),
        ];
        $shippingMethods = Schema::hasTable('shipping_methods')
            ? ShippingMethod::active()->get(['id', 'code', 'name', 'description', 'pricing_type', 'price', 'free_shipping_min', 'per_kg_rate', 'delivery_min_days', 'delivery_max_days'])
            : collect();
        $shippingSettings = Setting::get('shipping', [
            'freeShippingThresholdEnabled' => true,
            'freeShippingThreshold' => 100,
            'zones' => [['condition' => 'Orders > $100', 'rate' => 'Free'], ['rate' => '$15.00']],
            'tax' => ['flatRate' => '8.0', 'taxIncluded' => false],
        ]);
        $freeMethod = $shippingMethods->firstWhere('pricing_type', 'free_threshold');
        $freeShippingThresholdEnabled = isset($shippingSettings['freeShippingThresholdEnabled'])
            ? (bool) $shippingSettings['freeShippingThresholdEnabled']
            : ($freeMethod ? (bool) $freeMethod->active : true);
        $freeShippingThreshold = isset($shippingSettings['freeShippingThreshold'])
            ? (float) $shippingSettings['freeShippingThreshold']
            : ($freeMethod && $freeMethod->free_shipping_min !== null ? (float) $freeMethod->free_shipping_min : 100);

        $standardShippingRate = 15;
        $paidShippingRates = [];
        foreach ($shippingSettings['zones'] ?? [] as $zone) {
            if (isset($zone['active']) && !$zone['active']) continue;
            if (preg_match('/\$(\d+(?:\.\d+)?)/', $zone['rate'] ?? '', $match)) {
                $paidShippingRates[] = (float) $match[1];
            }
        }
        if ($paidShippingRates) $standardShippingRate = $paidShippingRates[0];
        $overnightShippingRate = $paidShippingRates[1] ?? 25;

        // 4. Admin Notifications (if admin user)
        $adminNotifications = null;
        $realtime = array_merge([
            'enabled' => (bool) env('PUSHER_ENABLED', false),
            'key' => env('PUSHER_APP_KEY', ''),
            'cluster' => env('PUSHER_APP_CLUSTER', 'mt1'),
        ], Setting::get('pusher', []));
        if (empty($realtime['key'])) $realtime['key'] = env('PUSHER_APP_KEY', '');
        $realtime['enabled'] = (bool) $realtime['enabled'] || ($realtime['key'] && env('PUSHER_APP_SECRET') && env('PUSHER_APP_ID'));
        if ($isAdmin) {
            $adminNotifications = [
                'unread_count' => AdminNotification::unread()->count(),
                'recent' => AdminNotification::recent()->limit(10)->get(),
            ];
        }

        return [
            ...parent::share($request),
            'app_settings' => [
                'general' => $general,
                'realtime' => [
                    'enabled' => (bool) ($realtime['enabled'] ?? false),
                    'key' => $realtime['key'] ?? '',
                    'cluster' => $realtime['cluster'] ?? 'mt1',
                ],
                'firebase' => [
                    'apiKey' => env('FIREBASE_WEB_API_KEY', ''),
                    'authDomain' => env('FIREBASE_WEB_AUTH_DOMAIN', ''),
                    'projectId' => env('FIREBASE_PROJECT_ID', ''),
                    'storageBucket' => env('FIREBASE_WEB_STORAGE_BUCKET', ''),
                    'messagingSenderId' => env('FIREBASE_WEB_MESSAGING_SENDER_ID', ''),
                    'appId' => env('FIREBASE_WEB_APP_ID', ''),
                    'vapidKey' => env('FIREBASE_WEB_VAPID_KEY', ''),
                ],
                'recaptcha' => [
                    'enabled' => (bool) data_get(\App\Models\Setting::get('security', []), 'recaptchaEnabled', false),
                    'siteKey' => data_get(\App\Models\Setting::get('security', []), 'recaptchaSiteKey', ''),
                ],
                'googleAuth' => [
                    'enabled' => (bool) data_get(\App\Models\Setting::get('security', []), 'googleEnabled', false),
                    'clientId' => data_get(\App\Models\Setting::get('security', []), 'googleClientId', ''),
                ],
                    'currencySymbol' => CurrencyService::symbol($general['currency'] ?? null),
                'homepage' => Setting::get('homepage', [
                    'heroEyebrow' => 'New Season / 2026 Collection',
                    'heroTitle' => "Discover\nWhat's\nNext.",
                    'heroDescription' => 'Curated essentials designed for modern living — made in small runs, built to outlast the season.',
                    'heroPrimaryLabel' => 'Shop Collection',
                    'heroPrimaryUrl' => '/shop',
                    'heroSecondaryLabel' => 'Explore New Arrivals',
                    'heroSecondaryUrl' => '/shop?sort=newest',
                    'heroImage' => '',
                    'heroImageAlt' => 'Model wearing an off-white oversized wool coat against a soft concrete wall',
                    'heroEnabled' => true,
                    'categoriesEnabled' => true,
                    'trendingEnabled' => true,
                    'flashSaleEnabled' => true,
                    'bestSellerEnabled' => true,
                    'editorialEnabled' => true,
                    'reviewsEnabled' => true,
                    'newsletterEnabled' => true,
                    'socialGalleryEnabled' => true,
                    'benefitsEnabled' => true,
                    'heroProductId' => null,
                    'heroBadge' => 'Just dropped',
                    'categoriesEyebrow' => 'Shop by category',
                    'categoriesTitle' => 'Everything, carefully edited.',
                    'categoriesSubtitle' => 'Four departments, one standard of quality.',
                    'categoriesActionLabel' => 'View all collections',
                    'categoriesActionUrl' => '/shop',
                    'selectedCategoryIds' => [],
                        'trendingEyebrow' => 'Trending now',
                        'trendingTitle' => 'Products everyone are talking about.',
                        'trendingSubtitle' => '',
                        'trendingActionLabel' => 'View all products',
                        'trendingActionUrl' => '/shop',
                        'trendingMode' => 'automatic',
                        'trendingProductIds' => [],
                        'flashSaleEyebrow' => 'Up to 40% off',
                        'flashSaleTitle' => "The Essentials\nSale",
                        'flashSaleDescription' => 'Two days only. Our most-loved pieces, marked down across every department.',
                        'flashSaleActionLabel' => 'Shop the sale',
                        'flashSaleActionUrl' => '/shop?sale=true',
                        'flashSaleImage' => '',
                        'flashSaleDurationHours' => 48,
                        'bestSellerEyebrow' => 'Customer favorites',
                        'bestSellerTitle' => 'The pieces that keep selling out.',
                        'bestSellerSubtitle' => '',
                        'bestSellerCategoryIds' => [],
                        'editorialEyebrow' => 'Our philosophy',
                        'editorialTitle' => 'More than just shopping.',
                        'editorialDescription' => 'Thoughtfully selected products. Exceptional quality. Designed for the way you live — and made by people we know by name.',
                        'editorialImage' => '',
                        'editorialImageAlt' => 'A calm minimal living room with a linen sofa and warm daylight',
                        'editorialStat1Value' => '',
                        'editorialStat1Label' => 'Makers',
                        'editorialStat2Value' => '',
                        'editorialStat2Label' => 'Countries',
                        'editorialStat3Value' => '',
                        'editorialStat3Label' => 'Repeat buyers',
                        'editorialActionLabel' => 'Our story',
                        'editorialActionUrl' => '/about',
                        'reviewsEyebrow' => 'Loved by thousands',
                        'reviewsTitle' => 'Reviews that keep us honest.',
                        'reviewsMode' => 'original',
                        'manualReviews' => [],
                        'newsletterEyebrow' => 'Stay in the loop',
                        'newsletterTitle' => 'First access to every drop.',
                        'newsletterDescription' => 'Get first access to new drops, exclusive offers and curated collections. No noise, one email a week.',
                        'newsletterPlaceholder' => 'Enter your email',
                        'newsletterButtonLabel' => 'Subscribe',
                        'socialEyebrow' => 'Follow the journey',
                        'socialTitle' => $storeName,
                        'socialGalleryImages' => [],
                ]),
                'navigation' => Setting::get('navigation', [
                    'marqueeText' => 'Free shipping on orders over {currency}100 • Easy 30-day returns • Use code ATELIER10 for 10% off',
                    'headerMenuItems' => [],
                    'footerDescription' => 'Curated essentials for modern living. Designed in Copenhagen, shipped worldwide with sustainable packaging.',
                    'footerCopyright' => '© {year} {store} All rights reserved.',
                    'footerShopLinks' => [],
                    'footerServiceLinks' => [],
                        'footerShopLinks' => [['label' => 'Shop All', 'type' => 'page', 'target' => 'shop']],
                        'footerServiceLinks' => [['label' => 'My Account', 'type' => 'page', 'target' => 'account']],
                        'footerCompanyLinks' => [['label' => 'Our Story', 'type' => 'page', 'target' => 'about']],
                ]),
                'legal' => [
                    'terms' => Setting::get('terms', ['title' => 'Terms of Service', 'eyebrow' => '', 'intro' => '', 'body' => '<p>Terms of service content will be available soon.</p>']),
                    'privacy' => Setting::get('privacy', ['title' => 'Privacy Policy', 'eyebrow' => '', 'intro' => '', 'body' => '<p>Privacy policy content will be available soon.</p>']),
                    'returns' => Setting::get('returns', ['eyebrow' => 'Returns & Refunds', 'title' => 'Return Policy', 'intro' => 'Learn how to return an eligible order and receive a refund or exchange.', 'body' => '<h2>Return window</h2><p>Eligible items may be returned within 30 days of delivery. Items must be unused and returned in their original condition with tags and packaging.</p><h2>How to start a return</h2><p>Contact our client care team with your order number to arrange a return. We will provide instructions and a prepaid return label for eligible returns.</p><h2>Refunds</h2><p>After the returned item is received and inspected, approved refunds are sent to the original payment method. Processing times may vary by payment provider.</p><h2>Exchanges</h2><p>Contact our client care team to ask about exchanging an eligible item.</p>']),
                ],
                'navigationCategories' => Category::active()->orderBy('sort_order')->orderBy('name')->get(['id', 'name', 'slug', 'parent_id']),
                'seo' => $seo,
                'contact' => Setting::get('contact', [
                    'eyebrow' => 'Client Services',
                    'title' => 'How can we assist you?',
                    'description' => 'Our client care specialists are on hand 7 days a week to answer questions regarding orders, sizing, materials, and styling.',
                    'emailTitle' => 'Email Client Care', 'emailDescription' => 'Average reply time: under 2 hours during studio hours.', 'email' => $general['supportEmail'] ?? '',
                    'phoneTitle' => 'Phone Concierge', 'phoneDescription' => 'Monday-Saturday, 9:00 AM - 6:00 PM EST.', 'phone' => $general['phone'] ?? '',
                    'chatTitle' => 'Live Stylist Chat', 'chatDescription' => 'Instant guidance on garment sizing and curated pairings.', 'chatButtonLabel' => 'Start Live Chat Session →',
                    'messageTitle' => 'Send a Message', 'faqTitle' => 'Frequently Asked Questions', 'faqDescription' => 'Find quick answers to common questions.',
                    'faqs' => [],
                    'metaTitle' => 'Contact ' . $storeName . ' Client Care',
                    'metaDescription' => 'Get help with orders, shipping, returns, sizing and product questions from ' . $storeName . ' Client Care.',
                    'metaKeywords' => 'contact support, customer care, order help, shipping support, product sizing, ' . $storeName,
                ]),
                'about' => Setting::get('about', []),
                'payments' => $publicPayments,
                'checkout' => [
                    'taxRate' => (float) ($shippingSettings['tax']['flatRate'] ?? 8),
                    'taxIncluded' => (bool) ($shippingSettings['tax']['taxIncluded'] ?? false),
                    'freeShippingThresholdEnabled' => $freeShippingThresholdEnabled,
                    'freeShippingThreshold' => $freeShippingThreshold,
                    'shippingRate' => $standardShippingRate,
                    'overnightShippingRate' => $overnightShippingRate,
                    'shippingMethods' => $shippingMethods,
                ],
            ],
            'admin_notifications' => $adminNotifications,
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'phone' => $user->phone,
                    'role' => is_object($user->role) ? [
                        'id' => $user->role->id,
                        'name' => $user->role->name,
                        'slug' => $user->role->slug,
                    ] : null,
                    'is_admin' => $isAdmin,
                ] : null,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'status' => fn () => $request->session()->get('status'),
            ],
        ];
    }
}
