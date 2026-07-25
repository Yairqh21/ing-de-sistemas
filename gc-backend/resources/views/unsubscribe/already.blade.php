<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Ya dado de baja</title>
    <style>
        :root {
            --primary: #01D69D;
            --primary-light: rgba(1, 214, 157, 0.1);
            --white: #FFFFFF;
            --light-gray: #F3F4F6;
            --medium-gray: #9CA3AF;
            --dark-gray: #1F2933;
            --navy-blue: #0A2540;
            --text-dark: #0F172A;
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
            background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            color: var(--text-dark);
            text-align: center;
        }

        .container {
            width: 100%;
            max-width: 500px;
            animation: fadeIn 0.5s ease-out;
        }

        .status-card {
            background: var(--white);
            border-radius: 18px;
            padding: 44px 40px;
            box-shadow:
                0 10px 25px rgba(15, 23, 42, 0.08),
                0 4px 12px rgba(15, 23, 42, 0.05);
            border: 1px solid rgba(156, 163, 175, 0.1);
            position: relative;
            overflow: hidden;
        }

        .status-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 5px;
            background: linear-gradient(90deg, var(--medium-gray) 0%, #9CA3AF 100%);
        }

        .status-icon {
            width: 80px;
            height: 80px;
            background: linear-gradient(135deg, var(--light-gray) 0%, #E5E7EB 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 28px;
            color: var(--medium-gray);
            font-size: 36px;
            border: 3px solid var(--white);
            box-shadow:
                0 6px 20px rgba(156, 163, 175, 0.2),
                inset 0 0 0 3px var(--light-gray);
        }

        h2 {
            color: var(--navy-blue);
            font-size: 28px;
            font-weight: 700;
            margin-bottom: 24px;
            line-height: 1.3;
        }

        .email-display {
            background: var(--light-gray);
            border-radius: 12px;
            padding: 18px 24px;
            margin: 24px 0 32px;
            display: inline-block;
            font-weight: 600;
            color: var(--navy-blue);
            font-size: 18px;
            max-width: 100%;
            word-break: break-all;
            border-left: 4px solid var(--medium-gray);
            box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
        }

        .message {
            color: var(--dark-gray);
            font-size: 17px;
            line-height: 1.7;
            margin-bottom: 20px;
        }

        .info-note {
            background: var(--primary-light);
            border-radius: 12px;
            padding: 18px 24px;
            margin: 32px 0;
            border-left: 4px solid var(--primary);
            text-align: left;
        }

        .info-note p {
            color: var(--navy-blue);
            font-size: 16px;
            line-height: 1.6;
            margin-bottom: 8px;
        }

        .info-note p:last-child {
            margin-bottom: 0;
        }

        .btn-back {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            padding: 16px 32px;
            background: var(--navy-blue);
            color: var(--white);
            text-decoration: none;
            border-radius: 12px;
            font-size: 16px;
            font-weight: 600;
            transition: all 0.3s ease;
            margin-top: 12px;
            box-shadow: 0 6px 20px rgba(10, 37, 64, 0.15);
        }

        .btn-back:hover {
            background: var(--primary);
            color: var(--navy-blue);
            transform: translateY(-2px);
            box-shadow: 0 10px 25px rgba(1, 214, 157, 0.2);
        }

        .btn-icon {
            font-size: 18px;
        }

        .contact-info {
            color: var(--medium-gray);
            font-size: 15px;
            margin-top: 32px;
            padding-top: 24px;
            border-top: 1px solid var(--light-gray);
            line-height: 1.6;
        }

        .contact-link {
            color: var(--primary);
            text-decoration: none;
            font-weight: 600;
            transition: color 0.2s ease;
        }

        .contact-link:hover {
            color: var(--navy-blue);
            text-decoration: underline;
        }

        /* Animation */
        @keyframes fadeIn {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        /* Responsive */
        @media (max-width: 480px) {
            .status-card {
                padding: 36px 24px;
            }

            h2 {
                font-size: 24px;
            }

            .status-icon {
                width: 70px;
                height: 70px;
                font-size: 32px;
            }

            .email-display {
                font-size: 16px;
                padding: 16px 20px;
            }

            .message {
                font-size: 16px;
            }
        }

        /* Focus for accessibility */
        .btn-back:focus-visible,
        .contact-link:focus-visible {
            outline: 2px solid var(--primary);
            outline-offset: 3px;
        }
    </style>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body>
    <div class="container">
        <div class="status-card">
            <div class="status-icon">
                <i class="fas fa-check-double"></i>
            </div>

            <h2>Ya te has dado de baja</h2>

            <div class="email-display">
                {{ $contacto->correo }}
            </div>

            <p class="message">
                Ya no recibirás más correos nuestros. Tu estado de suscripción está actualizado en nuestro sistema.
            </p>

            <div class="info-note">
                <p><i class="fas fa-info-circle" style="color: var(--primary); margin-right: 8px;"></i>
                    Si crees que esto fue un error o necesitas ayuda con tu cuenta, nuestro equipo de soporte está disponible para asistirte.
                </p>
            </div>

            <a href="https://tudominio.com" class="btn-back">
                <i class="fas fa-home btn-icon"></i>
                Volver al sitio web
            </a>

            {{-- <p class="contact-info">
                ¿Necesitas contactarnos?
                <br>
                Escríbenos a:
                <a href="mailto:soporte@tudominio.com" class="contact-link">soporte@tudominio.com</a>
            </p> --}}
        </div>
    </div>
</body>
</html>
