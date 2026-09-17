<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Email extends Model
{
    use HasFactory;

    protected $table = 'emails';

    protected $fillable = [
        'campania_id',
        'contacto_id',
        'batch_id',
        'email_destinatario',
        'message_id_ses',
        'estado',
        'intentos_envio',
        'fecha_envio',
        'fecha_entrega',
        'fecha_apertura',
        'fecha_primer_click',
        'codigo_error',
        'mensaje_error',
        'tracking_token',
    ];

    protected $casts = [
        'fecha_envio'        => 'datetime',
        'fecha_entrega'      => 'datetime',
        'fecha_apertura'     => 'datetime',
        'fecha_primer_click' => 'datetime',
    ];

    // Constantes de estado
    const ESTADO_PENDIENTE = 'pendiente';
    const ESTADO_EN_COLA   = 'en_cola';
    const ESTADO_ENVIANDO  = 'enviando';
    const ESTADO_ENVIADO   = 'enviado';
    const ESTADO_FALLIDO   = 'fallido';

    // Relaciones
    public function campania()
    {
        return $this->belongsTo(Campania::class);
    }

    public function contacto()
    {
        return $this->belongsTo(Contacto::class);
    }

    public function batch()
    {
        return $this->belongsTo(EmailBatch::class, 'batch_id');
    }

    public function eventos()
    {
        return $this->hasMany(EventoEmail::class);
    }

    //
    // protected static function boot()
    // {
    //     parent::boot();static::creating(function ($model) {
    //         if (empty($model->tracking_token)) {
    //             $model->tracking_token = bin2hex(random_bytes(32));
    //         }
    //     });
    // }

}
