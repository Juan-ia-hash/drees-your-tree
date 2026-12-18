# Dress Your Tree · Alpha 0.1

Villa de canela · Editor navideño y regalos digitales.

## Abrir en Windows

Con Node 24 y npm, abre PowerShell en la carpeta del proyecto. Si acabas de descargarlo, instala con `npm.cmd ci`. Para trabajar usa `npm.cmd run dev` y abre la dirección que imprima Vite. En otros sistemas puedes usar npm sin .cmd.

Sin las dos variables de entorno, el aviso **Demo local** en Configuración identifica un editor que guarda en IndexedDB. Usa el mismo navegador, perfil, host y puerto para volver. Espera a ver Cambios guardados. No hay sincronización, recuperación, envíos ni enlaces remotos en este modo. Para empezar de cero sin perder tu demo, usa otro perfil. Los árboles locales no se migran a Supabase.

## Conectar un proyecto nuevo

1. En [Supabase](https://supabase.com/dashboard) crea un proyecto nuevo, conserva su contraseña de base de datos fuera del repositorio y anota el identificador de proyecto. En Authentication habilita Anonymous Sign-Ins. Este piloto usa exclusivamente acceso anónimo. No expongas el esquema winter en Data API.
2. Desde la raíz, con acceso a Internet, usa la CLI de Supabase. Sustituye REF por el identificador real. La primera orden abre el inicio de sesión de administración.

```powershell
npx supabase login
npx supabase link --project-ref REF
npx supabase db push
npx supabase functions deploy texture --project-ref REF
Copy-Item .env.example .env.local
```

3. Comprueba que la migración creó los buckets originals (privado), scenes y wraps (públicos), todos JPEG de hasta 5 MB. No añadas permisos generales de escritura. La función texture admite visitantes para envoltorios y comprueba propiedad por RPC para las fotos de la habitación. La configuración permite peticiones públicas a la función. La clave de servicio se lee únicamente dentro de la función en Supabase. Comprueba en el entorno de funciones que existen SUPABASE_URL, SUPABASE_ANON_KEY y SUPABASE_SERVICE_ROLE_KEY.
4. En .env.local pega Project URL como VITE_SUPABASE_URL y la clave pública anon JWT del proyecto como VITE_SUPABASE_ANON_KEY. Nunca uses service_role ni claves secretas en Vite. Reinicia el servidor. Si aún aparece Demo local en Configuración, comprueba ambas variables.
5. Crea un árbol, guarda la clave fuera del navegador y prueba una foto pequeña. Confirma que puedes editar el recorte tras recargar. Revisa los registros de la función si falla. No compartas el enlace localhost con otros dispositivos.

## Publicar en Vercel

Ejecuta primero las verificaciones de abajo. Importa el repositorio privado desde Vercel, elige Vite, raíz del proyecto, comando npm run build y salida dist. Alternativamente, desde esta carpeta ejecuta `npx vercel login` y `npx vercel link`. Configura las dos variables VITE_ en el panel del proyecto de Vercel para Production antes del despliegue. Publica con Deploy o `npx vercel --prod`. Si cambias las variables, vuelve a desplegar. vercel.json permite recargar las rutas de la aplicación. Usa la URL HTTPS estable para el piloto y verifica que los invitados pueden abrirla. Evita mezclar datos de producción con entornos de prueba.

## Pruebas locales

- `npm run lint` revisa src. `npm run build` ejecuta TypeScript y genera dist. El empaquetador puede advertir sobre directivas use client de Lucide.
- `npm test` ejecuta la migración en PostgreSQL en memoria con PGlite. Simula roles, auth.uid() y tablas de Storage. Prueba creación, persistencia, visita con árbol propio, duplicados, propiedad, recuperación, bloqueo, apertura y privacidad. Solo cambia el reloj de desbloqueo de los datos efímeros mediante SQL de prueba.
- `node browser.mjs` usa Microsoft Edge instalado y Playwright en escritorio y móvil emulado, puerto 5196. Prueba categorías, tapete, desplazamiento, zoom, persistencia entre páginas y vista previa. Produce home-test.jpg y editor-test.jpg.
- `node test.mjs --browser` añade envío de regalo y contador a 390 px con Edge en el puerto 5197. Intercepta el transporte RPC de prueba hacia PGlite. No prueba Auth, Storage, permisos reales de buckets ni el entorno Deno. Ejecuta ambas pruebas de navegador por separado y sin variables VITE_ exportadas.

## Ensayo entre dispositivos

1. En A crea un árbol y copia la clave privada. Personaliza cada categoría, toca un adorno y el tapete, importa PNG, JPEG y WebP. En el tapete desplaza y amplía la foto. Tras guardar, cierra el navegador y vuelve a abrir la URL principal. Comprueba imágenes, recorte y ajustes.
2. Copia el enlace público desde A. En B crea otro árbol, abre el enlace de A y comprueba su nombre. Envía un regalo con imagen, cinta, patrón y mensaje. Comprueba la confirmación, el contador y que al volver a / se conserva B. Repite en un teléfono sin sesión. Comprueba la galería, el teclado, el portapapeles y compartir.
3. En A espera hasta 5 segundos o recarga. El árbol comienza sin cajas. Solo los regalos enviados desde la vista pública aparecen bajo el árbol. Antes del 25 de diciembre la respuesta pública y la del propietario deben excluir mensajes. Reinicia la decoración y confirma que siguen los regalos.
4. En C, con perfil nuevo, abre /recover, usa la clave y guarda la nueva. Recarga A y confirma que perdió la propiedad. Una sesión que ya tiene árbol va a su editor. Si pierdes la sesión y la clave no existe recuperación por correo.
5. Para probar apertura antes de Navidad utiliza únicamente una base separada de ensayo con datos ficticios. En SQL Editor de ese proyecto ejecuta `update winter.trees set unlock_at=now()-interval '1 minute' where public_id='ID_DE_ENSAYO';`. Recarga C y abre el regalo dos veces. Comprueba que B sigue sin poder leerlo. Nunca ejecutes esta modificación en producción. La edición 2026 abre el 25 de diciembre a medianoche en Lima, 05:00 UTC. Para futuras ediciones cambia el valor predeterminado mediante una migración nueva y adapta los textos.

## Estructura y límites

- src/main.tsx coordina rutas, sesión, guardado y diálogos. src/api.ts conecta el cliente oficial o IndexedDB. src/scene.tsx dibuja SVG originales. src/controls.tsx y src/crop.tsx gestionan los diseños y Canvas. Los estilos y fuentes se sirven localmente.
- La RPC christmas es la única entrada de datos de la aplicación. Las tablas del esquema privado tienen RLS. Los mensajes están separados de los diseños. El servidor compara la hora y el propietario al abrir. La recuperación usa SHA-256 sobre una clave aleatoria rotatoria y limita cinco intentos por identidad en 15 minutos. No hay límite global por IP ni moderación. Distribuye los enlaces solo entre personas conocidas.
- Se conserva una versión privada sin metadatos de hasta 1920 px para reeditar, no el archivo de cámara íntegro. Se aplanan transparencias. Los recortes compartidos y las texturas de regalos son visibles por URL. Al aplicar una imagen de regalo se sube el recorte aunque todavía no se haya enviado el mensaje. No incluyas información privada en imágenes.
- Los reemplazos guardados intentan retirar archivos anteriores. Una carga interrumpida, una edición rápida o un regalo abandonado pueden dejar archivos huérfanos. Para el piloto revisa Storage y contrasta con scene_config, originals y gifts.design antes de retirar archivos mediante el panel. No hay recolección automática completa.
- No edites el mismo árbol simultáneamente desde varias pestañas. Prevalece el último guardado. Si falla, mantén la pestaña abierta y pulsa Reintentar. La escena muestra hasta diez regalos y permite consultar el resto en la colección. No hay publicación automática ni servidor remoto incluido.
