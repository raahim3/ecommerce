<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use App\Http\Middleware\HandleInertiaRequests;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: [__DIR__ . '/../routes/web.php', __DIR__ . '/../routes/admin.php'],
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [HandleInertiaRequests::class, \App\Http\Middleware\TrackPageViews::class]);
        $middleware->validateCsrfTokens(except: ['api/webhooks/stripe']);
        $middleware->alias([
            'admin' => \App\Http\Middleware\AdminMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
        $exceptions->render(function (NotFoundHttpException $exception, Request $request) {
            if ($request->is('api/*') || $request->is('admin/api/*') || $request->expectsJson()) {
                return null;
            }

            $general = \App\Models\Setting::get('general', []);

            return response()->view('errors.404', [
                'storeName' => $general['storeName'] ?? 'Store',
                'logo' => !empty($general['logoDark']) ? $general['logoDark'] : ($general['logoLight'] ?? ''),
            ], 404);
        });
    })->create();
