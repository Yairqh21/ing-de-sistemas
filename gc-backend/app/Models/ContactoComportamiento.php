<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ContactoComportamiento extends Model
{
    protected $table = 'contacto_comportamientos';

    protected $fillable = [
        'contacto_id',
        'total_emails_recibidos',
        'total_emails_entregados',
        'total_rebotes',
        'total_aperturas',
        'campanias_con_apertura',
        'tasa_apertura',
        'total_clics',
        'clics_unicos',
        'campanias_con_clic',
        'tasa_clics',
        'ultima_apertura',
        'ultimo_clic',
        'ultimo_email_recibido',
        'dias_desde_ultima_interaccion',
        'frecuencia_interaccion',
        'score_engagement',
        'segmento_ia',
        'ultima_segmentacion',
    ];

    protected $casts = [
        'ultima_apertura'               => 'datetime',
        'ultimo_clic'                   => 'datetime',
        'ultimo_email_recibido'         => 'datetime',
        'ultima_segmentacion'           => 'datetime',
        'tasa_apertura'                 => 'float',
        'tasa_clics'                    => 'float',
        'score_engagement'              => 'float',
    ];

    public function contacto(): BelongsTo
    {
        return $this->belongsTo(Contacto::class);
    }
}
