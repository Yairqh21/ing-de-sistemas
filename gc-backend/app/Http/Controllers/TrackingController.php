<?php
namespace App\Http\Controllers;

use App\Models\Campania;
use App\Models\Contacto;
use App\Models\Email;
use App\Models\EventoEmail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class TrackingController extends Controller
{
    /**
     * Registrar apertura del correo (pixel invisible)
     */
    // public function open(Request $request)
    // {
    //     try {
    //         $token = $request->query('t');

    //         // Log::info('se llama esto OPEN: ->' . $token);

    //         if (!$token) {
    //             return $this->emptyPixel();
    //         }

    //         $decoded = base64_decode($token, true);

    //         if (!$decoded || !str_contains($decoded, ':')) {
    //             return $this->emptyPixel();
    //         }

    //         [$campaniaId, $contactoId, $emailId] = explode(':', $decoded);

    //         $campania = Campania::find($campaniaId);
    //         $email = Email::find($emailId); // ← Agregamos esto para validar mejor

    //         if (!$campania || !$email || $email->campania_id != $campaniaId || $email->contacto_id != $contactoId) {
    //             return $this->emptyPixel();
    //         }

    //         // Verificar si ya existe apertura para este email específico
    //         $alreadyOpened = EventoEmail::where('email_id', $emailId)
    //             ->where('tipo_evento', 'apertura')
    //             ->exists();

    //         if (!$alreadyOpened) {
    //             // Registrar en eventos_email
    //             EventoEmail::create([
    //                 'email_id' => $emailId,
    //                 'campania_id' => $campaniaId,
    //                 'contacto_id' => $contactoId,
    //                 'tipo_evento' => 'apertura',
    //                 'fecha_evento' => now(),
    //                 'ip_cliente' => $request->ip(),
    //                 'user_agent' => $request->userAgent(),
    //             ]);

    //             // Incrementar contador general en la campaña
    //             //$campania->increment('total_abiertos');

    //             // Opcional: marcar en la tabla emails que ya se abrió
    //             $email->update(['fecha_apertura' => now()]);
    //         }

    //         return $this->emptyPixel();

    //     } catch (\Throwable $e) {
    //         Log::error('Error en tracking OPEN', [
    //             'token' => $token,
    //             'error' => $e->getMessage(),
    //         ]);

    //         return $this->emptyPixel();
    //     }
    // }


    //17-02-testeando-funct-open
    public function open(Request $request)
    {
        try {
            $token = $request->query('t');

            Log::info('OPEN llamado', ['token' => $token]);

            if (!$token) {
                Log::info('OPEN: sin token');
                return $this->emptyPixel();
            }

            // ✅ Buscar por tracking_token hex (igual que track())
            $email = Email::where('tracking_token', $token)->first();


            Log::info('OPEN: email encontrado', ['email' => $email?->id]);

            if (!$email) {
                return $this->emptyPixel();
            }

            $alreadyOpened = EventoEmail::where('email_id', $email->id)
                ->where('tipo_evento', 'apertura')
                ->exists();

            if (!$alreadyOpened) {
                EventoEmail::create([
                    'email_id' => $email->id,
                    'campania_id' => $email->campania_id,
                    'contacto_id' => $email->contacto_id,
                    'tipo_evento' => 'apertura',
                    'fecha_evento' => now(),
                    'ip_cliente' => $request->ip(),
                    'user_agent' => $request->userAgent(),
                ]);

                $email->update(['fecha_apertura' => now()]);
            }

            return $this->emptyPixel();

        } catch (\Throwable $e) {
            Log::error('Error en tracking OPEN', [
                'token' => $token ?? null,
                'error' => $e->getMessage(),
            ]);
            return $this->emptyPixel();
        }
    }

    /**
     * Registrar clic en un enlace
     */
    // public function track(Request $request)
    // {
    //     try {
    //         $token        = $request->query('t');
    //         $campanialink = $request->query('cl');

    //         $decoded = base64_decode($campanialink, true);

    //         if (! $decoded || ! str_contains($decoded, ':')) {
    //             return;
    //         }

    //         [$campaniaId, $linkId] = explode(':', $decoded);

    //         if (! $campaniaId || ! $linkId || ! $token) {
    //             return redirect('/');
    //         }

    //         // 1. Recuperar link rastreado
    //         $link = DB::table('enlaces_rastreados')->where('id', $linkId)->first();

    //         if (! $link) {
    //             return redirect('/');
    //         }

    //         // Validar que el enlace pertenece a la campaña
    //         if ($link->campania_id != $campaniaId) {
    //             return redirect('/');
    //         }

    //         // 2. Obtener email enviado (email_id) desde el token seguro
    //         $email = DB::table('emails')
    //             ->where('campania_id', $campaniaId)
    //             ->where('tracking_token', $token) // id antes
    //             ->first();

    //         if (! $email) {
    //             return redirect($link->url_original);
    //         }

    //         // 3. Registrar clic en clics_enlaces
    //         $isFirstClick = ! DB::table('clics_enlaces')
    //             ->where('email_id', $email->id)
    //             ->where('enlace_id', $linkId)
    //             ->exists();

    //         DB::table('clics_enlaces')->insert([
    //             'enlace_id'       => $linkId,
    //             'email_id'        => $email->id,
    //             'contacto_id'     => $email->contacto_id,
    //             'ip_cliente'      => $request->ip(),
    //             'user_agent'      => $request->userAgent(),
    //             'es_primer_click' => $isFirstClick,
    //             'fecha_click'     => now(),
    //         ]);

    //         // 4. Actualizar contadores
    //         DB::table('enlaces_rastreados')
    //             ->where('id', $linkId)
    //             ->increment('total_clics');

    //         if ($isFirstClick) {
    //             DB::table('enlaces_rastreados')
    //                 ->where('id', $linkId)
    //                 ->increment('clics_unicos');
    //         }

    //         // 5. Registrar evento general
    //         DB::table('eventos_email')->insert([
    //             'email_id'     => $email->id,
    //             'tipo_evento'  => 'clic',
    //             'fecha_evento' => now(),
    //             'enlace_id'    => $linkId,
    //             'ip_cliente'   => $request->ip(),
    //             'user_agent'   => $request->userAgent(),
    //         ]);

    //         Log::info('Clic registrado', [
    //             'campania_id' => $campaniaId,
    //             'enlace_id'   => $linkId,
    //             'url'         => $link->url_original,
    //             'ip'          => $request->ip(),
    //         ]);

    //         // 6. Redirigir al destino ORIGINAL
    //         return redirect($link->url_original);

    //     } catch (\Exception $e) {
    //         Log::error("Error en tracking CLICK: " . $e->getMessage());
    //         return redirect('/');
    //     }
    // }
    public function track(Request $request)
    {
        try {
            $token = $request->query('t');
            $campaniaLink = $request->query('cl');

            if (!$token || !$campaniaLink) {
                return redirect('/');
            }

            $decoded = base64_decode($campaniaLink, true);

            if (!$decoded || !str_contains($decoded, ':')) {
                return redirect('/');
            }

            [$campaniaId, $linkId] = explode(':', $decoded);

            $link = DB::table('enlaces_rastreados')->where('id', $linkId)->first();

            if (!$link || $link->campania_id != $campaniaId) {
                return redirect('/');
            }

            // ✅ Identifica al contacto por su tracking_token único
            $email = DB::table('emails')
                ->where('tracking_token', $token)
                ->where('campania_id', $campaniaId)
                ->first();


            // (opcional pero recomendado)
            // if ($link->token !== $token) return redirect('/');

            if ($email) {
                $isFirstClick = !DB::table('clics_enlaces')
                    ->where('email_id', $email->id)
                    ->where('enlace_id', $linkId)
                    ->exists();

                // ✅ Registra quién hizo clic en qué enlace
                DB::table('clics_enlaces')->insert([
                    'enlace_id' => $linkId,
                    'email_id' => $email->id,
                    'contacto_id' => $email->contacto_id,
                    'campania_id' => $campaniaId,
                    'ip_cliente' => $request->ip(),
                    'user_agent' => $request->userAgent(),
                    'es_primer_click' => $isFirstClick,
                    'fecha_click' => now(),
                ]);

                DB::table('enlaces_rastreados')
                    ->where('id', $linkId)
                    ->increment('total_clics');

                if ($isFirstClick) {
                    DB::table('enlaces_rastreados')
                        ->where('id', $linkId)
                        ->increment('clics_unicos');

                    DB::table('emails')
                        ->where('id', $email->id)
                        ->whereNull('fecha_primer_click')
                        ->update(['fecha_primer_click' => now()]);
                }
            }
            // DB::table('enlaces_rastreados')
            //     ->where('id', $linkId)
            //     ->increment('total_clics');


            //!26-02-4Z4C
            // ✅ Detección de WhatsApp
            $urlDestino = $link->url_original;

            if (str_contains($urlDestino, 'wa.me')) {
                preg_match('/wa\.me\/(\d+)/', $urlDestino, $matchPhone);
                $phone = $matchPhone[1] ?? '';

                parse_str(parse_url($urlDestino, PHP_URL_QUERY), $params);
                $text = urlencode(urldecode($params['text'] ?? ''));

                $isMobile = preg_match('/Android|iPhone|iPad|iPod|Windows Phone/i', $request->userAgent());

                if ($isMobile) {
                    $urlDestino = "https://wa.me/{$phone}?text={$text}";
                } else {
                    $urlDestino = "https://web.whatsapp.com/send?phone={$phone}&text={$text}";
                }
            }

            // return redirect($link->url_original);

            return redirect($urlDestino);

        } catch (\Exception $e) {
            Log::error("Error en tracking CLICK: " . $e->getMessage());
            return redirect('/');
        }
    }

    /**
     * Mostrar formulario de baja.
     */
    public function showForm($token)
    {
        $contacto = Contacto::where('unsubscribe_token', $token)->firstOrFail();

        if (!$contacto) {
            abort(404, 'Enlace inválido.');
        }

        if (!$contacto->subscribed) {
            return view('unsubscribe.already', compact('contacto'));
        }

        return view('unsubscribe.form', compact('contacto', 'token'));
    }

    /**
     * Procesar la baja
     */
    public function process(Request $request)
    {
        $request->validate([
            'token' => 'required|string',
            'motivo' => 'nullable|string|max:255',
        ]);

        $contacto = Contacto::where('unsubscribe_token', $request->token)->firstOrFail();

        // Evitar doble procesamiento
        if (!$contacto->subscribed) {
            return view('unsubscribe.already', compact('contacto'));
        }

        // Actualizar estado
        $contacto->darDeBaja($request->motivo);

        return view('unsubscribe.success', compact('contacto'));
    }

    /**
     * Generar un pixel vacío
     */
    private function emptyPixel()
    {
        return response()->make(
            base64_decode('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'),
            200,
            [
                'Content-Type' => 'image/gif',
                'Cache-Control' => 'no-cache, no-store, must-revalidate, private, max-age=0',
                'Pragma' => 'no-cache',
                'Expires' => 'Mon, 01 Jan 1990 00:00:00 GMT',
                'X-Content-Type-Options' => 'nosniff',
            ]
        );
    }
}
