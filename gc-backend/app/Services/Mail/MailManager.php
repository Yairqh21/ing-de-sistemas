<?php

namespace App\Services\Mail;

use App\Services\Mail\Contracts\MailProviderInterface;
use App\Services\Mail\Providers\AmazonSesProvider;
use App\Services\Mail\Providers\LaravelMailProvider;
use Illuminate\Support\Facades\Log;

class MailManager
{
    /** @var MailProviderInterface[] */
    protected array $providers = [];

    public function __construct()
    {
        // Lee la cadena de proveedores: MAIL_FALLBACK_CHAIN=smtp,ses (CSV) o solo MAIL_MAILER
        $chain = config('mail.fallback_chain', config('mail.default', 'smtp'));
        $drivers = is_array($chain) ? $chain : array_filter(array_map('trim', explode(',', $chain)));

        foreach ($drivers as $driver) {
            try {
                $this->providers[] = self::resolveProvider($driver);
            } catch (\Throwable $e) {
                Log::warning("MailManager: proveedor '{$driver}' no se pudo inicializar", ['error' => $e->getMessage()]);
            }
        }

        if (empty($this->providers)) {
            // Último recurso: LaravelMailProvider (SMTP nativo de Laravel)
            $this->providers[] = new LaravelMailProvider();
        }
    }

    public function getProvider(): MailProviderInterface
    {
        return $this->providers[0] ?? $this->resolveProvider('smtp');
    }

    public function send(string $to, string $subject, string $htmlBody, array $attachments = []): bool
    {
        $lastException = null;

        foreach ($this->providers as $provider) {
            $name = class_basename($provider);
            try {
                Log::info("MailManager: intentando envío con {$name}", ['to' => $to]);
                $result = $provider->send(to: $to, subject: $subject, htmlBody: $htmlBody, attachments: $attachments);
                if ($result) {
                    Log::info("MailManager: envío exitoso con {$name}");
                    return true;
                }
                Log::warning("MailManager: {$name} retornó false, intentando siguiente");
            } catch (\Throwable $e) {
                $lastException = $e;
                Log::warning("MailManager: {$name} falló, intentando siguiente", ['error' => $e->getMessage()]);
            }
        }

        throw new \Exception(
            'Todos los proveedores fallaron. Último error: ' . ($lastException?->getMessage() ?? 'desconocido')
        );
    }

    public static function resolveProvider(string $driver, array $overrideConfig = []): MailProviderInterface
    {
        return match ($driver) {
            'ses' => new AmazonSesProvider([
                'region'            => $overrideConfig['region'] ?? config('services.ses.region'),
                'key'               => $overrideConfig['key'] ?? config('services.ses.key'),
                'secret'            => $overrideConfig['secret'] ?? config('services.ses.secret'),
                'from_email'        => $overrideConfig['from_email'] ?? config('mail.from.address'),
                'configuration_set' => $overrideConfig['configuration_set'] ?? config('services.ses.configuration_set'),
                'reply_to'          => $overrideConfig['reply_to'] ?? config('mail.from.address'),
            ]),
            default => new LaravelMailProvider(),
        };
    }
}
