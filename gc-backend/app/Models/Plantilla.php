<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Plantilla extends Model
{
    use HasFactory;

    protected $table = 'plantillas';

    protected $fillable = [
        'nombre',
        'asunto',
        'contenido_html',
        'contenido_texto',
        'variables_personalizadas',
        'configuracion',
        'estado',
        'version',
    ];

    protected $casts = [
        'variables_personalizadas' => 'array',
        'configuracion'            => 'array',
        'version'                  => 'integer',
    ];

    protected $attributes = [
        'estado'  => 'activa',
        'version' => 1,
    ];

    // Relaciones
    public function campanias()
    {
        return $this->hasMany(Campania::class);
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

    //
    public function duplicar(): self
    {
        $nuevaPlantilla          = $this->replicate();
        $nuevaPlantilla->nombre  = $this->nombre . ' (Copia)';
        $nuevaPlantilla->version = 1;
        $nuevaPlantilla->save();

        return $nuevaPlantilla;
    }

    public function cambiarEstado(string $estado): bool
    {
        if (! in_array($estado, ['activa', 'inactiva'])) {
            return false;
        }

        $this->estado = $estado;
        return $this->save();
    }
}
