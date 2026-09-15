<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;

class Contacto extends Model
{
    use HasFactory;
    protected $table = 'contactos';

    protected $fillable = [
        'correo',
        'nombre',
        'apellido',
        'telefono',
        'pais',
        'ciudad',
        'fuente_registro',
        'estado',
        'motivo_exclusion',
        'fecha_exclusion',
        'etiquetas',
        'campos_personalizados',
        'subscribed',
        'fecha_baja',
        'motivo_baja',
        'unsubscribe_token',
    ];

    protected $casts = [
        'etiquetas' => 'array',
        'campos_personalizados' => 'array',
        'subscribed' => 'boolean',
        'fecha_baja' => 'datetime',
        'fecha_exclusion' => 'datetime',
    ];

    // === Generar token unsuscribe ===
    protected static function boot()
    {
        parent::boot();

        // Generar token único al crear un nuevo contacto
        static::creating(function ($contacto) {
            $contacto->unsubscribe_token = Str::random(64);
        });

        // Regenerar token si cambia el correo
        static::updating(function ($contacto) {
            if ($contacto->isDirty('correo')) {
                $contacto->unsubscribe_token = Str::random(64);
            }
        });

        // // Invalidar token cuando el contacto se da de baja (seguridad extra)
        // static::updated(function ($contacto) {
        //     if ($contacto->isDirty('subscribed') && !$contacto->subscribed) {
        //         $contacto->unsubscribe_token = null;
        //         $contacto->saveQuietly(); // evita loops infinitos
        //     }
        // });
    }

    // Relaciones
    public function listas()
    {
        return $this->belongsToMany(
            ListaContacto::class,
            'lista_contacto_miembros',
            'contacto_id',
            'lista_contactos_id'
        )->withTimestamps();
    }

    public function emails()
    {
        return $this->hasMany(Email::class);
    }

    // Scopes
    public function scopeActivos(Builder $q)
    {
        return $q->where('estado', 'activo');
    }

    public function scopeExcluidos(Builder $q)
    {
        return $q->where('estado', 'excluido');
    }

    public function scopeSuscritos(Builder $q)
    {
        return $q->where('subscribed', true);
    }

    public function scopeDesuscritos(Builder $q)
    {
        return $q->where('subscribed', false);
    }

    // Métodos helper
    public function darDeBaja(?string $motivo = null)
    {
        $this->update([
            'subscribed' => false,
            'fecha_baja' => now(),
            'motivo_baja' => $motivo ?? 'Desuscripción voluntaria',
            'estado' => 'inactivo',
            'unsubscribe_token' => null,
        ]);
    }

    public function resuscribir()
    {
        $this->update([
            'subscribed' => true,
            'fecha_baja' => null,
            'motivo_baja' => null,
            'estado' => 'activo'
        ]);
    }

    public function excluir(?string $motivo = null)
    {
        $this->update([
            'estado' => 'excluido',
            'motivo_exclusion' => $motivo,
            'fecha_exclusion' => now(),
            'subscribed' => false
        ]);
    }

    public function reactivar()
    {
        $this->update([
            'estado' => 'activo',
            'motivo_exclusion' => null,
            'fecha_exclusion' => null,
            'subscribed' => true
        ]);
    }

    public function estaDisponibleParaEmail(): bool
    {
        return $this->estado === 'activo' && $this->subscribed;
    }
}
