# FácilTrazo de escritorio 1.0.5

Versión de escritorio de FácilTrazo (programa de dibujo técnico 2D compatible con DWG y DXF de AutoCAD), con el programa **1.9.1 · rev27** adentro. Gratuito; licencia en `LICENSE.txt` (viene dentro de cada paquete, en la carpeta `resources`).

## Qué descargar

| Sistema | Archivo |
|---|---|
| Windows 10 y 11, con instalación (sin permisos de administrador) | `FacilTrazo-1.0.5-Windows-instalador.exe` |
| Windows 10 y 11, portable (un solo archivo, sin instalar) | `FacilTrazo-1.0.5-Windows-portable.exe` |
| Ubuntu, Linux Mint, Debian y derivados | `FacilTrazo-1.0.5-Linux.deb` |
| Casi cualquier Linux, portable (un solo archivo) | `FacilTrazo-1.0.5-Linux.AppImage` |
| Casi cualquier Linux, carpeta para descomprimir | `FacilTrazo-1.0.5-Linux.tar.gz` |

Solo equipos de 64 bits (x86-64). `SHA256SUMS.txt` trae la huella de cada archivo para comprobar la descarga.

## Cómo instalar o abrir

- **Windows (instalador):** ábralo y espere: se instala solo para su usuario (sin permisos de administrador), crea accesos directos y abre el programa. No permite elegir la carpeta; para eso use el portable.
- **Windows (portable):** ábralo directamente. Guarda sus ajustes en la carpeta `FacilTrazo-datos`, que queda junto al archivo. **Puede tardar en abrir:** cada vez primero se descomprime, y mientras tanto no muestra nada; haga doble clic una sola vez y espere (en una prueba demoró menos de un minuto; depende del equipo).
- **Ubuntu / Linux Mint / Debian:** en una terminal, `sudo apt install ./FacilTrazo-1.0.5-Linux.deb` (en la carpeta donde lo descargó). Aparece en el menú de aplicaciones, categoría Gráficos. Para quitarlo: `sudo apt remove faciltrazo-escritorio`.
- **AppImage (casi cualquier Linux):** `chmod +x FacilTrazo-1.0.5-Linux.AppImage` y luego ábralo con doble clic o `./FacilTrazo-1.0.5-Linux.AppImage`. En Ubuntu 22.04 o más nuevo y en Linux Mint puede pedir `libfuse2` (`sudo apt install libfuse2`; en Ubuntu 24.04 se llama `libfuse2t64`); si no quiere instalarlo, use `./FacilTrazo-1.0.5-Linux.AppImage --appimage-extract-and-run`. Los ajustes quedan en una carpeta `FacilTrazo-datos` junto al archivo.
- **tar.gz:** `tar -xzf FacilTrazo-1.0.5-Linux.tar.gz`, entre a la carpeta y ejecute `./faciltrazo-escritorio`.

## Avisos

- Los archivos **no están firmados digitalmente**. En Windows, SmartScreen puede mostrar «Windows protegió su PC»: «Más información» → «Ejecutar de todas formas».
- La versión de escritorio no carga nada de internet. Los dibujos se guardan solo donde usted elige.
- La conexión opcional con una IA (⚙ Configuración › General) funciona igual que en la versión del navegador; viene apagada. El conector para Claude Desktop (versión 1.2.0) está en la carpeta `conector/` del repositorio.
- El instalador no asocia los archivos `.dft` al programa: para abrir uno desde el explorador use «Abrir con».

## Novedades desde la 1.0.3 (programa rev18 → rev27)

### Archivos

- Formato propio **`.dft`**; ya no se guarda en `.json` (un `.json` antiguo se abre igual).
- **Guardar** escribe sobre el mismo archivo y avisa; **Guardar como** pide nombre y formato. Un DWG o DXF de otro programa nunca se sobrescribe.
- Los DWG y DXF guardados por FácilTrazo se vuelven a abrir completos (cotas editables, hojas y ventanas, marcas).
- **Aviso de unidad** más claro al abrir un DWG o DXF cuyo tamaño no calza con la unidad que declara, con una unidad propuesta.

### Abrir planos DWG y DXF

- Tipos de línea tomados del propio archivo.
- Mejor orden de las tapas de los bloques y color «PorBloque» como en AutoCAD.
- Se conserva el color RGB de capas y figuras.
- Corregido el error al abrir un plano apenas inicia el programa.

### Hojas e impresión

- **PDF vectorial** de la hoja, con texto seleccionable y tamaño exacto del papel.
- Ventana de hoja con zona, ajuste del papel a lo dibujado y aviso de ventanas fuera del papel.
- Cubicación y revisión mide con valores reales también en la hoja.

### Cotas e isométrico

- Cota isométrica; círculo isométrico en cara superior, izquierda, derecha o inclinada, con cota de radio y diámetro.
- El número de la cota se puede mover, con línea guía y «Volver al centro».
- Las cotas horizontales y verticales giran con la figura y mantienen su medida; las de radio y diámetro se reflejan con su círculo.
- Corregida la cota de radio (centro-borde).

### Pantalla

- Paleta de colores en todos los selectores de color.
- Herramientas siempre en la segunda fila; dibujos abiertos arriba.
- Elipses más suaves y con el grosor de su capa.
