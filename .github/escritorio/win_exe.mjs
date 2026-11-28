// Prepara el ejecutable de Windows: ícono del instalador, versión y registro de integridad.
import fs from 'fs';
import crypto from 'crypto';
import * as ResEdit from 'resedit';

const { PREPARADA, TRABAJO, VERSION, INSTALADOR_103 } = process.env;
const abrir = f => {
  const exe = ResEdit.NtExecutable.from(fs.readFileSync(f), { ignoreCert: true });
  return { exe, res: ResEdit.NtExecutableResource.from(exe) };
};

// 1) ícono del instalador publicado (grupo 103) -> icon.ico
{
  const { res } = abrir(INSTALADOR_103);
  const grupo = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries).find(x => x.id === 103);
  const archivo = new ResEdit.Data.IconFile();
  grupo.getIconItemsFromEntries(res.entries).forEach((data, i) => {
    const g = grupo.icons[i];
    archivo.icons.push({ width: g.width, height: g.height, colors: g.colors, planes: g.planes, bitCount: g.bitCount, data });
  });
  fs.mkdirSync(`${TRABAJO}/winproj`, { recursive: true });
  fs.writeFileSync(`${TRABAJO}/winproj/icon.ico`, Buffer.from(archivo.generate()));
}

// 2) versión e integridad de FacilTrazo.exe
{
  const ruta = `${PREPARADA}/FacilTrazo.exe`;
  const { exe, res } = abrir(ruta);
  const [info] = ResEdit.Resource.VersionInfo.fromEntries(res.entries);
  const idioma = info.getAvailableLanguages()[0];
  const [a, b, c] = VERSION.split('.').map(Number);
  info.setFileVersion(a, b, c, 0, idioma.lang);
  info.setProductVersion(a, b, c, 0, idioma.lang);
  info.setStringValues(idioma, { FileVersion: VERSION, ProductVersion: `${VERSION}.0` });
  info.outputToResourceEntries(res.entries);
  const asar = fs.readFileSync(`${PREPARADA}/resources/app.asar`);
  const huella = crypto.createHash('sha256').update(asar.subarray(16, 16 + asar.readUInt32LE(12))).digest('hex');
  const entrada = res.entries.find(x => x.type === 'INTEGRITY');
  const datos = JSON.parse(Buffer.from(entrada.bin).toString());
  datos[0].value = huella;
  const nuevo = Buffer.from(JSON.stringify(datos));
  entrada.bin = nuevo.buffer.slice(nuevo.byteOffset, nuevo.byteOffset + nuevo.length);
  res.outputResource(exe);
  fs.writeFileSync(ruta, Buffer.from(exe.generate()));
  console.log('FacilTrazo.exe con versión', VERSION);
}
