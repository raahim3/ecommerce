<?php

namespace App\Console\Commands;

use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Services\SocialImageService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class GenerateProductSocialImages extends Command
{
    protected $signature = 'products:generate-social-images {--dry-run : List eligible images without creating social versions} {--force : Regenerate variants that already exist}';

    protected $description = 'Generate social preview images for existing local product images without changing originals.';

    public function handle(): int
    {
        $referencedPaths = $this->referencedImagePaths();
        $storageProductsPath = Storage::disk('public')->path('products');
        $files = collect(File::isDirectory($storageProductsPath) ? File::allFiles($storageProductsPath) : [])
            ->map(function (\SplFileInfo $file) use ($storageProductsPath): array {
                return [
                    'relative' => 'products/'.str_replace('\\', '/', Str::after($file->getPathname(), $storageProductsPath.DIRECTORY_SEPARATOR)),
                    'absolute' => $file->getPathname(),
                ];
            })
            ->reject(fn (array $file) => str_starts_with($file['relative'], 'products/temp/') || str_starts_with($file['relative'], 'products/social/'))
            ->merge(collect(File::isDirectory(public_path('uploads/products'))
                ? File::allFiles(public_path('uploads/products'))
                : [])
                ->map(fn (\SplFileInfo $file) => [
                    'relative' => 'uploads/products/'.str_replace('\\', '/', Str::after($file->getPathname(), public_path('uploads/products').DIRECTORY_SEPARATOR)),
                    'absolute' => $file->getPathname(),
                ]))
            ->filter(fn (array $file) => isset($referencedPaths[$file['relative']]))
            ->filter(fn (array $file) => in_array(strtolower(pathinfo($file['relative'], PATHINFO_EXTENSION)), ['jpg', 'jpeg', 'png', 'webp'], true))
            ->reject(fn (array $file) => str_ends_with(strtolower($file['relative']), '-400w.webp'))
            ->values();

        if ($files->isEmpty()) {
            $this->info('No referenced local product images were found to generate social previews for.');

            return self::SUCCESS;
        }

        $pendingFiles = $files->filter(function (array $file): bool {
            $paths = SocialImageService::productVariantRelativePaths($file['relative']);

            return $this->option('force')
                || ! Storage::disk('public')->exists($paths['og_image'])
                || ! Storage::disk('public')->exists($paths['twitter_image']);
        })->values();

        if ($this->option('dry-run')) {
            $this->table(
                ['Product image', 'Action'],
                $files->map(function (array $file): array {
                    $paths = SocialImageService::productVariantRelativePaths($file['relative']);
                    $exists = Storage::disk('public')->exists($paths['og_image'])
                        && Storage::disk('public')->exists($paths['twitter_image']);

                    return [
                        $file['relative'],
                        $exists && ! $this->option('force') ? 'Already generated' : 'Generate 1200x630 and 1200x600',
                    ];
                })->all()
            );
            $this->info("{$pendingFiles->count()} images need social previews. No files or database records were changed.");

            return self::SUCCESS;
        }

        $generated = 0;
        $skipped = $files->count() - $pendingFiles->count();

        foreach ($pendingFiles as $file) {
            $this->line("Generating social previews for {$file['relative']}");
            SocialImageService::generateFromPath(
                $file['absolute'],
                'products/social',
                hash('sha256', $file['relative']),
            );
            $generated++;
        }

        $this->info("Generated social previews for {$generated} product images; {$skipped} already had previews.");

        return self::SUCCESS;
    }

    /**
     * @return array<string, true>
     */
    private function referencedImagePaths(): array
    {
        $paths = [];
        $addUrl = function (?string $url) use (&$paths): void {
            $path = SocialImageService::productSourceRelativePath($url);
            if ($path !== null && ! str_starts_with($path, 'products/temp/') && ! str_starts_with($path, 'products/social/')) {
                $paths[$path] = true;
            }
        };
        $addValue = function (mixed $value) use (&$addValue, $addUrl): void {
            if (is_string($value)) {
                $addUrl($value);
            } elseif (is_array($value)) {
                foreach ($value as $nestedValue) {
                    $addValue($nestedValue);
                }
            }
        };

        ProductImage::query()->pluck('image_url')->each($addUrl);
        ProductVariant::query()->whereNotNull('image_url')->pluck('image_url')->each($addUrl);
        Product::query()->select(['id', 'image', 'gallery'])->chunkById(100, function ($products) use ($addUrl, $addValue): void {
            foreach ($products as $product) {
                $addUrl($product->image);
                $addValue($product->gallery ?? []);
            }
        });

        return $paths;
    }
}
