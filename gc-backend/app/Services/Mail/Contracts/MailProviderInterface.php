<?php

namespace App\Services\Mail\Contracts;

interface MailProviderInterface
{
    /** Envía un correo */
    public function send(string $to, string $subject, string $htmlBody, array $attachments = []): bool;

    /** Verifica si la conexión/configuración  */
    public function testConnection(): bool;

    /** Nombre identificador del proveedor */
    public function getProviderName(): string;

    /** Uso de cuota (solo para proveedores que lo soporten como SES) */
    public function getQuotaUsage(): array;

    /** Verifica que la configuración sea válida */
    public function verifyConfiguration(): bool;
}
