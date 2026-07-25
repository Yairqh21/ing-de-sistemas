<?php
namespace App\Services\Campanias;

use App\Models\Campania;
use App\Models\EnlaceRastreado;
use DOMDocument;

class TrackingService
{
    /**
     * Genera pixel + tracking de clics.
     */
    // public function agregarTracking(string $html, int $campaniaId, int $contactoId): string
    // {
    //     $html = $this->agregarPixelApertura($html, $campaniaId, $contactoId);
    //     //$html = $this->agregarTrackingEnlaces($html, $campaniaId, $contactoId);

    //     return $html;
    // }

    /**
     * Reemplaza todos los enlaces <a href=""> con enlaces rastreables.
     * //$html = $campania->plantilla->contenido_html; ya debe mandar cargado
     */
    public function procesarEnlaces(Campania $campania): string
    {
        $html = $campania->plantilla->contenido_html;

        // Usar DOMDocument para un parsing más robusto
        $dom = new DOMDocument();
        @$dom->loadHTML(mb_convert_encoding($html, 'HTML-ENTITIES', 'UTF-8'), LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);

        // Procesar enlaces <a>
        $links = $dom->getElementsByTagName('a');
        foreach ($links as $link) {
            $urlOriginal = $link->getAttribute('href');
            //$nombreLink  = $link->getAttribute('value');

            if (!empty($urlOriginal) && filter_var($urlOriginal, FILTER_VALIDATE_URL)) {
                $enlaceRastreado = EnlaceRastreado::create([
                    'campania_id' => $campania->id,
                    'url_original' => $urlOriginal,
                    'url_rastreada' => '',
                    //'nombre_link'   => $nombreLink,
                ]);

                $token = bin2hex(random_bytes(32));
                $data = "{$campania->id}:{$enlaceRastreado->id}";
                $encoded = base64_encode($data);
                $urlRastreada = env('APP_URL') . "/t?"
                    . "t={$token}"
                    . "&cl={$encoded}";
                // $urlRastreada = env('APP_URL') . "/track?"
                //     . "campania_id={$campania->id}"
                //     . "&link_id={$enlaceRastreado->id}"
                //     . "&token={$token}";

                $enlaceRastreado->update(['url_rastreada' => $urlRastreada]);
                $link->setAttribute('href', $urlRastreada);

            }
        }

        // return $dom->saveHTML();
        $html = $dom->saveHTML();
        // ✅ Fix Bug #2: revertir el &amp; que DOMDocument introduce
        return str_replace('&amp;', '&', $html);
    }

    // public function personalizarTokensParaContacto(string $html, string $trackingToken): string
    // {
    //     return preg_replace(
    //         '/(\?t=)[a-f0-9]{64}/',
    //         '?t=' . $trackingToken,
    //         $html
    //     );
    // }

    public function personalizarTokensParaContacto(string $html, string $trackingToken): string
    {
        return preg_replace(
            '/(\?t=)[a-f0-9]{64}/',
            '?t=' . $trackingToken,
            $html
        );
    }

    /**
     * Agregar pixel de tracking invisible
     */
    // public function agregarPixelTracking(
    //     string $html,
    //     int $campaniaId,
    //     int $contactoId,
    //     int $emailId
    // ): string {
    //     // $pixelUrl = config('app.url') . "/api/track/open?"
    //     // . "c={$campaniaId}"
    //     // . "&e={$emailId}"
    //     // . "&t=" . base64_encode("{$campaniaId}:{$contactoId}:{$emailId}");

    //     //17-02-default
    //     // $pixelUrl = route('tracking.open', [
    //     //     't' => base64_encode("{$campaniaId}:{$contactoId}:{$emailId}"),
    //     // ]);


    //     //17-02-prueba
    //     $tokenPlaceholder = str_repeat('0', 64); // se reemplazará después por el token real

    //     $pixelUrl = env('APP_URL') . "/t?t={$tokenPlaceholder}&cl="
    //         . base64_encode("{$campaniaId}:{$contactoId}:{$emailId}");

    //     $pixel = "<img src='{$pixelUrl}' width='1' height='1' style='display:none' alt='' />";
    //     //17-02-cierre-prueba

    //     // Insertar antes del cierre del body o al final
    //     if (stripos($html, '</body>') !== false) {
    //         $html = str_ireplace('</body>', $pixel . '</body>', $html);
    //     } else {
    //         $html .= $pixel;
    //     }

    //     return $html;
    // }



    // public function agregarPixelTracking(
    //     string $html,
    //     int $campaniaId,
    //     int $contactoId,
    //     int $emailId
    // ): string {
    //     // ✅ Solo necesita el token — open() ya no necesita cl=
    //     // Placeholder hex de 64 chars que personalizarTokensParaContacto() reemplazará
    //     $tokenPlaceholder = str_repeat('0', 64);

    //     $pixelUrl = env('APP_URL') . "/t?t={$tokenPlaceholder}";

    //     $pixel = "<img src='{$pixelUrl}' width='1' height='1' style='display:none' alt='' />";

    //     if (stripos($html, '</body>') !== false) {
    //         return str_ireplace('</body>', $pixel . '</body>', $html);
    //     }

    //     return $html . $pixel;
    // }


    public function agregarPixelTracking(
        string $html,
        int $campaniaId,
        int $contactoId,
        int $emailId
    ): string {
        $tokenPlaceholder = str_repeat('0', 64);

        // ✅ /o en lugar de /t
        $pixelUrl = env('APP_URL') . "/o?t={$tokenPlaceholder}";

        $pixel = "<img src='{$pixelUrl}' width='1' height='1' style='display:none' alt='' />";

        if (stripos($html, '</body>') !== false) {
            return str_ireplace('</body>', $pixel . '</body>', $html);
        }

        return $html . $pixel;
    }

}
