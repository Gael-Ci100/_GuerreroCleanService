# GC Laundry V7.1.0

Actualización incremental de GuerreroClean.

## Cambios V7.1.0
- Selección de referencias guardadas: el campo recibe únicamente el texto de la referencia, nunca el icono ni la etiqueta de acción.
- El menú superior se cierra al tocar fuera de él o al pulsar Escape.
- Nueva sección Estadística con vistas semanal (lunes a domingo), mensual y anual.
- Indicadores de kilos lavados, ventas registradas y número de tickets.
- Comparación contra el periodo anterior, con variación absoluta y porcentual.
- Filtro para todos los tickets, pagados o pendientes.
- Gráfica de kilos por día, semana o mes según el periodo seleccionado.
- Los datos se calculan desde el historial local existente; no se borra ni migra el historial.
- Caché del Service Worker actualizada a V7.1.0.

## Publicación
Sube el contenido de esta carpeta a la raíz de la rama `main` de GitHub Pages, sustituyendo los archivos de la versión anterior y conservando `icons/`.

## Nota sobre estadísticas
Los kilos consideran solo líneas de artículos cuya unidad es `Kg`. Las ventas suman el total de tickets según el filtro de estado. La comparación utiliza la semana, mes o año calendario inmediatamente anterior. Los datos locales no se sincronizan entre dispositivos.
