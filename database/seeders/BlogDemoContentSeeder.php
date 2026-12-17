<?php

namespace Database\Seeders;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use Illuminate\Database\Seeder;

class BlogDemoContentSeeder extends Seeder
{
    public function run(): void
    {
        $categories = collect([
            [
                'name' => 'Guides',
                'slug' => 'guides',
                'description' => 'Practical ideas for choosing and caring for everyday essentials.',
                'seo_title' => 'Guides | The Journal',
                'seo_description' => 'Helpful, considered guides for the things you use every day.',
            ],
            [
                'name' => 'Care & Materials',
                'slug' => 'care-materials',
                'description' => 'Thoughtful notes on materials, longevity, and everyday care.',
                'seo_title' => 'Care & Materials | The Journal',
                'seo_description' => 'Learn simple ways to understand and care for well-made materials.',
            ],
            [
                'name' => 'Home & Living',
                'slug' => 'home-living',
                'description' => 'Small rituals and useful ideas for a more considered home.',
                'seo_title' => 'Home & Living | The Journal',
                'seo_description' => 'Explore calm, practical ideas for making a home feel like yours.',
            ],
        ])->mapWithKeys(function (array $category) {
            $model = BlogCategory::firstOrCreate(
                ['slug' => $category['slug']],
                [...$category, 'is_active' => true],
            );

            return [$model->slug => $model->id];
        });

        $posts = [
            [
                'category' => 'guides',
                'title' => 'A More Considered Start to the Day',
                'slug' => 'a-more-considered-start-to-the-day',
                'excerpt' => 'A few small choices can make a morning feel less hurried and more your own.',
                'seo_title' => 'A More Considered Start to the Day | Journal',
                'seo_description' => 'Discover simple, flexible ideas for creating a calmer and more intentional morning routine.',
                'days_ago' => 1,
                'body' => <<<'HTML'
<p>A calmer morning does not depend on a perfect routine. Often, it starts with removing one small source of friction and making room for a moment that feels like yours.</p>
<h2>Make the first choice easier</h2>
<p>Set out what you need the night before, keep the essentials close, and decide which tasks can wait. A little preparation can make the first few minutes feel less crowded.</p>
<h2>Choose one steady ritual</h2>
<p>It might be opening a window, making a favorite drink, or taking a short walk. Keep it simple enough that it still fits on an ordinary day.</p>
<blockquote><p>A useful routine should support your day, not become another thing to perfect.</p></blockquote>
<p>Try one change for a week and keep what genuinely helps. The best routine is the one that leaves you with more attention for the day ahead.</p>
HTML,
            ],
            [
                'category' => 'care-materials',
                'title' => 'A Gentle Guide to Caring for Natural-Fiber Knitwear',
                'slug' => 'gentle-guide-to-natural-fiber-knitwear',
                'excerpt' => 'Thoughtful storage and gentle cleaning can help your favorite knitwear stay in regular rotation.',
                'seo_title' => 'How to Care for Natural-Fiber Knitwear | Journal',
                'seo_description' => 'Learn practical, gentle steps for washing, airing, drying, and storing natural-fiber knitwear.',
                'days_ago' => 2,
                'body' => <<<'HTML'
<p>Good care begins with knowing the material. Check the garment label first, since fibers and construction can call for different methods.</p>
<h2>Clean only when needed</h2>
<p>Between wears, airing a knit in a well-ventilated spot may be enough. When washing is appropriate, use the temperature and method recommended on the care label and avoid unnecessary friction.</p>
<h2>Dry and store with care</h2>
<ul><li>Support the garment while it is wet.</li><li>Reshape it gently and dry it flat when the label recommends.</li><li>Store clean knits folded rather than hanging, to help them keep their shape.</li></ul>
<p>Small, consistent habits are easier on both the garment and your schedule. When in doubt, follow the maker's instructions or ask a professional cleaner familiar with the material.</p>
HTML,
            ],
            [
                'category' => 'guides',
                'title' => 'Choosing Headphones for the Way You Listen',
                'slug' => 'choosing-headphones-for-the-way-you-listen',
                'excerpt' => 'Start with where and how you listen, then compare comfort, controls, and the details that matter to you.',
                'seo_title' => 'How to Choose Everyday Headphones | Journal',
                'seo_description' => 'A straightforward guide to comparing headphone comfort, fit, controls, and everyday features.',
                'days_ago' => 3,
                'body' => <<<'HTML'
<p>The right headphones are the ones that suit your listening habits. Before comparing specifications, think about where they will spend most of their time: at home, on a commute, or between both.</p>
<h2>Start with comfort and fit</h2>
<p>Headphones can feel different over a long listening session than they do in a quick shop visit. Consider weight, adjustment, and how the fit feels with your glasses or other everyday accessories.</p>
<h2>Compare the features you will use</h2>
<ul><li>Check that the controls are easy to reach.</li><li>Consider whether wired or wireless listening better fits your routine.</li><li>Look at care, repair, and replacement options alongside the feature list.</li></ul>
<p>A short list of real priorities makes the comparison clearer. Try a few options if you can, and choose the pair that feels natural in your day-to-day life.</p>
HTML,
            ],
            [
                'category' => 'home-living',
                'title' => 'Small Rituals That Make a Home Feel More Personal',
                'slug' => 'small-rituals-for-a-more-personal-home',
                'excerpt' => 'A home can feel more like yours through the objects and routines you return to each day.',
                'seo_title' => 'Small Rituals for a More Personal Home | Journal',
                'seo_description' => 'Find simple ways to make everyday spaces feel personal, comfortable, and thoughtfully lived in.',
                'days_ago' => 4,
                'body' => <<<'HTML'
<p>A personal home is not made in a single shopping trip. It takes shape through daily use: the light you prefer in the evening, the chair you reach for, and the objects that have earned their place.</p>
<h2>Notice how you already live</h2>
<p>Pay attention to the moments that feel comfortable. A clear surface near the door, a lamp beside a reading spot, or a favorite cup within reach can make an everyday routine feel more considered.</p>
<h2>Let useful things become familiar</h2>
<p>Choose pieces that work for your space and habits. Leave room for memory, texture, and the items you already own rather than trying to complete a look all at once.</p>
<p>Small adjustments often make a room feel more welcoming than a dramatic change. Start with one corner and let the rest evolve at its own pace.</p>
HTML,
            ],
            [
                'category' => 'guides',
                'title' => 'Understanding Watch Movements Before You Choose',
                'slug' => 'understanding-watch-movements-before-you-choose',
                'excerpt' => 'A simple introduction to common watch movement types and the ownership questions worth asking.',
                'seo_title' => 'A Simple Guide to Watch Movements | Journal',
                'seo_description' => 'Understand the basics of quartz and mechanical watch movements before choosing a timepiece.',
                'days_ago' => 5,
                'body' => <<<'HTML'
<p>A watch movement is the mechanism that keeps time. Learning the broad differences can make a purchase feel less like a technical exercise and more like a choice that fits your preferences.</p>
<h2>Quartz and mechanical, in brief</h2>
<p>Quartz movements use a battery and are often chosen for straightforward daily use. Mechanical movements operate through a system of springs and gears; some are wound by hand, while others wind as they are worn.</p>
<h2>Think about ownership, too</h2>
<ul><li>Ask what regular care the maker recommends.</li><li>Check the warranty and service options.</li><li>Consider whether you prefer a watch you wear daily or rotate occasionally.</li></ul>
<p>Movement type is only one part of a good choice. Comfort, legibility, size, and how a watch fits your routine matter just as much.</p>
HTML,
            ],
            [
                'category' => 'care-materials',
                'title' => 'How to Choose a Gift That Will Be Used and Kept',
                'slug' => 'how-to-choose-a-gift-that-will-be-used-and-kept',
                'excerpt' => 'A thoughtful gift starts with the recipient routines, preferences, and the things they already value.',
                'seo_title' => 'How to Choose a Thoughtful, Useful Gift | Journal',
                'seo_description' => 'Use these practical prompts to find a useful gift that suits the recipient and their everyday life.',
                'days_ago' => 6,
                'body' => <<<'HTML'
<p>The most memorable gifts often feel specific to the person receiving them. Instead of beginning with a category, think about what they enjoy, use, or have mentioned wanting to make easier.</p>
<h2>Start with what you know</h2>
<p>Notice their routines, preferred colors and materials, and whether they appreciate practical objects or experiences. A small detail can help narrow a wide field of options.</p>
<h2>Choose for their life, not yours</h2>
<p>Consider the space they have, the way they travel, and how much upkeep they would welcome. If you are unsure about a personal preference, a flexible option or a shared experience may be a better fit.</p>
<p>A short, sincere note can explain why you chose the gift. Thoughtfulness is less about the size of the gesture and more about the attention behind it.</p>
HTML,
            ],
            [
                'category' => 'home-living',
                'title' => 'The Quiet Value of Buying Fewer, Better Things',
                'slug' => 'the-quiet-value-of-buying-fewer-better-things',
                'excerpt' => 'A useful pause before a purchase can help you choose pieces that fit your needs for longer.',
                'seo_title' => 'Buying Fewer, Better Things: A Practical Approach',
                'seo_description' => 'A practical way to think about quality, repair, materials, and everyday use before you buy.',
                'days_ago' => 7,
                'body' => <<<'HTML'
<p>Buying with intention does not require a strict set of rules. It can start with a simple pause: what need will this piece meet, and how often do I expect to use it?</p>
<h2>Look beyond the first impression</h2>
<p>Consider materials, construction, care instructions, and whether replacement parts or repair support are available. These details help you understand what ownership may look like after the first few weeks.</p>
<h2>Make room for the things you already own</h2>
<p>A new purchase should work with your routines and the objects you value. Taking time to compare options can help you avoid choosing something that is appealing but rarely useful.</p>
<p>The goal is not to own as little as possible. It is to choose with enough care that the things you bring home earn their place.</p>
HTML,
            ],
        ];

        foreach ($posts as $post) {
            BlogPost::firstOrCreate(
                ['slug' => $post['slug']],
                [
                    'blog_category_id' => $categories[$post['category']],
                    'title' => $post['title'],
                    'excerpt' => $post['excerpt'],
                    'body' => $post['body'],
                    'status' => 'published',
                    'published_at' => now()->subDays($post['days_ago']),
                    'seo_title' => $post['seo_title'],
                    'seo_description' => $post['seo_description'],
                ],
            );
        }
    }
}
