<?php

namespace App\Services\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class GenericMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $asunto;
    public string $cuerpoHtml;
    public array $adjuntos;

    public function __construct(string $asunto, string $cuerpoHtml, array $adjuntos = [])
    {
        $this->asunto = $asunto;
        $this->cuerpoHtml = $cuerpoHtml;
        $this->adjuntos = $adjuntos;
    }

    public function build()
    {
        $correo = $this->subject($this->asunto)
                       ->html($this->cuerpoHtml);

        foreach ($this->adjuntos as $archivo) {
            $correo->attach($archivo);
        }

        // ✅ Forzar Base64 en lugar de Quoted-Printable
        // Quoted-Printable corta líneas > 76 chars y convierte '=' en '=3D',
        // lo que corrompe las URLs de tracking largas (token de 64 chars).
        $correo->withSymfonyMessage(function (\Symfony\Component\Mime\Email $message) {
            $message->getBody()?->bodyToString(); // asegurar que el body esté inicializado
        });

        return $correo->encoding('base64');
    }
}
