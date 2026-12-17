# GC Laundry V8.2.2

Actualización incremental de GuerreroClean.

## Cambios V8.1.0
- Fecha original del ticket inmutable al editar o registrar pagos; estadísticas por fecha de creación.
- Auditoría local separada para creación, pago y modificaciones desde V8.1.0.
- Consulta de ticket de solo lectura desde Historial.
- Kilos equivalentes por total del ticket y tarifa estándar guardada en cada ticket nuevo; kilos directos separados.
- Redondeo a peso entero por cada artículo cobrado por Kg; total como suma de importes redondeados.
- Selector de rango adaptable a pantallas móviles.
- Respaldo/restauración conserva también el registro de auditoría.

## Cambios V7.2.2
- El informe PDF detecta folios faltantes entre tickets del periodo comparando contra todo el historial local.
- Inserta el folio faltante en rojo y subrayado en la tabla, con una alerta que aclara que no aparece en el historial.
- No marca como faltante un folio que exista fuera del periodo o del filtro de pago.
- Caché del Service Worker actualizada a V7.2.2.
- Se mejoró el diseño del bloque “Precio por kilogramo”: campos más definidos, mejor jerarquía visual y botón Guardar precio con degradado, icono, estados táctiles y accesibilidad de teclado.

## Cambios heredados de V7.2.0
- Selección de referencias guardadas: el campo recibe únicamente el texto de la referencia, nunca el icono ni la etiqueta de acción.
- El menú superior se cierra al tocar fuera de él o al pulsar Escape.
- Nueva sección Estadística con vistas semanal (lunes a domingo), mensual y anual.
- Indicadores de kilos lavados, ventas registradas y número de tickets.
- Comparación contra el periodo anterior, con variación absoluta y porcentual.
- Filtro para todos los tickets, pagados o pendientes.
- Gráfica de kilos por día, semana o mes según el periodo seleccionado.
- Los datos se calculan desde el historial local existente; no se borra ni migra el historial.
- Caché del Service Worker actualizada a V7.2.2.

## Publicación
Sube el contenido de esta carpeta a la raíz de la rama `main` de GitHub Pages, sustituyendo los archivos de la versión anterior y conservando `icons/`.

## Nota sobre estadísticas
Los kilos consideran solo líneas de artículos cuya unidad es `Kg`. Las ventas suman el total de tickets según el filtro de estado. La comparación utiliza la semana, mes o año calendario inmediatamente anterior. Los datos locales no se sincronizan entre dispositivos.


## Base heredada V7.2.0
Incluye kilos equivalentes por artículos de pieza, historial de precios por Kg, rango personalizado, informe imprimible a PDF y respaldo/restauración TXT con validación y modos reemplazar/combinar.


V8.1.0: cálculo estadístico por importe total del ticket para nuevos registros, conservando el cálculo histórico de tickets anteriores; restauración con botones y confirmación; mejoras visuales del selector de rango.


## Novedades V8.1.0
- En la vista de ticket durante la edición aparecen tres acciones circulares: compartir por WhatsApp, guardar imagen y guardar modificaciones.
- Guardar modificaciones permanece deshabilitado hasta detectar cambios; al guardar actualiza el registro y la trazabilidad sin compartir ni descargar.
- Compartir y guardar imagen no guardan automáticamente cambios pendientes cuando se está editando un ticket.
- Historial y Trazabilidad ahora son vistas alternables; al consultar trazabilidad se oculta la lista de tickets.
- Estadísticas presenta un indicador principal único de kilos totales y mantiene el desglose en su sección específica.
- Se ajustan filtros y rango personalizado para pantallas móviles.


## V8.2.0
- Estadísticas: dos tarjetas principales independientes para total de tickets y kg totales; se retiran las tarjetas KPI de kg directos e ingresos. El desglose y los datos monetarios permanecen disponibles en sus secciones de detalle.
- Acciones del ticket: iconografía SVG sólida para WhatsApp, guardar imagen y guardar modificaciones, manteniendo la habilitación condicional del botón Guardar durante la edición.
- Service Worker actualizado a caché V8.2.0.


## Correcciones V8.2.2
- Se distingue el modo de cierre de la vista de ticket: consulta de solo lectura, vista previa de ticket nuevo y vista previa de edición.
- Cerrar una consulta de solo lectura regresa al Historial.
- Cerrar la vista previa de un ticket en edición regresa al formulario de edición, sin perder los cambios que aún no se guardan.
- La opción Nuevo ticket limpia los datos del ticket anterior y restablece folio, artículos, cliente, referencia, observaciones y estado de pago. Si hay datos o cambios pendientes, solicita confirmación antes de descartarlos.
- La navegación entre secciones cierra correctamente la vista modal cuando corresponde.
- Service Worker actualizado a caché V8.2.2 para evitar servir archivos antiguos.
