<?php

namespace App\Services\Mail\Dto;


class EmailMessageDto
{
    public function __construct(
        public readonly string $to,
        public readonly ?string $toName = null,
        public readonly string $subject,
        public readonly string $htmlBody,
        public readonly ?string $textBody = null,
        public readonly ?string $fromEmail = null,
        public readonly ?string $fromName = null,
        public readonly array $cc = [],
        public readonly array $bcc = [],
        public readonly array $replyTo = [],
        public readonly array $attachments = [], // ['path' => 'file.txt', 'name' => 'archivo.txt']
        public readonly array $headers = [],      // Headers personalizados
        public readonly ?string $templateId = null,
        public readonly array $templateData = [],
        public readonly array $tags = [],         // Para tracking/segmentación
        public readonly ?string $trackingId = null
    ) {}
}
