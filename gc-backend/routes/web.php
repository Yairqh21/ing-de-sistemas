<?php

use App\Http\Controllers\TrackingController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Rutas de Tracking y Unsubscribe
|--------------------------------------------------------------------------
|
| Estas rutas son públicas y críticas para el tracking de emails.
| Se aplican rate limiting para evitar abuso.
|
*/

// === PIXEL DE APERTURA (OPEN TRACKING) ===
Route::get('/o', [TrackingController::class, 'open'])
    ->name('tracking.open')
    ->middleware('throttle:100,1'); // 100 requests por minuto por IP

// === REDIRECCIÓN DE CLICS (CLICK TRACKING) ===
Route::get('/t', [TrackingController::class, 'track'])
    ->name('tracking.click')
    ->middleware('throttle:60,1'); // 60 clics por minuto por IP

// === FORMULARIO DE BAJA (UNSUBSCRIBE) ===
Route::get('/unsubscribe/{token}', [TrackingController::class, 'showForm'])
    ->name('unsubscribe.form')
    ->where('token', '[A-Za-z0-9-]+'); // Solo permite tokens válidos

// === PROCESAR BAJA ===
Route::post('/unsubscribe/process', [TrackingController::class, 'process'])
    ->name('unsubscribe.process');

// Route::get('/', function () {
//     return view('welcome');
// });
