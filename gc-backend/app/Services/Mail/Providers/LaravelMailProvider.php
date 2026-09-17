<?php

namespace App\Services\Mail\Providers;

use App\Services\Mail\GenericMail;
use Illuminate\Support\Facades\Mail;

class LaravelMailProvider extends BaseMailProvider
{
    public function __construct(array $config = [])
    {
        $this->providerName = 'laravel_mail';
        parent::__construct($config);
    }

    protected function initializeClient(): void
    {
        // No necesita cliente externo
    }

    protected function buildEmailData(string $to, string $subject, string $htmlBody, array $attachments = []): array
    {
        return compact('to', 'subject', 'htmlBody', 'attachments');
    }

    protected function doSend(array|object $data): bool
    {
        Mail::to($data['to'])->send(new GenericMail(
            $data['subject'],
            $data['htmlBody'],
            $data['attachments']
        ));

        return true; // Mail::send lanza excepción si falla
    }

    protected function performConnectionTest(): bool
    {
        return true; // Laravel maneja esto internamente
    }
}
