<?php

namespace App\Services\Mail\Providers;

use Aws\Ses\SesClient;
use Aws\Exception\AwsException;
use Illuminate\Support\Facades\Log;

class AmazonSesProvider extends BaseMailProvider
{
    protected SesClient $sesClient;

    public function __construct(array $config)
    {
        $this->providerName = 'amazon_ses';
        parent::__construct($config);
    }

    protected function initializeClient(): void
    {
        $this->sesClient = new SesClient([
            'version' => 'latest',
            'region'  => $this->config['region'],
            'credentials' => [
                'key'    => $this->config['key'],
                'secret' => $this->config['secret'],
            ],
        ]);
    }

    protected function buildEmailData(string $to, string $subject, string $htmlBody, array $attachments = []): array
    {
        $data = [
            'Source' => $this->config['from_email'],
            'Destination' => [
                'ToAddresses' => [$to],
            ],
            'Message' => [
                'Subject' => [
                    'Data'    => $subject,
                    'Charset' => 'UTF-8',
                ],
                'Body' => [
                    'Html' => [
                        'Data'    => $htmlBody,
                        'Charset' => 'UTF-8',
                    ],
                    'Text' => [
                        'Data'    => strip_tags($htmlBody),
                        'Charset' => 'UTF-8',
                    ],
                ],
            ],
        ];

        if (!empty($this->config['configuration_set'])) {
            $data['ConfigurationSetName'] = $this->config['configuration_set'];
        }

        if (!empty($this->config['reply_to'])) {
            $data['ReplyToAddresses'] = [$this->config['reply_to']];
        }

        return $data;
    }

    protected function doSend(array|object $emailData): bool
    {
        $result = $this->sesClient->sendEmail($emailData);
        return !empty($result['MessageId']);
    }

    protected function performConnectionTest(): bool
    {
        $this->sesClient->getSendQuota();
        return true;
    }

    public function getQuotaUsage(): array
    {
        try {
            $result = $this->sesClient->getSendQuota();
            return [
                'max_24_hours'     => $result['Max24HourSend'],
                'sent_last_24h'    => $result['SentLast24Hours'],
                'max_send_rate'    => $result['MaxSendRate'],
            ];
        } catch (AwsException $e) {
            Log::error('Error obteniendo cuota SES', ['error' => $e->getMessage()]);
            return [];
        }
    }
}
