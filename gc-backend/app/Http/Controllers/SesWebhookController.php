<?php

namespace App\Http\Controllers;

use App\Models\Email;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Http;

class SesWebhookController extends Controller
{
    /**
     * Manejar webhook de Amazon SES via SNS
     */
    public function manejarWebhook(Request $request)
    {
        // Obtener el cuerpo crudo
        $payload = $request->getContent();
        $message = json_decode($payload, true);

        // Validar que sea un mensaje JSON válido
        if (json_last_error() !== JSON_ERROR_NONE || !is_array($message)) {
            return response()->json(['error' => 'Invalid JSON'], 400);
        }

        // Verificar si es mensaje de SNS
        if (!isset($message['Type'])) {
            Log::warning('Webhook SES sin Type', ['payload' => $message]);
            return response()->json(['error' => 'Invalid webhook format'], 400);
        }

        switch ($message['Type']) {
            case 'SubscriptionConfirmation':
                $this->confirmSubscription($message);
                break;

            case 'Notification':
                $this->processNotification($message);
                break;

            default:
                Log::info('Tipo de mensaje SES ignorado', ['type' => $message['Type']]);
        }

        return response()->json(['status' => 'ok']);
    }

    /**
     * Confirmar suscripción al tópico SNS (necesario la primera vez)
     */
    private function confirmSubscription(array $message): void
    {
        if (!isset($message['SubscribeURL'])) {
            Log::warning('SubscriptionConfirmation sin URL');
            return;
        }

        $response = Http::get($message['SubscribeURL']);

        if ($response->successful()) {
            Log::info('Suscripción a SNS confirmada exitosamente', [
                'url' => $message['SubscribeURL']
            ]);
        } else {
            Log::error('Error al confirmar suscripción SNS', [
                'url' => $message['SubscribeURL'],
                'status' => $response->status()
            ]);
        }
    }

    /**
     * Procesar notificación de evento SES
     */
    private function processNotification(array $message): void
    {
        if (!isset($message['Message'])) {
            Log::warning('Notificación SES sin Message');
            return;
        }

        $notification = json_decode($message['Message'], true);

        if (json_last_error() !== JSON_ERROR_NONE || !is_array($notification)) {
            Log::warning('Message de SES no es JSON válido');
            return;
        }

        $eventType = $notification['eventType'] ?? null;
        $mailData  = $notification['mail'] ?? [];
        $messageId = $mailData['messageId'] ?? null;

        if (!$messageId) {
            Log::warning('Evento SES sin messageId');
            return;
        }

        // Buscar el email enviado por su message_id de SES
        $email = Email::where('message_id_ses', $messageId)->first();

        if (!$email) {
            Log::info('Email no encontrado en BD para evento SES', [
                'messageId' => $messageId,
                'eventType' => $eventType
            ]);
            return;
        }

        // Procesar según el tipo de evento
        switch ($eventType) {
            case 'Send':
                $this->registrarEnvio($email, $notification);
                break;

            case 'Delivery':
                $this->registrarEntrega($email, $notification);
                break;

            case 'Open':
                $this->registrarApertura($email, $notification);
                break;

            case 'Click':
                $this->registrarClic($email, $notification);
                break;

            case 'Bounce':
                $this->registrarRebote($email, $notification);
                break;

            case 'Complaint':
                $this->registrarQueja($email, $notification);
                break;

            case 'Reject':
                $this->registrarRechazo($email, $notification);
                break;

            case 'Rendering Failure':
                $this->registrarFalloRenderizado($email, $notification);
                break;

            case 'DeliveryDelay':
                $this->registrarRetrasoEntrega($email, $notification);
                break;

            default:
                Log::info('Evento SES no manejado', [
                    'eventType' => $eventType,
                    'email_id' => $email->id
                ]);
        }
    }

    private function registrarEnvio(Email $email, array $data): void
    {
        $email->update(['estado' => 'procesando']); // o 'en_cola'

        $this->crearEvento($email, 'envio', $data);
    }

    private function registrarEntrega(Email $email, array $data): void
    {
        $email->update([
            'estado'        => 'enviado',
            'fecha_entrega' => now(),
        ]);

        $this->crearEvento($email, 'entrega', $data);
    }

    private function registrarApertura(Email $email, array $data): void
    {
        $openData = $data['open'] ?? [];

        $this->crearEvento($email, 'apertura', $data, [
            'ip_cliente' => $openData['ipAddress'] ?? null,
            'user_agent' => $openData['userAgent'] ?? null,
        ]);
    }

    private function registrarClic(Email $email, array $data): void
    {
        $clickData = $data['click'] ?? [];
        $link      = $clickData['link'] ?? null;

        $this->crearEvento($email, 'clic', $data, [
            'ip_cliente' => $clickData['ipAddress'] ?? null,
            'user_agent' => $clickData['userAgent'] ?? null,
            'url_clic'   => $link,
        ]);
    }

    private function registrarRebote(Email $email, array $data): void
    {
        $bounceData = $data['bounce'] ?? [];
        $tipo       = $bounceData['bounceType'] ?? 'Unknown'; // Permanent o Transient
        $subtipo    = $bounceData['bounceSubType'] ?? 'Unknown';

        $estado = ($tipo === 'Permanent') ? 'rebote_duro' : 'rebote_suave';

        $email->update([
            'estado' => $estado,
        ]);

        // Opcional: marcar contacto como inválido si es rebote duro
        if ($tipo === 'Permanent') {
            $email->contacto?->update([
                'estado' => 'invalido',
                'subscribed' => false,
            ]);
        }

        $this->crearEvento($email, 'rebote', $data, [
            'tipo_rebote' => $tipo,
            'subtipo_rebote' => $subtipo,
        ]);
    }

    private function registrarQueja(Email $email, array $data): void
    {
        $complaintData = $data['complaint'] ?? [];

        $email->update(['estado' => 'queja']);

        // Marcar contacto como quejado (spam)
        $email->contacto?->update([
            'subscribed' => false,
            'estado' => 'excluido',
            'motivo_baja' => 'Queja por spam (reportado a SES)',
            'fecha_baja' => now(),
        ]);

        $this->crearEvento($email, 'queja', $data, [
            'proveedor_queja' => $complaintData['complainedRecipients'][0]['emailAddress'] ?? null,
            'feedback_type'   => $complaintData['complaintFeedbackType'] ?? null, // abuse, etc.
        ]);
    }

    private function registrarRechazo(Email $email, array $data): void
    {
        $email->update(['estado' => 'rechazado']);

        $this->crearEvento($email, 'rechazo', $data);
    }

    private function registrarFalloRenderizado(Email $email, array $data): void
    {
        $email->update(['estado' => 'fallo_renderizado']);

        $this->crearEvento($email, 'fallo_renderizado', $data);
    }

    private function registrarRetrasoEntrega(Email $email, array $data): void
    {
        $this->crearEvento($email, 'retraso_entrega', $data);
    }

    /**
     * Método auxiliar para crear eventos de forma consistente
     */
    private function crearEvento(Email $email, string $tipo, array $metadata, array $extra = []): void
    {
        $email->eventos()->create(array_merge([
            'tipo_evento'   => $tipo,
            'metadata_json' => $metadata,
            'fecha_evento'  => now(),
        ], $extra));

        Log::info("Evento SES registrado: {$tipo}", [
            'email_id' => $email->id,
            'contacto_id' => $email->contacto_id,
            'campania_id' => $email->campania_id,
        ]);
    }
}
