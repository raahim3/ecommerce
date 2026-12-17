<?php

namespace App\Http\Controllers;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\BlogPostView;
use App\Models\Setting;
use App\Services\BlogContentSanitizer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class BlogController extends Controller
{
    public function index(): Response
    {
        $posts = BlogPost::published()
            ->with([
                'category' => fn ($query) => $query->active()->select(['id', 'name', 'slug']),
                'author:id,name',
            ])
            ->select(['id', 'blog_category_id', 'author_id', 'title', 'slug', 'excerpt', 'featured_image', 'featured_image_alt', 'published_at', 'views'])
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->paginate(9)
            ->withQueryString();

        $categories = BlogCategory::active()
            ->withCount(['posts' => fn ($query) => $query->published()])
            ->orderByDesc('posts_count')
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        $storeName = Setting::get('general', [])['storeName'] ?? 'Store';
        $blogPage = $this->blogPageSettings($storeName);
        $title = $blogPage['metaTitle'] ?: ($blogPage['title'].' | '.$storeName);
        $description = $blogPage['metaDescription'] ?: $blogPage['description'];
        $canonicalUrl = $this->canonicalUrl(route('blog.index', [], false));

        return Inertia::render('Blog/index', [
            'posts' => $posts,
            'categories' => $categories,
            'activeCategory' => null,
            'blogPage' => $blogPage,
        ])->withViewData($this->seoViewData(
            title: $title,
            description: $description,
            keywords: $blogPage['metaKeywords'] ?: null,
            canonicalUrl: $canonicalUrl,
            ogType: 'website',
        ));
    }

    public function category(string $slug): Response
    {
        $category = BlogCategory::active()
            ->where('slug', $slug)
            ->firstOrFail();

        $posts = BlogPost::published()
            ->where('blog_category_id', $category->id)
            ->with([
                'category' => fn ($query) => $query->active()->select(['id', 'name', 'slug']),
                'author:id,name',
            ])
            ->select(['id', 'blog_category_id', 'author_id', 'title', 'slug', 'excerpt', 'featured_image', 'featured_image_alt', 'published_at', 'views'])
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->paginate(9)
            ->withQueryString();

        $categories = BlogCategory::active()
            ->withCount(['posts' => fn ($query) => $query->published()])
            ->orderByDesc('posts_count')
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        $storeName = Setting::get('general', [])['storeName'] ?? 'Store';
        $blogPage = $this->blogPageSettings($storeName);
        $title = $category->seo_title ?: ($category->name.' | Journal | '.$storeName);
        $description = $category->seo_description ?: ($category->description ?: 'Explore '.$category->name.' stories from '.$storeName.'.');
        $canonicalUrl = $this->canonicalUrl(route('blog.category', ['slug' => $category->slug], false));

        return Inertia::render('Blog/index', [
            'posts' => $posts,
            'categories' => $categories,
            'activeCategory' => $category,
            'blogPage' => $blogPage,
        ])->withViewData($this->seoViewData(
            title: $title,
            description: $description,
            keywords: $category->seo_keywords,
            canonicalUrl: $canonicalUrl,
            ogType: 'website',
        ));
    }

    public function show(Request $request, string $slug): Response
    {
        $post = BlogPost::published()
            ->where('slug', $slug)
            ->with([
                'category' => fn ($query) => $query->active()->select(['id', 'name', 'slug']),
                'author:id,name',
            ])
            ->firstOrFail();
        $post->body = BlogContentSanitizer::sanitize($post->body);

        if (! $request->user()?->isAdmin()) {
            $viewedAt = now();
            DB::transaction(function () use ($post, $viewedAt) {
                $post->increment('views');
                BlogPostView::create([
                    'blog_post_id' => $post->id,
                    'viewed_at' => $viewedAt,
                ]);
            });
        }

        $relatedPosts = BlogPost::published()
            ->where('id', '!=', $post->id)
            ->when($post->blog_category_id, fn ($query) => $query->where('blog_category_id', $post->blog_category_id))
            ->with([
                'category' => fn ($query) => $query->active()->select(['id', 'name', 'slug']),
                'author:id,name',
            ])
            ->select(['id', 'blog_category_id', 'author_id', 'title', 'slug', 'excerpt', 'featured_image', 'featured_image_alt', 'published_at', 'views'])
            ->orderByDesc('published_at')
            ->take(3)
            ->get();

        $general = Setting::get('general', []);
        $storeName = $general['storeName'] ?? 'Store';
        $canonicalUrl = $post->canonical_url ?: $this->canonicalUrl(route('blog.show', ['slug' => $post->slug], false));
        $metaTitle = $post->seo_title ?: ($post->title.' | '.$storeName);
        $plainBody = trim(html_entity_decode(strip_tags($post->body), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
        $metaDescription = $post->seo_description ?: ($post->excerpt ?: str($plainBody)->squish()->limit(160, ''));
        $image = $post->og_image ?: $post->featured_image ?: (($general['logoDark'] ?? null) ?: ($general['logoLight'] ?? null) ?: asset('build/assets/hero.jpg'));
        $imageUrl = $this->absoluteUrl($image);
        $authorName = $post->author?->name ?: $storeName;
        $schema = [
            '@context' => 'https://schema.org',
            '@type' => 'BlogPosting',
            'headline' => $post->title,
            'description' => $metaDescription,
            'datePublished' => $post->published_at?->toAtomString(),
            'dateModified' => $post->updated_at?->toAtomString(),
            'author' => ['@type' => 'Person', 'name' => $authorName],
            'publisher' => [
                '@type' => 'Organization',
                'name' => $storeName,
                ...(! empty($general['logoLight']) ? [
                    'logo' => ['@type' => 'ImageObject', 'url' => $this->absoluteUrl($general['logoLight'])],
                ] : []),
            ],
            'mainEntityOfPage' => ['@type' => 'WebPage', '@id' => $canonicalUrl],
            'url' => $canonicalUrl,
        ];
        if ($imageUrl) {
            $schema['image'] = [$imageUrl];
        }

        return Inertia::render('Blog/detail', [
            'post' => $post,
            'relatedPosts' => $relatedPosts,
            'breadcrumb' => [
                ['name' => 'Journal', 'url' => route('blog.index')],
                ...($post->category ? [[
                    'name' => $post->category->name,
                    'url' => route('blog.category', ['slug' => $post->category->slug]),
                ]] : []),
                ['name' => $post->title, 'url' => $canonicalUrl],
            ],
        ])->withViewData([
            ...$this->seoViewData(
                title: $metaTitle,
                description: $metaDescription,
                keywords: $post->seo_keywords,
                canonicalUrl: $canonicalUrl,
                ogType: 'article',
                ogImage: $imageUrl,
            ),
            'jsonLd' => [
                $schema,
                $this->breadcrumbSchema($post, $canonicalUrl),
            ],
            'articlePublishedTime' => $post->published_at?->toAtomString(),
            'articleModifiedTime' => $post->updated_at?->toAtomString(),
            'articleAuthor' => $authorName,
            'articleSection' => $post->category?->name,
        ]);
    }

    private function seoViewData(
        string $title,
        string $description,
        string $canonicalUrl,
        string $ogType,
        ?string $keywords = null,
        ?string $ogImage = null,
    ): array {
        $general = Setting::get('general', []);
        $storeName = $general['storeName'] ?? 'Store';
        $imageUrl = $ogImage ?: $this->absoluteUrl(($general['logoDark'] ?? null) ?: ($general['logoLight'] ?? null) ?: asset('build/assets/hero.jpg'));

        return [
            'metaTitle' => $title,
            'metaDescription' => $description,
            'metaKeywords' => $keywords,
            'metaRobots' => 'index,follow',
            'canonicalUrl' => $canonicalUrl,
            'ogType' => $ogType,
            'ogTitle' => $title,
            'ogDescription' => $description,
            'ogImage' => $imageUrl,
            'ogUrl' => $canonicalUrl,
            'ogSiteName' => $storeName,
            'twitterCard' => 'summary_large_image',
            'twitterTitle' => $title,
            'twitterDescription' => $description,
            'twitterImage' => $imageUrl,
        ];
    }

    private function blogPageSettings(string $storeName): array
    {
        return array_merge([
            'eyebrow' => 'A considered point of view',
            'title' => 'The Journal',
            'description' => 'Thoughtful guides, quiet discoveries, and the stories behind the things we choose to live with.',
            'supportingText' => 'A little inspiration, whenever you need it.',
            'metaTitle' => 'Journal | '.$storeName,
            'metaDescription' => 'Ideas, guides, and stories from '.$storeName.'.',
            'metaKeywords' => '',
        ], Setting::get('blog', []));
    }

    private function breadcrumbSchema(BlogPost $post, string $canonicalUrl): array
    {
        $items = [
            ['name' => 'Home', 'item' => route('home')],
            ['name' => 'Journal', 'item' => route('blog.index')],
        ];
        if ($post->category) {
            $items[] = [
                'name' => $post->category->name,
                'item' => route('blog.category', ['slug' => $post->category->slug]),
            ];
        }
        $items[] = ['name' => $post->title, 'item' => $canonicalUrl];

        return [
            '@context' => 'https://schema.org',
            '@type' => 'BreadcrumbList',
            'itemListElement' => collect($items)->values()->map(fn ($item, $index) => [
                '@type' => 'ListItem',
                'position' => $index + 1,
                'name' => $item['name'],
                'item' => $item['item'],
            ])->all(),
        ];
    }

    private function canonicalUrl(string $path): string
    {
        $page = max(1, (int) request()->query('page', 1));

        return rtrim(request()->root(), '/').$path.($page > 1 ? '?page='.$page : '');
    }

    private function absoluteUrl(?string $image): ?string
    {
        if (empty($image)) {
            return null;
        }
        if (filter_var($image, FILTER_VALIDATE_URL)) {
            return $image;
        }
        if (str_starts_with($image, '//')) {
            return 'https:'.$image;
        }

        return str_starts_with($image, '/')
            ? rtrim(request()->root(), '/').$image
            : url($image);
    }
}
