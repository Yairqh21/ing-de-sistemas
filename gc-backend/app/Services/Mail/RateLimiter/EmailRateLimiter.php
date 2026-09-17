<?php

namespace App\Services\Mail\RateLimiter;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

/**
 * ⚠️ CRÍTICO: Rate Limiter para evitar exceder límites de proveedores
 *
 * Amazon SES tiene límites:
 * - Tasa de envío: 14 emails/segundo (sandbox) o personalizado
 * - Cuota diaria: 50,000 emails/día o personalizado
 */
class EmailRateLimiter
{
    private const CACHE_PREFIX = 'email_rate_limit:';
    private const DAILY_QUOTA_PREFIX = 'email_daily_quota:';

    /**
     * Límites por proveedor (emails por segundo)
     */
    private array $providerLimits = [
        'ses' => 14,        // Amazon SES sandbox
        'sendgrid' => 50,   // SendGrid
        'mailgun' => 100,   // Mailgun
        'laravel' => 1000,  // Sin límite real
    ];

    /**
     * Cuotas diarias por proveedor
     */
    private array $dailyQuotas = [
        'ses' => 50000,
        'sendgrid' => 100000,
        'mailgun' => 100000,
        'laravel' => PHP_INT_MAX,
    ];

    /**
     * Verificar si se puede enviar respetando el rate limit
     */
    public function canSend(string $provider, int $emailsToSend = 1): bool
    {
        // 1. Verificar rate limit por segundo
        if (!$this->checkRateLimit($provider, $emailsToSend)) {
            return false;
        }

        // 2. Verificar cuota diaria
        if (!$this->checkDailyQuota($provider, $emailsToSend)) {
            return false;
        }

        return true;
    }

    /**
     * Verificar rate limit por segundo
     */
    private function checkRateLimit(string $provider, int $emailsToSend): bool
    {
        $limit = $this->providerLimits[$provider] ?? 10;
        $cacheKey = self::CACHE_PREFIX . $provider . ':second:' . now()->format('Y-m-d H:i:s');

        $currentCount = Cache::get($cacheKey, 0);

        if ($currentCount + $emailsToSend > $limit) {
            Log::warning("Rate limit por segundo excedido", [
                'provider' => $provider,
                'current' => $currentCount,
                'limit' => $limit,
                'attempted' => $emailsToSend,
            ]);
            return false;
        }

        return true;
    }

    /**
     * Verificar cuota diaria
     */
    private function checkDailyQuota(string $provider, int $emailsToSend): bool
    {
        $quota = $this->dailyQuotas[$provider] ?? 10000;
        $cacheKey = self::DAILY_QUOTA_PREFIX . $provider . ':' . now()->format('Y-m-d');

        $currentCount = Cache::get($cacheKey, 0);

        if ($currentCount + $emailsToSend > $quota) {
            Log::warning("Cuota diaria excedida", [
                'provider' => $provider,
                'current' => $currentCount,
                'quota' => $quota,
                'attempted' => $emailsToSend,
            ]);
            return false;
        }

        return true;
    }

    /**
     * Incrementar contador después de envío exitoso
     */
    public function incrementSent(string $provider, int $count = 1): void
    {
        // Incrementar contador por segundo (expira en 2 segundos)
        $secondKey = self::CACHE_PREFIX . $provider . ':second:' . now()->format('Y-m-d H:i:s');
        Cache::put($secondKey, Cache::get($secondKey, 0) + $count, 2);

        // Incrementar contador diario (expira al día siguiente)
        $dailyKey = self::DAILY_QUOTA_PREFIX . $provider . ':' . now()->format('Y-m-d');
        $expiresAt = now()->endOfDay()->addSeconds(3600); // +1 hora de buffer
        Cache::put($dailyKey, Cache::get($dailyKey, 0) + $count, $expiresAt);
    }

    /**
     * Obtener uso actual del rate limit
     */
    public function getCurrentUsage(string $provider): array
    {
        $secondKey = self::CACHE_PREFIX . $provider . ':second:' . now()->format('Y-m-d H:i:s');
        $dailyKey = self::DAILY_QUOTA_PREFIX . $provider . ':' . now()->format('Y-m-d');

        return [
            'provider' => $provider,
            'per_second' => [
                'current' => Cache::get($secondKey, 0),
                'limit' => $this->providerLimits[$provider] ?? 10,
            ],
            'daily' => [
                'current' => Cache::get($dailyKey, 0),
                'quota' => $this->dailyQuotas[$provider] ?? 10000,
            ],
        ];
    }

    /**
     * Resetear contadores (útil para testing)
     */
    public function resetCounters(string $provider): void
    {
        $secondKey = self::CACHE_PREFIX . $provider . ':second:' . now()->format('Y-m-d H:i:s');
        $dailyKey = self::DAILY_QUOTA_PREFIX . $provider . ':' . now()->format('Y-m-d');

        Cache::forget($secondKey);
        Cache::forget($dailyKey);
    }

    /**
     * Configurar límites personalizados (útil para cuentas SES productivas)
     */
    public function setProviderLimits(string $provider, int $perSecond, int $perDay): void
    {
        $this->providerLimits[$provider] = $perSecond;
        $this->dailyQuotas[$provider] = $perDay;

        Log::info("Límites personalizados configurados", [
            'provider' => $provider,
            'per_second' => $perSecond,
            'per_day' => $perDay,
        ]);
    }

    /**
     * Obtener tiempo de espera recomendado
     */
    public function getRecommendedDelay(string $provider): int
    {
        $limit = $this->providerLimits[$provider] ?? 10;
        $secondKey = self::CACHE_PREFIX . $provider . ':second:' . now()->format('Y-m-d H:i:s');
        $currentCount = Cache::get($secondKey, 0);

        if ($currentCount >= $limit) {
            return 1; // Esperar 1 segundo
        }

        // Calcular delay óptimo para distribuir envíos
        return (int) ceil(1000 / $limit); // Milisegundos entre emails
    }
}
