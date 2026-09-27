<?php
namespace App\Services;

use App\Models\Email;
use App\Models\EventoEmail;
use App\Services\Campanias\TrackingService;
use App\Services\Mail\MailManager;
use App\Services\Mail\RateLimiter\EmailRateLimiter;
use Illuminate\Support\Facades\Log;

class EmailSenderService
{
    private TrackingService $trackingService;
    private MailManager $mailManager;
    private EmailRateLimiter $rateLimiter;

    public function __construct(
        TrackingService $trackingService,
        MailManager $mailManager,
        EmailRateLimiter $rateLimiter
    ) {
        $this->trackingService = $trackingService;
        $this->mailManager = $mailManager;
        $this->rateLimiter = $rateLimiter;
    }

    public function sendBatchEmails($batch, int $limit): int
    {

        $emails = Email::with(['campania', 'contacto'])
            ->select('emails.*')
            ->where('batch_id', $batch->id)
            ->where('estado', 'pendiente')
            ->where('intentos_envio', '<', 3)
            ->limit($limit)
            ->get();

        if ($emails->isEmpty()) {
            return 0;
        }

        // MailManager con soporte de failover multi-proveedor
        $manager = new MailManager();

        $enviados = 0;
        $emailsPorSegundo = ceil(($batch->velocidad_envio ?? 100) / 60);

        //PROCESAMIENTO: Enviar emails respetando rate limit
        foreach ($emails as $email) {

            // Verificar rate limit antes de cada envío
            if (!$this->rateLimiter->canSend($batch->provider, 1)) {
                Log::info("Rate limit alcanzado durante procesamiento", [
                    'batch_id' => $batch->id,
                    'enviados' => $enviados,
                ]);
                break;
            }

            try {
                $this->sendSingleEmail($email, $batch, $manager);
                $enviados++;
                $this->rateLimiter->incrementSent($batch->provider);
            } catch (\Exception $e) {
                $this->handleEmailError($email, $e);
            }

            if ($emailsPorSegundo < 10) {
                usleep(1000000 / $emailsPorSegundo);
            }
        }

        return $enviados;
    }

    // private function sendSingleEmail($email, $batch, $provider): void
    // {
    //     // Personalizar contenido
    //     $htmlPersonalizado = $this->personalizarContenido(
    //         $batch->contenido_html_base,
    //         $email->contacto,
    //         $email
    //     );

    //     // ✅ Reemplazar token genérico por el tracking_token de ESTE contacto
    //     $htmlPersonalizado = $this->trackingService
    //         ->personalizarTokensParaContacto($htmlPersonalizado, $email->tracking_token);

    //     $asuntoPersonalizado = $this->personalizarAsunto(
    //         $batch->asunto_base,
    //         $email->contacto
    //     );

    //     //Log::debug('Contenido HTML personalizado:', [$htmlPersonalizado]);

    //     $asuntoPersonalizado = $this->personalizarAsunto(
    //         $batch->asunto_base,
    //         $email->contacto
    //     );

    //     //Log::debug('Asunto personalizado:', [$asuntoPersonalizado]);

    //     //Agregar pixel de tracking
    //     $htmlConTracking = $this->trackingService->agregarPixelTracking(
    //         $htmlPersonalizado,
    //         $email->campania_id,
    //         $email->contacto_id,
    //         $email->id
    //     );


    //     //Log::debug('HTML con tracking:', [$htmlConTracking]);


    //     // $resultado = $provider->enviarCorreo(
    //     //     $email->email_destinatario,
    //     //     $asuntoPersonalizado,
    //     //     $htmlConTracking
    //     // );
    //     $resultado = $provider->send(
    //         to: $email->email_destinatario,
    //         subject: $asuntoPersonalizado,
    //         htmlBody: $htmlConTracking,
    //         attachments: []
    //     );

    //     Log::info("Resultado del envío: " . ($resultado ? 'Éxito' : 'Fallido'));

    //     if ($resultado) {
    //         $this->markEmailAsSent($email, $batch);
    //     } else {
    //         throw new \Exception('Envío falló sin excepción');
    //     }
    // }


    private function sendSingleEmail($email, $batch, MailManager $manager): void
    {
        $htmlPersonalizado = $this->personalizarContenido(
            $batch->contenido_html_base,
            $email->contacto,
            $email
        );

        // ✅ PASO 1: Agregar pixel PRIMERO (con placeholder 000...64)
        $htmlPersonalizado = $this->trackingService->agregarPixelTracking(
            $htmlPersonalizado,
            $email->campania_id,
            $email->contacto_id,
            $email->id
        );

        // ✅ PASO 2: LUEGO reemplazar tokens — aplica a enlaces Y al pixel
        $htmlPersonalizado = $this->trackingService
            ->personalizarTokensParaContacto($htmlPersonalizado, $email->tracking_token);

        $asuntoPersonalizado = $this->personalizarAsunto(
            $batch->asunto_base,
            $email->contacto
        );

        Log::info('HTML FINAL PIXEL', [
            'fragmento' => substr($htmlPersonalizado, strpos($htmlPersonalizado, '<img') ?: 0, 200)
        ]);

        Log::info('HTML FINAL PIXEL', [
            'fragmento' => substr($htmlPersonalizado, strpos($htmlPersonalizado, '/t?t=') ?: 0, 150)
        ]);

        Log::info('HTML FINAL PIXEL', [
            'tiene_pixel' => str_contains($htmlPersonalizado, 'width=\'1\''),
            'tiene_pixel2' => str_contains($htmlPersonalizado, 'width="1"'),
            'ultimo_500' => substr($htmlPersonalizado, -500),
        ]);

        // Enviar con failover automático entre proveedores
        $resultado = $manager->send(
            to: $email->email_destinatario,
            subject: $asuntoPersonalizado,
            htmlBody: $htmlPersonalizado,
            attachments: []
        );

        Log::info("Resultado del envío: " . ($resultado ? 'Éxito' : 'Fallido'));

        if ($resultado) {
            $this->markEmailAsSent($email, $batch);
        } else {
            throw new \Exception('Envío falló sin excepción');
        }
    }

    private function markEmailAsSent($email, $batch): void
    {
        // Actualizar el email
        $email->update([
            'estado' => 'enviado',
            'fecha_envio' => now(),
            'intentos_envio' => $email->intentos_envio + 1,
        ]);
        $email->refresh();

        // Validar que existan los IDs
        if (!$email->campania_id || !$email->contacto_id) {
            Log::error("FALTAN IDs NECESARIOS", [
                'email_id' => $email->id,
                'campania_id' => $email->campania_id,
                'contacto_id' => $email->contacto_id,
            ]);
            throw new \Exception("Email sin campania_id o contacto_id");
        }

        // Convertir a integers
        $campaniaId = (int) $email->campania_id;
        $contactoId = (int) $email->contacto_id;

        // Crear evento
        try {
            $evento = EventoEmail::create([
                'email_id' => $email->id,
                'campania_id' => $campaniaId,
                'contacto_id' => $contactoId,
                'tipo_evento' => 'envio',
                'fecha_evento' => now(),
            ]);

        } catch (\Exception $e) {
            Log::error("ERROR CREANDO EVENTO", [
                'email_id' => $email->id,
                'campania_id' => $campaniaId,
                'contacto_id' => $contactoId,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            throw $e;
        }

        // Incrementar contadores
        if ($batch->campania) {
            $batch->campania->increment('emails_enviados');
        }

        // $batch->increment('emails_enviados');
    }

    private function handleEmailError($email, \Exception $e): void
    {
        $intentos = (int) $email->intentos_envio + 1;

        $email->update([
            'estado' => $intentos >= 3 ? 'fallido' : 'pendiente',
            'intentos_envio' => $intentos,
            'codigo_error' => substr((string) $e->getCode(), 0, 255),
            'mensaje_error' => substr($e->getMessage(), 0, 1000),
        ]);
    }

    private function personalizarContenido(string $html, $contacto, $email): string
    {
        // Variables base con múltiples formatos posibles
        // $variables = [
        //     '{{nombre}}' => $contacto->nombre ?? '',
        //     '{{apellido}}' => $contacto->apellido ?? '',
        //     '{{email}}' => $contacto->correo ?? '',
        //     '{{empresa}}' => $contacto->empresa ?? '',
        //     '{{cargo}}' => $contacto->cargo ?? '',
        //     '{{ciudad}}' => $contacto->ciudad ?? '',
        //     '{{pais}}' => $contacto->pais ?? '',
        //     '{{unsubscribe_url}}' => route('unsubscribe.form', [
        //         'token' => $contacto->unsubscribe_token ?? base64_encode($contacto->correo),
        //     ]),
        //     '%7B%7B%20unsubscribe_url%20%7D%7D' => route('unsubscribe.form', [
        //         'token' => $contacto->unsubscribe_token ?? base64_encode($contacto->correo),
        //     ]),
        //     '{{ unsubscribe_url }}' => route('unsubscribe.form', [
        //         'token' => $contacto->unsubscribe_token ?? base64_encode($contacto->correo),
        //     ]),

        //     // URL de tracking - ???
        //     // '{{tracking_pixel}}'                => route('tracking.open', ['id' => $email->id]),
        // ];

        $variables = [
            '{{nombre}}' => $contacto->nombre ?? '',
            '{{apellido}}' => $contacto->apellido ?? '',
            '{{email}}' => $contacto->correo ?? '',
            '{{empresa}}' => $contacto->empresa ?? '',
            '{{cargo}}' => $contacto->cargo ?? '',
            '{{ciudad}}' => $contacto->ciudad ?? '',
            '{{pais}}' => $contacto->pais ?? '',

            // ✅ NUEVO: nombre completo en diferentes formatos
            '{{nombre_usuario}}' => trim(($contacto->nombre ?? '') . ' ' . ($contacto->apellido ?? '')),
            '{{username}}' => trim(($contacto->nombre ?? '') . ' ' . ($contacto->apellido ?? '')),
            '{{nombre_completo}}' => trim(($contacto->nombre ?? '') . ' ' . ($contacto->apellido ?? '')),

            '{{unsubscribe_url}}' => route('unsubscribe.form', [
                'token' => $contacto->unsubscribe_token ?? base64_encode($contacto->correo),
            ]),
            '%7B%7B%20unsubscribe_url%20%7D%7D' => route('unsubscribe.form', [
                'token' => $contacto->unsubscribe_token ?? base64_encode($contacto->correo),
            ]),
            '%7B%7Bunsubscribe_url%7D%7D' => route('unsubscribe.form', [
                'token' => $contacto->unsubscribe_token ?? base64_encode($contacto->correo),
            ]),
            '{{ unsubscribe_url }}' => route('unsubscribe.form', [
                'token' => $contacto->unsubscribe_token ?? base64_encode($contacto->correo),
            ]),
        ];

        // Agregar campos personalizados
        if ($contacto->campos_personalizados) {
            $camposPersonalizados = is_string($contacto->campos_personalizados)
                ? json_decode($contacto->campos_personalizados, true)
                : $contacto->campos_personalizados;

            foreach ($camposPersonalizados as $key => $value) {
                $variables["{{" . $key . "}}"] = $value;
            }
        }

        return str_replace(array_keys($variables), array_values($variables), $html);
    }

    // private function personalizarContenido(string $html, $contacto, $email): string
    // {
    //     $variables = [
    //         '{{nombre}}'          => $contacto->nombre ?? '',
    //         '{{apellido}}'        => $contacto->apellido ?? '',
    //         '{{email}}'           => $contacto->correo ?? '',
    //         '{{empresa}}'         => $contacto->empresa ?? '',
    //         '{{cargo}}'           => $contacto->cargo ?? '',
    //         '{{ciudad}}'          => $contacto->ciudad ?? '',
    //         '{{pais}}'            => $contacto->pais ?? '',
    //         //'{{tracking_pixel}}'  => route('email.track.open', ['id' => $email->id]),
    //         '{{tracking_pixel}}'  => route('tracking.open', ['id' => $email->id]),
    //         '{{unsubscribe_url}}' => route('unsubscribe.form', [
    //             'token' => base64_encode($contacto->correo),
    //         ]),

    //     ];

    //     if ($contacto->campos_personalizados) {
    //         $camposPersonalizados = is_string($contacto->campos_personalizados)
    //             ? json_decode($contacto->campos_personalizados, true)
    //             : $contacto->campos_personalizados;

    //         foreach ($camposPersonalizados as $key => $value) {
    //             $variables["{{" . $key . "}}"] = $value;
    //         }
    //     }

    //     return str_replace(array_keys($variables), array_values($variables), $html);
    // }

    private function personalizarAsunto(string $asunto, $contacto): string
    {
        $variables = [
            '{{nombre}}' => $contacto->nombre ?? '',
            '{{apellido}}' => $contacto->apellido ?? '',
            '{{empresa}}' => $contacto->empresa ?? '',
        ];

        return str_replace(array_keys($variables), array_values($variables), $asunto);
    }
}
