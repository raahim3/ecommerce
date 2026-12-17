<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Encoders\JpegEncoder;
use Intervention\Image\Laravel\Facades\Image;

class SocialImageService
{
    /**
     * @return array{og_image: string, twitter_image: string}
     */
    public static function generate(UploadedFile $file): array
    {
        return self::generateFromPath($file->getRealPath(), 'seo-social', (string) Str::uuid());
    }

    /**
     * @return array{og_image: string, twitter_image: string}
     */
    public static function generateFromPath(string $sourcePath, string $directory, string $filename): array
    {
        $variants = [
            'og_image' => ['width' => 1200, 'height' => 630, 'suffix' => 'og'],
            'twitter_image' => ['width' => 1200, 'height' => 600, 'suffix' => 'twitter'],
        ];
        $urls = [];

        foreach ($variants as $key => $variant) {
            $relativePath = trim($directory, '/')."/{$filename}-{$variant['suffix']}.jpg";
            $absolutePath = Storage::disk('public')->path($relativePath);
            File::ensureDirectoryExists(dirname($absolutePath));

            Image::decodePath($sourcePath)
                ->contain($variant['width'], $variant['height'], '#ffffff')
                ->encode(new JpegEncoder(quality: 85, progressive: true, strip: true))
                ->save($absolutePath);

            $urls[$key] = '/storage/'.$relativePath;
        }

        return $urls;
    }

    /**
     * @return array{og_image: string, twitter_image: string}
     */
    public static function productVariantRelativePaths(string $sourceRelativePath): array
    {
        $filename = hash('sha256', $sourceRelativePath);

        return [
            'og_image' => "products/social/{$filename}-og.jpg",
            'twitter_image' => "products/social/{$filename}-twitter.jpg",
        ];
    }

    /**
     * @return array{og_image: string, twitter_image: string}|null
     */
    public static function productVariantsForUrl(?string $url): ?array
    {
        $sourceRelativePath = self::productSourceRelativePath($url);
        if ($sourceRelativePath === null) {
            return null;
        }

        $paths = self::productVariantRelativePaths($sourceRelativePath);
        if (! Storage::disk('public')->exists($paths['og_image']) || ! Storage::disk('public')->exists($paths['twitter_image'])) {
            return null;
        }

        return [
            'og_image' => '/storage/'.$paths['og_image'],
            'twitter_image' => '/storage/'.$paths['twitter_image'],
        ];
    }

    public static function productSourceRelativePath(?string $url): ?string
    {
        if ($url === null || $url === '') {
            return null;
        }

        $path = parse_url($url, PHP_URL_PATH) ?: $url;
        $normalizedPath = ltrim(rawurldecode($path), '/');

        if (str_contains($normalizedPath, 'storage/products/')) {
            return 'products/'.Str::after($normalizedPath, 'storage/products/');
        }

        if (str_contains($normalizedPath, 'uploads/products/')) {
            return 'uploads/products/'.Str::after($normalizedPath, 'uploads/products/');
        }

        return str_starts_with($normalizedPath, 'products/') ? $normalizedPath : null;
    }
}
