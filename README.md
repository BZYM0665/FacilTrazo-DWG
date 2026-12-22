# FácilTrazo · Dibujo 2D

> **▶ Abrir FácilTrazo en el navegador:** <https://bzym0665.github.io/FacilTrazo-DWG/><br>
> No hay que descargar ni instalar nada. Se recomienda Chrome o Edge.

Programa de dibujo técnico 2D compatible con DWG/DXF de AutoCAD, pensado para personas de habla hispana de América Latina. **Es gratuito.**

Corre completo en el navegador (Windows, Linux y otros sistemas) y se puede instalar como aplicación (Edge/Chrome → Instalar FácilTrazo). También hay **versiones de escritorio para Windows y Linux** (ver «Descargar para el computador»).

**Se le puede conectar una IA** (por ejemplo Claude) para que lea y dibuje en el dibujo abierto. Se activa en **⚙ Configuración › General › «Conectar con IA»**; viene apagado. Más abajo, en «Conexión con IA», están los detalles.

> **Licencia:** uso gratuito, **sin modificación**. Esto **no** es software de código abierto (open source): el código se publica para que pueda verse y descargarse, no para que se modifique. Más abajo, en «Licencia», está el resumen.

## Archivos y hojas

- **Abrir y guardar:** DWG y DXF de AutoCAD (versiones 2004 a 2018) y **DFT** (`.dft`, el formato propio de FácilTrazo). Ya no se ofrece guardar en `.json`; un `.json` antiguo se abre igual y queda como `.dft` (el archivo original no se modifica).
- **Aviso de unidad al abrir DWG o DXF:** si el tamaño del plano no calza con la unidad que declara el archivo, el programa lo avisa en un recuadro, muestra cuánto mediría y propone otra unidad.
- **Guardar / Guardar como:** Guardar escribe sobre el mismo archivo y avisa; Guardar como pide nombre y formato. Un DWG o DXF de otro programa nunca se sobrescribe.
- **DWG/DXF guardados por FácilTrazo:** llevan dentro, ocultos, los datos propios del programa (cotas editables, hojas y ventanas, marcas de revisión), así que al reabrirlos vuelve todo igual. Desde la rev30, las hojas se guardan además como hojas de AutoCAD, con sus ventanas (los objetos incrustados, como logos OLE, no se exportan). Si el archivo se modifica en otro programa, se abre solo la geometría. No se ha probado con AutoCAD.
- **Hojas:** el botón **🖨 PDF** de la hoja genera un **PDF vectorial** (texto seleccionable, tamaño exacto del papel); con **Mayús + clic** genera el PDF de imagen de antes. **Cubicación y revisión** mide con valores reales tanto en el Modelo como en la hoja (en la hoja, a través de una ventana). Desde la rev32 (versión web), **Marcar sector** (rectángulo de dos clics) hace que el buscador cuente solo lo que tenga el centro dentro de él; **Quitar sector** vuelve a contar todo el dibujo.

## Qué hay en este repositorio

- `index.html` — la aplicación completa (un solo archivo).
- `manifest.webmanifest`, `sw.js` y los archivos `icon-*.png` / `maskable-*.png` — instalación, ícono y funcionamiento sin internet.
- `converter/` y `dist/dwg/` — conversor DXF→DWG compilado a WebAssembly (va incrustado en `index.html`).
- `conector/` — el conector para conectar una IA (archivo `.mcpb` para Claude Desktop) y `AVISOS_DEL_CONECTOR.txt`, con los componentes de terceros que lleva.
- `LICENSE.txt` — la licencia de uso.
- Las versiones de escritorio no están entre los archivos del repositorio: se descargan desde **Releases**.
- `AVISOS_DE_TERCEROS.txt` — componentes de terceros y sus licencias.

## Descargar para el computador

Las versiones de escritorio 1.0.6 traen el programa 1.9.1 · rev38 dentro de una ventana propia, y no necesitan internet. La versión web es la rev46 (rev46: datos en cada bloque (medida, material, circuito y otros), que se ponen en Propiedades, se cuentan en Cubicación y Excel, y van como atributos de AutoCAD en DWG y DXF; rev45: bloques como en AutoCAD: lo dibujado en la capa 0 o PorBloque toma la capa y el color de donde se inserta, también en DWG y DXF, y la capa 0 no se puede renombrar ni eliminar; rev44: las cotas salen del mismo tamaño en el papel en todas las ventanas de una hoja; rev43a: el tamaño automático de las cotas también se ajusta al escalar una figura ya acotada; rev43: las cotas horizontales, verticales y alineadas siguen a su figura al moverla, escalarla, estirarla o editarla, con aviso y marca ⚠ si una cota queda suelta, y el tamaño de las cotas es automático en los dibujos nuevos; rev42a: la caja de «Borrar marcas» ya se ve, con el color de las marcas y relleno suave, y las cotas de radio, diámetro y angular quedan activas para seguir acotando hasta Esc; rev42: borrar varias marcas de Cubicación y revisión con una caja, Ctrl+Z las devuelve, y etiquetas que se achican al alejar el zoom; rev41: selección con ventana y cruce con la forma real de cotas, círculos, arcos y textos; rev40: catálogo para el conector 2.0.0; rev39: arreglos de pestañas, hojas y PDF, ver más abajo; rev38c: aviso de que la conexión necesita una IA instalada en el computador, no una IA solo web; rev38b: el enlace de descarga del conector y los pasos para instalarlo están dentro del programa, en ⚙ Configuración › General › «Conectar con IA»): la rev28 agregó el uso de las herramientas de dibujo desde la conexión con IA y la rev29 hace que círculos, arcos y elipses tomen el espesor de línea de su capa; la rev30 guarda las hojas en DWG y DXF como hojas de AutoCAD; la rev31 hace que la ventana se enlace con todas las conversaciones de IA que tengan el conector abierto; y la rev32 permite contar por sector en «Cubicación y revisión», agranda esa ventana y corrige las combinaciones Ctrl + letra (por ejemplo, Ctrl+F ya no activa el chaflán); y la rev33 inserta archivos .dft y DWG/DXF propios dentro del dibujo actual (con cotas, directrices y bloques intactos), no parte los bloques al mover por zona, da a cada ventana de hoja su escala de tipo de línea y suma varias mejoras de Propiedades y cotas; y la rev34 lleva a DWG/DXF la escala de tipo de línea de cada ventana (LTSCALE 1 y PSLTSCALE 1), parte con cotas de 2,5 mm de texto, ajusta la ventana a su zona al cambiar la escala y deja que «crear capa» complete una capa que se creó sola al dibujar; y la rev35 permite recortar, partir y descomponer elipses (también las isométricas): recortar y partir dejan arcos de elipse exactos, y descomponer la pasa a 4 arcos de círculo (método de los 4 centros); y la rev36 hace que el navegador pida siempre la versión más reciente al abrir el programa; y la rev37 suma en ⚙ Configuración › General el apartado «Actualizaciones», con «Buscar actualizaciones» y actualización automática al abrir; y la rev38 corrige la alineación de textos pedida desde la IA y la revisión entre pestañas, deja editar desde la IA el inicio y fin de arcos de elipse, el texto de directrices (en varias líneas) y la separación de la línea auxiliar de cada cota, hace que Partir respete la figura elegida y muestre antes qué tramo borra (Tab cambia el tramo en figuras cerradas), que Recortar corte elipses con líneas que solo las tocan, que Descomponer pase la elipse a 16 arcos tangentes (sin deformarla), parte con cotas de 2 mm de texto y 1,4 mm de flecha en papel, que las ventanas de hoja mantengan la parte del modelo al cambiar la escala y salgan en DWG/DXF del tamaño de su marco, agrega Ø/R isométrico con directriz (texto afuera, sin líneas que crucen la pieza) y, con el conector 1.5.0, copiar figuras entre pestañas y un aviso cuando un punto de cota queda en el aire. La rev38a corrige Recortar cuando el borde de corte solo toca la figura (por ejemplo, una línea que termina justo sobre una elipse). La rev39 (solo web) corrige fallas vistas al trabajar con la IA: cada conversación trabaja en su pestaña y, si la pestaña activa cambió, no dibuja ni guarda hasta que la IA la elija de nuevo; «activar» confirma que la pestaña quedó activa; no se puede guardar con el nombre de otra pestaña abierta; tras crear una hoja o ventana la IA debe indicar si sigue en el modelo o en la hoja; abrir un DWG/DXF ya no repite números de figura en las otras pestañas (y los repetidos de antes se renumeran); al ajustar una ventana, lo que se ve (en pantalla y en el PDF) sigue al marco nuevo; el PDF escribe letras griegas y signos como γ φ σ ≈ ≥ ≤ (con la letra Symbol, estándar de PDF) y avisa los textos que el borde de una ventana corta. Además, la rev39 agrega: texto sobre una cara isométrica (superior, izquierda o derecha) con ángulo oblicuo, que también sale en DWG/DXF; coma decimal (dibujos nuevos), separador de miles y texto propio en cada cota (<> = la medida); cotas de radio y diámetro que siguen a su círculo; achurado que cierra solo aberturas mínimas (hasta 0,1 mm, con aviso) y conserva la isla de la primera zona; tablas con ancho por columna y ajuste al contenido; lado del texto en la directriz; y un registro de llamadas lentas de la IA (que además recibe respuesta antes de que el conector se rinda). Se descargan desde **[Releases](https://github.com/BZYM0665/FacilTrazo-DWG/releases/latest)**, en la lista «Assets». Son para equipos de 64 bits (x86-64).

| Sistema | Archivo | Cómo se usa |
|---|---|---|
| Windows 10 y 11 | `FacilTrazo-1.0.6-Windows-instalador.exe` | Instalación de un clic, solo para su usuario (no pide permisos de administrador): queda en `%LOCALAPPDATA%\Programs\faciltrazo-escritorio` y crea accesos directos. No permite elegir la carpeta; para eso use el portable. |
| Windows 10 y 11 | `FacilTrazo-1.0.6-Windows-portable.exe` | Un solo archivo, sin instalar. **Puede tardar en abrir:** primero se descomprime. Guarda sus ajustes en una carpeta `FacilTrazo-datos` junto al archivo. |
| Ubuntu, Linux Mint, Debian y derivados | `FacilTrazo-1.0.6-Linux.deb` | En una terminal: `sudo apt install ./FacilTrazo-1.0.6-Linux.deb`. Queda en el menú de aplicaciones, categoría Gráficos. |
| Casi cualquier Linux | `FacilTrazo-1.0.6-Linux.AppImage` | Archivo único sin instalar: dé permiso de ejecución (`chmod +x FacilTrazo-1.0.6-Linux.AppImage`) y ábralo. |
| Casi cualquier Linux | `FacilTrazo-1.0.6-Linux.tar.gz` | Descomprima (`tar -xzf FacilTrazo-1.0.6-Linux.tar.gz`) y ejecute `faciltrazo-escritorio` dentro de la carpeta. |

Notas:

- **El portable de Windows puede tardar en abrir:** cada vez que se abre, primero se descomprime, y mientras tanto no muestra nada. Haga doble clic una sola vez y espere (en una prueba demoró menos de un minuto; depende del equipo).
- **Windows:** los archivos no están firmados digitalmente, así que Windows SmartScreen puede mostrar «Windows protegió su PC». Para continuar: «Más información» → «Ejecutar de todas formas».
- **AppImage en Ubuntu 22.04 o más nuevo y en Linux Mint:** puede pedir `libfuse2` (`sudo apt install libfuse2`; en Ubuntu 24.04 el paquete se llama `libfuse2t64`). Si no quiere instalarlo, ejecute el archivo con `--appimage-extract-and-run`.
- **Comprobar la descarga:** el archivo `SHA256SUMS.txt` del Release trae la huella SHA-256 de cada archivo (en Windows: `certutil -hashfile archivo SHA256`; en Linux: `sha256sum archivo`).
- **Desinstalar:** en Windows, desde «Aplicaciones instaladas»; en Ubuntu/Mint, `sudo apt remove faciltrazo-escritorio`. Los archivos portables se borran como cualquier otro archivo.
- El instalador no asocia los archivos `.dft` al programa: para abrir uno desde el explorador use «Abrir con».
- No hay versión para macOS ni para equipos ARM.

## Conexión con IA (opcional)

FácilTrazo puede trabajar junto a una IA que usted ya use. Se activa en **⚙ Configuración › General › «Conectar con IA»** (viene apagado).

- **Cómo funciona:** la IA se conecta por un conector local («FácilTrazo», estándar MCP) que se instala aparte en Claude Desktop como extensión `.mcpb`. Está en la carpeta `conector/` de este repositorio; los pasos están en «Instalar el conector». Se pide en la conversación: «conecta FácilTrazo». Desde la rev31, si hay varias conversaciones con el conector abierto (puertos 47821 a 47825), la ventana se enlaza con todas, así que no importa cuál le tocó a cada una. Conviene dibujar desde una conversación a la vez.
- **Qué puede hacer la IA:** leer el dibujo abierto y medirlo; dibujar con las herramientas del propio programa, las mismas de los botones (líneas, círculos y arcos —también isométricos—, textos, directrices, cotas —incluidas las isométricas—, achurados, recortar, alargar, empalme, copiar, espejo, matrices, bloques y tablas, entre otras; no incluye insertar imágenes ni definir el área de impresión); modificar y borrar figuras (por figura, capa o zona); crear hojas con ventanas a escala; cambiar y cerrar dibujos abiertos; mirar una captura para comprobar el resultado; y guardar en DWG, DXF o DFT (completo o solo una parte) o en PDF de una hoja. Para esto hace falta el conector 1.4.0 (o el 1.5.0) y FácilTrazo rev28 o más nueva (con rev27 funciona todo, salvo el uso de las herramientas de dibujo). Con la rev33 y el conector 1.4.0, además: insertar un .dft o un DWG/DXF guardado por FácilTrazo dentro del dibujo abierto conservando cotas, directrices y bloques; leer y cambiar la escala de tipo de línea del modelo y de cada ventana de hoja; y al guardar como .dft la pestaña toma el nombre del archivo y queda como guardada.
- **Control suyo:** cada orden de la IA es un paso que se puede **deshacer**; respeta el Modo revisión y las capas bloqueadas; la conexión solo funciona en su equipo (no sale a internet) y se apaga desmarcando la casilla.
- **Probado con:** Claude Desktop y Microsoft Edge. Con otras IA o navegadores no se ha probado.
- **Solo IA instalada en su computador:** el conector es compatible con MCP (probado solo con Claude). La IA tiene que funcionar como programa instalado en su equipo, por ejemplo Claude Desktop. Una IA que solo se usa en la web (en el navegador) no sirve, porque no puede llegar a FácilTrazo en su computador.

### Instalar el conector (Claude Desktop)

Necesita **Claude Desktop** y FácilTrazo **rev28 o más nueva** (la versión se ve arriba a la izquierda, por ejemplo «v1.9.1 · rev28»). Con versiones anteriores las funciones nuevas del conector no están disponibles. No hace falta instalar Node.js: el conector usa el que trae Claude Desktop.

1. Descargue **[FacilTrazo_conector_Claude_2.0.0.mcpb](https://github.com/BZYM0665/FacilTrazo-DWG/raw/main/conector/FacilTrazo_conector_Claude_2.0.0.mcpb)** (502.057 bytes). Para comprobar la descarga, su huella SHA-256 debe ser `7bd01aba2d22b48e5cd4e6af34de08cedc3c1517e1b7d3ac88b6aa572338f01c`. El 2.0.0 es el conector «eterno»: deja pasar los campos nuevos que traiga el programa y suma **ft_catalogo** (pregunta al programa qué órdenes y campos tiene) y **ft_orden** (ejecuta cualquier orden por su nombre). Así, las versiones nuevas de FácilTrazo no obligan a reinstalar el conector. Sirve con FácilTrazo rev39 y más nuevas (con la rev40 el programa entrega su propio catálogo). El anterior, [1.5.0](https://github.com/BZYM0665/FacilTrazo-DWG/raw/main/conector/FacilTrazo_conector_Claude_1.5.0.mcpb), sigue disponible para volver atrás.
2. En Claude Desktop abra **Configuración → Aplicación de escritorio → Extensiones** (botón «Gestionar») → **Configuración avanzada**. En la sección «Extension Developer» (desarrollador de extensiones) pulse **Install Extension…** (instalar extensión) y elija el archivo. También puede arrastrar el archivo a esa pantalla. En Windows, el doble clic puede abrir el Bloc de notas si ese tipo de archivo no está asociado a ningún programa: use el botón. Los nombres exactos de las pantallas pueden cambiar con la versión de Claude Desktop.
3. **Cierre Claude Desktop por completo** (ícono de la bandeja del sistema → Salir) y ábralo de nuevo. Sin esto, la conversación puede seguir usando una versión anterior del conector.
4. Abra FácilTrazo y, en una conversación nueva de Claude, pida: «conecta FácilTrazo». Si no conecta sola, pegue el código de conexión que Claude le muestre en **⚙ Configuración › General › Conectar con IA**. Edge puede preguntar si permite «Acceder a otras aplicaciones y servicios en este dispositivo»: pulse **Permitir**.

Para actualizar el conector, quite la extensión anterior en la pantalla de Extensiones, instale la nueva y reinicie Claude Desktop. El archivo `.mcpb` lleva dentro la licencia de FácilTrazo (`LICENSE.txt`); los componentes de terceros que empaqueta están en `conector/AVISOS_DEL_CONECTOR.txt` (no van dentro del `.mcpb`).

## Privacidad

Los dibujos nunca salen del computador: la página no envía datos a ningún servidor. Los DWG y DXF que guarda FácilTrazo llevan dentro, ocultos, una copia de los datos del dibujo (incluidas las marcas de revisión): tenga presente que viajan con el archivo si lo comparte.

Si usted activa la conexión con IA, la IA que use puede leer el dibujo abierto, y ese contenido lo procesa el servicio de esa IA según sus propias condiciones. Active la conexión solo con dibujos que pueda compartir con ese servicio.

## Licencia

Resumen (vale solo el texto completo de `LICENSE.txt`, en español):

- Puede descargar y usar FácilTrazo gratis, también en su trabajo profesional.
- Puede compartir copias idénticas, sin modificar y sin cobrar.
- No puede modificarlo, hacer versiones derivadas, descompilarlo, venderlo ni cobrar por él.
- Sus dibujos y archivos son suyos.

Los componentes de terceros que lleva el programa tienen sus propias licencias; están en `AVISOS_DE_TERCEROS.txt` (los del conector, en `conector/AVISOS_DEL_CONECTOR.txt`).

## Comentarios y mejoras

Para enviar comentarios, avisar de un error o proponer una mejora, abra un «Issue» en la pestaña **Issues** de este repositorio. No incluya información confidencial ni archivos de clientes: el repositorio es público y cualquiera puede verlo.
