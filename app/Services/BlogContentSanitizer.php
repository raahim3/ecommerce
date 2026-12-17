<?php

namespace App\Services;

use DOMDocument;
use DOMElement;
use DOMNode;

class BlogContentSanitizer
{
    private const ALLOWED_TAGS = [
        'p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'a', 'strong', 'b', 'em', 'i',
        'u', 's', 'blockquote', 'br', 'hr', 'table', 'thead', 'tbody', 'tr', 'th',
        'td', 'img',
    ];

    private const DROP_TAGS = ['script', 'style', 'iframe', 'object', 'embed', 'form', 'svg', 'math'];

    public static function sanitize(string $html): string
    {
        $document = new DOMDocument('1.0', 'UTF-8');
        $previousErrorMode = libxml_use_internal_errors(true);
        $document->loadHTML(
            '<?xml encoding="UTF-8"><!DOCTYPE html><html><body><div id="blog-content">'.$html.'</div></body></html>',
            LIBXML_HTML_NODEFDTD | LIBXML_NONET
        );
        libxml_clear_errors();
        libxml_use_internal_errors($previousErrorMode);

        $root = $document->getElementById('blog-content');
        if (! $root) {
            return '';
        }

        self::sanitizeChildren($root);

        $content = '';
        foreach ($root->childNodes as $child) {
            $content .= $document->saveHTML($child);
        }

        return $content;
    }

    private static function sanitizeChildren(DOMNode $parent): void
    {
        foreach (iterator_to_array($parent->childNodes) as $child) {
            if (! $child instanceof DOMElement) {
                if ($child->nodeType === XML_COMMENT_NODE) {
                    $parent->removeChild($child);
                }

                continue;
            }

            $tag = strtolower($child->tagName);
            if (in_array($tag, self::DROP_TAGS, true)) {
                $parent->removeChild($child);
                continue;
            }

            self::sanitizeChildren($child);

            if (! in_array($tag, self::ALLOWED_TAGS, true)) {
                while ($child->firstChild) {
                    $parent->insertBefore($child->firstChild, $child);
                }
                $parent->removeChild($child);
                continue;
            }

            self::sanitizeAttributes($child, $tag);
        }
    }

    private static function sanitizeAttributes(DOMElement $element, string $tag): void
    {
        $allowedAttributes = match ($tag) {
            'a' => ['href', 'title'],
            'img' => ['src', 'alt', 'width', 'height'],
            'th', 'td' => ['colspan', 'rowspan'],
            default => [],
        };

        foreach (iterator_to_array($element->attributes) as $attribute) {
            if (! in_array(strtolower($attribute->name), $allowedAttributes, true)) {
                $element->removeAttributeNode($attribute);
            }
        }

        if (in_array($tag, ['a', 'img'], true)) {
            $urlAttribute = $tag === 'a' ? 'href' : 'src';
            $url = trim($element->getAttribute($urlAttribute));
            if ($url !== '' && ! self::isSafeUrl($url)) {
                $element->removeAttribute($urlAttribute);
            }
        }
    }

    private static function isSafeUrl(string $url): bool
    {
        if (preg_match('/[\x00-\x20]/', $url)) {
            return false;
        }

        $scheme = parse_url($url, PHP_URL_SCHEME);

        return $scheme === null || in_array(strtolower($scheme), ['http', 'https', 'mailto', 'tel'], true);
    }
}
