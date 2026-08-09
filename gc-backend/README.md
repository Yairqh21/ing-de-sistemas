<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

### Tareas programadas (Scheduler)

```bash
# Ejecuta el scheduler en modo "watch" (cada minuto automáticamente)
php artisan schedule:work

```

## Procesamiento de colas

```bash
# Procesa los jobs de la cola (en foreground)
php artisan queue:work
```

## Limpiar cache

```bash
php artisan cache:clear
php artisan config:clear
php artisan route:clear
```

## Edita el crontab del usuario que corre PHP (normalmente www-data o tu usuario)

crontab -e

## Agrega esta línea (cambia la ruta por la correcta de tu proyecto):

```bash
* * * * * cd /ruta/a/tu/proyecto && php artisan schedule:run >> /dev/null 2>&1
```

### 2. Procesamiento de colas (Queue Workers)

En usar Supervisor (o systemd) para mantener los workers corriendo de forma confiable y automática.
Configuración con Supervisor (recomendado)

### Instala Supervisor:

```bash
sudo apt update
sudo apt install supervisor
```

### Crea el archivo de configuración:

```bash

sudo nano /etc/supervisor/conf.d/tu-proyecto-worker.conf
```

## Contenido recomendado (ajusta la ruta):

```bash
ini[program:tu-proyecto-queue]
process_name=%(program_name)s_%(process_num)02d
command=php /ruta/a/tu/proyecto/artisan queue:work --sleep=3 --tries=3 --max-time=3600
autostart=true
autorestart=true
user=www-data
numprocs=4               ; cantidad de workers paralelos (ajusta según tu servidor)
redirect_stderr=true
stdout_logfile=/ruta/a/tu/proyecto/storage/logs/queue-worker.log
stopwaitsecs=3600

```

### Actualiza y arranca Supervisor:

```bash
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start tu-proyecto-queue:*
```

## Comandos útiles:

### Ver estado

```bash
sudo supervisorctl status

# Reiniciar workers
sudo supervisorctl restart tu-proyecto-queue:*

# Detener
sudo supervisorctl stop tu-proyecto-queue:*

```

### Resumen rápido - Producción

```bash
# Scheduler (una sola línea en crontab)
* * * * * cd /ruta/a/tu/proyecto && php artisan schedule:run >> /dev/null 2>&1
```

cambio
