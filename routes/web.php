<?php

use Illuminate\Support\Facades\Route;

Route::get('/firebase-messaging-sw.js', function () {
    $config = json_encode([
        'apiKey' => env('FIREBASE_WEB_API_KEY', ''),
        'authDomain' => env('FIREBASE_WEB_AUTH_DOMAIN', ''),
        'projectId' => env('FIREBASE_PROJECT_ID', ''),
        'storageBucket' => env('FIREBASE_WEB_STORAGE_BUCKET', ''),
        'messagingSenderId' => env('FIREBASE_WEB_MESSAGING_SENDER_ID', ''),
        'appId' => env('FIREBASE_WEB_APP_ID', ''),
    ]);

    return response(sprintf(<<<'JS'
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

firebase.initializeApp(%s);
const messaging = firebase.messaging();

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    event.waitUntil(clients.openWindow(event.notification.data?.link || '/admin'));
});
JS, $config))->header('Content-Type', 'application/javascript');
});
use Inertia\Inertia;

use App\Http\Controllers\Auth\ForgotPasswordController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\LogoutController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\Auth\ResetPasswordController;
use App\Http\Controllers\Auth\GoogleAuthController;

Route::middleware('guest')->group(function () {
    Route::get('/login', [LoginController::class, 'create'])->name('login');
    Route::post('/login', [LoginController::class, 'store'])->middleware('throttle:login')->name('login.store');
    Route::get('/auth/google/redirect', [GoogleAuthController::class, 'redirect'])->middleware('throttle:login')->name('auth.google.redirect');
    Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback'])->name('auth.google.callback');

    Route::get('/register', [RegisterController::class, 'create'])->name('register');
    Route::post('/register', [RegisterController::class, 'store'])->name('register.store');

    Route::get('/forgot-password', [ForgotPasswordController::class, 'create'])->name('password.request');
    Route::post('/forgot-password', [ForgotPasswordController::class, 'store'])->middleware('throttle:password-reset')->name('password.email');

    Route::get('/reset-password/{token}', [ResetPasswordController::class, 'create'])->name('password.reset');
    Route::post('/reset-password', [ResetPasswordController::class, 'store'])->name('password.update');
});

Route::post('/logout', [LogoutController::class, 'destroy'])->middleware('auth')->name('logout');

use App\Http\Controllers\HomeController;
use App\Http\Controllers\ShopController;
use App\Http\Controllers\BlogController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\OrderReviewController;
use App\Http\Controllers\CouponController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\WishlistController;
use App\Http\Controllers\NewsletterController;

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/blog', [BlogController::class, 'index'])->name('blog.index');
Route::get('/blog/category/{slug}', [BlogController::class, 'category'])->name('blog.category');
Route::get('/blog/{slug}', [BlogController::class, 'show'])->name('blog.show');
Route::get('/shop', [ShopController::class, 'index'])->name('shop');
Route::get('/api/products/{slug}/reviews', [ProductController::class, 'reviews'])->name('products.reviews');
Route::post('/api/products/{slug}/reviews', [ProductController::class, 'submitReview'])->middleware(['auth', 'throttle:uploads'])->name('products.reviews.store');
Route::get('/product/{slug}', [ProductController::class, 'show'])->name('product-detail');
Route::get('/order-review/{token}', [OrderReviewController::class, 'show'])->name('order-review.show');
Route::post('/order-review/{token}/reviews', [OrderReviewController::class, 'store'])
    ->middleware('throttle:uploads')
    ->name('order-review.reviews.store');

Route::get('/wishlist', [WishlistController::class, 'index'])->name('wishlist');
Route::post('/api/wishlist/toggle', [WishlistController::class, 'toggle']);
Route::post('/api/newsletter/subscribe', [NewsletterController::class, 'subscribe'])->name('newsletter.subscribe');
Route::get('/api/wishlist/ids', [WishlistController::class, 'getWishlistIds']);

// Cart Endpoints
Route::get('/api/cart', [CartController::class, 'index']);
Route::post('/api/cart/add', [CartController::class, 'add']);
Route::patch('/api/cart/update', [CartController::class, 'update']);
Route::delete('/api/cart/remove/{id}', [CartController::class, 'remove']);
Route::post('/api/cart/sync', [CartController::class, 'sync']);
Route::delete('/api/cart/clear', [CartController::class, 'clear']);

// Coupon Validation Endpoint
Route::post('/api/coupons/validate', [CouponController::class, 'validateCoupon']);

use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\AddressController;

Route::get('/checkout', [CheckoutController::class, 'create'])->name('checkout');
Route::post('/api/checkout', [CheckoutController::class, 'store'])->middleware('throttle:checkout');
Route::post('/api/checkout/upload-receipt', [CheckoutController::class, 'uploadReceipt'])->middleware('throttle:uploads');

// Address Endpoints
Route::get('/api/addresses', [AddressController::class, 'index'])->middleware('auth');
Route::post('/api/addresses', [AddressController::class, 'store'])->middleware('auth');
Route::post('/api/addresses/{id}/default', [AddressController::class, 'setDefault'])->middleware('auth');
Route::delete('/api/addresses/{id}', [AddressController::class, 'destroy'])->middleware('auth');

// Location Endpoints
Route::get('/api/countries', [\App\Http\Controllers\LocationController::class, 'getCountries']);
Route::get('/api/countries/{country}/states', [\App\Http\Controllers\LocationController::class, 'getStates']);
Route::get('/api/states/{state}/cities', [\App\Http\Controllers\LocationController::class, 'getCities']);

use App\Http\Controllers\PaymentController;
use App\Http\Controllers\OrderTrackingController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\AccountController;
use App\Http\Controllers\ContactController;

// Phase 4: Payment
Route::post('/api/payment/intent', [PaymentController::class, 'createPaymentIntent'])->middleware('throttle:payment');
Route::post('/api/payment/confirm', [PaymentController::class, 'confirmPayment'])->middleware('throttle:payment');
Route::post('/api/payment/paypal/create-order', [PaymentController::class, 'createPayPalOrder'])->middleware('throttle:payment');
Route::post('/api/payment/paypal/capture-order', [PaymentController::class, 'capturePayPalOrder'])->middleware('throttle:payment');
Route::post('/api/webhooks/stripe', [PaymentController::class, 'handleStripeWebhook']);

// Phase 5: Customer Portal
Route::get('/order-tracking', [OrderTrackingController::class, 'index'])->name('order-tracking');
Route::get('/api/orders/track', [OrderTrackingController::class, 'search'])->middleware('throttle:tracking');
Route::get('/invoices/{orderNumber}', [InvoiceController::class, 'show'])->name('invoices.show');
Route::get('/account', [AccountController::class, 'index'])->middleware('auth')->name('account');
Route::post('/api/account/profile', [AccountController::class, 'updateProfile'])->middleware('auth');
Route::post('/api/account/password', [AccountController::class, 'updatePassword'])->middleware('auth');
Route::post('/api/contact/submit', [ContactController::class, 'submit'])->name('contact.submit');

Route::get('/about', function () {
    $general = \App\Models\Setting::get('general', []);
    $storeName = !empty($general['storeName']) ? $general['storeName'] : 'Store';
    $canonicalUrl = route('about');
    $pageContent = \App\Models\Setting::get('about', []);

    return Inertia::render('About', ['pageContent' => $pageContent])
        ->withViewData([
            'metaTitle' => $pageContent['metaTitle'] ?? ('Our Story | ' . $storeName),
            'metaDescription' => $pageContent['metaDescription'] ?? ('Discover ' . $storeName . '\'s approach to considered design, enduring materials and responsible craftsmanship.'),
            'metaRobots' => 'index,follow',
            'canonicalUrl' => $canonicalUrl,
            'ogType' => 'website',
            'ogTitle' => $pageContent['metaTitle'] ?? ('Our Story | ' . $storeName),
            'ogDescription' => $pageContent['metaDescription'] ?? ('Discover ' . $storeName . '\'s approach to considered design, enduring materials and responsible craftsmanship.'),
            'ogImage' => $general['logoDark'] ?: ($general['logoLight'] ?: asset('build/assets/hero.jpg')),
            'ogUrl' => $canonicalUrl,
            'ogSiteName' => $storeName,
            'twitterCard' => 'summary_large_image',
            'twitterTitle' => $pageContent['metaTitle'] ?? ('Our Story | ' . $storeName),
            'twitterDescription' => $pageContent['metaDescription'] ?? ('Discover ' . $storeName . '\'s approach to considered design, enduring materials and responsible craftsmanship.'),
        ]);
})->name('about');

Route::get('/terms-of-service', function () {
    $general = \App\Models\Setting::get('general', []);
    $storeName = !empty($general['storeName']) ? $general['storeName'] : 'Store';
    $canonicalUrl = route('terms');
    return Inertia::render('LegalPage', ['page' => 'terms'])
        ->withViewData([
            'metaTitle' => 'Terms of Service | ' . $storeName,
            'metaDescription' => 'Read our terms of service and conditions of use.',
            'metaRobots' => 'index,nofollow',
            'canonicalUrl' => $canonicalUrl,
            'ogType' => 'website',
            'ogTitle' => 'Terms of Service | ' . $storeName,
            'ogDescription' => 'Read our terms of service and conditions of use.',
            'ogImage' => $general['logoDark'] ?: ($general['logoLight'] ?: asset('build/assets/hero.jpg')),
            'ogUrl' => $canonicalUrl,
            'ogSiteName' => $storeName,
            'twitterCard' => 'summary',
            'twitterTitle' => 'Terms of Service | ' . $storeName,
            'twitterDescription' => 'Read our terms of service and conditions of use.',
        ]);
})->name('terms');

Route::get('/privacy-policy', function () {
    $general = \App\Models\Setting::get('general', []);
    $storeName = !empty($general['storeName']) ? $general['storeName'] : 'Store';
    $canonicalUrl = route('privacy');
    return Inertia::render('LegalPage', ['page' => 'privacy'])
        ->withViewData([
            'metaTitle' => 'Privacy Policy | ' . $storeName,
            'metaDescription' => 'Read our privacy policy and learn how we protect your data.',
            'metaRobots' => 'index,nofollow',
            'canonicalUrl' => $canonicalUrl,
            'ogType' => 'website',
            'ogTitle' => 'Privacy Policy | ' . $storeName,
            'ogDescription' => 'Read our privacy policy and learn how we protect your data.',
            'ogImage' => $general['logoDark'] ?: ($general['logoLight'] ?: asset('build/assets/hero.jpg')),
            'ogUrl' => $canonicalUrl,
            'ogSiteName' => $storeName,
            'twitterCard' => 'summary',
            'twitterTitle' => 'Privacy Policy | ' . $storeName,
            'twitterDescription' => 'Read our privacy policy and learn how we protect your data.',
        ]);
})->name('privacy');

Route::get('/return-policy', function () {
    $general = \App\Models\Setting::get('general', []);
    $storeName = !empty($general['storeName']) ? $general['storeName'] : 'Store';
    $canonicalUrl = route('returns');
    $metaTitle = 'Return Policy | ' . $storeName;
    $metaDescription = 'Read the return, refund, and exchange policy for ' . $storeName . '.';

    return Inertia::render('LegalPage', ['page' => 'returns'])
        ->withViewData([
            'metaTitle' => $metaTitle,
            'metaDescription' => $metaDescription,
            'metaRobots' => 'index,nofollow',
            'canonicalUrl' => $canonicalUrl,
            'ogType' => 'website',
            'ogTitle' => $metaTitle,
            'ogDescription' => $metaDescription,
            'ogImage' => $general['logoDark'] ?: ($general['logoLight'] ?: asset('build/assets/hero.jpg')),
            'ogUrl' => $canonicalUrl,
            'ogSiteName' => $storeName,
            'twitterCard' => 'summary',
            'twitterTitle' => $metaTitle,
            'twitterDescription' => $metaDescription,
        ]);
})->name('returns');

Route::get('/contact', function () {
    $general = \App\Models\Setting::get('general', []);
    $contact = \App\Models\Setting::get('contact', []);
    $storeName = !empty($general['storeName']) ? $general['storeName'] : 'Store';
    $canonicalUrl = route('contact');
    $metaTitle = $contact['metaTitle'] ?? 'Contact ' . $storeName . ' Client Care';
    $metaDescription = $contact['metaDescription'] ?? 'Get help with orders, shipping, returns, sizing and product questions from ' . $storeName . ' Client Care.';
    $metaKeywords = $contact['metaKeywords'] ?? null;

    return Inertia::render('Contact')
        ->withViewData([
            'metaTitle' => $metaTitle,
            'metaDescription' => $metaDescription,
            'metaRobots' => 'index,follow',
            'metaKeywords' => $metaKeywords,
            'canonicalUrl' => $canonicalUrl,
            'ogType' => 'website',
            'ogTitle' => $metaTitle,
            'ogDescription' => $metaDescription,
            'ogImage' => $general['logoDark'] ?: ($general['logoLight'] ?: asset('build/assets/hero.jpg')),
            'ogUrl' => $canonicalUrl,
            'ogSiteName' => $storeName,
            'twitterCard' => 'summary_large_image',
            'twitterTitle' => $metaTitle,
            'twitterDescription' => $metaDescription,
        ]);
})->name('contact');

Route::get('/robots.txt', function () {
    $seo = \App\Models\Setting::get('seo', []);
    $content = $seo['robotsTxt'] ?? "User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: /sitemap.xml";

    return response($content, 200)->header('Content-Type', 'text/plain; charset=UTF-8');
})->name('robots');

Route::get('/sitemap.xml', function () {
    $urls = collect([
        ['loc' => url('/'), 'changefreq' => 'weekly', 'priority' => '1.0'],
        ['loc' => route('blog.index'), 'changefreq' => 'daily', 'priority' => '0.8'],
        ['loc' => url('/shop'), 'changefreq' => 'daily', 'priority' => '0.9'],
        ['loc' => url('/about'), 'changefreq' => 'monthly', 'priority' => '0.5'],
        ['loc' => url('/contact'), 'changefreq' => 'monthly', 'priority' => '0.4'],
        ['loc' => url('/terms-of-service'), 'changefreq' => 'monthly', 'priority' => '0.3'],
        ['loc' => url('/privacy-policy'), 'changefreq' => 'monthly', 'priority' => '0.3'],
        ['loc' => url('/return-policy'), 'changefreq' => 'monthly', 'priority' => '0.3']
    ])->concat(
        \App\Models\BlogCategory::active()
            ->whereHas('posts', fn ($query) => $query->published())
            ->get(['slug', 'updated_at'])
            ->map(fn ($category) => [
                'loc' => route('blog.category', ['slug' => $category->slug]),
                'lastmod' => optional($category->updated_at)->toAtomString(),
                'changefreq' => 'weekly',
                'priority' => '0.6',
            ])
    )->concat(
        \App\Models\BlogPost::published()->get(['slug', 'updated_at'])->map(fn ($post) => [
            'loc' => route('blog.show', ['slug' => $post->slug]),
            'lastmod' => optional($post->updated_at)->toAtomString(),
            'changefreq' => 'monthly',
            'priority' => '0.7',
        ])
    )->concat(
        \App\Models\Product::active()->get(['slug', 'updated_at'])->map(fn ($product) => [
            'loc' => url('/product/' . $product->slug),
            'lastmod' => optional($product->updated_at)->toAtomString(),
            'changefreq' => 'weekly',
            'priority' => '0.8',
        ])
    );

    return response()->view('sitemap', ['urls' => $urls])->header('Content-Type', 'application/xml');
})->name('sitemap');
