<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ClicEnlace extends Model
{
    use HasFactory;

    protected $table = 'clics_enlaces';

    public $timestamps = false;

    protected $fillable = [
        'enlace_id',
        'email_id',
        'contacto_id',
        'campania_id',
        'ip_cliente',
        'user_agent',
        'fecha_click',
        'es_primer_click',
    ];

    protected $casts = [
        'fecha_click' => 'datetime',
        'es_primer_click' => 'boolean',
    ];

    // Relaciones
    public function enlace()
    {
        return $this->belongsTo(EnlaceRastreado::class);
    }

    public function email()
    {
        return $this->belongsTo(Email::class);
    }

    public function contacto()
    {
        return $this->belongsTo(Contacto::class);
    }

    public function campania()
    {
        return $this->belongsTo(Campania::class);
    }
}
