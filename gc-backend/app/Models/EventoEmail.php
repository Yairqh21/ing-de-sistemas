<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EventoEmail extends Model
{
    use HasFactory;

    protected $table = 'eventos_email';

    protected $fillable = [
        'email_id',
        'enlace_id',
        'campania_id',
        'contacto_id',
        'tipo_evento',
        'fecha_evento',
        'metadata_json',
        'ip_cliente',
        'user_agent',
        'tipo_rebote',
        'accion_rebote',
        'motivo_rebote',
        'tipo_queja',
    ];

    protected $casts = [
        'fecha_evento' => 'datetime',
        'metadata_json' => 'array',
    ];

    // Relaciones
    public function email()
    {
        return $this->belongsTo(Email::class);
    }

    public function enlace()
    {
        return $this->belongsTo(EnlaceRastreado::class);
    }

    public function campania()
    {
        return $this->belongsTo(Campania::class);
    }

    public function contacto()
    {
        return $this->belongsTo(Contacto::class);
    }
}
