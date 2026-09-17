<?php

namespace App\Providers;

use App\Models\Campania;
use App\Models\Contacto;
use App\Models\ListaContacto;
use App\Models\Segmento;
use App\Services\Campanias\CampaniaService;
use App\Services\Campanias\TrackingService;
use App\Services\ContactoService;
use App\Services\ListaContactoService;
use App\Services\SegmentoService;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
        // Registrar servicios con dependencias
        $this->app->singleton(ContactoService::class, function ($app) {
            return new ContactoService(new Contacto());
        });

        $this->app->singleton(ListaContactoService::class, function ($app) {
            return new ListaContactoService(new ListaContacto(), new Contacto());
        });

        // $this->app->singleton(CampaniaService::class, function ($app) {
        //     return new CampaniaService(new Campania(), new ListaContacto(). new TrackingService());
        // });

        $this->app->singleton(SegmentoService::class, function ($app) {
            return new SegmentoService(new Segmento(), new Contacto());
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
