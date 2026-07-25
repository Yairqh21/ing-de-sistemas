<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ColaEnvio extends Model
{
    use HasFactory;

    protected $table = 'cola_envios';

    protected $fillable = [
        'batch_id',
        'email_id',
        'prioridad',
        'intentos',
        'max_intentos',
        'estado',
        'fecha_programada',
        'fecha_procesamiento',
        'fecha_completado',
        'mensaje_error',
    ];

    protected $casts = [
        'fecha_programada' => 'datetime',
        'fecha_procesamiento' => 'datetime',
        'fecha_completado' => 'datetime',
    ];

    // Relaciones
    public function batch()
    {
        return $this->belongsTo(EmailBatch::class, 'batch_id');
    }

    public function email()
    {
        return $this->belongsTo(Email::class);
    }
}
