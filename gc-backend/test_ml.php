<?php
$ml = app('App\Services\ML\MLIntegrationService');
echo "Testing Text Optimization:\n";
$html = '<div class="content"><p>Tenemos una oferta en desarrollo de software, compra hoy.</p><p><a href="{{enlace}}" class="button">Comprar</a></p></div>';
$res = $ml->optimizeText('Esporadicos', 'Oferta Desarrollo', $html);
print_r($res);
echo "\n";
