# Documentación Técnica del Proyecto (Fases 1 a 5 Completas)

> [!NOTE]
> **Título del Proyecto / Tesis:** *(Reemplaza esto con tu título oficial, por ejemplo: "Sistema Inteligente de Gestión de Campañas de Marketing y Optimización de Envíos Masivos utilizando Machine Learning para mejorar Tasas de Conversión")*

El presente documento expone la solución tecnológica y algorítmica desarrollada para resolver la problemática planteada en el proyecto de investigación. Abarca la estructuración de la arquitectura, la persistencia de datos, el modelado predictivo, la integración de sistemas y la fase final de despliegue y validación.

---

## FASE 1: Comprensión del Negocio y Arquitectura Base

El envío indiscriminado de campañas masivas (Spam) genera altos costos de infraestructura y desgaste en la base de clientes. La solución propuesta es una arquitectura orientada a microservicios donde el sistema transaccional (CRM) delega la toma de decisiones a un motor de Inteligencia Artificial.

### 1.1 Diagrama de Arquitectura de Sistemas
El sistema opera bajo un patrón Cliente-Servidor distribuido:

```mermaid
graph TD
    %% Nodos de Interfaz
    User((Usuario Agencia)) -->|HTTPS| Frontend

    %% Bloques Principales
    subgraph Capa de Presentación
        Frontend[Frontend: React + Vite + Tailwind]
    end

    subgraph Capa de Negocio y Orquestación
        Backend[Backend Core: Laravel 11]
        DB[(MySQL)]
        Queue((Colas de Envío))
    end

    subgraph Capa Analítica y Machine Learning
        ML[Microservicio IA: FastAPI + Python]
        Models[Modelos: Scikit-Learn / XGBoost]
    end

    %% Relaciones
    Frontend <-->|API REST / JSON| Backend
    Backend <-->|SQL Queries| DB
    Backend -->|Dispatch Jobs| Queue
    Backend <-->|HTTP POST / Predicciones| ML
    ML <-->|Inferencia| Models
    Queue -->|SMTP/API| Destinatarios((Contactos))
```

*   **Capa de Presentación:** Módulo reactivo para la gestión visual del CRM.
*   **Capa de Negocio:** Laravel maneja el flujo de campañas, encolamiento de correos (`Email Batches`) y reglas de negocio.
*   **Capa Analítica:** Python ejecuta los algoritmos pesados de clasificación y *clustering* de forma aislada para no comprometer el rendimiento de la web.

### 1.2 Modelado de Base de Datos (ERD)
La persistencia de datos está diseñada en **MySQL** para rastrear la eficacia real (clics y aperturas) y alimentar los modelos de IA.

```mermaid
erDiagram
    USUARIO ||--o{ CAMPANIA : "crea"
    CAMPANIA ||--|| PLANTILLA : "usa"
    CAMPANIA }|--|| LISTA_CONTACTO : "dirigida a"
    LISTA_CONTACTO }|--|{ CONTACTO : "contiene"
    CAMPANIA ||--o{ EMAIL_BATCH : "divide en"
    EMAIL_BATCH ||--o{ EMAIL : "contiene"
    CONTACTO ||--o{ EMAIL : "recibe"
    
    CONTACTO {
        int id PK
        string correo
        json campos_personalizados "Datos Demográficos"
        float probabilidad_conversion_ia
        string segmento_ia
    }
    
    EMAIL {
        int id PK
        string estado "pendiente, enviado, omitido_ia"
        datetime fecha_envio
        datetime fecha_apertura
    }
```

---

## FASE 2: Desarrollo del Core del Sistema

Esta fase se centró en la construcción de las operaciones CRUD fundamentales y la manipulación de datos masivos.

### 2.1 Flujo de Preprocesamiento de Datos (CRISP-DM)
Antes de que la IA pueda aprender, los datos de los contactos almacenados en MySQL deben ser limpiados.

```mermaid
flowchart LR
    Raw[(Datos Crudos MySQL)] --> Limpieza[Eliminación de Nulos/Duplicados]
    Limpieza --> Normalizacion[Normalización Numérica]
    Normalizacion --> Codificacion[One-Hot Encoding]
    Codificacion --> Clean[(Dataset Procesado para IA)]
```

*   **Ingesta Flexible:** Uso del campo JSON `campos_personalizados` en MySQL para absorber métricas demográficas y conductuales (edad, trabajo, saldo) sin alterar el esquema relacional de SQL de manera rígida.
*   **Paginación Eficiente:** Implementación de paginación asíncrona de 50 en 50 registros en memoria RAM para evitar saturación del DOM en la interfaz del cliente al visualizar listas enormes.

---

## FASE 3: Modelado de Inteligencia Artificial

La solución implementa motores analíticos principales encapsulados en el microservicio FastAPI.

### 3.1 Modelo Predictivo de Conversión (El "Modo Ahorro")
Motor de aprendizaje supervisado destinado a predecir la probabilidad de que un cliente interactúe con el correo.

*   **Algoritmo:** Random Forest / XGBoost.
*   **Input:** Datos demográficos del contacto e histórico de interacción.
*   **Output:** Una probabilidad porcentual (ej. 85%) y un veredicto binario (`will_convert: true/false`).

### 3.2 Segmentación Automática (Clustering RFM)
Algoritmo de aprendizaje no supervisado para perfilado de audiencia.

*   **Algoritmo:** K-Means.
*   **Variables de entrada:** Recency (Días desde última interacción), Frequency (Cantidad de clics históricos), Monetary (Valor monetario).
*   **Resultado:** Agrupación tridimensional de la base de datos en segmentos vivos (ej. *VIP, En Riesgo, Dormidos*).

---

## FASE 4: Integración IA y Motor de Campañas

Durante esta fase, se conectó el cerebro analítico (FastAPI) con el sistema transaccional (Laravel) para ejecutar campañas en tiempo real.

### 4.1 Flujo de Decisión Inteligente en Envíos
Cuando el usuario inicia una campaña en "Modo Ahorro", Laravel orquesta la preparación de los correos consultando primero a la IA antes de interactuar con el servidor SMTP.

```mermaid
sequenceDiagram
    actor Admin as Administrador
    participant CRM as Laravel (CampaniaService)
    participant DB as Base de Datos MySQL
    participant ML as FastAPI (Microservicio IA)
    participant Cola as Queue Workers (Jobs)
    
    Admin->>CRM: Inicia Campaña "Modo Ahorro"
    CRM->>DB: Extrae lote de 1000 contactos (campos JSON)
    CRM->>ML: POST /api/predict (Envía features demográficas)
    ML-->>CRM: Devuelve JSON con probabilidades
    
    loop Procesamiento del Lote
        alt Probabilidad de apertura Alta (will_convert: true)
            CRM->>DB: Crea registro EMAIL (estado: 'pendiente')
            CRM->>Cola: Despacha Job de Envío Real
        else Probabilidad de apertura Baja (will_convert: false)
            CRM->>DB: Crea registro EMAIL (estado: 'omitido_ia')
            Note right of CRM: El correo NO se envía al servidor SMTP.<br>Ahorro de cuota de red y recursos.
        end
    end
    CRM-->>Admin: Lote procesado y programado
```

*   **Justificación Técnica:** Este flujo demuestra directamente la validación de la hipótesis de la tesis: es posible reducir el costo de infraestructura (correos inútiles enviados) manteniendo la tasa de conversión alta al enviar mensajes solo al target estadísticamente propenso a abrirlo.

---

## FASE 5: Pruebas, Despliegue y Validación

En la fase final, el proyecto se asegura, se sube a un entorno de producción (VPS) y se extraen los resultados para su análisis en herramientas estadísticas.

### 5.1 Despliegue en Servidor Virtual (VPS)
La infraestructura se orquesta utilizando contenedores (Docker) para garantizar que los ecosistemas de PHP y Python convivan sin conflictos en el mismo servidor.

```mermaid
graph TD
    subgraph VPS Linux (Ubuntu)
        Nginx[Nginx Reverse Proxy]
        
        subgraph Contenedores Docker
            Cont_React(Frontend React)
            Cont_Laravel(Backend Laravel)
            Cont_FastAPI(Microservicio FastAPI)
            Cont_Workers(Laravel Queue Workers)
        end
        
        Nginx -->|Puerto 80/443| Cont_React
        Nginx -->|Puerto 8000| Cont_Laravel
        Cont_Laravel -->|Red Interna Docker| Cont_FastAPI
        Cont_Workers -->|Consume| DB[(MySQL Externa)]
        Cont_Laravel -->|Conecta a| DB
    end
```

### 5.2 Exportación de Métricas (Validación Estadística)
Para sustentar las conclusiones de la Tesis, se desarrolló un módulo de extracción de datos.

*   **Extracción Estructurada:** Laravel genera reportes en formato CSV/Excel a través de la librería `maatwebsite/excel`.
*   **Compatibilidad SPSS:** Los archivos exportados contienen datos codificados numéricamente (Variables dummy, puntajes RFM y estado binario del evento final) listos para ser importados en software estadístico como IBM SPSS o R.
*   **Prueba de Hipótesis:** Mediante los datos exportados, el tesista podrá realizar pruebas T de Student o pruebas de Chi-Cuadrado en SPSS para demostrar que el "Modo Ahorro" reduce la cantidad de envíos en un X% impactando la conversión total en un porcentaje no significativo, demostrando alta eficiencia.
