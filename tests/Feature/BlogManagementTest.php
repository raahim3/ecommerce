<?php

namespace Tests\Feature;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\BlogPostView;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\BlogDemoContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BlogManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_blog_index_is_server_paginated_and_excludes_unpublished_posts(): void
    {
        $category = BlogCategory::create(['name' => 'Guides', 'slug' => 'guides', 'is_active' => true]);
        foreach (range(1, 10) as $number) {
            $this->createPost([
                'title' => 'Story '.$number,
                'slug' => 'story-'.$number,
                'blog_category_id' => $category->id,
                'published_at' => now()->subDays($number),
            ]);
        }
        $this->createPost(['title' => 'Private draft', 'slug' => 'private-draft', 'status' => 'draft']);

        $this->get(route('blog.index', ['page' => 2]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Blog/index')
                ->where('posts.current_page', 2)
                ->where('posts.per_page', 9)
                ->has('posts.data', 1)
                ->where('posts.data.0.title', 'Story 10')
                ->where('categories.0.slug', 'guides')
            );
    }

    public function test_blog_page_settings_are_editable_and_categories_are_ordered_by_published_post_count(): void
    {
        $admin = $this->createAdmin();
        $this->actingAs($admin)->postJson(route('admin.settings.save'), [
            'group' => 'blog',
            'data' => [
                'eyebrow' => 'Stories & ideas',
                'title' => 'From our studio',
                'description' => 'News and helpful articles from our team.',
                'supportingText' => 'Read something new.',
                'metaTitle' => 'Studio Journal | Example',
                'metaDescription' => 'Original articles from the Example studio.',
                'metaKeywords' => 'studio, journal',
            ],
        ])->assertOk()->assertJsonPath('success', true);

        $popular = BlogCategory::create(['name' => 'Popular', 'slug' => 'popular', 'is_active' => true]);
        $alpha = BlogCategory::create(['name' => 'Alpha', 'slug' => 'alpha', 'is_active' => true]);
        $empty = BlogCategory::create(['name' => 'Empty', 'slug' => 'empty', 'is_active' => true]);
        $this->createPost(['title' => 'Popular story one', 'slug' => 'popular-one', 'blog_category_id' => $popular->id]);
        $this->createPost(['title' => 'Popular story two', 'slug' => 'popular-two', 'blog_category_id' => $popular->id]);
        $this->createPost(['title' => 'Alpha story', 'slug' => 'alpha-one', 'blog_category_id' => $alpha->id]);
        $this->createPost(['title' => 'Alpha draft', 'slug' => 'alpha-draft', 'blog_category_id' => $alpha->id, 'status' => 'draft']);

        $this->get(route('blog.index'))
            ->assertOk()
            ->assertSee('<title>Studio Journal | Example</title>', false)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Blog/index')
                ->where('blogPage.eyebrow', 'Stories & ideas')
                ->where('blogPage.title', 'From our studio')
                ->where('blogPage.description', 'News and helpful articles from our team.')
                ->where('categories.0.slug', 'popular')
                ->where('categories.0.posts_count', 2)
                ->where('categories.1.slug', 'alpha')
                ->where('categories.1.posts_count', 1)
                ->where('categories.2.slug', 'empty')
                ->where('categories.2.posts_count', 0)
            );
    }

    public function test_category_page_only_lists_its_published_posts(): void
    {
        $guides = BlogCategory::create(['name' => 'Guides', 'slug' => 'guides', 'is_active' => true]);
        $news = BlogCategory::create(['name' => 'News', 'slug' => 'news', 'is_active' => true]);
        $this->createPost(['title' => 'Guide story', 'slug' => 'guide-story', 'blog_category_id' => $guides->id]);
        $this->createPost(['title' => 'News story', 'slug' => 'news-story', 'blog_category_id' => $news->id]);

        $this->get(route('blog.category', ['slug' => 'guides']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Blog/index')
                ->where('activeCategory.slug', 'guides')
                ->has('posts.data', 1)
                ->where('posts.data.0.title', 'Guide story')
            );
    }

    public function test_homepage_includes_recent_published_stories_only(): void
    {
        $this->createPost(['title' => 'Recent story', 'slug' => 'recent-story']);
        $this->createPost(['title' => 'Unpublished story', 'slug' => 'unpublished-story', 'status' => 'draft']);

        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home')
                ->has('latestBlogPosts', 1)
                ->where('latestBlogPosts.0.title', 'Recent story')
            );
    }

    public function test_published_detail_records_views_and_omits_unsafe_article_markup(): void
    {
        $admin = $this->createAdmin();
        $category = BlogCategory::create(['name' => 'Guides', 'slug' => 'guides', 'is_active' => true]);
        $response = $this->actingAs($admin)->postJson(route('admin.blog.posts.store'), [
            'blog_category_id' => $category->id,
            'title' => 'A useful guide',
            'slug' => 'a-useful-guide',
            'excerpt' => 'A short useful summary.',
            'body' => '<h2 onclick="alert(1)">A safe heading</h2><script>alert(1)</script><p>Useful text <a href="javascript:alert(1)">link</a></p>',
            'status' => 'published',
            'seo_title' => 'A useful guide | Example',
            'seo_description' => 'A unique search result summary.',
        ])->assertCreated()->assertJsonPath('success', true);

        $post = BlogPost::findOrFail($response->json('post.id'));
        $this->assertStringNotContainsString('onclick', $post->body);
        $this->assertStringNotContainsString('<script', $post->body);
        $this->assertStringNotContainsString('javascript:', $post->body);
        $this->assertStringContainsString('A safe heading', $post->body);

        $this->actingAs(User::factory()->create())
            ->get(route('blog.show', ['slug' => $post->slug]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Blog/detail')
                ->where('post.title', 'A useful guide')
                ->where('post.body', $post->body)
            )
            ->assertSee('<title>A useful guide | Example</title>', false)
            ->assertSee('article:published_time', false)
            ->assertSee('"@type":"BlogPosting"', false);

        $this->assertSame(1, $post->fresh()->views);
        $this->assertDatabaseCount('blog_post_views', 1);
    }

    public function test_drafts_and_future_articles_are_not_public(): void
    {
        $draft = $this->createPost(['title' => 'Draft', 'slug' => 'draft', 'status' => 'draft']);
        $scheduled = $this->createPost([
            'title' => 'Future story',
            'slug' => 'future-story',
            'published_at' => now()->addDay(),
        ]);

        $this->get(route('blog.show', ['slug' => $draft->slug]))->assertNotFound();
        $this->get(route('blog.show', ['slug' => $scheduled->slug]))->assertNotFound();
        $this->assertDatabaseCount('blog_post_views', 0);
    }

    public function test_clearing_a_scheduled_publish_time_publishes_the_article_now(): void
    {
        $admin = $this->createAdmin();
        $post = $this->createPost([
            'title' => 'Scheduled story',
            'slug' => 'scheduled-story',
            'published_at' => now()->addDay(),
        ]);

        $this->actingAs($admin)
            ->patchJson(route('admin.blog.posts.update', ['id' => $post->id]), [
                'title' => $post->title,
                'slug' => $post->slug,
                'body' => $post->body,
                'status' => 'published',
                'published_at' => null,
            ])
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertLessThanOrEqual(now()->addMinute()->timestamp, $post->fresh()->published_at->timestamp);
        $this->get(route('blog.show', ['slug' => $post->slug]))->assertOk();
    }

    public function test_blog_analytics_uses_view_events_and_requires_an_admin(): void
    {
        $post = $this->createPost(['title' => 'Popular story', 'slug' => 'popular-story']);
        BlogPostView::create(['blog_post_id' => $post->id, 'viewed_at' => now()->subDays(2)]);
        BlogPostView::create(['blog_post_id' => $post->id, 'viewed_at' => now()->subDays(1)]);

        $this->get(route('admin.blog.analytics'))->assertRedirect(route('login'));

        $this->actingAs($this->createAdmin())
            ->get(route('admin.blog.analytics', ['period' => 7]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/blog-analytics')
                ->where('metrics.totalViews', 2)
                ->where('metrics.periodViews', 2)
                ->has('trend', 7)
                ->where('topPosts.0.title', 'Popular story')
            );
    }

    public function test_blog_category_cannot_be_deleted_while_posts_still_use_it(): void
    {
        $admin = $this->createAdmin();
        $category = BlogCategory::create(['name' => 'Guides', 'slug' => 'guides', 'is_active' => true]);
        $this->createPost(['title' => 'Story', 'slug' => 'story', 'blog_category_id' => $category->id]);

        $this->actingAs($admin)
            ->deleteJson(route('admin.blog.categories.destroy', ['id' => $category->id]))
            ->assertUnprocessable()
            ->assertJsonPath('success', false);

        $this->assertDatabaseHas('blog_categories', ['id' => $category->id]);
    }

    public function test_admin_can_create_and_edit_blog_category_search_metadata(): void
    {
        $admin = $this->createAdmin();
        $response = $this->actingAs($admin)->postJson(route('admin.blog.categories.store'), [
            'name' => 'Care Guides',
            'slug' => 'care-guides',
            'description' => 'Practical product care advice.',
            'seo_title' => 'Care Guides | Journal',
            'seo_description' => 'Keep your favorite pieces in excellent condition.',
            'seo_keywords' => 'care, guides',
        ])->assertCreated()->assertJsonPath('category.slug', 'care-guides');

        $categoryId = $response->json('category.id');
        $this->patchJson(route('admin.blog.categories.update', ['id' => $categoryId]), [
            'name' => 'Product Care',
            'slug' => 'product-care',
            'description' => 'Updated care advice.',
            'seo_title' => 'Product Care | Journal',
            'seo_description' => 'Updated search summary.',
            'seo_keywords' => 'care, product',
            'is_active' => false,
        ])->assertOk()->assertJsonPath('category.is_active', false);

        $this->assertDatabaseHas('blog_categories', [
            'id' => $categoryId,
            'slug' => 'product-care',
            'seo_title' => 'Product Care | Journal',
            'seo_description' => 'Updated search summary.',
        ]);
    }

    public function test_demo_blog_seeder_is_repeatable_and_adds_seven_published_posts(): void
    {
        Artisan::call('db:seed', ['--class' => BlogDemoContentSeeder::class, '--force' => true]);
        Artisan::call('db:seed', ['--class' => BlogDemoContentSeeder::class, '--force' => true]);

        $this->assertSame(7, BlogPost::count());
        $this->assertSame(7, BlogPost::published()->count());
        $this->assertSame(3, BlogCategory::count());
    }

    public function test_sitemap_includes_visible_blog_content_but_not_drafts_or_scheduled_posts(): void
    {
        $category = BlogCategory::create(['name' => 'Guides', 'slug' => 'guides', 'is_active' => true]);
        $this->createPost(['title' => 'Published story', 'slug' => 'published-story', 'blog_category_id' => $category->id]);
        $this->createPost(['title' => 'Draft story', 'slug' => 'draft-story', 'status' => 'draft']);
        $this->createPost(['title' => 'Scheduled story', 'slug' => 'scheduled-story', 'published_at' => now()->addDay()]);

        $this->get(route('sitemap'))
            ->assertOk()
            ->assertSee(route('blog.index'), false)
            ->assertSee(route('blog.category', ['slug' => 'guides']), false)
            ->assertSee(route('blog.show', ['slug' => 'published-story']), false)
            ->assertDontSee(route('blog.show', ['slug' => 'draft-story']), false)
            ->assertDontSee(route('blog.show', ['slug' => 'scheduled-story']), false);
    }

    private function createPost(array $attributes = []): BlogPost
    {
        return BlogPost::create([
            'title' => 'Example story',
            'slug' => 'example-story',
            'body' => '<p>Article body.</p>',
            'status' => 'published',
            'published_at' => now()->subHour(),
            ...$attributes,
        ]);
    }

    private function createAdmin(): User
    {
        $role = Role::create(['name' => 'Administrator', 'slug' => 'admin']);

        return User::factory()->create(['role_id' => $role->id]);
    }
}
