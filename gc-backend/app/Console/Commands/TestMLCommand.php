<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Services\ML\MLIntegrationService;

class TestMLCommand extends Command
{
    protected $signature = 'test:ml';
    protected $description = 'Prueba el microservicio de IA';

    public function handle(MLIntegrationService $mlService)
    {
        $this->info("Probando optimización de textos con Groq...");
        
        $segment = "Esporádicos (Clientes que compran poco)";
        $baseSubject = "Oferta en desarrollo de software";
        $baseHtml = '<!DOCTYPE html>
<html>
<body>
    <div class="content">
        <p>Tenemos una oferta en desarrollo de software, compra hoy.</p>
        <p style="text-align: center; margin: 30px 0;">
            <a href="{{enlace_accion}}" class="button">Realizar Acción</a>
        </p>
    </div>
</body>
</html>';

        $this->info("Segmento: $segment");
        $this->info("Texto Base: $baseSubject");

        $optimized = $mlService->optimizeText($segment, $baseSubject, $baseHtml);
        
        $this->info("Respuesta cruda del servicio ML:");
        var_dump($optimized);

        if ($optimized) {
            $this->info("¡Texto optimizado con éxito!");
            $this->line("Asunto Optimizado:");
            $this->line($optimized['optimized_subject'] ?? 'N/A');
            $this->line("HTML Optimizado:");
            $this->line($optimized['optimized_html'] ?? 'N/A');
        } else {
            $this->error("Fallo la optimización de texto. Revisa los logs de laravel (storage/logs/laravel.log).");
        }
    }
}
