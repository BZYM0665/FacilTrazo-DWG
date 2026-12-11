# FácilTrazo de escritorio 1.0.6

Versión de escritorio de FácilTrazo (programa de dibujo técnico 2D compatible con DWG y DXF de AutoCAD), con el programa **1.9.1 · rev38** adentro. Gratuito; licencia en `LICENSE.txt` (viene dentro de cada paquete, en la carpeta `resources`).

## Qué descargar

| Sistema | Archivo |
|---|---|
| Windows 10 y 11, con instalación (sin permisos de administrador) | `FacilTrazo-1.0.6-Windows-instalador.exe` |
| Windows 10 y 11, portable (un solo archivo, sin instalar) | `FacilTrazo-1.0.6-Windows-portable.exe` |
| Ubuntu, Linux Mint, Debian y derivados | `FacilTrazo-1.0.6-Linux.deb` |
| Casi cualquier Linux, portable (un solo archivo) | `FacilTrazo-1.0.6-Linux.AppImage` |
| Casi cualquier Linux, carpeta para descomprimir | `FacilTrazo-1.0.6-Linux.tar.gz` |

Solo equipos de 64 bits (x86-64). `SHA256SUMS.txt` trae la huella de cada archivo para comprobar la descarga.

## Cómo instalar o abrir

- **Windows (instalador):** ábralo y espere: se instala solo para su usuario (sin permisos de administrador), crea accesos directos y abre el programa. No permite elegir la carpeta; para eso use el portable.
- **Windows (portable):** ábralo directamente. Guarda sus ajustes en la carpeta `FacilTrazo-datos`, que queda junto al archivo. **Puede tardar en abrir:** cada vez primero se descomprime, y mientras tanto no muestra nada; haga doble clic una sola vez y espere (en una prueba demoró menos de un minuto; depende del equipo).
- **Ubuntu / Linux Mint / Debian:** en una terminal, `sudo apt install ./FacilTrazo-1.0.6-Linux.deb` (en la carpeta donde lo descargó). Aparece en el menú de aplicaciones, categoría Gráficos. Para quitarlo: `sudo apt remove faciltrazo-escritorio`.
- **AppImage (casi cualquier Linux):** `chmod +x FacilTrazo-1.0.6-Linux.AppImage` y luego ábralo con doble clic o `./FacilTrazo-1.0.6-Linux.AppImage`. En Ubuntu 22.04 o más nuevo y en Linux Mint puede pedir `libfuse2` (`sudo apt install libfuse2`; en Ubuntu 24.04 se llama `libfuse2t64`); si no quiere instalarlo, use `./FacilTrazo-1.0.6-Linux.AppImage --appimage-extract-and-run`. Los ajustes quedan en una carpeta `FacilTrazo-datos` junto al archivo.
- **tar.gz:** `tar -xzf FacilTrazo-1.0.6-Linux.tar.gz`, entre a la carpeta y ejecute `./faciltrazo-escritorio`.

## Avisos

- Los archivos **no están firmados digitalmente**. En Windows, SmartScreen puede mostrar «Windows protegió su PC»: «Más información» → «Ejecutar de todas formas».
- La versión de escritorio no carga nada de internet. Los dibujos se guardan solo donde usted elige.
- La conexión opcional con una IA (⚙ Configuración › General) funciona igual que en la versión del navegador; viene apagada. El conector para Claude Desktop (versión 1.5.0) está en la carpeta `conector/` del repositorio.
- El instalador no asocia los archivos `.dft` al programa: para abrir uno desde el explorador use «Abrir con».

## Novedades desde la 1.0.5 (programa rev27 → rev38)

### Conexión con IA
- La IA puede dibujar con las herramientas del propio programa (rev28) y se enlaza con todas las conversaciones que tengan el conector abierto (rev31).
- Insertar un `.dft` o un DWG/DXF propio dentro del dibujo abierto, escala de tipo de línea del modelo y de cada ventana (rev33).
- Editar inicio y fin de arcos de elipse, texto de directrices en varias líneas y la separación de la línea auxiliar de cada cota; copiar figuras entre pestañas; aviso de cotas con puntos en el aire (rev38, conector 1.5.0).

### Dibujo
- Círculos, arcos y elipses toman el grosor de su capa (rev29).
- Recortar, partir y descomponer elipses, también isométricas (rev35). Partir respeta la figura elegida y muestra antes qué tramo borra; Tab cambia el tramo en figuras cerradas. Descomponer da 16 arcos tangentes, sin deformar la elipse (rev38).
- Cotas nuevas de 2 mm de texto y 1,4 mm de flecha en papel; Ø/R isométrico con directriz (rev38).

### Hojas y archivos
- Las hojas se guardan en DWG y DXF como hojas de AutoCAD, con sus ventanas (rev30), con LTSCALE 1 y PSLTSCALE 1 (rev34).
- Las ventanas mantienen la parte del modelo al cambiar la escala y salen en DWG/DXF del tamaño de su marco (rev38).
- «Cubicación y revisión» cuenta por sector (rev32).

### Correcciones
- Combinaciones Ctrl + letra (rev32), alineación de textos pedida desde la IA y control de revisión con varias pestañas (rev38).

La búsqueda de actualizaciones de ⚙ Configuración funciona solo en la versión del navegador; la de escritorio se actualiza descargando la versión nueva desde Releases.
