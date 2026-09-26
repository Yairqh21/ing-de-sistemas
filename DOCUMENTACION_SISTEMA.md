# Documentación de Arquitectura y Flujos del Sistema (FoxMailer)

Este documento describe la arquitectura técnica, los componentes principales y los diagramas de flujo de datos del **Sistema de Correos Masivos (FoxMailer)**.

---

## 1. Arquitectura de Alto Nivel

El sistema está construido utilizando una arquitectura basada en **microservicios contenerizados** con Docker. Se compone de 6 servicios principales que interactúan entre sí.

```mermaid
graph TD
    %% Usuarios y Entradas
    User((Usuario/Administrador))
    Contacto((Contacto/Cliente))

    %% Reverse Proxy
    Traefik[Traefik Reverse Proxy]

    %% Contenedores Docker
    subgraph "Docker Host (Producción)"
        Frontend[Frontend<br/>React + TypeScript]
        Backend[Backend Core<br/>Laravel REST API]
        MLService[ML Service<br/>FastAPI + Python]
        QueueWorker[Queue Worker<br/>Laravel Jobs]
        
        DB[(MySQL 8.0<br/>Base de Datos)]
        Redis[(Redis<br/>Cache & Colas)]
    end

    %% Servicios Externos
    SMTP[Servidor SMTP / AWS SES]

    %% Conexiones
    User -->|HTTPS| Traefik
    Contacto -->|HTTPS (Aperturas/Clics)| Traefik
    
    Traefik -->|Ruta Web| Frontend
    Traefik -->|Ruta API| Backend
    
    Frontend -->|Llamadas API| Backend
    Backend <-->|Lee/Escribe| DB
    Backend -->|Encola Tareas| Redis
    Redis -->|Desencola Tareas| QueueWorker
    QueueWorker -->|Envia Emails| SMTP
    QueueWorker <-->|Actualiza Estado| DB
    
    Backend <-->|Solicita Predicciones/RFM| MLService
    MLService -->|Lee Datos Entrenamiento| DB
```

---

## 2. Flujo de Trabajo: Envío de una Campaña

Este diagrama de secuencia muestra qué ocurre exactamente cuando el administrador presiona el botón de "Enviar Campaña". El proceso es asíncrono para garantizar que el sistema no se congele al enviar miles de correos.

```mermaid
sequenceDiagram
    autonumber
    actor Admin
    participant Frontend as React Frontend
    participant Backend as Laravel Backend
    participant Redis as Redis (Cola)
    participant Worker as Queue Worker
    participant DB as MySQL
    participant Correo as Cliente de Correo (Gmail)

    Admin->>Frontend: Clic en "Enviar Campaña"
    Frontend->>Backend: POST /api/campanias/{id}/enviar
    Backend->>DB: Cambia estado de campaña a "En Progreso"
    
    loop Por cada contacto en el grupo
        Backend->>Redis: Despacha tarea `EnviarCorreoJob`
    end
    
    Backend-->>Frontend: Respuesta HTTP 200 (Proceso Iniciado)
    Frontend-->>Admin: Muestra barra de progreso 0%

    %% Procesamiento asíncrono
    Note over Redis,Worker: Procesamiento Asíncrono en Background
    loop Procesando la cola
        Worker->>Redis: Extrae `EnviarCorreoJob`
        Worker->>DB: Construye el email (Reemplaza variables y añade píxel de tracking)
        Worker->>Correo: Envía el email por SMTP
        Worker->>DB: Registra `emails.estado = enviado`
    end
```

---

## 3. Flujo de Tracking: Rastrear Aperturas y Clics

El sistema rastrea cuándo un usuario abre un correo y a qué enlaces da clic, sin que el usuario lo note, permitiendo medir el éxito de la campaña.

```mermaid
sequenceDiagram
    autonumber
    actor Contacto
    participant Correo as Cliente de Correo (Gmail)
    participant Backend as Laravel Backend
    participant DB as MySQL
    participant Destino as Sitio Web de Destino

    %% Flujo de Apertura
    Note over Contacto,DB: 1. Flujo de Apertura de Correo
    Contacto->>Correo: Abre el correo electrónico
    Correo->>Backend: GET /o?t={tracking_token} (Descarga Píxel 1x1px)
    Backend->>DB: Busca token y actualiza `fecha_apertura`
    Backend-->>Correo: Devuelve imagen transparente (Píxel)
    
    %% Flujo de Clic
    Note over Contacto,Destino: 2. Flujo de Clic en Enlaces
    Contacto->>Correo: Clic en enlace del correo
    Correo->>Backend: GET /t?t={enlace_token}
    Backend->>DB: Registra clic en `clics_enlaces`
    Backend-->>Contacto: HTTP 302 Redirección
    Contacto->>Destino: Navegador carga URL final
```

---

## 4. Flujo de Inteligencia Artificial (ML Service)

El módulo de Inteligencia Artificial procesa el comportamiento histórico de los contactos (aperturas, clics, rebotes) para segmentarlos mediante algoritmos de agrupamiento (K-Means) y calcular su probabilidad de conversión.

```mermaid
sequenceDiagram
    autonumber
    participant Frontend as React Frontend
    participant Backend as Laravel Backend
    participant ML as FastAPI (ML Service)
    participant DB as MySQL

    Frontend->>Backend: Solicita Insights de IA de la Campaña
    Backend->>ML: POST /predict (Envía datos básicos)
    ML->>DB: Extrae historial de interacciones del usuario
    
    Note over ML: Aplica Modelo RFM (Recency, Frequency, Monetary)
    Note over ML: Ejecuta clustering (K-Means)
    
    ML-->>Backend: Devuelve Segmentos (Nuevos, Activos, Inactivos) y Score
    Backend-->>Frontend: JSON con Insights
    Frontend->>Frontend: Dibuja gráficas (Recharts)
```

---

## 5. Stack Tecnológico Utilizado

| Capa | Tecnología | Propósito |
|------|------------|-----------|
| **Frontend** | React.js (Vite), TypeScript, TailwindCSS, Zustand | Interfaz de usuario dinámica, tipado estricto y gestión global del estado. |
| **Backend Core** | Laravel 11, PHP 8.2 | API REST, lógica de negocio, ORM (Eloquent), autenticación con Sanctum. |
| **Inteligencia Artificial** | FastAPI, Python, Scikit-Learn | Microservicio independiente que ejecuta modelos matemáticos y de predicción. |
| **Base de Datos** | MySQL 8.0 | Almacenamiento relacional de campañas, métricas y contactos. |
| **Colas / Cache** | Redis | Gestión de trabajos asíncronos (envío de correos por lotes). |
| **Infraestructura** | Docker, Docker Compose, GitHub Actions | Contenerización y pipeline CI/CD (Continuous Integration / Continuous Deployment). |
| **Proxy / Red** | Traefik | Proxy inverso automático que enruta los dominios y maneja certificados SSL. |
