# Operación, datos y seguridad

## Riesgos que deben cerrarse antes de producción

### Checkout

El endpoint `POST /api/checkout` actual recibe `price`, `name`, `successUrl` y `cancelUrl` del cliente. El servidor multiplica el precio proporcionado por 100 y crea una sesión de Stripe. Eso permite manipular el monto y las URLs si se conecta a Stripe real. Además, no hay webhook que verifique el pago ni una capa fiable de permisos/entitlements. Mantén `STRIPE_SECRET_KEY` sin configurar hasta rediseñar la ruta:

1. Recibir solo un ID de producto/plan permitido, validar sesión e identidad.
2. Resolver precio, moneda, nombre y URLs permitidas en el servidor (lista/catálogo controlado).
3. Restringir dominios de éxito/cancelación a orígenes autorizados.
4. Crear webhooks verificados por firma, con idempotencia y almacenamiento de eventos; conceder acceso solo después de validar el evento de pago.
5. Añadir límites de frecuencia, registro sin datos de tarjeta y pruebas de casos de abuso.

No uses el endpoint actual para cobrar ni describas el checkout como listo.

### Firebase / Firestore

`firestore.rules` deniega por defecto y exige sesión, pero permite que cualquier usuario autenticado lea documentos de `/users/{userId}` y `/posts/{postId}`. Revisa si esos documentos contienen email u otros datos personales antes de poblarlos; separa campos públicos y privados. La regla de likes solo limita las claves modificadas, no valida tipo, tamaño ni que el usuario agregue únicamente su propio like. Los comentarios permiten crear contenido autenticado con tamaño de nombre limitado, pero falta validar contenido, límites y política antispam. Añade pruebas de reglas para permisos y abuso antes de producción.

No guardes claves de cuenta de servicio en el repo. La configuración web del cliente identifica el proyecto, pero la autorización real depende de las reglas de Firestore.

### Socket.IO y mensajes

Los usuarios conectados se mantienen en un `Map` en memoria; mensajes directos se reenvían a un ID de socket y no quedan guardados. El servidor acepta los datos de registro/mensaje del socket sin autenticación fuerte en el handler mostrado, y usa CORS abierto. No lo expongas para chats privados reales: valida identidad y destinatarios en servidor, controla el origen, añade rate limiting/moderación y usa persistencia con reglas de acceso.

### Pulse, contenido generado y analítica

- El fallback de `/api/global-elite-pulse` contiene texto de demostración fijo. No son titulares confirmados ni información en tiempo real.
- Las claves `GEMINI_API_KEY` y `STRIPE_SECRET_KEY` pertenecen solo al servidor; no deben pasar a variables `VITE_*`, bundles, logs o repositorios.
- PostHog recopila analítica/errores según su configuración. Informa a usuarios y configura privacidad/consentimiento y retención según la jurisdicción aplicable.

## Despliegue

El servidor sirve Vite en desarrollo y `dist/` en producción. Configure `PORT` según el proveedor, usa HTTPS en el proxy, establece orígenes permitidos en CORS, usa secretos del proveedor y verifica rutas/Firestore en un entorno aislado. El proceso no ofrece un endpoint de salud dedicado, webhooks de pago ni persistencia Socket.IO en el código actual.
