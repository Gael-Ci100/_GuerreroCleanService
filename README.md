# GC Laundry V6.4.1

PWA móvil para gestión de tickets de lavandería, diseñada para GitHub Pages.

## Características
- Diseño mobile-first tipo app.
- PWA instalable desde Chrome/Android.
- Service Worker para caché de la aplicación.
- Historial local con localStorage; no requiere base de datos externa.
- Folio consecutivo desde #00001 y preservado al editar/guardar/compartir.
- Actualización de tickets existentes desde Historial.
- Catálogo completo con opción Otro artículo.
- Kg con decimales y artículos por pieza/par/juego.
- Generación de ticket visual.
- Guardado PNG y Web Share API para compartir.
- Indicador de conexión.

## Publicación en GitHub Pages
1. Crear el repositorio `GuerreroCleanService`.
2. Subir todos los archivos conservando la estructura.
3. En GitHub: Settings → Pages → Deploy from a branch → `main` → `/ (root)`.
4. Abrir la URL HTTPS de GitHub Pages en Chrome Android.
5. Instalar desde el botón de instalación de la app o desde el menú de Chrome.

## Datos
Los tickets se guardan en el navegador/dispositivo mediante `localStorage`. Si se borra el almacenamiento del sitio o se cambia de dispositivo/navegador, esos datos no se transfieren automáticamente. No hay sincronización entre teléfonos.

## V6
- Encabezado con marca alineada y botón Instalar aplicación únicamente arriba.
- Catálogo editable: nombre, unidad y precio.
- Otro artículo inicia sin precio; se debe capturar antes de agregarlo.
- Folios de la nueva versión empiezan en #00001.
- Generación de PNG mediante canvas nativo para evitar problemas de foreignObject en Android.
- PWA renombrada a GC Laundry y Service Worker con caché V6.


## V6.4.1
- Encabezado simplificado sin icono: GuerreroClean, LAVANDERÍA y Lavado · Secado · Doblado.
- Historial: filtros Todos/Pagados/Pendientes con estilo visual integrado.
- Catálogo: controles de crear sección y agregar artículo estandarizados y centrados.
- Ticket: separación visual entre nombre y referencia del cliente.
- Guardar imagen/Compartir: renderizado PNG con la misma composición visual del ticket mostrado.
- Service Worker actualizado a caché V6.4.1.


## V6.4.1
- Referencias del cliente: sugerencias integradas visualmente con la interfaz.
- Ticket: encabezado reorganizado, título con mayor contraste y menor espacio vacío.
- Ticket: mejor separación de cliente, referencia, pago y mensaje final.
- Guardar imagen y compartir mantienen la misma composición visual del ticket mostrado.


## V6.4.2
- Ticket vertical responsive: 10+ artículos mantienen columnas alineadas y el ticket crece según el contenido.
- Cliente y referencia separados visualmente.
- Observaciones y estado de pago separados y con bloques legibles.
- PNG de guardado usa la misma estructura visual y soporta nombres de artículos en varias líneas.
- Compartir usa el mismo PNG y un mensaje contextual: “Hola, te comparto tu ticket de servicio de GuerreroClean”.
- Caché del Service Worker actualizado a V6.4.2.
