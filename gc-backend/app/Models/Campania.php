<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Campania extends Model
{
    use HasFactory;

    protected $table = 'campanias';

    protected $fillable = [
        'nombre',
        'descripcion',
        'objetivo',
        'plantilla_id',
        'lista_contactos_id',
        'fecha_programada_inicio',
        'fecha_programada_fin',
        'fecha_real_inicio',
        'fecha_real_fin',
        'estado',
        'prioridad',
        'velocidad_envio',
        'total_emails',
        'emails_enviados',
        'configuracion_envio',
        'enviar_inmediato',
    ];

    protected $casts = [
        'fecha_programada_inicio' => 'datetime',
        'fecha_programada_fin' => 'datetime',
        'fecha_real_inicio' => 'datetime',
        'fecha_real_fin' => 'datetime',
        'configuracion_envio' => 'array',
        //
        'enviar_inmediato' => 'boolean',
    ];

    // Relaciones
    public function listaContactos()
    {
        return $this->belongsTo(ListaContacto::class, 'lista_contactos_id');
    }

    public function plantilla()
    {
        return $this->belongsTo(Plantilla::class);
    }

    public function batches()
    {
        return $this->hasMany(EmailBatch::class);
    }

    public function emails()
    {
        return $this->hasMany(Email::class);
    }

    public function enlacesRastreados()
    {
        return $this->hasMany(EnlaceRastreado::class);
    }

    public function eventos()
    {
        return $this->hasMany(EventoEmail::class);
    }

    // Scopes
    public function scopeProgramadas($query)
    {
        return $query->where('estado', 'programada');
    }

    public function scopeEnProceso($query)
    {
        return $query->where('estado', 'en_proceso');
    }

    public function scopeCompletadas($query)
    {
        return $query->where('estado', 'completada');
    }

    public function scopeActivas($query)
    {
        return $query->whereIn('estado', ['programada', 'en_proceso']);
    }

    public function aperturas()
    {
        return $this->hasMany(ClicEnlace::class, 'campania_id');
    }

    // Métodos útiles
    public function getProgresoAttribute(): float
    {
        if ($this->total_emails === 0) {
            return 0;
        }
        return ($this->emails_enviados / $this->total_emails) * 100;
    }

    public function puedeIniciar(): bool
    {
        return $this->estado === 'programada'
            && $this->lista_contactos_id
            && $this->plantilla_id;
    }
}
