// Arma instalador y portable de Windows desde Linux, sin wine:
// el desinstalador se extrae con el lector propio de electron-builder.
const fs = require('fs');
const mac = require('app-builder-lib/out/util/macosVersion');
mac.isMacOsCatalina = () => true;
const { build, Platform, Arch } = require('app-builder-lib');

const { PREPARADA, SALIDA, TRABAJO, VERSION } = process.env;
const proyecto = `${TRABAJO}/winproj`;
fs.writeFileSync(`${proyecto}/package.json`, JSON.stringify({
  name: 'faciltrazo-escritorio', productName: 'FacilTrazo', version: VERSION,
  description: 'FácilTrazo: programa de dibujo técnico 2D, compatible con DWG y DXF de AutoCAD (versión de escritorio)',
  author: 'BZYM0665', license: 'SEE LICENSE IN LICENSE.txt', private: true, main: 'main.js',
  homepage: 'https://github.com/BZYM0665/FacilTrazo-DWG'
}, null, 2));

build({
  projectDir: proyecto,
  prepackaged: PREPARADA,
  publish: 'never',
  targets: Platform.WINDOWS.createTarget(['nsis', 'portable'], Arch.x64),
  config: {
    publish: null,
    appId: 'app.faciltrazo.escritorio',
    productName: 'FacilTrazo',
    electronVersion: '45.3.0',
    directories: { output: SALIDA },
    win: { icon: `${proyecto}/icon.ico`, signAndEditExecutable: false },
    nsis: {
      oneClick: true, perMachine: false, createDesktopShortcut: true, createStartMenuShortcut: true,
      deleteAppDataOnUninstall: false, artifactName: 'FacilTrazo-${version}-Windows-instalador.${ext}'
    },
    portable: { artifactName: 'FacilTrazo-${version}-Windows-portable.${ext}' }
  }
}).catch(e => { console.error(e); process.exit(1); });
