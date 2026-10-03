<?php
namespace App\Imports;

use App\Models\Contacto;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithChunkReading;
use Maatwebsite\Excel\Concerns\WithCustomCsvSettings;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class ContactoImport implements ToCollection, WithHeadingRow, WithChunkReading, WithCustomCsvSettings
{
    private $extension;
    private $listaId;
    private $errores = [];
    private $existentes;
    private $registrosProcesados = 0;

    public function __construct($extension, $listaId = null)
    {
        $this->extension = $extension;
        $this->listaId = $listaId;

        // Cargar correos existentes
        $this->existentes = Contacto::pluck('correo')->toArray();
    }

    public function collection(Collection $rows)
    {
        $batch = [];

        foreach ($rows as $index => $row) {

            $rowArray = $row->toArray();
            $email = $this->mapHeader($rowArray, ['email', 'correo', 'e-mail', 'mail']);

            // Validación email
            if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $this->errores[] = "Fila " . ($index + 2) . ": Email inválido";
                continue;
            }

            $email = strtolower($email);

            // Duplicado en BD o en el mismo archivo
            if (in_array($email, $this->existentes)) {
                $this->errores[] = "Fila " . ($index + 2) . ": Email duplicado ($email)";
                continue;
            }

            // Registrar inmediatamente para evitar duplicados dentro del mismo lote/archivo
            $this->existentes[] = $email;

            // Nombre completo → separar
            $nombre = $this->mapHeader($rowArray, ['nombre', 'nombres']);
            $apellido = $this->mapHeader($rowArray, ['apellido', 'apellidos']);

            if (!$apellido && $nombre && str_contains($nombre, ' ')) {
                [$nombre, $apellido] = explode(' ', $nombre, 2);
            }

            // Crear fila
            $batch[] = [
                'correo' => $email,
                'nombre' => $nombre,
                'apellido' => $apellido,
                'telefono' => $this->mapHeader($rowArray, ['telefono', 'celular']),
                'pais' => $this->mapHeader($rowArray, ['pais', 'country']),
                'ciudad' => $this->mapHeader($rowArray, ['ciudad', 'city']),
                'fuente_registro' => $this->getFuente(),
                'estado' => 'activo',
                'subscribed' => true,
                'unsubscribe_token' => Str::random(64),
                'created_at' => now(),
                'updated_at' => now(),
            ];

            // Insertar en bloques
            if (count($batch) === 1000) {
                $this->insertBatch($batch);
                $batch = [];
            }
        }

        // Insertar último lote
        if (!empty($batch)) {
            $this->insertBatch($batch);
        }
    }

    public function chunkSize(): int
    {
        return 1000;
    }

    private function mapHeader(array $row, array $keys)
    {
        $normalized = array_change_key_case($row, CASE_LOWER);

        foreach ($keys as $key) {
            $key = strtolower($key);
            if (isset($normalized[$key]) && $normalized[$key] !== '') {
                return $normalized[$key];
            }
        }

        return null;
    }

    // private function insertBatch(array $batch)
    // {
    //     DB::table('contactos')->insert($batch);
    //     $this->registrosProcesados += count($batch);

    //     // Añadir a la lista de existentes
    //     $this->existentes = [...$this->existentes, ...array_column($batch, 'correo')];

    //     // Insertar en lista pivote si aplica
    //     if ($this->listaId) {
    //         $correos = array_column($batch, 'correo');

    //         $contactosIds = Contacto::whereIn('correo', $correos)->pluck('id')->toArray();

    //         $pivot = [];
    //         foreach ($contactosIds as $cid) {
    //             $pivot[] = [
    //                 'lista_contactos_id' => $this->listaId,
    //                 'contacto_id' => $cid,
    //                 'fecha_insercion' => now(),
    //                 'created_at' => now(),
    //                 'updated_at' => now(),
    //             ];
    //         }

    //         DB::table('lista_contacto_miembros')->insertOrIgnore($pivot);
    //     }
    // }

    //!28-02-4Z4C
    private function insertBatch(array $batch)
    {
        DB::table('contactos')->insertOrIgnore($batch);
        $this->registrosProcesados += count($batch);

        if ($this->listaId) {
            $correos = array_column($batch, 'correo');

            $contactosIds = Contacto::withoutGlobalScopes()
                ->whereIn('correo', $correos)
                ->pluck('id')
                ->toArray();

            // \Log::info('IDs encontrados para pivot', [
            //     'correos' => $correos,
            //     'ids' => $contactosIds,
            //     'listaId' => $this->listaId
            // ]);

            if (empty($contactosIds))
                return;

            $pivot = array_map(fn($cid) => [
                'lista_contactos_id' => $this->listaId,
                'contacto_id' => $cid,
                'fecha_insercion' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ], $contactosIds);

            DB::table('lista_contacto_miembros')->insertOrIgnore($pivot);

            // Actualizar total_contactos de la lista
            DB::table('listas_contactos')
                ->where('id', $this->listaId)
                ->update([
                    'total_contactos' => DB::table('lista_contacto_miembros')
                        ->where('lista_contactos_id', $this->listaId)
                        ->count(),
                    'updated_at' => now(),
                ]);
        }
    }

    public function getCsvSettings(): array
    {
        return [
            'input_encoding' => 'UTF-8',
            'delimiter' => $this->detectDelimiter(),
        ];
    }

    private function detectDelimiter(): string
    {
        if (!in_array($this->extension, ['csv', 'txt'])) {
            return ','; // Excel no usa delimitadores
        }

        return $this->guessDelimiter();
    }

    private function getFuente(): string
    {
        return match ($this->extension) {
            'xlsx', 'xls' => 'importacion_excel',
            'csv', 'txt' => 'importacion_csv',
            default => 'importacion_archivo',
        };
    }

    private function guessDelimiter(): string
    {
        $file = request()->file('file')->getRealPath();
        $handle = fopen($file, 'r');
        $sample = fgets($handle);
        fclose($handle);

        $delimiters = [',', ';', "\t", '|'];
        $best = ',';
        $bestCount = 0;

        foreach ($delimiters as $d) {
            $count = substr_count($sample, $d);
            if ($count > $bestCount) {
                $best = $d;
                $bestCount = $count;
            }
        }

        return $best;
    }

    public function getErrores(): array
    {
        return $this->errores;
    }

    public function getRegistrosProcesados(): int
    {
        return $this->registrosProcesados;
    }
}
