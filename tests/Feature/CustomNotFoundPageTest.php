<?php

namespace Tests\Feature;

use Tests\TestCase;

class CustomNotFoundPageTest extends TestCase
{
    public function test_unknown_web_routes_render_the_custom_not_found_view_with_a_404_status(): void
    {
        $this->get('/this-page-does-not-exist')
            ->assertNotFound()
            ->assertViewIs('errors.404')
            ->assertSee('This page has gone elsewhere.')
            ->assertSee('Back to home')
            ->assertSee('Explore the shop');
    }

    public function test_unknown_api_routes_keep_the_json_error_response(): void
    {
        $this->getJson('/api/this-endpoint-does-not-exist')
            ->assertNotFound()
            ->assertJsonStructure(['message']);
    }
}
