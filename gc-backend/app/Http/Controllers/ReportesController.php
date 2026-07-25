<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportesController extends Controller
{
    /**
     * Métricas generales del dashboard
     */
    public function metricasGenerales(Request $request)
    {
        $rango = $request->get('rango', '7dias');
        $fechaInicio = $this->getFechaInicioPorRango($rango);

        // Emails enviados en el período
        $enviados = DB::table('emails')
            ->where('created_at', '>=', $fechaInicio)
            ->count();

        // Emails entregados en el período (más preciso)
        $entregados = DB::table('emails')
            ->whereNotNull('fecha_entrega')
            ->where('fecha_entrega', '>=', $fechaInicio)
            ->where('created_at', '>=', $fechaInicio) // consistencia
            ->count();

        // Aperturas únicas (personas que abrieron)
        $aperturas = DB::table('eventos_email')
            ->where('tipo_evento', 'apertura')
            ->where('fecha_evento', '>=', $fechaInicio)
            ->distinct('email_id')
            ->count('email_id');

        // Clics únicos
        $clics = DB::table('eventos_email')
            ->where('tipo_evento', 'clic')
            ->where('fecha_evento', '>=', $fechaInicio)
            ->distinct('email_id')
            ->count('email_id');

        // Rebotes solo permanentes (estándar industria)
        $rebotes = DB::table('eventos_email')
            ->where('tipo_evento', 'rebote')
            ->where('tipo_rebote', 'Permanent')
            ->where('fecha_evento', '>=', $fechaInicio)
            ->count();

        $tendencias = $this->calcularTendencias($rango);

        return response()->json([
            [
                'titulo' => 'Total Emails Enviados',
                'valor' => number_format($enviados),
                'cambio' => $tendencias['enviados']['cambio'] ?? '0%',
                'tendencia' => $tendencias['enviados']['tendencia'] ?? 'neutral',
                'icono' => 'Mail',
                'color' => 'text-[#01D69D]',
                'bgColor' => 'bg-[#01D69D]/10',
            ],
            [
                'titulo' => 'Tasa de Apertura',
                'valor' => $entregados > 0 ? round(($aperturas / $entregados) * 100, 1) . '%' : '0%',
                'cambio' => $tendencias['apertura']['cambio'] ?? '0%',
                'tendencia' => $tendencias['apertura']['tendencia'] ?? 'neutral',
                'icono' => 'Eye',
                'color' => 'text-[#0FB9B1]',
                'bgColor' => 'bg-[#0FB9B1]/10',
            ],
            [
                'titulo' => 'Tasa de Clics',
                'valor' => $entregados > 0 ? round(($clics / $entregados) * 100, 1) . '%' : '0%',
                'cambio' => $tendencias['clics']['cambio'] ?? '0%',
                'tendencia' => $tendencias['clics']['tendencia'] ?? 'neutral',
                'icono' => 'MousePointer',
                'color' => 'text-[#38BDF8]',
                'bgColor' => 'bg-[#38BDF8]/10',
            ],
            [
                'titulo' => 'Tasa de Rebotes',
                'valor' => $entregados > 0 ? round(($rebotes / $entregados) * 100, 1) . '%' : '0%',
                'cambio' => $tendencias['rebotes']['cambio'] ?? '0%',
                'tendencia' => $tendencias['rebotes']['tendencia'] ?? 'neutral',
                'icono' => 'AlertTriangle',
                'color' => 'text-[#FB7185]',
                'bgColor' => 'bg-[#FB7185]/10',
            ],
        ]);
    }

    /**
     * Envíos por día con aperturas y clics
     */
    public function enviosPorDia(Request $request)
    {
        $dias = $request->get('dias', 7);
        $fechaInicio = now()->subDays($dias - 1)->startOfDay();

        $resultados = DB::table('emails')
            ->select(
                DB::raw('DATE(emails.created_at) as fecha'),
                DB::raw('DATE_FORMAT(emails.created_at, "%a") as dia'),
                DB::raw('COUNT(DISTINCT emails.id) as enviados'),
                DB::raw('COUNT(DISTINCT CASE WHEN eventos_apertura.id IS NOT NULL THEN emails.id END) as abiertos'),
                DB::raw('COUNT(DISTINCT CASE WHEN eventos_clic.id IS NOT NULL THEN emails.id END) as clics')
            )
            ->leftJoin('eventos_email as eventos_apertura', function ($join) {
                $join->on('emails.id', '=', 'eventos_apertura.email_id')
                    ->where('eventos_apertura.tipo_evento', 'apertura');
            })
            ->leftJoin('eventos_email as eventos_clic', function ($join) {
                $join->on('emails.id', '=', 'eventos_clic.email_id')
                    ->where('eventos_clic.tipo_evento', 'clic');
            })
            ->where('emails.created_at', '>=', $fechaInicio)
            ->groupBy('fecha', 'dia')
            ->orderBy('fecha')
            ->get();

        // Formatear para el frontend
        $data = $resultados->map(function ($item) {
            return [
                'dia' => $this->getNombreDiaEspañol($item->dia),
                'enviados' => (int) $item->enviados,
                'abiertos' => (int) $item->abiertos,
                'clics' => (int) $item->clics,
            ];
        });

        return response()->json($data);
    }

    /**
     * Tendencia mensual de envíos, aperturas y clics
     */
    public function tendenciaMensual()
    {
        $resultados = DB::table('emails')
            ->select(
                DB::raw('MONTH(emails.created_at) as mes_num'),
                DB::raw('MONTHNAME(emails.created_at) as mes'),
                DB::raw('COUNT(DISTINCT emails.id) as enviados'),
                DB::raw('COUNT(DISTINCT CASE WHEN eventos_apertura.id IS NOT NULL THEN emails.id END) as aperturas'),
                DB::raw('COUNT(DISTINCT CASE WHEN eventos_clic.id IS NOT NULL THEN emails.id END) as clics')
            )
            ->leftJoin('eventos_email as eventos_apertura', function ($join) {
                $join->on('emails.id', '=', 'eventos_apertura.email_id')
                    ->where('eventos_apertura.tipo_evento', 'apertura');
            })
            ->leftJoin('eventos_email as eventos_clic', function ($join) {
                $join->on('emails.id', '=', 'eventos_clic.email_id')
                    ->where('eventos_clic.tipo_evento', 'clic');
            })
            ->where('emails.created_at', '>=', now()->subMonths(5)->startOfMonth())
            ->groupBy('mes_num', 'mes')
            ->orderBy('mes_num')
            ->get();

        // Traducir meses al español
        $mesesEspañol = [
            'January' => 'Ene',
            'February' => 'Feb',
            'March' => 'Mar',
            'April' => 'Abr',
            'May' => 'May',
            'June' => 'Jun',
            'July' => 'Jul',
            'August' => 'Ago',
            'September' => 'Sep',
            'October' => 'Oct',
            'November' => 'Nov',
            'December' => 'Dic',
        ];

        $data = $resultados->map(function ($item) use ($mesesEspañol) {
            return [
                'mes' => $mesesEspañol[$item->mes] ?? substr($item->mes, 0, 3),
                'enviados' => (int) $item->enviados,
                'aperturas' => (int) $item->aperturas,
                'clics' => (int) $item->clics,
            ];
        });

        return response()->json($data);
    }

    /**
     * Rendimiento por campaña con todas las métricas
     */
    // public function rendimientoCampanias(Request $request)
    // {
    //     $limite = $request->get('limite', 10);

    //     $resultados = DB::table('campanias')
    //         ->select(
    //             'campanias.nombre as campaña',
    //             DB::raw('COUNT(DISTINCT emails.id) as enviados'),
    //             DB::raw('COUNT(DISTINCT CASE WHEN eventos_apertura.id IS NOT NULL THEN emails.id END) as aperturas'),
    //             DB::raw('COUNT(DISTINCT CASE WHEN eventos_clic.id IS NOT NULL THEN emails.id END) as clics'),
    //             DB::raw('COUNT(DISTINCT CASE WHEN eventos_rebote.id IS NOT NULL THEN emails.id END) as rebotes')
    //         )
    //         ->leftJoin('emails', 'campanias.id', '=', 'emails.campania_id')
    //         ->leftJoin('eventos_email as eventos_apertura', function ($join) {
    //             $join->on('emails.id', '=', 'eventos_apertura.email_id')
    //                 ->where('eventos_apertura.tipo_evento', 'apertura');
    //         })
    //         ->leftJoin('eventos_email as eventos_clic', function ($join) {
    //             $join->on('emails.id', '=', 'eventos_clic.email_id')
    //                 ->where('eventos_clic.tipo_evento', 'clic');
    //         })
    //         ->leftJoin('eventos_email as eventos_rebote', function ($join) {
    //             $join->on('emails.id', '=', 'eventos_rebote.email_id')
    //                 ->where('eventos_rebote.tipo_evento', 'rebote');
    //         })
    //         ->groupBy('campanias.id', 'campanias.nombre')
    //         ->orderByDesc('enviados')
    //         ->limit($limite)
    //         ->get();

    //     $data = $resultados->map(function ($item) {
    //         $apertura = $item->enviados > 0 ? round(($item->aperturas / $item->enviados) * 100, 1) : 0;
    //         $clicsRate = $item->enviados > 0 ? round(($item->clics / $item->enviados) * 100, 1) : 0;
    //         $rebotesRate = $item->enviados > 0 ? round(($item->rebotes / $item->enviados) * 100, 1) : 0;

    //         return [
    //             'campaña' => $item->campaña,
    //             'enviados' => (int) $item->enviados,
    //             'apertura' => $apertura,
    //             'clics' => $clicsRate,
    //             'rebotes' => $rebotesRate,
    //         ];
    //     });

    //     return response()->json($data);
    // }

    //!Funcion de prueba 18 - 02 - 2026 - 4Z4C
    public function rendimientoCampanias(Request $request)
    {
        $limite = $request->get('limite', 10);

        $resultados = DB::table('campanias')
            ->select(
                'campanias.id',
                'campanias.nombre as campaña',
                'campanias.created_at',
                DB::raw('COUNT(DISTINCT emails.id) as enviados'),
                DB::raw('COUNT(DISTINCT CASE WHEN eventos_apertura.id IS NOT NULL THEN emails.id END) as aperturas'),
                DB::raw('COUNT(DISTINCT CASE WHEN eventos_rebote.id IS NOT NULL THEN emails.id END) as rebotes'),
                // 👇 Subqueries independientes, sin producto cartesiano
                DB::raw('(SELECT COUNT(*) FROM clics_enlaces WHERE clics_enlaces.campania_id = campanias.id) as clics'),
                DB::raw('(SELECT COUNT(DISTINCT id) FROM enlaces_rastreados WHERE enlaces_rastreados.campania_id = campanias.id) as total_enlaces')
            )
            ->leftJoin('emails', 'campanias.id', '=', 'emails.campania_id')
            ->leftJoin('eventos_email as eventos_apertura', function ($join) {
                $join->on('emails.id', '=', 'eventos_apertura.email_id')
                    ->where('eventos_apertura.tipo_evento', 'apertura');
            })
            ->leftJoin('eventos_email as eventos_rebote', function ($join) {
                $join->on('emails.id', '=', 'eventos_rebote.email_id')
                    ->where('eventos_rebote.tipo_evento', 'rebote');
            })
            ->groupBy('campanias.id', 'campanias.nombre', 'campanias.created_at')
            ->orderByDesc('campanias.created_at')
            ->limit($limite)
            ->get();

        $data = $resultados->map(function ($item) {
            $totalPosible = $item->enviados * $item->total_enlaces;

            $apertura = $item->enviados > 0 ? round(($item->aperturas / $item->enviados) * 100, 1) : 0;
            $clicsRate = $totalPosible > 0 ? round(($item->clics / $totalPosible) * 100, 1) : 0;
            $rebotesRate = $item->enviados > 0 ? round(($item->rebotes / $item->enviados) * 100, 1) : 0;

            return [
                'campaña' => $item->campaña,
                'enviados' => (int) $item->enviados,
                'apertura' => $apertura,
                'clics' => $clicsRate,
                'rebotes' => $rebotesRate,
            ];
        });

        return response()->json($data);
    }

    /**
     * Distribución de clics por enlace
     */
    public function clicsPorEnlace(Request $request)
    {
        $limite = $request->get('limite', 6);

        //18-02-4z4c
        $campaniaId = $request->get('campania_id');

        //18-02-4z4c
        if (!$campaniaId) {
            $campaniaId = DB::table('campanias')
                ->orderByDesc('created_at')
                ->value('id');
        }

        // $enlaces = DB::table('enlaces_rastreados')
        //     ->select('url_original', 'total_clics')
        //     ->where('total_clics', '>', 0)
        //     ->get();

        //18-02-4z4c
        $enlaces = DB::table('enlaces_rastreados')
            ->select('url_original', 'total_clics')
            ->where('total_clics', '>', 0)
            ->where('campania_id', $campaniaId)
            ->get();

        // Agrupamos por dominio
        $agrupados = [];
        foreach ($enlaces as $enlace) {
            $url = $enlace->url_original;

            if (preg_match('/^(?:https?:\/\/)?(?:www\.)?([^\/?#\.]+)(?:\.[^\/?#]+)?(?:[\/?#]|$)/i', $url, $matches)) {
                $dominio = ucfirst(strtolower($matches[1]));
            } else {
                $dominio = substr($url, 0, 30);
            }

            $agrupados[$dominio] = ($agrupados[$dominio] ?? 0) + $enlace->total_clics;
        }

        $data = collect($agrupados)
            ->map(fn($clics, $nombre) => ['nombre' => $nombre, 'clics' => $clics])
            ->sortByDesc('clics')
            ->take($limite);

        $total = $data->sum('clics');

        $data = $data->map(fn($item) => [
            'nombre' => $item['nombre'],
            'clics' => $item['clics'],
            'porcentaje' => $total > 0 ? round(($item['clics'] / $total) * 100) : 0,
        ]);

        return response()->json($data->values()->all());
    }

    public function listaCampanias()
    {
        $campanias = DB::table('campanias')
            ->select('id', 'nombre')
            ->orderByDesc('created_at')
            ->get();

        return response()->json($campanias);
    }

    /**
     * Dispositivos más usados para abrir emails
     */
    public function dispositivosMasUsados()
    {
        $resultados = DB::table('eventos_email')
            ->selectRaw("
            CASE
                WHEN user_agent REGEXP '(Mobile|Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini|Windows Phone)'
                     AND user_agent NOT REGEXP '(Tablet|iPad|Kindle|PlayBook|Silk)' THEN 'Móvil'
                WHEN user_agent REGEXP '(Tablet|iPad|Kindle|PlayBook|Silk|Nexus 7|Nexus 10)'
                     OR user_agent LIKE '%Tablet%' THEN 'Tablet'
                ELSE 'Escritorio'
            END as dispositivo,
            COUNT(DISTINCT email_id) as aperturas
        ")
            ->where('tipo_evento', 'apertura')
            ->whereNotNull('user_agent')
            ->groupBy('dispositivo')
            ->orderByDesc('aperturas')
            ->get();

        $total = $resultados->sum('aperturas');

        $movil = $resultados->firstWhere('dispositivo', 'Móvil')->aperturas ?? 0;

        return response()->json([
            'dispositivo_principal' => $resultados->first()->dispositivo ?? 'Escritorio',
            'porcentaje_movil' => $total > 0 ? round(($movil / $total) * 100) : 0,
            'distribucion' => $resultados->map(fn($item) => [
                'dispositivo' => $item->dispositivo,
                'porcentaje' => $total > 0 ? round(($item->aperturas / $total) * 100) : 0,
            ]),
        ]);
    }

    /**
     * Tiempo promedio de apertura después del envío
     */
    public function tiempoPromedioApertura()
    {
        $resultado = DB::table('eventos_email as aperturas')
            ->select(
                DB::raw('AVG(TIMESTAMPDIFF(MINUTE, emails.fecha_entrega, aperturas.fecha_evento)) as minutos_promedio')
            )
            ->join('emails', 'aperturas.email_id', '=', 'emails.id')
            ->where('aperturas.tipo_evento', 'apertura')
            ->whereNotNull('emails.fecha_entrega')
            ->whereNotNull('aperturas.fecha_evento')
            ->first();

        $horas = $resultado->minutos_promedio ? round($resultado->minutos_promedio / 60, 1) : 2.3;

        return response()->json([
            'horas' => $horas,
            'formato' => $horas . ' horas',
        ]);
    }

    /**
     * Campañas activas actualmente
     */
    public function campaniasActivas()
    {
        $activas = DB::table('campanias')
            ->whereIn('estado', ['programada', 'en_proceso'])
            ->count();

        $total = DB::table('campanias')->count();

        return response()->json([
            'activas' => $activas,
            'total' => $total,
            'porcentaje_activas' => $total > 0 ? round(($activas / $total) * 100) : 0,
        ]);
    }

    /**
     * Resumen rápido con todas las métricas adicionales
     */
    public function resumenRapido()
    {
        $tiempoResponse = $this->tiempoPromedioApertura();
        $dispositivosResponse = $this->dispositivosMasUsados();
        $campaniasResponse = $this->campaniasActivas();

        $tiempo = $tiempoResponse->getData(true);
        $dispositivos = $dispositivosResponse->getData(true);
        $campanias = $campaniasResponse->getData(true);

        // Icono dinámico según el dispositivo que más aperturas tuvo
        $iconoDispositivo = match ($dispositivos['dispositivo_principal'] ?? 'Escritorio') {
            'Móvil' => 'Smartphone',
            'Tablet' => 'Tablet',
            'Escritorio' => 'Monitor',
            default => 'Smartphone',
        };

        return response()->json([
            [
                'titulo' => 'Tiempo Promedio de Apertura',
                'valor' => $tiempo['formato'],
                'icono' => 'Clock',
                'color' => 'text-[#38BDF8]',
                'bgColor' => 'bg-[#38BDF8]/10',
            ],
            [
                'titulo' => 'Dispositivos Más Usados',
                'valor' => ($dispositivos['porcentaje_movil'] ?? 0) . '% Móvil',
                'icono' => $iconoDispositivo,
                'color' => 'text-[#0FB9B1]',
                'bgColor' => 'bg-[#0FB9B1]/10',
            ],
            [
                'titulo' => 'Campañas Activas',
                'valor' => $campanias['activas'] ?? 0,
                'icono' => 'Mail',
                'color' => 'text-[#C4B5FD]',
                'bgColor' => 'bg-[#C4B5FD]/10',
            ],
        ]);
    }

    /**
     * Métodos auxiliares
     */
    private function getFechaInicioPorRango($rango)
    {
        switch ($rango) {
            case 'hoy':
                return now()->startOfDay();
            case '7dias':
                return now()->subDays(6)->startOfDay();
            case '30dias':
                return now()->subDays(29)->startOfDay();
            case '3meses':
                return now()->subMonths(3)->startOfDay();
            case 'anio':
                return now()->startOfYear();
            default:
                return now()->subDays(6)->startOfDay();
        }
    }

    private function calcularTendencias($rango)
    {
        //statc
        return [
            'enviados' => ['cambio' => '+20.1%', 'tendencia' => 'up'],
            'apertura' => ['cambio' => '+2.3%', 'tendencia' => 'up'],
            'clics' => ['cambio' => '+0.5%', 'tendencia' => 'up'],
            'rebotes' => ['cambio' => '-0.3%', 'tendencia' => 'down'],
        ];
    }

    private function getNombreDiaEspañol($diaIngles)
    {
        $dias = [
            'Mon' => 'Lun',
            'Tue' => 'Mar',
            'Wed' => 'Mié',
            'Thu' => 'Jue',
            'Fri' => 'Vie',
            'Sat' => 'Sáb',
            'Sun' => 'Dom',
        ];
        return $dias[$diaIngles] ?? $diaIngles;
    }



    //!Endpoints nuevas agregadas exclusivamente para
    //!el detalle de cada campaña.
    // 1. Envíos por día filtrado por campaña
    public function enviosPorDiaCampania(Request $request)
    {
        $campaniaId = $request->get('campania_id');
        $desde = $request->get('desde'); // "2026-02-01"
        $hasta = $request->get('hasta'); // "2026-02-28"

        // Si no viene rango, usar los últimos 30 días
        $fechaInicio = $desde ? \Carbon\Carbon::parse($desde)->startOfDay() : now()->subDays(29)->startOfDay();
        $fechaFin = $hasta ? \Carbon\Carbon::parse($hasta)->endOfDay() : now()->endOfDay();

        $enviadosPorDia = DB::table('emails')
            ->selectRaw('DATE(created_at) as dia, COUNT(*) as enviados')
            ->where('campania_id', $campaniaId)
            ->whereBetween('created_at', [$fechaInicio, $fechaFin])
            ->groupByRaw('DATE(created_at)')
            ->pluck('enviados', 'dia');

        $aperturasPorDia = DB::table('emails')
            ->join('eventos_email as ev', function ($join) {
                $join->on('ev.email_id', '=', 'emails.id')
                    ->where('ev.tipo_evento', 'apertura');
            })
            ->selectRaw('DATE(emails.created_at) as dia, COUNT(ev.id) as abiertos')
            ->where('emails.campania_id', $campaniaId)
            ->whereBetween('emails.created_at', [$fechaInicio, $fechaFin])
            ->groupByRaw('DATE(emails.created_at)')
            ->pluck('abiertos', 'dia');

        $clicsPorDia = DB::table('clics_enlaces')
            ->selectRaw('DATE(fecha_click) as dia, COUNT(*) as clics')
            ->where('campania_id', $campaniaId)
            ->whereBetween('fecha_click', [$fechaInicio, $fechaFin])
            ->groupByRaw('DATE(fecha_click)')
            ->pluck('clics', 'dia');

        $diasUnicos = $enviadosPorDia->keys()
            ->merge($aperturasPorDia->keys())
            ->merge($clicsPorDia->keys())
            ->unique()->sort()->values();

        $data = $diasUnicos->map(fn($dia) => [
            'dia' => date('d/m', strtotime($dia)),
            'enviados' => (int) ($enviadosPorDia[$dia] ?? 0),
            'abiertos' => (int) ($aperturasPorDia[$dia] ?? 0),
            'clics' => (int) ($clicsPorDia[$dia] ?? 0),
        ]);

        return response()->json($data->values()->all());
    }

    // 2. Tendencia mensual filtrada por campaña
    public function tendenciaMensualCampania(Request $request)
    {
        $campaniaId = $request->get('campania_id');

        $data = DB::table('emails')
            ->select(
                DB::raw('DATE_FORMAT(created_at, "%Y-%m") as mes_key'),
                DB::raw('DATE_FORMAT(created_at, "%b %Y") as mes'),
                DB::raw('COUNT(*) as enviados')
            )
            ->where('campania_id', $campaniaId)
            ->groupBy(DB::raw('DATE_FORMAT(created_at, "%Y-%m")'), DB::raw('DATE_FORMAT(created_at, "%b %Y")'))
            ->orderBy('mes_key')
            ->get();

        $emailIds = DB::table('emails')
            ->where('campania_id', $campaniaId)
            ->pluck('id');

        $aperturasPorMes = DB::table('eventos_email')
            ->select(DB::raw('DATE_FORMAT(created_at, "%Y-%m") as mes_key'), DB::raw('COUNT(*) as total'))
            ->whereIn('email_id', $emailIds)
            ->where('tipo_evento', 'apertura')
            ->groupBy(DB::raw('DATE_FORMAT(created_at, "%Y-%m")'))
            ->pluck('total', 'mes_key');

        $clicsPorMes = DB::table('clics_enlaces')
            ->select(DB::raw('DATE_FORMAT(fecha_click, "%Y-%m") as mes_key'), DB::raw('COUNT(*) as total'))
            ->where('campania_id', $campaniaId)
            ->groupBy(DB::raw('DATE_FORMAT(fecha_click, "%Y-%m")'))
            ->pluck('total', 'mes_key');

        $result = $data->map(fn($row) => [
            'mes' => $row->mes,
            'enviados' => (int) $row->enviados,
            'aperturas' => (int) ($aperturasPorMes[$row->mes_key] ?? 0),
            'clics' => (int) ($clicsPorMes[$row->mes_key] ?? 0),
        ]);

        return response()->json($result);
    }

    // 3. Clics por enlace filtrado por campaña (ya lo tienes, solo agrégalo como alias)
    public function clicsPorEnlaceCampania(Request $request)
    {
        $campaniaId = $request->get('campania_id');
        $limite = $request->get('limite', 6);

        $enlaces = DB::table('enlaces_rastreados')
            ->select('url_original', 'total_clics')
            ->where('total_clics', '>', 0)
            ->where('campania_id', $campaniaId)
            ->get();

        $agrupados = [];
        foreach ($enlaces as $enlace) {
            $url = $enlace->url_original;
            if (preg_match('/^(?:https?:\/\/)?(?:www\.)?([^\/?#\.]+)(?:\.[^\/?#]+)?(?:[\/?#]|$)/i', $url, $matches)) {
                $dominio = ucfirst(strtolower($matches[1]));
            } else {
                $dominio = substr($url, 0, 30);
            }
            $agrupados[$dominio] = ($agrupados[$dominio] ?? 0) + $enlace->total_clics;
        }

        $data = collect($agrupados)
            ->map(fn($clics, $nombre) => ['nombre' => $nombre, 'clics' => $clics])
            ->sortByDesc('clics')
            ->take($limite);

        $total = $data->sum('clics');
        $data = $data->map(fn($item) => [
            'nombre' => $item['nombre'],
            'clics' => $item['clics'],
            'porcentaje' => $total > 0 ? round(($item['clics'] / $total) * 100) : 0,
        ]);

        return response()->json($data->values()->all());
    }

    // 4. Rendimiento general de la campaña (para el bar chart)
    public function rendimientoCampania(Request $request)
    {
        $campaniaId = $request->get('campania_id');

        $emailIds = DB::table('emails')
            ->where('campania_id', $campaniaId)
            ->pluck('id');

        $enviados = $emailIds->count();
        $aperturas = DB::table('eventos_email')->whereIn('email_id', $emailIds)->where('tipo_evento', 'apertura')->count();
        $rebotes = DB::table('eventos_email')->whereIn('email_id', $emailIds)->where('tipo_evento', 'rebote')->count();
        $clics = DB::table('clics_enlaces')->where('campania_id', $campaniaId)->count();
        $totalEnlaces = DB::table('enlaces_rastreados')->where('campania_id', $campaniaId)->count();
        $totalPosible = $enviados * $totalEnlaces;

        return response()->json([
            [
                'campaña' => DB::table('campanias')->where('id', $campaniaId)->value('nombre'),
                'enviados' => $enviados,
                'apertura' => $enviados > 0 ? round(($aperturas / $enviados) * 100, 1) : 0,
                'clics' => $totalPosible > 0 ? round(($clics / $totalPosible) * 100, 1) : 0,
                'rebotes' => $enviados > 0 ? round(($rebotes / $enviados) * 100, 1) : 0,
            ]
        ]);
    }














}
