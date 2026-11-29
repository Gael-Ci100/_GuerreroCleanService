# GC Laundry V6.1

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

## V6.1
- Encabezado con marca alineada y botón Instalar aplicación únicamente arriba.
- Catálogo editable: nombre, unidad y precio.
- Otro artículo inicia sin precio; se debe capturar antes de agregarlo.
- Folios de la nueva versión empiezan en #00001.
- Generación de PNG mediante canvas nativo para evitar problemas de foreignObject en Android.
- PWA renombrada a GC Laundry y Service Worker con caché V6.

- Historial: filtros Todos/Pagados/Pendientes y paginación de 4 tickets por pantalla.
- Catálogo: alta, edición, eliminación y selección de sección para artículos permanentes.
- Otro artículo: opción temporal por ticket, sin guardarse en el catálogo.
- Clientes: campo Referencia opcional con sugerencias reutilizables.
- Al cerrar la vista del ticket se regresa a Nuevo ticket y se limpia el modo de actualización.
- Instalación disponible únicamente desde el menú de tres puntos.
- Vista previa y PNG usan la misma plantilla visual para mantener coincidencia.
