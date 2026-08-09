<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Cancelar suscripción</title>
    <style>
        :root {
            --primary: #01D69D;
            --primary-dark: #00b887;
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
        }

        .container {
            width: 100%;
            max-width: 480px;
            animation: fadeIn 0.5s ease-out;
        }

        .header {
            text-align: center;
            margin-bottom: 8px;
        }

        .header-icon {
            width: 64px;
            height: 64px;
            background: var(--primary);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 16px;
            color: white;
            font-size: 28px;
            box-shadow: 0 4px 12px rgba(1, 214, 157, 0.2);
        }

        .card {
            background: var(--white);
            border-radius: 16px;
            padding: 40px;
            box-shadow:
                0 10px 25px rgba(15, 23, 42, 0.08),
                0 4px 12px rgba(15, 23, 42, 0.05);
            border: 1px solid rgba(156, 163, 175, 0.1);
        }

        h2 {
            color: var(--navy-blue);
            font-size: 28px;
            font-weight: 700;
            text-align: center;
            margin-bottom: 24px;
            line-height: 1.3;
        }

        .email-display {
            background: var(--light-gray);
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 32px;
            text-align: center;
            border-left: 4px solid var(--primary);
        }

        .email-label {
            display: block;
            color: var(--medium-gray);
            font-size: 14px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 8px;
        }

        .email-value {
            color: var(--navy-blue);
            font-size: 18px;
            font-weight: 600;
            word-break: break-all;
        }

        .form-group {
            margin-bottom: 28px;
        }

        label {
            display: block;
            color: var(--navy-blue);
            font-size: 16px;
            font-weight: 600;
            margin-bottom: 12px;
        }

        .optional {
            color: var(--medium-gray);
            font-weight: 400;
            font-size: 14px;
        }

        textarea {
            width: 100%;
            padding: 16px;
            border: 2px solid var(--light-gray);
            border-radius: 12px;
            font-family: inherit;
            font-size: 15px;
            color: var(--text-dark);
            background: var(--white);
            transition: all 0.3s ease;
            resize: vertical;
            min-height: 120px;
        }

        textarea:focus {
            outline: none;
            border-color: var(--primary);
            box-shadow: 0 0 0 3px rgba(1, 214, 157, 0.1);
        }

        textarea::placeholder {
            color: var(--medium-gray);
        }

        .btn-submit {
            width: 100%;
            padding: 18px;
            background: var(--primary);
            color: var(--navy-blue);
            border: none;
            border-radius: 12px;
            font-size: 17px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            margin-top: 8px;
        }

        .btn-submit:hover {
            background: var(--primary-dark);
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(1, 214, 157, 0.25);
        }

        .btn-submit:active {
            transform: translateY(0);
        }

        .btn-icon {
            font-size: 20px;
        }

        .footer-text {
            text-align: center;
            color: var(--medium-gray);
            font-size: 14px;
            margin-top: 32px;
            padding-top: 24px;
            border-top: 1px solid var(--light-gray);
            line-height: 1.6;
        }

        .warning {
            color: #ef4444;
            font-weight: 600;
        }

        input[type="hidden"] {
            display: none;
        }

        /* Responsive */
        @media (max-width: 480px) {
            .card {
                padding: 32px 24px;
            }

            h2 {
                font-size: 24px;
            }

            .email-value {
                font-size: 16px;
            }
        }

        /* Animations */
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

        /* Focus styles for accessibility */
        textarea:focus-visible,
        .btn-submit:focus-visible {
            outline: 2px solid var(--primary);
            outline-offset: 2px;
        }
    </style>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>

<body>
    <div class="container">
        <div class="header">
            <div class="header-icon">
                <i class="fas fa-envelope-open-text"></i>
            </div>
        </div>

        <div class="card">
            <h2>Cancelar suscripción</h2>

            <div class="email-display">
                <span class="email-label">Email registrado</span>
                <span class="email-value">{{ $contacto->correo }}</span>
            </div>

            <form method="POST" action="{{ route('unsubscribe.process') }}">
                @csrf
                <input type="hidden" name="token" value="{{ $token }}" />

                <div class="form-group">
                    <label>
                        ¿Por qué deseas darte de baja?
                        <span class="optional">(Opcional)</span>
                    </label>
                    <textarea name="motivo" rows="5"
                        placeholder="Tu opinión nos ayuda a mejorar nuestro servicio. ¿Hay algo específico que podríamos hacer mejor?"></textarea>
                </div>

                <button type="submit" class="btn-submit">
                    <i class="fas fa-user-minus btn-icon"></i>
                    Confirmar cancelación
                </button>
            </form>

            <p class="footer-text">
                <span class="warning">⚠</span> Al confirmar, dejarás de recibir nuestras comunicaciones.
                <br>
                Esta acción es irreversible pero siempre puedes volver a suscribirte en el futuro.
            </p>
        </div>
    </div>

    <script>
        // Añadir animación sutil al cargar
        document.addEventListener('DOMContentLoaded', function () {
            const card = document.querySelector('.card');
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';

            setTimeout(() => {
                card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, 100);

            // Efecto hover mejorado para el botón
            const submitBtn = document.querySelector('.btn-submit');
            submitBtn.addEventListener('mouseenter', function () {
                this.style.transition = 'all 0.3s ease';
            });
        });
    </script>
</body>

</html>