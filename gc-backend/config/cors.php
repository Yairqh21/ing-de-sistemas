<?php

return [

    /*
     * Rutas a las que aplica esta política CORS. Incluye 'sanctum/csrf-cookie'
     * porque el frontend debe poder pedir la cookie CSRF antes de login/register.
     */
    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    /*
     * Lista de orígenes permitidos (front). Usa FRONTEND_URLS en tu .env,
     * separado por comas si necesitas más de uno (ej. prod + staging).
     * NUNCA uses '*' aquí: con supports_credentials=true el navegador lo rechaza.
     */
    'allowed_origins' => array_filter(explode(',', env('FRONTEND_URLS', 'http://localhost:5173'))),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    /*
     * Obligatorio en true: permite que el navegador envíe la cookie de sesión
     * y la cookie XSRF-TOKEN en las peticiones cross-origin (distinto puerto
     * en local ya cuenta como distinto origen aunque el dominio sea el mismo).
     */
    'supports_credentials' => true,

];
