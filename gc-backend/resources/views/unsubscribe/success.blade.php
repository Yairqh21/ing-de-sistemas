<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Suscripción cancelada</title>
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
            --success: #10B981;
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
            max-width: 520px;
            animation: fadeInUp 0.6s ease-out;
        }

        .success-card {
            background: var(--white);
            border-radius: 20px;
            padding: 48px 40px;
            box-shadow:
                0 12px 30px rgba(15, 23, 42, 0.08),
                0 6px 18px rgba(15, 23, 42, 0.05);
            border: 1px solid rgba(156, 163, 175, 0.1);
            position: relative;
            overflow: hidden;
        }

        .success-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 6px;
            background: linear-gradient(90deg, var(--primary) 0%, #0FB9B1 100%);
        }

        .check-circle {
            width: 100px;
            height: 100px;
            background: linear-gradient(135deg, var(--primary) 0%, #0FB9B1 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 32px;
            box-shadow: 0 10px 25px rgba(1, 214, 157, 0.3);
            animation: checkPop 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;
        }

        .check-icon {
            font-size: 48px;
            color: var(--navy-blue);
            font-weight: bold;
            transform: scale(0);
            animation: checkScale 0.5s 0.3s ease-out forwards;
        }

        h2 {
            color: var(--navy-blue);
            font-size: 32px;
            font-weight: 700;
            margin-bottom: 20px;
            line-height: 1.3;
        }

        .email-display {
            background: var(--light-gray);
            border-radius: 14px;
            padding: 18px 24px;
            margin: 28px 0;
            display: inline-block;
            border-left: 4px solid var(--primary);
            font-weight: 600;
            color: var(--navy-blue);
            font-size: 18px;
            max-width: 100%;
            word-break: break-all;
            box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
        }

        .message {
            color: var(--dark-gray);
            font-size: 17px;
            line-height: 1.7;
            margin-bottom: 24px;
        }

        .message:last-of-type {
            margin-bottom: 40px;
        }

        .highlight {
            color: var(--navy-blue);
            font-weight: 600;
            padding: 2px 6px;
            background: var(--primary-light);
            border-radius: 6px;
        }

        .btn-back {
            display: inline-flex;
            align-items: center;
            gap: 12px;
            padding: 18px 36px;
            background: var(--navy-blue);
            color: var(--white);
            text-decoration: none;
            border-radius: 14px;
            font-size: 17px;
            font-weight: 600;
            transition: all 0.3s ease;
            margin-top: 20px;
            box-shadow: 0 6px 20px rgba(10, 37, 64, 0.15);
            border: 2px solid transparent;
        }

        .btn-back:hover {
            background: var(--primary);
            color: var(--navy-blue);
            transform: translateY(-3px);
            box-shadow: 0 12px 25px rgba(1, 214, 157, 0.25);
            border-color: var(--navy-blue);
        }

        .btn-back:active {
            transform: translateY(-1px);
        }

        .btn-icon {
            font-size: 20px;
            transition: transform 0.3s ease;
        }

        .btn-back:hover .btn-icon {
            transform: translateX(4px);
        }

        .confetti {
            position: absolute;
            width: 12px;
            height: 12px;
            background: var(--primary);
            border-radius: 50%;
            opacity: 0;
        }

        .footer-note {
            color: var(--medium-gray);
            font-size: 14px;
            margin-top: 40px;
            padding-top: 32px;
            border-top: 1px solid var(--light-gray);
            line-height: 1.6;
        }

        /* Animations */
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        @keyframes checkPop {
            0% {
                transform: scale(0);
                opacity: 0;
            }
            70% {
                transform: scale(1.1);
                opacity: 1;
            }
            100% {
                transform: scale(1);
                opacity: 1;
            }
        }

        @keyframes checkScale {
            0% {
                transform: scale(0);
            }
            70% {
                transform: scale(1.2);
            }
            100% {
                transform: scale(1);
            }
        }

        /* Responsive */
        @media (max-width: 480px) {
            .success-card {
                padding: 40px 24px;
            }

            h2 {
                font-size: 26px;
            }

            .check-circle {
                width: 80px;
                height: 80px;
            }

            .check-icon {
                font-size: 36px;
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
        .btn-back:focus-visible {
            outline: 2px solid var(--primary);
            outline-offset: 4px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="success-card">
            <div class="check-circle">
                <div class="check-icon">✓</div>
            </div>

            <h2>¡Listo! Has cancelado tu suscripción</h2>

            <div class="email-display">
                {{ $contacto->correo }}
            </div>

            <p class="message">
                Ya no recibirás más emails nuestros.
                <span class="highlight">Tu preferencia ha sido actualizada</span>
                en nuestro sistema.
            </p>

            <p class="message">
                Lamentamos verte partir. Si cambias de opinión, puedes
                <span class="highlight">volver a suscribirte</span> en cualquier momento
                desde nuestro sitio web.
            </p>

            <a href="https://logosperu.com" class="btn-back">
                <i class="fas fa-arrow-left btn-icon"></i>
                Volver al sitio web
            </a>

            <p class="footer-note">
                Gracias por haber sido parte de nuestra comunidad.
                <br>
                Esperamos volver a verte pronto.
            </p>
        </div>
    </div>
</body>
</html>
