<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EnlaceRastreado extends Model
{
    use HasFactory;

    protected $table = 'enlaces_rastreados';
    public $timestamps = false;

    protected $fillable = [
        'campania_id',
        'url_original',
        'url_rastreada',
        'total_clics',
        'clics_unicos',
        'fecha_creacion',
    ];

    protected $casts = [
        'fecha_creacion' => 'datetime',
    ];

    // Relaciones
    public function campania()
    {
        return $this->belongsTo(Campania::class);
    }

    public function clics()
    {
        return $this->hasMany(ClicEnlace::class, 'enlace_id');
    }

    public function eventos()
    {
        return $this->hasMany(EventoEmail::class, 'enlace_id');
    }
}
