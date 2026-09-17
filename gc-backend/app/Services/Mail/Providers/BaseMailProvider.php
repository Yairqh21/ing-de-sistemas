<?php

namespace App\Services\Mail\Providers;

use App\Services\Mail\Contracts\MailProviderInterface;
use Illuminate\Support\Facades\Log;

abstract class BaseMailProvider implements MailProviderInterface
{
    protected array $config;
    protected string $providerName;

    public function __construct(array $config = [])
    {
        $this->config = $config;
        $this->initializeClient();
    }

    abstract protected function initializeClient(): void;

    abstract protected function buildEmailData(string $to, string $subject, string $htmlBody, array $attachments = []): array|object;

    abstract protected function doSend(array|object $emailData): bool;

    public function send(string $to, string $subject, string $htmlBody, array $attachments = []): bool
    {
        try {
            Log::info("Enviando correo vía {$this->providerName}", [
                'to'      => $to,
                'subject' => $subject,
                'html_length' => strlen($htmlBody),
            ]);

            $emailData = $this->buildEmailData($to, $subject, $htmlBody, $attachments);

            $success = $this->doSend($emailData);

            if ($success) {
                Log::info("Correo enviado exitosamente", [
                    'provider' => $this->providerName,
                    'to'       => $to,
                    'subject'  => $subject,
                ]);
            }

            return $success;
        } catch (\Exception $e) {
            Log::error("Error enviando correo con {$this->providerName}", [
                'to'     => $to,
                'error'  => $e->getMessage(),
                'trace'  => $e->getTraceAsString(),
            ]);
            return false;
        }
    }

    public function testConnection(): bool
    {
        try {
            return $this->performConnectionTest();
        } catch (\Exception $e) {
            Log::error("Fallo prueba de conexión {$this->providerName}", ['error' => $e->getMessage()]);
            return false;
        }
    }

    abstract protected function performConnectionTest(): bool;

    public function getQuotaUsage(): array
    {
        return []; // Por defecto, sobrescribir si aplica
    }

    public function verifyConfiguration(): bool
    {
        return $this->testConnection();
    }

    public function getProviderName(): string
    {
        return $this->providerName;
    }
}
// namespace App\Services\Mail\Providers;

// use App\Models\Email;
// use App\Services\Mail\Contracts\MailProviderInterface;
// use Illuminate\Support\Facades\Log;

// abstract class BaseProvider implements MailProviderInterface
// {
//     protected array $configuracion;
//     protected $cliente;
//     protected string $nombre;

//     public function __construct(array $configuracion)
//     {
//         $this->configuracion = $configuracion;
//         $this->inicializarCliente();
//     }

//     abstract protected function inicializarCliente(): void;
//     abstract protected function formatearDatosCorreo(Email $correo): array;
//     abstract protected function realizarPruebaConexion(): bool;
//     abstract public function obtenerNombreProveedor(): string;

//     public function enviarCorreoModelo(Email $correo): bool
//     {
//         try {
//             $resultado = $this->enviarIndividual($correo);

//             if ($resultado) {
//                 $this->registrarEntrega($correo, 'exitoso');
//                 return true;
//             }

//             return false;
//         } catch (\Exception $e) {
//             $this->registrarEntrega($correo, 'fallido', $e->getMessage());
//             throw $e;
//         }
//     }

//     public function enviarCorreo(string $destinatario, string $asunto, string $cuerpo, array $adjuntos = []): bool
//     {
//         $correo = new Email([
//             'email_destinatario' => $destinatario,
//             'asunto'             => $asunto,
//             'contenido_html'     => $cuerpo,
//             'contenido_texto'    => strip_tags($cuerpo),
//             //'adjuntos' => $adjuntos
//         ]);

//         return $this->enviarCorreoModelo($correo);
//     }

//     public function enviarMasivo(array $correos): array
//     {
//         $resultados = [];

//         foreach ($correos as $correo) {
//             try {
//                 $resultados[$correo->id] = $this->enviarCorreoModelo($correo);
//             } catch (\Exception $e) {
//                 $resultados[$correo->id] = false;
//                 $this->registrarError("Envío masivo fallido para correo {$correo->id}: " . $e->getMessage());
//             }
//         }

//         return $resultados;
//     }

//     public function validarConexion(): bool
//     {
//         try {
//             return $this->realizarPruebaConexion();
//         } catch (\Exception $e) {
//             $this->registrarError("Prueba de conexión fallida: " . $e->getMessage());
//             return false;
//         }
//     }

//     public function obtenerUsoCuota(): array
//     {
//         return []; // Implementación por defecto, sobrescribir en clases hijas
//     }

//     public function verificarConfiguracion(): bool
//     {
//         return $this->validarConexion();
//     }

//     protected function enviarIndividual(Email $correo): bool
//     {

//         $datosFormateados = $this->formatearDatosCorreo($correo);
//         $resultado        = $this->cliente->sendEmail($datosFormateados);

//         $correo->actualizar([
//             'message_id' => $resultado->get('MessageId'),
//             'provider'   => $this->obtenerNombreProveedor(),
//         ]);

//         return true;
//     }

//     protected function registrarEntrega(Email $correo, string $estado, ?string $error = null): void
//     {
//         $correo->registros_entrega()->crear([
//             'proveedor'     => $this->obtenerNombreProveedor(),
//             'estado'        => $estado,
//             'message_id'    => $correo->message_id ?? null,
//             'mensaje_error' => $error,
//             'metadatos'     => $this->configuracion,
//         ]);
//         Log::info('Registro de entrega de correo', [
//             'correo_id'     => $correo->id,
//             'proveedor'     => $this->obtenerNombreProveedor(),
//             'estado'        => $estado,
//             'message_id'    => $correo->message_id ?? null,
//             'mensaje_error' => $error,
//             'metadatos'     => $this->configuracion,
//         ]);
//     }

//     protected function registrarError(string $mensaje, array $contexto = []): void
//     {
//         Log::error("[{$this->nombre}] {$mensaje}", $contexto);
//     }

//     protected function registrarInformacion(string $mensaje, array $contexto = []): void
//     {
//         Log::info("[{$this->nombre}] {$mensaje}", $contexto);
//     }
// }
