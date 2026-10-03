<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CampaniaController;
use App\Http\Controllers\ContactoController;
use App\Http\Controllers\ListaContactoController;
use App\Http\Controllers\PlantillaController;
use App\Http\Controllers\SegmentoController;
use App\Http\Controllers\SesWebhookController;
use App\Http\Controllers\ReportesController;
use App\Http\Controllers\IATrainingController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Rutas Públicas (sin autenticación)
|--------------------------------------------------------------------------
*/
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:6,1');
Route::post('/register', [AuthController::class, 'registrar'])->middleware('throttle:6,1');

// Webhook SES (público por naturaleza)
Route::post('/ses/webhook', [SesWebhookController::class, 'manejarWebhook'])
    ->withoutMiddleware(['auth:api'])
    ->name('webhook.ses');

/*
|--------------------------------------------------------------------------
| Rutas Protegidas (requieren auth:sanctum)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {

    // Auth / Usuario actual
    Route::post('/log-out', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'usuarioActual']);

    // Contactos
    Route::prefix('contactos')->group(function () {
        Route::post('/importar', [ContactoController::class, 'importar']);

        Route::post('/{contacto}/unsubscribe', [ContactoController::class, 'unsubscribe']);
        Route::post('/{contacto}/reactivar', [ContactoController::class, 'reactivar']);
        Route::post('/{contacto}/excluir', [ContactoController::class, 'excluir']);
        Route::patch('/{contacto}/resuscribir', [ContactoController::class, 'resuscribir']);
        Route::get('/estadisticas', [ContactoController::class, 'estadisticas']);
    });

    Route::apiResource('contactos', ContactoController::class);

    // Listas de contactos
    Route::apiResource('listas-contactos', ListaContactoController::class);

    Route::prefix('listas-contactos')->group(function () {
        Route::post('/{lista}/agregar-contactos', [ListaContactoController::class, 'agregarContactos']);
        Route::post('/{lista}/remover-contactos', [ListaContactoController::class, 'removerContactos']);
        Route::post('/{lista}/aplicar-filtros', [ListaContactoController::class, 'aplicarFiltros']);
        // ML: Segmentación Email-RFM sobre los contactos de la lista
        Route::post('/{lista}/segmentar', [ListaContactoController::class, 'segmentar']);
    });

    // Campañas
    Route::apiResource('campanias', CampaniaController::class);

    Route::prefix('campanias')->group(function () {
        Route::post('/optimizar-texto', [CampaniaController::class, 'optimizarTexto']);
        Route::post('/{campania}/iniciar', [CampaniaController::class, 'iniciar']);
        Route::post('/{campania}/pausar', [CampaniaController::class, 'pausar']);
        Route::post('/{campania}/reanudar', [CampaniaController::class, 'reanudar']);
        Route::post('/{campania}/cancelar', [CampaniaController::class, 'cancelar']);
        Route::post('/{campania}/enviartest', [CampaniaController::class, 'enviarTest']);

        // ML Integration
        Route::post('/{campania}/segmentar', [CampaniaController::class, 'segmentar']);
        Route::get('/{campania}/ml-insights', [CampaniaController::class, 'mlInsights']);

        Route::get('/{campania}/metricas', [CampaniaController::class, 'metricas']);
    });

    // Segmentos
    // Route::apiResource('segmentos', SegmentoController::class);

    // Route::prefix('segmentos')->group(function () {
    //     Route::post('/{segmento}/aplicar', [SegmentoController::class, 'aplicarSegmento']);
    //     Route::post('/previsualizar',      [SegmentoController::class, 'previsualizar']);
    // });

    // Plantillas
    Route::apiResource('plantillas', PlantillaController::class);

    Route::prefix('plantillas')->group(function () {
        Route::post('/{id}/duplicar', [PlantillaController::class, 'duplicar']);
        Route::patch('/{id}/estado', [PlantillaController::class, 'cambiarEstado']);
        Route::post('/previsualizar', [PlantillaController::class, 'previsualizar']);
        Route::get('/estadisticas', [PlantillaController::class, 'estadisticas']);
    });

    // Reportes
    Route::prefix('reportes')->group(function () {
        Route::get('/metricas-generales', [ReportesController::class, 'metricasGenerales']);
        Route::get('/envios-por-dia', [ReportesController::class, 'enviosPorDia']);
        Route::get('/rendimiento-campanias', [ReportesController::class, 'rendimientoCampanias']);
        Route::get('/clics-por-enlace', [ReportesController::class, 'clicsPorEnlace']);
        Route::get('/tendencia-mensual', [ReportesController::class, 'tendenciaMensual']);
        Route::get('/dispositivos-mas-usados', [ReportesController::class, 'dispositivosMasUsados']);
        Route::get('/tiempo-promedio-apertura', [ReportesController::class, 'tiempoPromedioApertura']);
        Route::get('/campanias-activas', [ReportesController::class, 'campaniasActivas']);
        Route::get('/horas-pico', [ReportesController::class, 'horasPico']);
        Route::get('/resumen-rapido', [ReportesController::class, 'resumenRapido']);
        Route::get('/lista-campanias', [ReportesController::class, 'listaCampanias']);
        //!Rutas agregadas 18-02 4Z4C
        Route::get('/campania/envios-por-dia', [ReportesController::class, 'enviosPorDiaCampania']);
        Route::get('/campania/tendencia-mensual', [ReportesController::class, 'tendenciaMensualCampania']);
        Route::get('/campania/clics-por-enlace', [ReportesController::class, 'clicsPorEnlaceCampania']);
        Route::get('/campania/rendimiento', [ReportesController::class, 'rendimientoCampania']);
    });

    // IA / Modelos de Machine Learning
    Route::prefix('ia')->group(function () {
        Route::post('/training/segmentation/retrain', [IATrainingController::class, 'retrainSegmentation']);
        Route::get('/training/segmentation/status',   [IATrainingController::class, 'segmentationStatus']);
        Route::post('/training/prediction/retrain',   [IATrainingController::class, 'retrainPrediction']);
        Route::get('/training/prediction/status',     [IATrainingController::class, 'predictionStatus']);
    });
});
