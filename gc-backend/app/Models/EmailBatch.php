<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EmailBatch extends Model
{
    use HasFactory;

    protected $table = 'email_batches';

    protected $fillable = [
        'campania_id',
        'nombre_batch',
        'batch_number',
        'total_emails',
        'emails_procesados',
        'emails_enviados',
        'emails_fallidos',
        'asunto_base',
        'contenido_html_base',
        'contenido_texto_base',
        'provider',
        'provider_batch_id',
        'estado',
        'velocidad_envio',
        'prioridad',
        'fecha_inicio',
        'fecha_fin',
    ];

    protected $casts = [
        'fecha_inicio' => 'datetime',
        'fecha_fin' => 'datetime',
    ];

    //Relación con campaña
    public function campania()
    {
        return $this->belongsTo(Campania::class);
    }

    //Relación con emails (FALTABA ESTA)
    public function emails()
    {
        return $this->hasMany(Email::class, 'batch_id');
    }

    // Scopes útiles
    public function scopeActivos($query)
    {
        return $query->whereIn('estado', ['preparando', 'enviando']);
    }

    public function scopePendientes($query)
    {
        return $query->where('estado', 'preparando');
    }
}
