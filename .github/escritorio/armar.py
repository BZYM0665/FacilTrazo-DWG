# -*- coding: utf-8 -*-
"""Arma los paquetes de FácilTrazo de escritorio a partir de los 1.0.3 publicados.

Uso:  python3 armar.py linux | windows
Carpetas (variables de entorno): BASE (paquetes 1.0.3), PROGRAMA (index.html),
SALIDA (resultado) y TRABAJO (temporales). Solo cambia el programa (app.asar) y la versión.
"""
import hashlib, os, re, shutil, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
VER = '1.0.6'
BASE = os.path.abspath(os.environ.get('BASE', 'base'))
PROGRAMA = os.path.abspath(os.environ.get('PROGRAMA', 'programa/index.html'))
SALIDA = os.path.abspath(os.environ.get('SALIDA', 'salida'))
TRABAJO = os.path.abspath(os.environ.get('TRABAJO', 'trabajo'))
ASAR = os.path.join(AQUI, 'node_modules', '.bin', 'asar')

SHA_PROGRAMA = '960bbfad4068f222914c8d4904dbc1876d4c873a68c8632e8f544a509515ea27'  # 1.9.1-rev38
SHA_BASE = {
    'FacilTrazo-1.0.3-Linux.AppImage': 'e27bb9ec47ec7dccf34190907948edb4a0768c051d50582087a8d45fd912e233',
    'FacilTrazo-1.0.3-Linux.deb': '174557b9b456ccca323dd02bdcb30e9ed8a13302ed102bff943dfb8fc16e6bad',
    'FacilTrazo-1.0.3-Linux.tar.gz': '30f348470e5c4db7f94bc41ed3d2cd0e0b5550b4d7e1536a37c895246ba19dbb',
    'FacilTrazo-1.0.3-Windows-instalador.exe': '380511d88695948a518e0fa239b4008633f5960cf5f5d4d444cfc3b2bc9e98f9',
}


def run(*a, **k):
    subprocess.run(list(a), check=True, **k)


def sha(ruta):
    h = hashlib.sha256()
    with open(ruta, 'rb') as f:
        for bloque in iter(lambda: f.read(1 << 20), b''):
            h.update(bloque)
    return h.hexdigest()


def comprobar(nombre):
    ruta = os.path.join(BASE, nombre)
    assert sha(ruta) == SHA_BASE[nombre], 'huella distinta: ' + nombre
    return ruta


def limpia(ruta):
    shutil.rmtree(ruta, ignore_errors=True)
    os.makedirs(ruta)
    return ruta


def nuevo_asar(asar_103, destino):
    src = limpia(os.path.join(TRABAJO, 'asar_src'))
    run(ASAR, 'extract', asar_103, src)
    assert sha(PROGRAMA) == SHA_PROGRAMA, 'index.html no es el de la rev38'
    shutil.copyfile(PROGRAMA, os.path.join(src, 'app', 'index.html'))
    ruta = os.path.join(src, 'main.js')
    m = open(ruta, encoding='utf-8', newline='').read()
    cambios = [
        ("const EXTENSIONES = new Set(['.json', '.ftz', '.dwg', '.dxf']);",
         "const EXTENSIONES = new Set(['.dft', '.json', '.ftz', '.dwg', '.dxf']);"),
        ("if (ext !== '.json' && ext !== '.ftz') throw new Error('Solo se guardan archivos FácilTrazo (.json / .ftz)');",
         "if (ext !== '.dft' && ext !== '.json' && ext !== '.ftz') throw new Error('Solo se guardan archivos FácilTrazo (.dft / .json / .ftz)');"),
    ]
    for viejo, nuevo in cambios:
        assert m.count(viejo) == 1, viejo
        m = m.replace(viejo, nuevo)
    open(ruta, 'w', encoding='utf-8', newline='').write(m)
    ruta = os.path.join(src, 'package.json')
    p = open(ruta, encoding='utf-8', newline='').read()
    assert p.count('"version": "1.0.3"') == 1
    open(ruta, 'w', encoding='utf-8', newline='').write(p.replace('"version": "1.0.3"', '"version": "%s"' % VER))
    run('node', '--check', os.path.join(src, 'main.js'))
    run(ASAR, 'pack', src, destino)


def linux():
    # ---- tar.gz
    tmp = limpia(os.path.join(TRABAJO, 'tgz'))
    run('tar', '-xzpf', comprobar('FacilTrazo-1.0.3-Linux.tar.gz'), '-C', tmp)
    carpeta = os.path.join(tmp, 'FacilTrazo-%s-Linux' % VER)
    os.rename(os.path.join(tmp, 'FacilTrazo-1.0.3-Linux'), carpeta)
    asar = os.path.join(TRABAJO, 'app-linux.asar')
    nuevo_asar(os.path.join(carpeta, 'resources', 'app.asar'), asar)
    shutil.copyfile(asar, os.path.join(carpeta, 'resources', 'app.asar'))
    run('tar', '--owner=0', '--group=0', '--numeric-owner', '--sort=name', '-czf',
        os.path.join(SALIDA, 'FacilTrazo-%s-Linux.tar.gz' % VER), '-C', tmp, os.path.basename(carpeta))
    print('tar.gz listo', flush=True)

    # ---- deb
    raiz = os.path.join(limpia(os.path.join(TRABAJO, 'deb')), 'root')
    run('dpkg-deb', '-R', comprobar('FacilTrazo-1.0.3-Linux.deb'), raiz)
    shutil.copyfile(asar, os.path.join(raiz, 'opt', 'FacilTrazo', 'resources', 'app.asar'))
    ruta = os.path.join(raiz, 'DEBIAN', 'control')
    c = open(ruta, encoding='utf-8').read().replace('Version: 1.0.3', 'Version: ' + VER)
    tam = 0
    for dp, _, fn in os.walk(raiz):
        if '/DEBIAN' in dp + '/':
            continue
        for f in fn:
            p = os.path.join(dp, f)
            if not os.path.islink(p):
                tam += (os.path.getsize(p) + 1023) // 1024
    c = re.sub(r'Installed-Size: \d+', 'Installed-Size: %d' % tam, c)
    open(ruta, 'w', encoding='utf-8').write(c)
    sumas = os.path.join(raiz, 'DEBIAN', 'md5sums')
    if os.path.exists(sumas):
        lineas = []
        for linea in open(sumas, encoding='utf-8').read().splitlines():
            _, archivo = linea.split(None, 1)
            archivo = archivo.strip()
            lineas.append('%s  %s' % (hashlib.md5(open(os.path.join(raiz, archivo), 'rb').read()).hexdigest(), archivo))
        open(sumas, 'w', encoding='utf-8').write('\n'.join(lineas) + '\n')
    run('dpkg-deb', '--root-owner-group', '-Zxz', '-b', raiz,
        os.path.join(SALIDA, 'FacilTrazo-%s-Linux.deb' % VER), stdout=subprocess.DEVNULL)
    print('deb listo', flush=True)

    # ---- AppImage
    inicio = 188392  # donde empieza el sistema de archivos dentro del AppImage 1.0.3
    base = comprobar('FacilTrazo-1.0.3-Linux.AppImage')
    tmp = limpia(os.path.join(TRABAJO, 'appimage'))
    dentro = os.path.join(tmp, 'AppDir')
    run('unsquashfs', '-q', '-n', '-o', str(inicio), '-d', dentro, base, stdout=subprocess.DEVNULL)
    shutil.copyfile(asar, os.path.join(dentro, 'resources', 'app.asar'))
    ruta = os.path.join(dentro, 'FacilTrazo.desktop')
    t = open(ruta, encoding='utf-8').read()
    assert 'X-AppImage-Version=1.0.3' in t
    open(ruta, 'w', encoding='utf-8').write(t.replace('X-AppImage-Version=1.0.3', 'X-AppImage-Version=' + VER))
    fs = os.path.join(tmp, 'fs.sqfs')
    run('mksquashfs', dentro, fs, '-comp', 'gzip', '-b', '131072', '-no-fragments', '-no-xattrs',
        '-all-root', '-noappend', '-quiet', '-no-progress')
    destino = os.path.join(SALIDA, 'FacilTrazo-%s-Linux.AppImage' % VER)
    with open(destino, 'wb') as o:
        with open(base, 'rb') as a:
            o.write(a.read(inicio))
        with open(fs, 'rb') as a:
            shutil.copyfileobj(a, o)
    os.chmod(destino, 0o755)
    print('AppImage listo', flush=True)


def archivos(carpeta):
    return {os.path.relpath(os.path.join(dp, f), carpeta): sha(os.path.join(dp, f))
            for dp, _, fn in os.walk(carpeta) for f in fn}


def abrir_nsis(exe, destino):
    limpia(destino)
    run('7z', 'x', '-bd', '-y', '-o' + destino, exe, stdout=subprocess.DEVNULL)
    app = os.path.join(destino, 'app')
    run('7z', 'x', '-bd', '-y', '-o' + app, os.path.join(destino, '$PLUGINSDIR', 'app-64.7z'), stdout=subprocess.DEVNULL)
    return app


def windows():
    original = abrir_nsis(comprobar('FacilTrazo-1.0.3-Windows-instalador.exe'), os.path.join(TRABAJO, 'win103'))
    preparada = os.path.join(TRABAJO, 'winapp')
    shutil.rmtree(preparada, ignore_errors=True)
    shutil.copytree(original, preparada)
    asar = os.path.join(TRABAJO, 'app-win.asar')
    nuevo_asar(os.path.join(original, 'resources', 'app.asar'), asar)
    shutil.copyfile(asar, os.path.join(preparada, 'resources', 'app.asar'))
    env = dict(os.environ, PREPARADA=preparada, SALIDA=SALIDA, TRABAJO=TRABAJO, VERSION=VER,
               INSTALADOR_103=os.path.join(BASE, 'FacilTrazo-1.0.3-Windows-instalador.exe'))
    run('node', os.path.join(AQUI, 'win_exe.mjs'), env=env)
    esperado = archivos(preparada)  # copia antes de armar
    run('node', os.path.join(AQUI, 'win_armar.js'), env=env)
    for tipo in ('instalador', 'portable'):
        exe = os.path.join(SALIDA, 'FacilTrazo-%s-Windows-%s.exe' % (VER, tipo))
        dentro = archivos(abrir_nsis(exe, os.path.join(TRABAJO, 'rev_' + tipo)))
        assert dentro == esperado, '%s: el contenido no coincide con lo preparado' % tipo
        print('%s listo: %d archivos revisados' % (tipo, len(dentro)), flush=True)
    for sobra in os.listdir(SALIDA):
        if not sobra.startswith('FacilTrazo-') or sobra.endswith('.blockmap'):
            ruta = os.path.join(SALIDA, sobra)
            shutil.rmtree(ruta) if os.path.isdir(ruta) else os.remove(ruta)


if __name__ == '__main__':
    os.makedirs(SALIDA, exist_ok=True)
    os.makedirs(TRABAJO, exist_ok=True)
    {'linux': linux, 'windows': windows}[sys.argv[1]]()
