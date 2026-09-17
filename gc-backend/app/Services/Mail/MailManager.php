<?php

namespace App\Services\Mail;

use App\Services\Mail\Contracts\MailProviderInterface;
use App\Services\Mail\Providers\AmazonSesProvider;
use App\Services\Mail\Providers\LaravelMailProvider;

class MailManager
{
    protected MailProviderInterface $provider;

    public function __construct()
    {
        $driver = config('mail.default', 'smtp');
        $this->provider = $this->resolveProvider($driver);
    }

    public function getProvider(): MailProviderInterface
    {
        return $this->provider;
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
