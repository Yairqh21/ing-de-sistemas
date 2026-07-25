export const plantillaBaseHTML = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{asunto}}</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #01D69D; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
        .button { display: inline-block; background: #01D69D; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; }
        .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>¡Hola {{nombre_usuario}}!</h1>
    </div>
    <div class="content">
        <p>Este es un ejemplo de plantilla de email.</p>
        <p>Puedes personalizar este contenido usando variables como {{nombre_usuario}}.</p>
        <p style="text-align: center; margin: 30px 0;">
            <a href="{{enlace_accion}}" class="button">Realizar Acción</a>
        </p>
    </div>
    <div class="footer">
        <p>Saludos,<br>El equipo de {{empresa_nombre}}</p>
        <p><small>Si tienes preguntas, contáctanos al {{telefono_contacto}}</small></p>
    </div>
</body>
</html>`;