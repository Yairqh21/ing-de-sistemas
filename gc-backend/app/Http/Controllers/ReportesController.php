<?php
namespace App\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportesController extends Controller
{
    // =========================================================================
    // DASHBOARD PRINCIPAL
    // =========================================================================

    /**
     * Métricas generales del dashboard (tarjetas superiores)
     *
     * Definiciones usadas en TODO el controlador (deben coincidir en cada
     * endpoint para que los números del dashboard no se contradigan entre sí):
     *   - enviados  = emails.estado = 'enviado'
     *   - aperturas = EMAILS ÚNICOS con al menos un evento 'apertura'
     *   - clics     = EMAILS ÚNICOS con al menos un registro en clics_enlaces
     *   - rebotes   = eventos_email con tipo_evento = 'rebote'
     *   - tasa de X = X / enviados * 100
     */
    public function metricasGenerales(Request $request)
    {
        $rango       = $request->get('rango', '7dias');
        $fechaInicio = $this->getFechaInicioPorRango($rango);

        $enviados = DB::table('emails')
            ->where('estado', 'enviado')
            ->where('fecha_envio', '>=', $fechaInicio)
            ->count();

        $aperturas = DB::table('eventos_email')
            ->where('tipo_evento', 'apertura')
            ->where('fecha_evento', '>=', $fechaInicio)
            ->distinct('email_id')
            ->count('email_id');

        $emailsConClic = DB::table('clics_enlaces')
            ->where('fecha_click', '>=', $fechaInicio)
            ->distinct('email_id')
            ->count('email_id');

        $conversiones = DB::table('clics_enlaces')
            ->join('enlaces_rastreados', 'enlaces_rastreados.id', '=', 'clics_enlaces.enlace_id')
            ->where('clics_enlaces.fecha_click', '>=', $fechaInicio)
            ->where(function ($query) {
                $query->where('enlaces_rastreados.url_original', 'LIKE', '%wa.me%')
                    ->orWhere('enlaces_rastreados.url_original', 'LIKE', '%whatsapp.com%')
                    ->orWhere('enlaces_rastreados.url_original', 'LIKE', '%api.whatsapp%');
            })
            ->distinct()
            ->count('clics_enlaces.contacto_id');

        $rebotes = DB::table('eventos_email')
            ->where('tipo_evento', 'rebote')
            ->where('fecha_evento', '>=', $fechaInicio)
            ->count();

        $tendencias = $this->calcularTendencias($rango, $fechaInicio);

        return response()->json([
            [
                'titulo'    => 'Total Emails Enviados',
                'valor'     => number_format($enviados),
                'cambio'    => $tendencias['enviados']['cambio'],
                'tendencia' => $tendencias['enviados']['tendencia'],
                'icono'     => 'Mail',
                'color'     => 'text-[#01D69D]',
                'bgColor'   => 'bg-[#01D69D]/10',
            ],
            [
                'titulo'    => 'Tasa de Apertura',
                'valor'     => $enviados > 0 ? round(($aperturas / $enviados) * 100, 1) . '%' : '0%',
                'cambio'    => $tendencias['apertura']['cambio'],
                'tendencia' => $tendencias['apertura']['tendencia'],
                'icono'     => 'Eye',
                'color'     => 'text-[#0FB9B1]',
                'bgColor'   => 'bg-[#0FB9B1]/10',
            ],
            [
                'titulo'    => 'Tasa de Clics',
                'valor'     => $enviados > 0 ? round(($emailsConClic / $enviados) * 100, 1) . '%' : '0%',
                'cambio'    => $tendencias['clics']['cambio'],
                'tendencia' => $tendencias['clics']['tendencia'],
                'icono'     => 'MousePointer',
                'color'     => 'text-[#38BDF8]',
                'bgColor'   => 'bg-[#38BDF8]/10',
            ],
            [
                'titulo'    => 'Tasa de Conversión',
                'valor'     => $enviados > 0 ? round(($conversiones / $enviados) * 100, 1) . '%' : '0%',
                'cambio'    => $tendencias['conversion']['cambio'],
                'tendencia' => $tendencias['conversion']['tendencia'],
                'icono'     => 'Target',
                'color'     => 'text-[#8B5CF6]',
                'bgColor'   => 'bg-[#8B5CF6]/10',
            ],
            [
                'titulo'    => 'Tasa de Rebotes',
                'valor'     => $enviados > 0 ? round(($rebotes / $enviados) * 100, 1) . '%' : '0%',
                'cambio'    => $tendencias['rebotes']['cambio'],
                'tendencia' => $tendencias['rebotes']['tendencia'],
                'icono'     => 'AlertTriangle',
                'color'     => 'text-[#FB7185]',
                'bgColor'   => 'bg-[#FB7185]/10',
            ],
        ]);
    }

    /**
     * Envíos por día con aperturas y clics (últimos N días)
     *
     * CORRECCIÓN: antes contaba TODOS los eventos de apertura/clic (filas
     * crudas), así que un email abierto 3 veces sumaba 3 aperturas el mismo
     * día y podía superar a "enviados". Ahora cuenta EMAILS ÚNICOS por día,
     * igual que las tarjetas superiores.
     */
    public function enviosPorDia(Request $request)
    {
        $dias        = $request->get('dias', 7);
        $fechaInicio = now()->subDays($dias - 1)->startOfDay();

        $enviadosPorDia = DB::table('emails')
            ->selectRaw('DATE(fecha_envio) as dia, COUNT(*) as enviados')
            ->where('estado', 'enviado')
            ->where('fecha_envio', '>=', $fechaInicio)
            ->groupByRaw('DATE(fecha_envio)')
            ->pluck('enviados', 'dia');

        $aperturasPorDia = DB::table('eventos_email')
            ->selectRaw('DATE(fecha_evento) as dia, COUNT(DISTINCT email_id) as abiertos')
            ->where('tipo_evento', 'apertura')
            ->where('fecha_evento', '>=', $fechaInicio)
            ->groupByRaw('DATE(fecha_evento)')
            ->pluck('abiertos', 'dia');

        $clicsPorDia = DB::table('clics_enlaces')
            ->selectRaw('DATE(fecha_click) as dia, COUNT(DISTINCT email_id) as clics')
            ->where('fecha_click', '>=', $fechaInicio)
            ->groupByRaw('DATE(fecha_click)')
            ->pluck('clics', 'dia');

        $diasUnicos = $enviadosPorDia->keys()->merge($aperturasPorDia->keys())->merge($clicsPorDia->keys())->unique()->sort()->values();

        $data = $diasUnicos->map(fn($dia) => [
            'dia'      => $this->getNombreDiaEspañol(date('D', strtotime($dia))),
            'enviados' => (int) ($enviadosPorDia[$dia] ?? 0),
            'abiertos' => (int) ($aperturasPorDia[$dia] ?? 0),
            'clics'    => (int) ($clicsPorDia[$dia] ?? 0),
        ]);

        return response()->json($data->values()->all());
    }

    /**
     * Tendencia mensual (últimos 6 meses)
     *
     * CORRECCIÓN: mismo problema que enviosPorDia — aperturas y clics ahora
     * cuentan emails únicos por mes, no eventos/filas crudas.
     */
    public function tendenciaMensual()
    {
        $fechaInicio = now()->subMonths(5)->startOfMonth();

        $enviadosPorMes = DB::table('emails')
            ->selectRaw('DATE_FORMAT(fecha_envio, "%Y-%m") as mes_key, DATE_FORMAT(fecha_envio, "%b") as mes, COUNT(*) as enviados')
            ->where('estado', 'enviado')
            ->where('fecha_envio', '>=', $fechaInicio)
            ->groupByRaw('DATE_FORMAT(fecha_envio, "%Y-%m"), DATE_FORMAT(fecha_envio, "%b")')
            ->get()->keyBy('mes_key');

        $aperturasPorMes = DB::table('eventos_email')
            ->selectRaw('DATE_FORMAT(fecha_evento, "%Y-%m") as mes_key, COUNT(DISTINCT email_id) as aperturas')
            ->where('tipo_evento', 'apertura')
            ->where('fecha_evento', '>=', $fechaInicio)
            ->groupByRaw('DATE_FORMAT(fecha_evento, "%Y-%m")')
            ->pluck('aperturas', 'mes_key');

        $clicsPorMes = DB::table('clics_enlaces')
            ->selectRaw('DATE_FORMAT(fecha_click, "%Y-%m") as mes_key, COUNT(DISTINCT email_id) as clics')
            ->where('fecha_click', '>=', $fechaInicio)
            ->groupByRaw('DATE_FORMAT(fecha_click, "%Y-%m")')
            ->pluck('clics', 'mes_key');

        $mesesUnicos = $enviadosPorMes->keys()->merge($aperturasPorMes->keys())->merge($clicsPorMes->keys())->unique()->sort()->values();

        $mesesEsp = [
            'Jan' => 'Ene', 'Feb' => 'Feb', 'Mar' => 'Mar',
            'Apr' => 'Abr', 'May' => 'May', 'Jun' => 'Jun',
            'Jul' => 'Jul', 'Aug' => 'Ago', 'Sep' => 'Sep',
            'Oct' => 'Oct', 'Nov' => 'Nov', 'Dec' => 'Dic',
        ];

        $data = $mesesUnicos->map(function($mesKey) use ($enviadosPorMes, $aperturasPorMes, $clicsPorMes, $mesesEsp) {
            $mesIngles = $enviadosPorMes->has($mesKey) ? $enviadosPorMes[$mesKey]->mes : date('M', strtotime($mesKey . '-01'));
            return [
                'mes'       => $mesesEsp[$mesIngles] ?? $mesIngles,
                'enviados'  => (int) ($enviadosPorMes[$mesKey]->enviados ?? 0),
                'aperturas' => (int) ($aperturasPorMes[$mesKey] ?? 0),
                'clics'     => (int) ($clicsPorMes[$mesKey] ?? 0),
            ];
        });

        return response()->json($data->values()->all());
    }

    /**
     * Rendimiento por campaña (barra horizontal del dashboard)
     *
     * CORRECCIÓN PRINCIPAL: antes la tasa de clics se calculaba como
     * clics_totales / (enviados * total_enlaces), una fórmula completamente
     * distinta a la de la tarjeta "Tasa de Clics" del dashboard (que usa
     * emails_con_clic / enviados). Eso hacía que una campaña con buena
     * apertura mostrara una tasa de clics casi en 0%, y que los números no
     * cuadraran entre secciones del dashboard. Ahora usa la MISMA fórmula
     * en todos lados: clics = emails únicos que dieron clic / enviados.
     *
     * También se eliminó el doble LEFT JOIN (apertura + rebote a la vez),
     * que generaba un producto cartesiano innecesario; ahora son subconsultas
     * independientes agregadas en PHP, igual que en metricasGenerales().
     */
    public function rendimientoCampanias(Request $request)
    {
        $limite = $request->get('limite', 10);

        $campanias = DB::table('campanias')
            ->select('id', 'nombre as campaña', 'created_at')
            ->orderByDesc('created_at')
            ->limit($limite)
            ->get();

        if ($campanias->isEmpty()) {
            return response()->json([]);
        }

        $campaniaIds = $campanias->pluck('id');

        $enviadosPorCampania = DB::table('emails')
            ->whereIn('campania_id', $campaniaIds)
            ->where('estado', 'enviado')
            ->groupBy('campania_id')
            ->selectRaw('campania_id, COUNT(*) as total')
            ->pluck('total', 'campania_id');

        $aperturasPorCampania = DB::table('eventos_email')
            ->join('emails', 'eventos_email.email_id', '=', 'emails.id')
            ->whereIn('emails.campania_id', $campaniaIds)
            ->where('eventos_email.tipo_evento', 'apertura')
            ->groupBy('emails.campania_id')
            ->selectRaw('emails.campania_id as campania_id, COUNT(DISTINCT eventos_email.email_id) as total')
            ->pluck('total', 'campania_id');

        $rebotesPorCampania = DB::table('eventos_email')
            ->join('emails', 'eventos_email.email_id', '=', 'emails.id')
            ->whereIn('emails.campania_id', $campaniaIds)
            ->where('eventos_email.tipo_evento', 'rebote')
            ->groupBy('emails.campania_id')
            ->selectRaw('emails.campania_id as campania_id, COUNT(*) as total')
            ->pluck('total', 'campania_id');

        // Clics = emails ÚNICOS que hicieron clic (misma definición que la
        // tarjeta "Tasa de Clics" del dashboard general).
        $clicsPorCampania = DB::table('clics_enlaces')
            ->whereIn('campania_id', $campaniaIds)
            ->groupBy('campania_id')
            ->selectRaw('campania_id, COUNT(DISTINCT email_id) as total')
            ->pluck('total', 'campania_id');

        // Conversiones = contactos ÚNICOS que hicieron clic en enlace WhatsApp
        $conversionesPorCampania = DB::table('clics_enlaces')
            ->join('enlaces_rastreados', 'enlaces_rastreados.id', '=', 'clics_enlaces.enlace_id')
            ->whereIn('clics_enlaces.campania_id', $campaniaIds)
            ->where(function ($query) {
                $query->where('enlaces_rastreados.url_original', 'LIKE', '%wa.me%')
                    ->orWhere('enlaces_rastreados.url_original', 'LIKE', '%whatsapp.com%')
                    ->orWhere('enlaces_rastreados.url_original', 'LIKE', '%api.whatsapp%');
            })
            ->groupBy('clics_enlaces.campania_id')
            ->selectRaw('clics_enlaces.campania_id as campania_id, COUNT(DISTINCT clics_enlaces.contacto_id) as total')
            ->pluck('total', 'campania_id');

        $data = $campanias->map(function ($c) use ($enviadosPorCampania, $aperturasPorCampania, $rebotesPorCampania, $clicsPorCampania, $conversionesPorCampania) {
            return $this->formatearRendimiento(
                $c->campaña,
                (int) ($enviadosPorCampania[$c->id] ?? 0),
                (int) ($aperturasPorCampania[$c->id] ?? 0),
                (int) ($clicsPorCampania[$c->id] ?? 0),
                (int) ($rebotesPorCampania[$c->id] ?? 0),
                (int) ($conversionesPorCampania[$c->id] ?? 0)
            );
        });

        return response()->json($data->values()->all());
    }

    /**
     * Distribución de clics por enlace (pie chart).
     * Nota: aquí sí se usa el TOTAL de clics por enlace (no emails únicos),
     * porque el objetivo de este widget es medir qué enlace concentra más
     * interacción, no una tasa relativa a enviados. Es un concepto distinto
     * a "tasa de clics" y no debe compararse contra "enviados".
     */
    public function clicsPorEnlace(Request $request)
    {
        $limite     = $request->get('limite', 6);
        $campaniaId = $request->get('campania_id');

        if (!$campaniaId) {
            $campaniaId = DB::table('campanias')->orderByDesc('created_at')->value('id');
        }

        $enlaces = DB::table('clics_enlaces')
            ->join('enlaces_rastreados', 'enlaces_rastreados.id', '=', 'clics_enlaces.enlace_id')
            ->where('clics_enlaces.campania_id', $campaniaId)
            ->selectRaw('enlaces_rastreados.url_original, COUNT(*) as total_clics')
            ->groupBy('enlaces_rastreados.url_original')
            ->get();

        $agrupados = [];
        foreach ($enlaces as $enlace) {
            $dominio = $this->extraerDominio($enlace->url_original);
            $agrupados[$dominio] = ($agrupados[$dominio] ?? 0) + $enlace->total_clics;
        }

        $total = array_sum($agrupados);
        $data  = collect($agrupados)
            ->map(fn($clics, $nombre) => [
                'nombre'     => $nombre,
                'clics'      => $clics,
                'porcentaje' => $total > 0 ? round(($clics / $total) * 100) : 0,
            ])
            ->sortByDesc('clics')
            ->take($limite)
            ->values()
            ->all();

        return response()->json($data);
    }

    public function listaCampanias()
    {
        return response()->json(
            DB::table('campanias')->select('id', 'nombre')->orderByDesc('created_at')->get()
        );
    }

    // =========================================================================
    // DETALLE DE CAMPAÑA
    // =========================================================================

    /**
     * Gráficas del detalle de una campaña
     * (rendimiento + clics por enlace + envíos por día filtrados por fecha)
     *
     * CORRECCIÓN: misma fórmula de "clics" que rendimientoCampanias()
     * (emails únicos / enviados), y aperturas/clics por día ahora se
     * deduplican por email_id.
     */
    public function obtenerGraficasCampania(Request $request)
    {
        $campaniaId = $request->get('campania_id');
        $desde      = $request->get('desde');
        $hasta      = $request->get('hasta');

        $rendimiento = [$this->calcularRendimientoCampania($campaniaId)];

        // --- Clics por enlace ---
        $enlacesRaw = DB::table('clics_enlaces')
            ->join('enlaces_rastreados', 'enlaces_rastreados.id', '=', 'clics_enlaces.enlace_id')
            ->where('clics_enlaces.campania_id', $campaniaId)
            ->selectRaw('enlaces_rastreados.url_original, COUNT(*) as total_clics')
            ->groupBy('enlaces_rastreados.url_original')
            ->get();

        $agrupados  = [];
        foreach ($enlacesRaw as $e) {
            $d = $this->extraerDominio($e->url_original);
            $agrupados[$d] = ($agrupados[$d] ?? 0) + $e->total_clics;
        }
        $totalCl = array_sum($agrupados);
        $clicsPorEnlace = collect($agrupados)
            ->map(fn($c, $n) => ['nombre' => $n, 'clics' => $c, 'porcentaje' => $totalCl > 0 ? round(($c / $totalCl) * 100) : 0])
            ->sortByDesc('clics')->take(6)->values()->all();

        // --- Envíos por día ---
        $fechaInicio = $desde ? Carbon::parse($desde)->startOfDay() : now()->subDays(29)->startOfDay();
        $fechaFin    = $hasta ? Carbon::parse($hasta)->endOfDay()   : now()->endOfDay();

        $enviosPorDia = $this->calcularEnviosPorDiaCampania($campaniaId, $fechaInicio, $fechaFin);

        return response()->json([
            'rendimiento'    => $rendimiento,
            'clicsPorEnlace' => $clicsPorEnlace,
            'enviosPorDia'   => $enviosPorDia,
        ]);
    }

    public function enviosPorDiaCampania(Request $request)
    {
        $campaniaId  = $request->get('campania_id');
        $desde       = $request->get('desde');
        $hasta       = $request->get('hasta');
        $fechaInicio = $desde ? Carbon::parse($desde)->startOfDay() : now()->subDays(29)->startOfDay();
        $fechaFin    = $hasta ? Carbon::parse($hasta)->endOfDay()   : now()->endOfDay();

        return response()->json($this->calcularEnviosPorDiaCampania($campaniaId, $fechaInicio, $fechaFin));
    }

    /**
     * CORRECCIÓN: aperturas y clics por mes ahora cuentan emails únicos
     * (antes contaban filas/eventos crudos, inflando el número si un
     * contacto abría el mismo correo varias veces).
     */
    public function tendenciaMensualCampania(Request $request)
    {
        $campaniaId = $request->get('campania_id');

        $data = DB::table('emails')
            ->select(DB::raw('DATE_FORMAT(fecha_envio, "%Y-%m") as mes_key'), DB::raw('DATE_FORMAT(fecha_envio, "%b %Y") as mes'), DB::raw('COUNT(*) as enviados'))
            ->where('campania_id', $campaniaId)->where('estado', 'enviado')
            ->groupBy(DB::raw('DATE_FORMAT(fecha_envio, "%Y-%m")'), DB::raw('DATE_FORMAT(fecha_envio, "%b %Y")'))->orderBy('mes_key')->get();

        $emailIds = DB::table('emails')->where('campania_id', $campaniaId)->where('estado', 'enviado')->pluck('id');

        $aperturasPorMes = DB::table('eventos_email')
            ->select(DB::raw('DATE_FORMAT(fecha_evento, "%Y-%m") as mes_key'), DB::raw('COUNT(DISTINCT email_id) as total'))
            ->whereIn('email_id', $emailIds)->where('tipo_evento', 'apertura')
            ->groupBy(DB::raw('DATE_FORMAT(fecha_evento, "%Y-%m")'))->pluck('total', 'mes_key');

        $clicsPorMes = DB::table('clics_enlaces')
            ->select(DB::raw('DATE_FORMAT(fecha_click, "%Y-%m") as mes_key'), DB::raw('COUNT(DISTINCT email_id) as total'))
            ->where('campania_id', $campaniaId)
            ->groupBy(DB::raw('DATE_FORMAT(fecha_click, "%Y-%m")'))->pluck('total', 'mes_key');

        $result = $data->map(fn($row) => [
            'mes'       => $row->mes,
            'enviados'  => (int) $row->enviados,
            'aperturas' => (int) ($aperturasPorMes[$row->mes_key] ?? 0),
            'clics'     => (int) ($clicsPorMes[$row->mes_key]    ?? 0),
        ]);

        return response()->json($result);
    }

    public function clicsPorEnlaceCampania(Request $request)
    {
        return $this->clicsPorEnlace($request);
    }

    public function rendimientoCampania(Request $request)
    {
        $campaniaId = $request->get('campania_id');
        return response()->json([$this->calcularRendimientoCampania($campaniaId)]);
    }

    // =========================================================================
    // WIDGETS DE RESUMEN
    // =========================================================================

    /**
     * CORRECCIÓN: antes clasificaba dispositivo POR EVENTO, así que un
     * contacto que abría el mismo correo desde el celular y luego desde la
     * PC se contaba en las dos categorías a la vez (los porcentajes podían
     * sumar más de 100%). Ahora solo se usa la PRIMERA apertura de cada
     * email para clasificar el dispositivo, así cada email cuenta una sola
     * vez.
     *
     * Ahora también acepta opcionalmente ?rango= para filtrar por el mismo
     * período que las tarjetas superiores del dashboard.
     */
    public function dispositivosMasUsados(Request $request)
    {
        $rango       = $request->get('rango');
        $fechaInicio = $rango ? $this->getFechaInicioPorRango($rango) : null;

        $primerosIds = DB::table('eventos_email')
            ->selectRaw('MIN(id) as id')
            ->where('tipo_evento', 'apertura')
            ->whereNotNull('user_agent')
            ->when($fechaInicio, fn($q) => $q->where('fecha_evento', '>=', $fechaInicio))
            ->groupBy('email_id');

        $resultados = DB::table('eventos_email')
            ->joinSub($primerosIds, 'primeros', 'eventos_email.id', '=', 'primeros.id')
            ->selectRaw("
                CASE
                    WHEN eventos_email.user_agent REGEXP '(Mobile|Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini|Windows Phone)'
                         AND eventos_email.user_agent NOT REGEXP '(Tablet|iPad|Kindle|PlayBook|Silk)' THEN 'Móvil'
                    WHEN eventos_email.user_agent REGEXP '(Tablet|iPad|Kindle|PlayBook|Silk|Nexus 7|Nexus 10)'
                         OR eventos_email.user_agent LIKE '%Tablet%' THEN 'Tablet'
                    ELSE 'Escritorio'
                END as dispositivo,
                COUNT(*) as aperturas
            ")
            ->groupBy('dispositivo')
            ->orderByDesc('aperturas')
            ->get();

        $total = $resultados->sum('aperturas');
        $movil = $resultados->firstWhere('dispositivo', 'Móvil')->aperturas ?? 0;

        return response()->json([
            'dispositivo_principal' => $resultados->first()->dispositivo ?? 'Escritorio',
            'porcentaje_movil'      => $total > 0 ? round(($movil / $total) * 100) : 0,
            'distribucion'          => $resultados->map(fn($i) => [
                'dispositivo' => $i->dispositivo,
                'porcentaje'  => $total > 0 ? round(($i->aperturas / $total) * 100) : 0,
            ]),
        ]);
    }

    /**
     * CORRECCIÓN: antes promediaba el tiempo hasta CADA evento de apertura,
     * así que un contacto que abre el correo 5 veces sesgaba el promedio
     * hacia sus propios reaperturas. Ahora solo se toma la PRIMERA apertura
     * de cada email.
     */
    public function tiempoPromedioApertura(Request $request)
    {
        $rango       = $request->get('rango');
        $fechaInicio = $rango ? $this->getFechaInicioPorRango($rango) : null;

        $primeraApertura = DB::table('eventos_email')
            ->selectRaw('email_id, MIN(fecha_evento) as primera_apertura')
            ->where('tipo_evento', 'apertura')
            ->when($fechaInicio, fn($q) => $q->where('fecha_evento', '>=', $fechaInicio))
            ->groupBy('email_id');

        $resultado = DB::table('emails')
            ->joinSub($primeraApertura, 'primeras', 'emails.id', '=', 'primeras.email_id')
            ->whereNotNull('emails.fecha_envio')
            ->selectRaw('AVG(TIMESTAMPDIFF(MINUTE, emails.fecha_envio, primeras.primera_apertura)) as minutos_promedio')
            ->first();

        $horas = $resultado->minutos_promedio ? round($resultado->minutos_promedio / 60, 1) : null;

        return response()->json([
            'horas'   => $horas,
            'formato' => $horas !== null ? $horas . ' horas' : 'Sin datos',
        ]);
    }

    public function campaniasActivas()
    {
        $activas = DB::table('campanias')->whereIn('estado', ['programada', 'en_proceso'])->count();
        $total   = DB::table('campanias')->count();

        return response()->json([
            'activas'            => $activas,
            'total'              => $total,
            'porcentaje_activas' => $total > 0 ? round(($activas / $total) * 100) : 0,
        ]);
    }

    public function resumenRapido(Request $request)
    {
        $tiempo       = $this->tiempoPromedioApertura($request)->getData(true);
        $dispositivos = $this->dispositivosMasUsados($request)->getData(true);
        $campanias    = $this->campaniasActivas()->getData(true);

        $iconoDispositivo = match ($dispositivos['dispositivo_principal'] ?? 'Escritorio') {
            'Móvil'     => 'Smartphone',
            'Tablet'    => 'Tablet',
            default      => 'Monitor',
        };

        return response()->json([
            ['titulo' => 'Tiempo Promedio de Apertura', 'valor' => $tiempo['formato'],                              'icono' => 'Clock',          'color' => 'text-[#38BDF8]', 'bgColor' => 'bg-[#38BDF8]/10'],
            ['titulo' => 'Dispositivos Más Usados',     'valor' => ($dispositivos['porcentaje_movil'] ?? 0) . '% Móvil', 'icono' => $iconoDispositivo, 'color' => 'text-[#0FB9B1]', 'bgColor' => 'bg-[#0FB9B1]/10'],
            ['titulo' => 'Campañas Activas',            'valor' => $campanias['activas'] ?? 0,                     'icono' => 'Mail',           'color' => 'text-[#C4B5FD]', 'bgColor' => 'bg-[#C4B5FD]/10'],
        ]);
    }

    // =========================================================================
    // HELPERS PRIVADOS
    // =========================================================================

    private function getFechaInicioPorRango($rango): Carbon
    {
        return match ($rango) {
            'hoy'    => now()->startOfDay(),
            '7dias'  => now()->subDays(6)->startOfDay(),
            '30dias' => now()->subDays(29)->startOfDay(),
            '3meses' => now()->subMonths(3)->startOfDay(),
            'anio'   => now()->startOfYear(),
            default  => now()->subDays(6)->startOfDay(),
        };
    }

    /**
     * Calcula el rendimiento (enviados/apertura/clics/rebotes) de UNA
     * campaña, usando la misma fórmula de clics que rendimientoCampanias():
     * emails únicos que dieron clic / enviados. Centralizado aquí para que
     * rendimientoCampania() y obtenerGraficasCampania() nunca se desincronicen.
     */
    private function calcularRendimientoCampania($campaniaId): array
    {
        $nombre   = DB::table('campanias')->where('id', $campaniaId)->value('nombre');
        $emailIds = DB::table('emails')->where('campania_id', $campaniaId)->where('estado', 'enviado')->pluck('id');
        $enviados = $emailIds->count();

        $aperturas = DB::table('eventos_email')->whereIn('email_id', $emailIds)->where('tipo_evento', 'apertura')->distinct('email_id')->count('email_id');
        $rebotes   = DB::table('eventos_email')->whereIn('email_id', $emailIds)->where('tipo_evento', 'rebote')->count();
        $clics     = DB::table('clics_enlaces')->where('campania_id', $campaniaId)->distinct('email_id')->count('email_id');

        $conversiones = DB::table('clics_enlaces')
            ->join('enlaces_rastreados', 'enlaces_rastreados.id', '=', 'clics_enlaces.enlace_id')
            ->where('clics_enlaces.campania_id', $campaniaId)
            ->where(function ($query) {
                $query->where('enlaces_rastreados.url_original', 'LIKE', '%wa.me%')
                    ->orWhere('enlaces_rastreados.url_original', 'LIKE', '%whatsapp.com%')
                    ->orWhere('enlaces_rastreados.url_original', 'LIKE', '%api.whatsapp%');
            })
            ->distinct()
            ->count('clics_enlaces.contacto_id');

        return $this->formatearRendimiento($nombre, $enviados, $aperturas, $clics, $rebotes, $conversiones);
    }

    private function formatearRendimiento(string $campania, int $enviados, int $aperturas, int $clics, int $rebotes, int $conversiones = 0): array
    {
        return [
            'campaña'    => $campania,
            'enviados'   => $enviados,
            'apertura'   => $enviados > 0 ? round(($aperturas / $enviados) * 100, 1) : 0,
            'clics'      => $enviados > 0 ? round(($clics / $enviados) * 100, 1) : 0,
            'conversion' => $enviados > 0 ? round(($conversiones / $enviados) * 100, 1) : 0,
            'rebotes'    => $enviados > 0 ? round(($rebotes / $enviados) * 100, 1) : 0,
        ];
    }

    /**
     * Envíos/aperturas/clics por día de UNA campaña, en un rango de fechas.
     * Aperturas y clics deduplicados por email_id (ver corrección en
     * enviosPorDia()).
     */
    private function calcularEnviosPorDiaCampania($campaniaId, Carbon $fechaInicio, Carbon $fechaFin): array
    {
        $enviadosPorDia = DB::table('emails')
            ->selectRaw('DATE(fecha_envio) as dia, COUNT(*) as enviados')
            ->where('campania_id', $campaniaId)->where('estado', 'enviado')
            ->whereBetween('fecha_envio', [$fechaInicio, $fechaFin])
            ->groupByRaw('DATE(fecha_envio)')->pluck('enviados', 'dia');

        $aperturasPorDia = DB::table('eventos_email')
            ->join('emails as em', 'eventos_email.email_id', '=', 'em.id')
            ->selectRaw('DATE(eventos_email.fecha_evento) as dia, COUNT(DISTINCT eventos_email.email_id) as abiertos')
            ->where('em.campania_id', $campaniaId)->where('eventos_email.tipo_evento', 'apertura')
            ->whereBetween('eventos_email.fecha_evento', [$fechaInicio, $fechaFin])
            ->groupByRaw('DATE(eventos_email.fecha_evento)')->pluck('abiertos', 'dia');

        $clicsPorDia = DB::table('clics_enlaces')
            ->selectRaw('DATE(fecha_click) as dia, COUNT(DISTINCT email_id) as clics')
            ->where('campania_id', $campaniaId)
            ->whereBetween('fecha_click', [$fechaInicio, $fechaFin])
            ->groupByRaw('DATE(fecha_click)')->pluck('clics', 'dia');

        $diasUnicos = $enviadosPorDia->keys()->merge($aperturasPorDia->keys())->merge($clicsPorDia->keys())->unique()->sort()->values();

        return $diasUnicos->map(fn($dia) => [
            'dia'      => date('d/m', strtotime($dia)),
            'enviados' => (int) ($enviadosPorDia[$dia]  ?? 0),
            'abiertos' => (int) ($aperturasPorDia[$dia] ?? 0),
            'clics'    => (int) ($clicsPorDia[$dia]     ?? 0),
        ])->values()->all();
    }

    /**
     * Calcula tendencias reales comparando período actual vs período anterior de igual duración.
     */
    private function calcularTendencias($rango, Carbon $fechaInicio): array
    {
        $duracion            = (int) now()->diffInDays($fechaInicio) + 1;
        $fechaAnteriorInicio = $fechaInicio->copy()->subDays($duracion);
        $fechaAnteriorFin    = $fechaInicio->copy()->subSecond();

        // Período actual
        $envA  = DB::table('emails')->where('estado', 'enviado')->where('fecha_envio', '>=', $fechaInicio)->count();
        $aprA  = DB::table('eventos_email')->where('tipo_evento', 'apertura')->where('fecha_evento', '>=', $fechaInicio)->distinct('email_id')->count('email_id');
        $clkA  = DB::table('clics_enlaces')->where('fecha_click', '>=', $fechaInicio)->distinct('email_id')->count('email_id');
        $cnvA  = DB::table('clics_enlaces')
            ->join('enlaces_rastreados', 'enlaces_rastreados.id', '=', 'clics_enlaces.enlace_id')
            ->where('clics_enlaces.fecha_click', '>=', $fechaInicio)
            ->where(function ($query) {
                $query->where('enlaces_rastreados.url_original', 'LIKE', '%wa.me%')
                    ->orWhere('enlaces_rastreados.url_original', 'LIKE', '%whatsapp.com%')
                    ->orWhere('enlaces_rastreados.url_original', 'LIKE', '%api.whatsapp%');
            })
            ->distinct()
            ->count('clics_enlaces.contacto_id');
        $rebA  = DB::table('eventos_email')->where('tipo_evento', 'rebote')->where('fecha_evento', '>=', $fechaInicio)->count();

        // Período anterior
        $envP  = DB::table('emails')->where('estado', 'enviado')->whereBetween('fecha_envio', [$fechaAnteriorInicio, $fechaAnteriorFin])->count();
        $aprP  = DB::table('eventos_email')->where('tipo_evento', 'apertura')->whereBetween('fecha_evento', [$fechaAnteriorInicio, $fechaAnteriorFin])->distinct('email_id')->count('email_id');
        $clkP  = DB::table('clics_enlaces')->whereBetween('fecha_click', [$fechaAnteriorInicio, $fechaAnteriorFin])->distinct('email_id')->count('email_id');
        $cnvP  = DB::table('clics_enlaces')
            ->join('enlaces_rastreados', 'enlaces_rastreados.id', '=', 'clics_enlaces.enlace_id')
            ->whereBetween('clics_enlaces.fecha_click', [$fechaAnteriorInicio, $fechaAnteriorFin])
            ->where(function ($query) {
                $query->where('enlaces_rastreados.url_original', 'LIKE', '%wa.me%')
                    ->orWhere('enlaces_rastreados.url_original', 'LIKE', '%whatsapp.com%')
                    ->orWhere('enlaces_rastreados.url_original', 'LIKE', '%api.whatsapp%');
            })
            ->distinct()
            ->count('clics_enlaces.contacto_id');
        $rebP  = DB::table('eventos_email')->where('tipo_evento', 'rebote')->whereBetween('fecha_evento', [$fechaAnteriorInicio, $fechaAnteriorFin])->count();

        return [
            'enviados' => $this->calcularCambio($envA, $envP),
            'apertura' => $this->calcularCambio(
                $envA > 0 ? round(($aprA / $envA) * 100, 1) : 0,
                $envP > 0 ? round(($aprP / $envP) * 100, 1) : 0
            ),
            'clics'    => $this->calcularCambio(
                $envA > 0 ? round(($clkA / $envA) * 100, 1) : 0,
                $envP > 0 ? round(($clkP / $envP) * 100, 1) : 0
            ),
            'conversion' => $this->calcularCambio(
                $envA > 0 ? round(($cnvA / $envA) * 100, 1) : 0,
                $envP > 0 ? round(($cnvP / $envP) * 100, 1) : 0
            ),
            'rebotes'  => $this->calcularCambio(
                $envA > 0 ? round(($rebA / $envA) * 100, 1) : 0,
                $envP > 0 ? round(($rebP / $envP) * 100, 1) : 0,
                true // rebotes: subir es malo
            ),
        ];
    }

    private function calcularCambio(float $actual, float $anterior, bool $invertir = false): array
    {
        if ($anterior == 0) {
            $t = $actual > 0 ? ($invertir ? 'down' : 'up') : 'neutral';
            return ['cambio' => $actual > 0 ? '+∞' : '0%', 'tendencia' => $t];
        }
        $pct = round((($actual - $anterior) / $anterior) * 100, 1);
        $tendencia = match (true) {
            $pct > 0  => $invertir ? 'down' : 'up',
            $pct < 0  => $invertir ? 'up'   : 'down',
            default   => 'neutral',
        };
        return ['cambio' => ($pct >= 0 ? '+' : '') . $pct . '%', 'tendencia' => $tendencia];
    }

    private function extraerDominio(string $url): string
    {
        if (preg_match('/^(?:https?:\/\/)?(?:www\.)?([^\/?#\.]+)(?:\.[^\/?#]+)?(?:[\/?#]|$)/i', $url, $m)) {
            return ucfirst(strtolower($m[1]));
        }
        return substr($url, 0, 30);
    }

    private function getNombreDiaEspañol(string $diaIngles): string
    {
        return ['Mon' => 'Lun', 'Tue' => 'Mar', 'Wed' => 'Mié', 'Thu' => 'Jue', 'Fri' => 'Vie', 'Sat' => 'Sáb', 'Sun' => 'Dom'][$diaIngles] ?? $diaIngles;
    }
}