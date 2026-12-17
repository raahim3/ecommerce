<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Services\BlogContentSanitizer;
use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class BlogPostController extends Controller
{
    public function index(Request $request): Response
    {
        $posts = BlogPost::query()
            ->with(['category:id,name,slug', 'author:id,name'])
            ->when($request->filled('search'), fn ($query) => $query->where('title', 'like', '%'.$request->input('search').'%'))
            ->when($request->input('status') === 'draft', fn ($query) => $query->where('status', 'draft'))
            ->when($request->input('status') === 'published', fn ($query) => $query->where('status', 'published')->where(fn ($visible) => $visible->whereNull('published_at')->orWhere('published_at', '<=', now())))
            ->when($request->input('status') === 'scheduled', fn ($query) => $query->where('status', 'published')->where('published_at', '>', now()))
            ->orderByDesc('published_at')
            ->orderByDesc('updated_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Admin/blog-posts', [
            'posts' => $posts,
            'totalViews' => (int) BlogPost::sum('views'),
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/blog-post-form', [
            'post' => null,
            'categories' => BlogCategory::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function edit(int $id): Response
    {
        return Inertia::render('Admin/blog-post-form', [
            'post' => BlogPost::with('category:id,name')->findOrFail($id),
            'categories' => BlogCategory::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validatePost($request);
        $post = BlogPost::create($this->postAttributes($validated, $request));

        return response()->json(['success' => true, 'post' => $post], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $post = BlogPost::findOrFail($id);
        $validated = $this->validatePost($request, $post);
        $post->update($this->postAttributes($validated, $request, $post));

        return response()->json(['success' => true, 'post' => $post->fresh()]);
    }

    public function destroy(int $id): JsonResponse
    {
        BlogPost::findOrFail($id)->delete();

        return response()->json(['success' => true]);
    }

    private function validatePost(Request $request, ?BlogPost $post = null): array
    {
        $validated = $request->validate([
            'blog_category_id' => ['nullable', 'integer', 'exists:blog_categories,id'],
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'alpha_dash', Rule::unique('blog_posts', 'slug')->ignore($post?->id)],
            'excerpt' => ['nullable', 'string', 'max:1000'],
            'body' => ['required', 'string', 'max:200000'],
            'featured_image' => ['nullable', 'string', 'max:2048', $this->safeImageUrl()],
            'featured_image_alt' => ['nullable', 'string', 'max:255'],
            'status' => ['required', Rule::in(BlogPost::STATUSES)],
            'published_at' => ['nullable', 'date'],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string', 'max:320'],
            'seo_keywords' => ['nullable', 'string', 'max:1000'],
            'canonical_url' => ['nullable', 'url', 'max:2048', $this->httpUrl()],
            'og_image' => ['nullable', 'string', 'max:2048', $this->safeImageUrl()],
        ]);

        $validated['body'] = BlogContentSanitizer::sanitize($validated['body']);
        if (trim(strip_tags($validated['body'])) === '') {
            throw ValidationException::withMessages([
                'body' => 'Add readable text to the article before saving.',
            ]);
        }

        return $validated;
    }

    private function postAttributes(array $validated, Request $request, ?BlogPost $post = null): array
    {
        $status = $validated['status'];
        $publishedAt = $status === 'published'
            ? (array_key_exists('published_at', $validated)
                ? ($validated['published_at'] ?? now())
                : ($post?->published_at ?? now()))
            : null;

        return [
            ...$validated,
            'blog_category_id' => $validated['blog_category_id'] ?? null,
            'author_id' => $post?->author_id ?? $request->user()->id,
            'published_at' => $publishedAt,
        ];
    }

    private function safeImageUrl(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail): void {
            if ($value === null || $value === '') {
                return;
            }

            $isRootRelative = str_starts_with($value, '/') && ! str_starts_with($value, '//');
            $scheme = parse_url($value, PHP_URL_SCHEME);
            $isHttpUrl = filter_var($value, FILTER_VALIDATE_URL) && in_array(strtolower((string) $scheme), ['http', 'https'], true);

            if (! $isRootRelative && ! $isHttpUrl) {
                $fail('The '.$attribute.' must be a root-relative or HTTP(S) image URL.');
            }
        };
    }

    private function httpUrl(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail): void {
            if ($value !== null && $value !== '' && ! in_array(strtolower((string) parse_url($value, PHP_URL_SCHEME)), ['http', 'https'], true)) {
                $fail('The '.$attribute.' must use HTTP or HTTPS.');
            }
        };
    }
}
