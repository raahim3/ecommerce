<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Services\ProductImageService;
use App\Services\SocialImageService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Tests\TestCase;

class SocialImageServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_generates_optimized_social_images_at_platform_dimensions(): void
    {
        Storage::fake('public');

        $file = UploadedFile::fake()->image('social-source.png', 1920, 768);
        $images = SocialImageService::generate($file);

        $ogPath = substr($images['og_image'], strlen('/storage/'));
        $twitterPath = substr($images['twitter_image'], strlen('/storage/'));
        Storage::disk('public')->assertExists([$ogPath, $twitterPath]);

        $ogDimensions = getimagesize(Storage::disk('public')->path($ogPath));
        $twitterDimensions = getimagesize(Storage::disk('public')->path($twitterPath));

        $this->assertSame([1200, 630], [$ogDimensions[0], $ogDimensions[1]]);
        $this->assertSame([1200, 600], [$twitterDimensions[0], $twitterDimensions[1]]);

        $productSource = 'products/42/portrait.webp';
        $productPaths = SocialImageService::productVariantRelativePaths($productSource);
        SocialImageService::generateFromPath(
            $file->getRealPath(),
            'products/social',
            hash('sha256', $productSource),
        );

        $this->assertSame([
            'og_image' => '/storage/'.$productPaths['og_image'],
            'twitter_image' => '/storage/'.$productPaths['twitter_image'],
        ], SocialImageService::productVariantsForUrl('https://store.test/storage/'.$productSource.'?v=1'));
    }

    public function test_product_image_sync_generates_social_previews_automatically(): void
    {
        Storage::fake('public');
        $category = Category::create([
            'name' => 'Social Images',
            'slug' => 'social-images-'.Str::lower(Str::random(6)),
        ]);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Portrait Product',
            'slug' => 'portrait-product-'.Str::lower(Str::random(6)),
            'price' => 20,
            'stock_quantity' => 1,
            'is_active' => true,
        ]);

        $images = ProductImageService::syncImages($product->id, [
            UploadedFile::fake()->image('portrait.png', 600, 800),
        ]);

        $socialImages = SocialImageService::productVariantsForUrl($images['primary']);
        $this->assertNotNull($socialImages);

        $ogPath = substr($socialImages['og_image'], strlen('/storage/'));
        $ogDimensions = getimagesize(Storage::disk('public')->path($ogPath));
        $this->assertSame([1200, 630], [$ogDimensions[0], $ogDimensions[1]]);
    }
}
