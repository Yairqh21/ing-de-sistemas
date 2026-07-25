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

        return $correo;
    }
}
