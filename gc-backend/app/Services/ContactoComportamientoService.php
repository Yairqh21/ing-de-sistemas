<?php

namespace App\Services;

use App\Models\ContactoComportamiento;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Calcula y persiste el comportamiento Email-RFM de un conjunto de contactos.
 *
 * Señales evaluadas (multi-dimensionales):
 *  - Recencia   → días desde la última interacción real (clic > apertura > envío)
 *  - Frecuencia → nº de campañas distintas en las que interactuó
 *  - Monetario  → score ponderado: apertura=1pt, primer_clic=2pt, clic_extra=0.5pt
 *  - Tasa apertura   → aperturas únicas / total recibidos
 *  - Tasa clics      → campañas con clic / total recibidos
 *  - Clics únicos    → diversidad de enlaces visitados
 */
class ContactoComportamientoService
{
    /**
     * Recalcula y persiste el comportamiento de los contactos indicados.
     *
     * @param  array $contactoIds
     * @return Collection<int, ContactoComportamiento>  keyed by contacto_id
     */
    public function recalcular(array $contactoIds): Collection
    {
        if (empty($contactoIds)) {
            return collect();
        }

        // ── 1. Estadísticas de emails enviados/entregados/rebotados ──────────
        $emailStats = DB::table('emails')
            ->whereIn('contacto_id', $contactoIds)
            ->select(
                'contacto_id',
                DB::raw('COUNT(*) as total_recibidos'),
                DB::raw("SUM(CASE WHEN estado = 'enviado' THEN 1 ELSE 0 END) as total_entregados"),
                DB::raw("SUM(CASE WHEN estado = 'fallido' THEN 1 ELSE 0 END) as total_rebotes"),
                DB::raw('SUM(CASE WHEN fecha_apertura IS NOT NULL THEN 1 ELSE 0 END) as total_aperturas'),
                DB::raw('MAX(fecha_apertura) as ultima_apertura'),
                DB::raw('MAX(fecha_envio) as ultimo_email_recibido')
            )
            ->groupBy('contacto_id')
            ->get()
            ->keyBy('contacto_id');

        // ── 2. Campañas distintas en las que abrió al menos una vez ─────────
        $aperturasUnicas = DB::table('eventos_email')
            ->whereIn('contacto_id', $contactoIds)
            ->where('tipo_evento', 'apertura')
            ->select('contacto_id', DB::raw('COUNT(DISTINCT campania_id) as campanias_con_apertura'))
            ->groupBy('contacto_id')
            ->get()
            ->keyBy('contacto_id');

        // ── 3. Estadísticas de clics ─────────────────────────────────────────
        $clicsStats = DB::table('clics_enlaces')
            ->whereIn('contacto_id', $contactoIds)
            ->select(
                'contacto_id',
                DB::raw('COUNT(*) as total_clics'),
                DB::raw('SUM(CASE WHEN es_primer_click = 1 THEN 1 ELSE 0 END) as clics_unicos'),
                DB::raw('COUNT(DISTINCT campania_id) as campanias_con_clic'),
                DB::raw('MAX(fecha_click) as ultimo_clic')
            )
            ->groupBy('contacto_id')
            ->get()
            ->keyBy('contacto_id');

        $ahora      = now();
        $resultados = collect();

        foreach ($contactoIds as $contactoId) {
            $email  = $emailStats->get($contactoId);
            $apert  = $aperturasUnicas->get($contactoId);
            $clics  = $clicsStats->get($contactoId);

            $totalRecibidos       = (int) ($email->total_recibidos       ?? 0);
            $totalEntregados      = (int) ($email->total_entregados      ?? 0);
            $totalRebotes         = (int) ($email->total_rebotes         ?? 0);
            $totalAperturas       = (int) ($email->total_aperturas       ?? 0);
            $campaniasClic        = (int) ($clics->campanias_con_clic    ?? 0);
            $campaniasApertura    = (int) ($apert->campanias_con_apertura ?? 0);
            $totalClics           = (int) ($clics->total_clics           ?? 0);
            $clicsUnicos          = (int) ($clics->clics_unicos          ?? 0);

            // ─ Recencia: prioridad clic > apertura > último envío
            $ultimoClic     = $clics?->ultimo_clic     ? Carbon::parse($clics->ultimo_clic)     : null;
            $ultimaApertura = $email?->ultima_apertura ? Carbon::parse($email->ultima_apertura) : null;
            $ultimoEmail    = $email?->ultimo_email_recibido ? Carbon::parse($email->ultimo_email_recibido) : null;

            $ultimaInteraccion = $ultimoClic ?? $ultimaApertura ?? $ultimoEmail;
            $diasRecencia      = $ultimaInteraccion ? max(0, abs((int) $ahora->diffInDays($ultimaInteraccion))) : 999;

            // ─ Tasas
            $tasaApertura = $totalRecibidos > 0
                ? round($totalAperturas / $totalRecibidos, 4)
                : 0.0;
            $tasaClics = $totalRecibidos > 0
                ? round($campaniasClic / $totalRecibidos, 4)
                : 0.0;

            // ─ Frecuencia: campañas distintas en que interactuó (abrió O hizo clic)
            $frecuencia = max($campaniasApertura, $campaniasClic);

            // ─ Score engagement ponderado
            //   apertura única    = 1 pt por campaña
            //   primer clic       = 2 pt
            //   clic adicional    = 0.5 pt
            $clicsAdicionales = max(0, $totalClics - $clicsUnicos);
            $scoreEngagement  = ($campaniasApertura * 1.0)
                              + ($clicsUnicos       * 2.0)
                              + ($clicsAdicionales  * 0.5);

            // ─ Persistir (upsert)
            $comportamiento = ContactoComportamiento::updateOrCreate(
                ['contacto_id' => $contactoId],
                [
                    'total_emails_recibidos'        => $totalRecibidos,
                    'total_emails_entregados'        => $totalEntregados,
                    'total_rebotes'                  => $totalRebotes,
                    'total_aperturas'                => $totalAperturas,
                    'campanias_con_apertura'         => $campaniasApertura,
                    'tasa_apertura'                  => $tasaApertura,
                    'total_clics'                    => $totalClics,
                    'clics_unicos'                   => $clicsUnicos,
                    'campanias_con_clic'             => $campaniasClic,
                    'tasa_clics'                     => $tasaClics,
                    'ultima_apertura'                => $ultimaApertura,
                    'ultimo_clic'                    => $ultimoClic,
                    'ultimo_email_recibido'          => $ultimoEmail,
                    'dias_desde_ultima_interaccion'  => $diasRecencia,
                    'frecuencia_interaccion'         => $frecuencia,
                    'score_engagement'               => $scoreEngagement,
                ]
            );

            $resultados->put($contactoId, $comportamiento);
        }

        Log::info('[ComportamientoService] Recalculado', [
            'total' => count($contactoIds),
        ]);

        return $resultados;
    }

    /**
     * Transforma un ContactoComportamiento en el formato que espera
     * el ML-Service (schema ClientFeature de segmentation.py).
     */
    public function toMlFeature(ContactoComportamiento $c): array
    {
        return [
            'client_id'          => $c->contacto_id,
            // RFM adaptado a email
            'recency_days'       => $c->dias_desde_ultima_interaccion,
            'frequency'          => $c->frecuencia_interaccion,
            'monetary_value'     => $c->score_engagement,
            // Tasas (0-100 para el modelo)
            'email_open_rate'    => round($c->tasa_apertura * 100, 2),
            'click_through_rate' => round($c->tasa_clics   * 100, 2),
            // Contexto adicional
            'total_purchases'    => (float) $c->total_emails_recibidos,
            'avg_ticket'         => $c->total_emails_recibidos > 0
                ? round($c->score_engagement / $c->total_emails_recibidos, 4)
                : 0.0,
            'preferred_category' => null,
        ];
    }
}
