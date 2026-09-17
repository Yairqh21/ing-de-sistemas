<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// schedule agregado para ejecutar campañas programadas
use Illuminate\Support\Facades\Schedule;

Schedule::command('campanias:iniciar-programadas')
    ->everyMinute()          // o ->everyFiveMinutes() si prefieres menos frecuencia
    ->withoutOverlapping()
    ->runInBackground()
    ->appendOutputTo(storage_path('logs/campanias-scheduler.log')); // opcional: para logs
