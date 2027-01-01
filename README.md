# The Little Market | Gasto publicitario 2026

Dashboard de Agencia Lima Retail para controlar la inversion publicitaria de The Little Market en Meta Ads
(Facebook e Instagram). Es una copia adaptada del tablero de Rekluta: la marca solo tiene Meta Ads como
fuente, facturada en soles.

Version actual: `v1.14.0`.

## Versionado

El proyecto usa la nomenclatura `vMAJOR.MINOR.PATCH`:

- `MAJOR`: cambios incompatibles o una nueva etapa del tablero.
- `MINOR`: nuevos modulos, indicadores o funciones compatibles.
- `PATCH`: correcciones visuales, de datos o funcionamiento.

Convenciones de pantalla (desde la v1.4.1, alineadas con Royal Baby): soles como `S/. 1,234.56` (los datos sincronizados siguen trayendo `symbol: "S/"` y el tablero lo muestra con punto), un dato vacio como `—` (raya), meses "Septiembre"/"Sep", tildes y eñes en todos los textos ("Campaña"), pestaña del mes activa en los tonos verde azulado de la marca y tablas con numeros monoespaciados a la derecha. Al cambiar un archivo se sube su `?v=` en `index.html` a la version nueva.

Barra superior (desde la v1.5.0, como Royal Baby): queda fija al hacer scroll, translucida (blanco al 88 % con
desenfoque). A la izquierda, el boton para minimizar el panel, el titulo de la vista y como bajada la misma
descripcion del modulo que muestra el panel lateral. A la derecha, la pildora de sincronizacion
("Sincronizado · hace 2 h" en verde; "Recargando…" en ambar con el punto latiendo mientras corre Actualizar;
ambar si hay avisos de la carpeta de Drive o mas de un dia sin sincronizar; rojo si no se pudo cargar o lanzar la
sincronizacion). Desde la v1.6.0 tambien se pone ambar cuando el corte de los datos lleva mas de dos dias atras, y
entonces dice «Datos al 26 de octubre» en lugar de «Sincronizado»: sincronizar y traer datos nuevos no son lo mismo,
y la carpeta de Drive puede llevar dias parada con el barrido en verde. El detalle lo repite («Meta Ads al 26 de
octubre (hace 4 dias)»). La pildora abre el detalle (datos, ultima y proxima sincronizacion, hoja del mes, fuente y avisos), y
el boton fantasma "Actualizar" con icono de recarga (mismo `id="ads-sync-btn"` y misma funcion de siempre).

## Modulos

- Gasto publicitario de la cuenta de Meta Ads (S/.).
  - Tres tipos de campana: Ventas (compras en la tienda online), Mensajes (conversaciones de WhatsApp y
    visitas al perfil de Instagram) y Reconocimiento (ThruPlays).
  - KPIs del periodo: inversion, valor de compras y ROAS, compras, conversaciones y clics. Desde la v1.5.0 cada
    KPI lleva su variacion contra el mes anterior como en Royal Baby ("▲ 12.3% vs 1-18 Septiembre"): verde si
    mejora, rojo si empeora y gris en la inversion, que es neutra. Un mes cerrado se compara contra el mes
    anterior completo; el mes en curso, contra el mismo tramo del mes anterior (del 1 al ultimo dia con datos)
    sacado de `data/tlm-ads-daily.json`. Cada suma usa el informe por dia solo si ese informe da en el mes
    anterior el mismo total que su hoja mensual (julio, por ejemplo, empieza el 6); si no, se compara contra el
    mes anterior prorrateado a los mismos dias ("vs Sep prorrateado"). Sin mes anterior con datos (enero, o marzo
    porque febrero no tiene hoja valida) la tarjeta dice "Sin mes anterior para comparar". En Anual va el
    promedio por mes ("Prom. mensual"), sin contar el mes en curso mientras haya meses cerrados.
  - Linea del periodo: "Periodo: 1-18 Octubre 2026 (mes en curso)" (Anual: "Periodo: 1 Enero - 18 Octubre
    2026 (año en curso)"), debajo "Comparación vs 1-18 Septiembre" y la fuente (hoja del mes, dias con pauta,
    campanas y si la comparacion sale del informe por dia).
  - Grafico mensual: inversion frente a valor de compras, compras, conversaciones, clics, costo por compra
    (inversion de la campana de Ventas / compras) y costo por conversacion (inversion de la campana de
    Mensajes / conversaciones), los mismos costos de los KPIs; un mes sin compras o sin conversaciones queda
    como hueco. Cada punto lleva su valor: arriba en un pico, abajo en un valle, con halo blanco y dentro del
    grafico; sin etiqueta en los ceros y omitida si choca con otra (queda en el tooltip). Los soles van sin
    decimales salvo montos menores a S/. 10.
  - Las campanas, desde la v1.8.0, van en **un cuadro cada una** y no en una fila de tabla, con la
    estructura del tablero de Terminal Pesquero: KPIs de la campana contra el mes anterior (resultado,
    inversion, costo por resultado, alcance, impresiones, CPM y, cuando hay ventas, ROAS), la tabla de
    sus conjuntos de anuncios y la de sus anuncios, de mas a menos resultados y con la estrella en el
    lider. El boton de la derecha minimiza el cuadro. El mes anterior es el anterior **con datos**.
    Los conjuntos salen de `months[].ads`, que trae el conjunto en cada fila; su "resultado" es el tipo
    que mas resultados le da al conjunto, porque una campana de Mensajes mezcla conversaciones con
    visitas al perfil y sumarlas no significaria nada.
  - Cada cuadro trae ademas **su propio grafico**, el mismo de Terminal Pesquero: indicadores marcables
    -resultado, inversion, impresiones, alcance y costo por resultado-, vistas Por dia y Por mes, y el
    boton `Un solo cuadro`. Lo marcado, la vista y ese boton se recuerdan por campana en `localStorage`.
    - **Con varios indicadores, cada uno va en su propio panel**, apilados sobre el mismo eje de dias,
      con su escala, el nombre del panel arriba a la izquierda, una linea vertical en el dia del tooltip
      y el valor en cada punto. Nunca dos escalas a la vista sobre las mismas lineas: los cruces entre
      lineas de distinta escala no significan nada. El alto del cuadro crece con los paneles.
    - **Con `Un solo cuadro`** los indicadores van juntos, cada uno con su escala pero sin eje visible:
      se compara la forma y el valor se lee en el punto.
    - **Con uno solo**, un eje y la linea punteada del mismo dia del mes anterior.
    - El valor de cada punto va arriba en un pico y abajo en un valle; si choca con otra etiqueta o se
      sale de su panel prueba el otro lado y, si no cabe, se omite y queda en el tooltip. Los ceros no
      llevan etiqueta. Un dia sin resultados deja hueco en el costo por resultado y no un cero, que se
      leeria como "gratis" en vez de "no hubo".
  - **La vista Por dia solo existe de julio en adelante**: `data/tlm-ads-daily.json` guarda las ultimas
    15 semanas y nada mas. Un mes anterior cae a Por mes y el cuadro dice por que. En la pestana Anual
    la vista por dia no se ofrece, porque no hay un mes al que referirla.
  - Por mes: resumen con la distribucion por tipo de campana, embudo de compra de la campana de Ventas
    (impresiones > clics > visitas a la web > carrito > pagos iniciados > compras) y tabla de campanas con
    sus mejores anuncios (con vista previa en Meta). La tabla cierra con la fila "Total del periodo" de las
    campanas a la vista (respeta el filtro de tipo): las sumas salen de las campanas y CPM, costo por clic y
    ROAS se recalculan sobre esas sumas; el resultado principal solo se suma si todas son del mismo tipo.
  - Avisos cuando una hoja de Drive falta o no trae dias de su mes (por ejemplo, una copia del mes anterior).
- Anuncios (desde la v1.7.0, con la estructura del tablero de Terminal Pesquero): Meta Ads anuncio por
  anuncio, justo despues de Gasto publicitario y compartiendo el mes con el: cambiarlo en una vista lo
  cambia en la otra, en los dos sentidos.
  - Pestanas de mes y Anual. En Anual las cifras de un anuncio se suman entre meses y no hay comparacion.
  - Mejor anuncio de cada tipo de campana, una tarjeta por tipo. No hay un Top 3 unico a proposito: el
    resultado de una pieza de Ventas son compras, el de una de Mensajes conversaciones y el de una de
    Reconocimiento ThruPlays, y rankearlos juntos compararia cosas distintas.
  - Tabla de anuncios con 17 columnas: tipo, anuncio (con enlace a la vista previa y estrella en el lider
    de su tipo), campana y conjunto, tipo de resultado, resultados, los del mes anterior, variacion, costo
    por resultado, inversion, compras, valor de compras, ROAS, impresiones, alcance, CPM, clics y dias
    activos. Filtro por tipo de campana, densidad compacta recordada en `localStorage` y pantalla completa
    (`Esc` sale). Las columnas **Tipo y Anuncio van ancladas** y la cabecera tambien: diecisiete columnas
    piden unos 2.050 px y no caben en ninguna pantalla, asi que al llegar al ROAS sin anclarlas ya no se
    sabria de que anuncio habla la fila. El mes anterior es el anterior **con anuncios**, que no siempre
    es el de al lado.
  - Las columnas de compras, valor y ROAS son propias de esta cuenta: Terminal Pesquero no vende en linea
    y su tabla no las tiene.
- Calculadora de Inversion (desde la v1.7.0): de una meta de facturacion a la inversion que haria falta.
  La de Terminal Pesquero va por CPL de mensajes porque esa cuenta vende por WhatsApp; esta va por la
  cadena del e-commerce: facturacion objetivo -> compras necesarias (ticket promedio) -> inversion
  necesaria (ROAS). Los tres campos arrancan con los numeros reales del ano y se pueden cambiar.
  Debajo, la misma meta con el ROAS a la mitad, el que pusiste, un 25 % mejor y el doble.
- Proyecciones: cierre estimado del mes en curso (ver abajo).
- Historico de Campanas: campanas de los meses cerrados.
- Bitacora: checklist editable de cambios, comentarios y decisiones con fecha (ver abajo).

## Datos

La fuente normalizada del dashboard es `data/tlm-ads-2026.json`, generada con `scripts/build-ads-data.py`
a partir de la carpeta `Meta files - The Little Market` de Google Drive: una hoja de calculo por mes
("The Little Market - Octubre 2026") con la exportacion Raw Data Report de Meta (una fila por dia, edad,
sexo y anuncio; importes en PEN).

- El mes de cada hoja se reconoce por el nombre ("Octubre", "The Little Market - Octubre 2026") o por el
  rango de fechas de la exportacion ("..._20261001-20261031").
- Solo cuentan las filas cuyo dia cae en el mes de la hoja. Si una hoja no trae ningun dia de su mes, el
  mes queda sin datos y el tablero lo avisa.
- Tipo de campana: si el nombre u objetivo dice "mensaje" es Mensajes; si no, se toma del objetivo
  (Ventas, Reconocimiento, Trafico...).
- "Resultados" mezcla tipos de resultado: los ThruPlay se cuentan como ThruPlays y las "Visitas al perfil
  de Instagram" como visitas al perfil. Compras, valor de compras, carrito, pagos iniciados y
  conversaciones salen de sus columnas propias.
- ROAS total = valor de compras / inversion de todas las campanas. ROAS de Ventas = lo mismo, solo con la
  campana de Ventas. Costo por compra = inversion de Ventas / compras de Ventas.
- Un mes esta cerrado si hay datos de un mes posterior o si llega al penultimo dia; si no, es parcial y su
  ultimo dia con inversion es la fecha de corte. **El mes en curso nunca se da por cerrado** (v1.6.1): con
  datos del dia 30, la regla del penultimo dia daba octubre entero por cerrado y el tablero decia
  "Periodo: 1 - 31 Octubre" estando a 30, comparando ademas contra septiembre completo. "Hoy" se calcula
  en Lima, no en UTC, porque el barrido corre en UTC y de noche alla ya es el dia siguiente.

### La tabla de anuncios (desde la v1.7.0)

Cada mes lleva ademas `ads`: **una fila por anuncio y conjunto** con el detalle que usa el modulo
Anuncios. Van en columnas, con el orden en `adColumns` de la raiz, porque son todos los anuncios de los
doce meses y con las claves repetidas el archivo pesaria el doble; aun asi el JSON pasa de 65 KB a unos
170 KB. El "tipo de resultado" de cada anuncio es el que mas resultados le trae: la exportacion mezcla
varios en la misma columna y una pieza puede cambiar de objetivo a mitad de mes. "Dias" cuenta solo los
dias con inversion.

La fila es el anuncio **dentro de su conjunto**, no el anuncio solo (desde la v1.11.1). Una misma pieza
puede correr en dos conjuntos con publicos distintos —en Mensajes, el de WhatsApp general y el del radio
de 3 km alrededor de la tienda; en Ventas, remarketing y publico amplio— y sus numeros no son del mismo
publico. Antes se sumaba todo en una fila y se le ponia el conjunto donde mas se habia gastado, asi que
el reporte repartia mal lo que venia de cada publico: en octubre de 2026 daba 127 y 37 conversaciones
donde la plataforma dice 134 y 31, y ponia las 6 compras del mes en el conjunto de remarketing.

### La pestana "Nexus Meta" (desde la v1.6.0)

Nexus escribe una pestana propia, `Nexus Meta`, con el contrato `NEXUS_META_V1`: la fila 1 identifica
contrato, captura, cuenta, moneda, mes y corte, y la fila 2 son las columnas. Son las filas de la API,
un dia por fila.

**Mandan sobre la exportacion del mismo dia** (desde la v1.12.0). Hasta entonces era al reves —un dia ya
exportado ganaba siempre—, y por eso el tablero no cuadraba con Ads Manager: la exportacion viene
desglosada por dia, edad y sexo, y Meta deja fuera de ese desglose medio punto porcentual del gasto. En
octubre de 2026 la hoja sumaba S/ 1,115.25 y 164 conversaciones donde la plataforma dice S/ 1,120.56 y
165; el desvio era proporcional en las tres campanas. Con las filas de la API el mes cuadra al centimo.

De los niveles `campaign`, `adset` y `ad` se usa **solo `ad`**: son el mismo gasto contado tres veces y
sumarlos lo triplicaria. Hay ademas un cuarto nivel, **`segment`**: las campanas desglosadas por edad y
sexo, que alimentan el bloque `segments` y nunca los totales (tambien es el mismo gasto, repartido).

El **desglose por edad y sexo** sale de esas filas `segment` cuando Nexus las manda y, si no, de la
exportacion de ese dia; nunca de las dos a la vez. Del **embudo** (visitas a la web, carrito, pagos
iniciados) y del **enlace de vista previa** manda la API, y lo que no traiga se completa con la
exportacion del mismo dia, pegado a la fila de la API por dia, campana, conjunto y anuncio. La suma de
los segmentos puede no cuadrar con el total del mes cuando sale de la exportacion, porque ahi Meta no
desglosa todo el gasto. Un dia sin exportacion va solo con lo que manda la API; el embudo, el alcance,
los ThruPlays y el desglose llegan si el destino de esa cuenta en Nexus tiene `extended_fields`.

Las dos carpetas de Meta tienen la hoja del mismo mes con el mismo nombre. `drive-download.py` ya no
descarta la segunda por repetida: la guarda con sufijo (`... (2).xlsx`) y `build-ads-data.py` lee todas
las hojas del mes. La que nombra el mes en el tablero es la que no lleva sufijo.

Nexus guarda los nombres crudos de Meta, asi que el barrido los traduce a los de la exportacion antes de
mezclarlos: el indicador del resultado (`video_thruplay_watched_actions` pasa a `ThruPlay`, y de ahi salen
los ThruPlays del mes) y el objetivo (`OUTCOME_SALES` pasa a `Ventas`). Sin esa segunda traduccion, una
campana que solo apareciera en los dias de Nexus se agruparia bajo un grupo inventado, `OUTCOME_SALES`.

El mes afectado lleva un bloque `nexus` (`from`, `to`, `days`, `missing`) y el tablero lo dice en la linea
de fuente: «del 1 al 31 de octubre desde la API de Meta (Nexus)», y entre parentesis lo que falte, solo
si falta algo. Un mes recien creado que solo tenga la pestana de Nexus tambien se lee: la exportacion
dejo de ser obligatoria.

Para correrlo a mano:

```
pip install openpyxl
python scripts/build-ads-data.py            # usa G:/Mi unidad/.../The Little Market
python scripts/build-ads-data.py --root "<carpeta The Little Market>"
```

El script imprime por mes la inversion, las compras, el ROAS y las conversaciones, mas los avisos.

## Sincronizacion con Drive

Todo corre en GitHub, sin credenciales de Google. `.github/workflows/sync-ads-data.yml`:

1. descarga la carpeta de Drive (`scripts/drive-download.py`): las Hojas de calculo de Google se exportan
   a `.xlsx` y se guarda el ID de cada una (para el boton "Abrir hoja del mes");
2. regenera `data/tlm-ads-2026.json` (`scripts/build-ads-data.py`);
3. guarda en `main` y lanza `.github/workflows/deploy-pages.yml`, que publica el tablero cifrado en uno o dos
   minutos.

Corre de dos formas:

- **Automatica:** 7:00 a. m., 12:00 m. y 5:00 p. m. (hora de Lima). Solo publica si cambiaron los datos.
- **A pedido:** boton "Actualizar" de la barra superior. Llama al Web App de Apps Script
  `scripts/sync-trigger.gs`, que lanza el workflow con un token guardado en Apps Script (el cliente no
  entra a GitHub), y el tablero se recarga solo cuando `version.json` trae la hora del nuevo barrido (2 a 5
  minutos). Como mucho
  una corrida cada 4 minutos. Mientras `SYNC_TRIGGER_ENDPOINT` (`js/objectives.js`) este vacio, el boton
  solo vuelve a leer los datos publicados.

Puesta en marcha del Web App (una vez):

1. GitHub > Settings > Developer settings > Fine-grained tokens: token solo para `objetivos-TLM`, permiso
   **Actions: Read and write**. Anotar su vencimiento: al vencer, el boton deja de lanzar la sincronizacion.
2. script.google.com > Nuevo proyecto "Sincronizar TLM": pegar `scripts/sync-trigger.gs`.
3. Configuracion del proyecto > Propiedades del script: `GITHUB_TOKEN` = el token.
4. Implementar > Nueva implementacion > Aplicacion web: ejecutar como "Yo", acceso "Cualquier usuario".
5. Pegar la URL `/exec` en `SYNC_TRIGGER_ENDPOINT` y publicar.

Si la hoja de un mes no se puede leer (por ejemplo, Meta cambia el nombre de una columna), ese mes queda
sin datos con un aviso en el tablero y el resto se sigue actualizando. En octubre de 2026 Meta renombro
"Importe gastado (PEN)" a "Monto gastado (PEN)": se aceptan los dos.

Cada descarga de Drive se intenta hasta tres veces (con 5 y 15 segundos de espera). Si un archivo sigue sin
bajar, la sincronizacion sigue con el resto y el tablero muestra un aviso con su nombre; se vuelve a
intentar en la corrida siguiente. Solo se detiene si no se puede leer una carpeta entera o no baja ninguna
hoja de Meta.

| Carpeta | ID de Drive |
| --- | --- |
| Meta files - The Little Market | `1lpi0wzaLuwL3MWMKBNtHBHJyDBD6p8Ie` |

La carpeta debe estar compartida como **"Cualquier persona con el enlace" > Lector**. Si el workflow falla
en "Descargar la carpeta de Drive", la carpeta sigue restringida (una sola hoja restringida no lo detiene:
sale como aviso en el tablero).

## Archivo de Reportes

Modulo con dos pestanas (`js/reports-archive.js` y `js/report-week.js`):

- **Documentos:** los archivos de la carpeta de reportes de Drive
  (`17U5xr16eq1aLobF7LEHeb67KLg_D8aZe`, compartida por enlace), con tipo, periodo, version vigente,
  vista previa, enlace a Drive y descarga. El workflow la lista en cada sincronizacion
  (`scripts/drive-download.py` + `scripts/update-reports-catalog.py` -> `data/tlm-drive-reports.json`). La fecha es
  la de "Ultima modificacion" de la vista publica de Drive.
- **Generacion de Reporte:** el reporte **mensual** de Meta Ads con el **formato estandar de la agencia**
  ("Modelo Reporte TLM"), el mismo de todas las marcas: laminas 16:9 de 1280x720, tarjetas blancas de borde
  fino y acentos en azul. Diez laminas: portada, contenido, resumen ejecutivo, distribucion de la inversion,
  una lamina por objetivo (Ventas e-commerce, Mensajes WhatsApp, Mensajes a tienda y Reconocimiento),
  conclusiones con proximos pasos y cierre.
  - Datos: `data/tlm-report-2026.json`, el mismo barrido de Meta que alimenta Gasto publicitario pero cerrado
    al ultimo domingo del mes en curso (`scripts/build-ads-data.py` lo escribe aparte de
    `data/tlm-ads-2026.json`, que el resto del tablero sigue leyendo hasta el ultimo dia con datos). Se elige
    el periodo arriba y siempre empieza el dia 1.
  - **El periodo avanza con el mes, por semanas cerradas** (desde la v1.8.0 del generador): el mes en curso se
    ofrece cortado en sus domingos (1 - 8, 1 - 15, 1 - 22...), que es cuando cierra el reporte del cliente, y
    los dias sueltos de la semana que corre esperan a su domingo en lugar de entrar a medias. El mes que ya
    cerro va completo ("mes completo" en el selector). Los cortes los calcula `week_periods()` y viajan en
    `months[].periods` de `data/tlm-report-2026.json` (mismas columnas que `months[].ads`); un mes en curso que
    todavia no cierra su primera semana se queda con los dias que lleva, y un mes que cierra deja de ofrecer
    sus semanas (esos PDF ya estan en la pestana Documentos). El alcance sin duplicar no entra en un corte:
    Nexus lo manda por mes entero, asi que la semana cae en la suma de los dias y la lamina lo rotula.
  - Pruebas: `node --test tests/report-periods.test.cjs tests/report-cutoff.test.cjs` y
    `python tests/test_report_cutoff.py`.
  - Las dos campanas de mensajes van en laminas distintas porque no son lo mismo: el conjunto de WhatsApp
    general apunta a publico amplio y el de tienda solo al radio de 3 km alrededor del local (se reconoce por
    el nombre del conjunto), asi que sus costos por conversacion no son comparables. Si un mes no tuvo
    campana local, esa lamina no se dibuja.
  - Los textos (bajada, destacado, analisis, conclusiones y proximos pasos) vienen propuestos con los numeros;
    se reescriben con un clic sobre la misma lamina (`**texto**` va en negrita) y quedan guardados por mes en
    el navegador (`tlm-report-notes-v2`), no por semana: el relato acompana al periodo mientras el mes avanza. "Restaurar textos" vuelve a los propuestos.
  - "Descargar PDF" abre la impresion del navegador (una lamina por pagina, 1280x720) con el nombre
    `The-Little-Market-Reporte-Meta-Ads-<Mes>-<Ano>`, con el sufijo del periodo (`_1-8`) mientras el mes
    corre, asi dos semanas del mismo mes no se pisan.
  - **Los numeros son los de la plataforma** (desde la v1.12.0): los dias que trae la pestana "Nexus Meta"
    se cuentan con las filas de la API y cuadran al centimo con Ads Manager. En octubre de 2026 el tablero
    daba S/ 1,115.25 y 164 conversaciones y ahora da S/ 1,120.56 y 165, que es lo que dice la plataforma.
  - Un mes que todavia solo tiene las filas de la API (el mes en curso, antes de que el equipo suba la
    exportacion) no trae el embudo: la lamina de ventas lo dice en vez de pintar tres ceros, que se
    leerian como que nadie agrego al carrito. Lo decide `nexus.missing` del mes, no los ceros.
  - **El alcance es el del mes sin duplicar** cuando Nexus manda sus filas `month_*` (una por campaña,
    conjunto y anuncio): entonces la tarjeta dice "Personas únicas" y la frecuencia es la de verdad. No se
    suma nunca —el alcance de dos conjuntos no es el de su campaña, porque hay personas en los dos—, asi
    que cada lamina busca su entidad: las de mensajes su conjunto, ventas y reconocimiento su campaña. Si
    esa entidad no esta, la lamina vuelve a la suma diaria y lo dice.
  - Sin esas filas el alcance es la **suma de las filas diarias**, no el alcance sin duplicar: las tarjetas lo dicen
    ("Suma diaria") y por eso la frecuencia que sale de ahi es menor que la de la plataforma. Para publicarlo
    como personas unicas haria falta traer el alcance del mes desde Meta, que la exportacion por dia no trae.
  - La descarga de Meta no trae el formato de la pieza: una tarjeta de anuncio solo dice "Video" cuando hay
    ThruPlays, que unicamente mide un video; sin ellos no se afirma el formato.

## Proyecciones

El modulo Proyecciones lee los datos del modulo Gasto publicitario a traves de
`window.TLMObjectives.snapshot()` y proyecta el cierre del mes en curso.

- El mes proyectado es el de la fecha de corte (`cutoff`); si no tiene datos, se usa el ultimo mes con datos.
- Ritmo diario = acumulado real / dias con pauta. Proyeccion = actual + ritmo x dias restantes del mes.
- Indicadores: inversion (total y por tipo de campana), valor de compras, compras, agregados al carrito,
  conversaciones, clics y ThruPlays.
- Costo por compra, ROAS, costo por conversacion y costo por clic se mantienen al cierre con un ritmo
  constante; se comparan con el mes anterior.
- Cada carga de datos emite el evento `tlm:data-updated` y el modulo se recalcula solo.

## Bitacora

Checklist mensual de cambios, comentarios y decisiones, agrupado por mes segun la fecha de cada item.
La fuente publicada es `data/tlm-bitacora-2026.json` (el build la incrusta en `dist/index.html`):

```json
{ "id": "b09", "date": "2026-10-01", "type": "cambio", "area": "ventas", "done": false, "text": "..." }
```

- `type`: `cambio`, `comentario` o `decision`. `area`: `general`, `ventas`, `mensajes` o `reconocimiento`.
  `done`: casilla marcada.
- En el tablero se agregan, editan, marcan y eliminan items. Las ediciones quedan como borrador en ese
  navegador (`localStorage`, clave `tlm-bitacora-draft`) y nadie mas las ve hasta publicarlas.
- Para publicar: boton **Exportar**, reemplazar `data/tlm-bitacora-2026.json` con el archivo descargado y
  hacer push. "Descartar borrador" vuelve a la version publicada.
- Los items iniciales se armaron con los cambios que muestran las exportaciones (variaciones de
  inversion por tipo de campana).

## Configuracion

| Que | Donde |
| --- | --- |
| Clave de acceso | secret de GitHub `TLM_PAGE_PASSWORD` (nunca en el codigo) |
| Pantalla de acceso | `deploy/pages-gate.html` |
| Logo de la barra lateral (carpa) | `assets/logo-tlm.png` |
| Logo completo | `assets/logo-tlm-completo.jpg` |
| Favicon | `assets/favicon.png` |
| Color de marca (verde agua) | `css/dashboard.css`, variables `--brand*` en `:root` |
| Fondo del login | `assets/login-bg.jpg` (el mismo de los demas tableros) |

La pantalla de acceso usa el azul de LR Suite, como todos los tableros de la agencia.

## Desarrollo

```
npm install
npm run dev      # live-server en el puerto 3000
npm run build    # genera dist/index.html con todo embebido; con TLM_PAGE_PASSWORD sale cifrado
```

## Despliegue

`.github/workflows/deploy-pages.yml` publica `dist/` en **https://tlm.limaretail.com/** con cada push a `main` y con
cada barrido de Drive que trae datos nuevos.

- **Clave:** Pages no tiene Basic Auth, asi que `scripts/build.js` cifra el tablero completo, datos incluidos
  (AES-256-GCM, llave PBKDF2-SHA256 de la clave), dentro de `deploy/pages-gate.html`. Sin el secret
  `TLM_PAGE_PASSWORD` el workflow no publica.
- **Cambiar la clave:** actualizar el secret y correr "Publicar en GitHub Pages" a mano. Las sesiones recordadas
  dejan de servir.
- **Sin clave solo se lee** la pantalla de acceso, `assets/` y `version.json` (la hora del ultimo barrido). `data/` y el
  codigo del repositorio no se publican en el dominio.
- En local, `index.html` abre sin clave.

### Dominio propio

- `CNAME` (en la raiz) contiene `tlm.limaretail.com`: le dice a GitHub Pages que sirva este repo en ese
  dominio. No borrarlo ni moverlo.
- DNS en Banahosting (cPanel > Zone Editor > `limaretail.com`): registro **CNAME** `tlm` >
  `jorgeluis666.github.io` (sin ruta: GitHub elige el repo por el archivo `CNAME`).
- GitHub: Settings > Pages > Source **GitHub Actions** (nunca "Deploy from a branch": publicaria el repositorio
  entero, con los datos en claro); luego
  *Custom domain* `tlm.limaretail.com` con **Enforce HTTPS** marcado.
- Todas las rutas del sitio son relativas (`css/...`, `js/...`, `data/...`), asi que funcionan en la raiz
  del dominio sin base path.
