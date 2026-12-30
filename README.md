# Social Remix

Plataforma social web experimental con React, TypeScript, Vite y un servidor Express/Socket.IO. Incluye páginas de inicio, red social, marketplace, hardware, mensajes, autenticación, perfil y Galactica.

## Estado del producto

Este repo es una **base de producto experimental**, no un servicio listo para procesar pagos o guardar conversaciones de producción. Algunas pantallas usan Firebase/Firestore; el servidor incluye prototipos de checkout Stripe, datos de catálogo estáticos, actividad en vivo y generación de contenido con Gemini. Presencia y mensajes Socket.IO viven en memoria y no se conservan tras reiniciar el servidor. Revisa [Operación y seguridad](docs/OPERACION-Y-SEGURIDAD.md) antes de publicar o conectar clientes reales.

El servicio Global Elite Pulse puede usar Gemini si está configurada su clave, pero cuando no está disponible devuelve titulares de ejemplo del propio código. Esos titulares de fallback no son noticias verificadas ni deben presentarse como contenido actual.

## Requisitos y ejecución

- Node.js 22.12 o posterior recomendado para las versiones actuales de Vite.
- npm.
- Proyecto Firebase/Firestore configurado para las funciones de cliente que quieras probar.

```sh
npm install
cp .env.example .env
npm run dev
```

El servidor escucha por defecto en el puerto 3000; `PORT` permite elegir otro puerto válido. Abre `http://localhost:3000` (o el puerto configurado). Vite sirve el frontend en modo desarrollo.

Comprobaciones/build disponibles:

```sh
npm run lint     # TypeScript: tsc --noEmit
npm run build    # bundle Vite y servidor
npm start        # inicia dist/server.cjs tras el build
```

No hay un script de pruebas automatizadas declarado en `package.json` ni un workflow de CI en `.github/workflows/`; por tanto no afirmes que una compilación o pruebas pasaron sin ejecutarlas en un entorno con dependencias.

## Configuración

Las variables que aparecen en `.env.example` sirven como referencia. Mantén las claves reales fuera de Git y no uses tokens de producción en desarrollo.

| Variable | Uso |
|---|---|
| `PORT` | Puerto HTTP del servidor. Predeterminado 3000; debe ser un entero de 1 a 65535. |
| `STRIPE_SECRET_KEY` | Habilita el endpoint experimental de checkout. No configurar en producción sin corregir los bloqueos de seguridad de la guía. |
| `GEMINI_API_KEY` | Habilita generación de Pulse y fondos de perfil. La generación puede causar consumo/cargos de API del proveedor. |
| `FIREBASE_PROJECT_ID` | Identificador de proyecto de la muestra; la configuración de Firebase del frontend también está en `firebase-applet-config.json`. No contiene una clave administrativa. |
| `VITE_POSTHOG_KEY`, `VITE_POSTHOG_HOST` | Analítica en el cliente. El token de proyecto es público; no es secreto de servidor. En desarrollo, la inicialización de analítica falla si la configuración requerida no está completa. |

## Rutas de servidor

- `POST /api/checkout`: crea una sesión Stripe experimental.
- `GET /api/marketplace/products`: devuelve el catálogo estático actual.
- `GET /api/global-elite-pulse`: consulta Gemini si hay clave o devuelve fallback de ejemplo.
- `POST /api/generate-profile-background`: solicita una imagen a Gemini; requiere clave.
- Socket.IO: presencia efímera y mensajes directos por socket.

Consulta la guía antes de exponer estas rutas. En especial, el checkout recibe el precio/nombre y URLs de vuelta desde el cliente y no concede ni verifica derechos de compra: **no es un sistema de cobro seguro listo para producción**.
