<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BlogCategory;
use App\Models\BlogPost;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class BlogAnalyticsController extends Controller
{
    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'period' => ['nullable', 'integer', 'in:7,30,90'],
        ]);
        $period = (int) ($validated['period'] ?? 30);
        $end = now()->endOfDay();
        $start = now()->subDays($period - 1)->startOfDay();

        $dailyViews = DB::table('blog_post_views')
            ->whereBetween('viewed_at', [$start, $end])
            ->selectRaw('DATE(viewed_at) as day, COUNT(*) as views')
            ->groupBy('day')
            ->orderBy('day')
            ->pluck('views', 'day');

        $trend = collect(range(0, $period - 1))
            ->map(function (int $offset) use ($start, $dailyViews) {
                $day = $start->copy()->addDays($offset);

                return [
                    'date' => $day->toDateString(),
                    'label' => $day->format($offset === 0 || $day->day === 1 ? 'M j' : 'j'),
                    'views' => (int) ($dailyViews[$day->toDateString()] ?? 0),
                ];
            });

        $topPosts = BlogPost::query()
            ->with('category:id,name,slug')
            ->orderByDesc('views')
            ->orderByDesc('published_at')
            ->take(8)
            ->get(['id', 'blog_category_id', 'title', 'slug', 'status', 'views']);

        $topCategories = BlogCategory::query()
            ->join('blog_posts', 'blog_posts.blog_category_id', '=', 'blog_categories.id')
            ->select('blog_categories.id', 'blog_categories.name', DB::raw('SUM(blog_posts.views) as views'))
            ->groupBy('blog_categories.id', 'blog_categories.name')
            ->orderByDesc('views')
            ->take(8)
            ->get()
            ->map(fn ($category) => [
                'id' => $category->id,
                'name' => $category->name,
                'views' => (int) $category->views,
            ]);

        return Inertia::render('Admin/blog-analytics', [
            'period' => $period,
            'metrics' => [
                'totalViews' => (int) DB::table('blog_post_views')->count(),
                'periodViews' => (int) DB::table('blog_post_views')->whereBetween('viewed_at', [$start, $end])->count(),
                'publishedPosts' => BlogPost::published()->count(),
                'draftPosts' => BlogPost::where('status', 'draft')->count(),
                'scheduledPosts' => BlogPost::where('status', 'published')->where('published_at', '>', now())->count(),
            ],
            'trend' => $trend,
            'topPosts' => $topPosts,
            'topCategories' => $topCategories,
        ]);
    }
}
