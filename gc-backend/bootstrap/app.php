<?php

use Illuminate\Auth\AuthenticationException;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {

        //
        // Habilita autenticación por cookie de sesión + CSRF para el SPA (frontend).
        // Las peticiones que vengan de un dominio listado en SANCTUM_STATEFUL_DOMAINS
        // se autentican por cookie;
        $middleware->statefulApi();
    })
// ->withExceptions(function (Exceptions $exceptions): void {
//     //

// })
    ->withExceptions(function (Exceptions $exceptions): void {

        $exceptions->render(function (AuthenticationException $e, $request) {
            if ($request->is('api/*')) {
                return response()->json([
                    'message' => 'No autenticado.',
                ], 401);
            }
        });

    })
    ->withSchedule(function (Schedule $schedule) {
        $schedule->command('campanias:iniciar-programadas')->everyMinute();

        // ->everyFiveMinutes()
        // ->hourly()
        // ->dailyAt('08:00')
        // ->cron('*/5 * * * *')  ← cada 5 minutos
    })->create();
