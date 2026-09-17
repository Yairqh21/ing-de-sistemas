<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ListaContacto extends Model
{
    use HasFactory;

    protected $table = 'listas_contactos';

    protected $fillable = [
        'nombre',
        'descripcion',
        'estado',
        'condiciones_filtro',
        'total_contactos',
    ];

    protected $casts = [
        'condiciones_filtro' => 'array',
    ];

    // Relaciones
    public function contactos()
    {
        return $this->belongsToMany(
            Contacto::class,
            'lista_contacto_miembros',
            'lista_contactos_id',
            'contacto_id'
        )->withTimestamps();
    }

    public function campanias()
    {
        return $this->hasMany(Campania::class, 'lista_contactos_id');
    }

    // Scopes
    public function scopeActivas($query)
    {
        return $query->where('estado', 'activa');
    }

    public function scopeInactivas($query)
    {
        return $query->where('estado', 'inactiva');
    }

    // Métodos útiles
    public function actualizarTotalContactos(): void
    {
        $this->update([
            'total_contactos' => $this->contactos()->count()
        ]);
    }
}
