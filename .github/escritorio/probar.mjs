// Abre la aplicación con un dibujo de prueba y comprueba versión y contenido.
// Uso: node probar.mjs <ejecutable> <puerto>
import { spawn, execSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const [ejecutable, puerto] = process.argv.slice(2);
const dibujo = path.join(aqui, 'prueba.dft');
const esperado = { build: '1.9.1-rev27', version: '1.0.5', figuras: JSON.parse(fs.readFileSync(dibujo, 'utf8')).entities.length };
const extra = (process.env.EXTRA_ARGS || '').split(' ').filter(Boolean);
const app = spawn(path.resolve(ejecutable), [...extra, `--remote-debugging-port=${puerto}`, dibujo],
  { stdio: 'ignore', detached: process.platform !== 'win32' });
let falloAlPartir = null;
app.on('error', e => { falloAlPartir = e; });

const espera = ms => new Promise(r => setTimeout(r, ms));
const cerrar = () => {
  try {
    if (process.platform === 'win32') {
      for (const nombre of ['FacilTrazo.exe', path.basename(ejecutable)]) {
        try { execSync(`taskkill /F /T /IM "${nombre}"`, { stdio: 'ignore' }); } catch {}
      }
    } else process.kill(-app.pid, 'SIGKILL');
  } catch {}
};

async function pagina() {
  for (let i = 0; i < 180; i++) {
    if (falloAlPartir) throw falloAlPartir;
    try {
      const lista = await (await fetch(`http://127.0.0.1:${puerto}/json/list`)).json();
      const p = lista.find(x => x.type === 'page' && x.url.includes('index.html'));
      if (p) return p;
    } catch {}
    await espera(1000);
  }
  throw new Error('la aplicación no abrió su ventana en 3 minutos');
}

function evaluar(direccion, expresion) {
  return new Promise((ok, mal) => {
    const ws = new WebSocket(direccion);
    const reloj = setTimeout(() => mal(new Error('sin respuesta de la ventana')), 90000);
    ws.onerror = () => mal(new Error('no pude hablar con la ventana'));
    ws.onopen = () => ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: expresion, awaitPromise: true, returnByValue: true } }));
    ws.onmessage = m => {
      const r = JSON.parse(m.data);
      if (r.id !== 1) return;
      clearTimeout(reloj);
      ws.close();
      if (r.error || r.result.exceptionDetails) mal(new Error(JSON.stringify(r.error || r.result.exceptionDetails).slice(0, 500)));
      else ok(r.result.result.value);
    };
  });
}

const leer = `new Promise(async (ok) => {
  const pausa = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 120 && !(typeof app !== 'undefined' && window.__ftIA && window.ftDesktop); i++) await pausa(500);
  for (let i = 0; i < 60 && app.d.entities.length !== ${esperado.figuras}; i++) await pausa(500);
  ok({ build: window.__ftIA.build, version: await window.ftDesktop.version(), figuras: app.d.entities.length });
})`;

try {
  const p = await pagina();
  const r = await evaluar(p.webSocketDebuggerUrl, leer);
  console.log('Resultado:', JSON.stringify(r));
  for (const k of Object.keys(esperado)) {
    if (r[k] !== esperado[k]) throw new Error(`${k}: se esperaba ${esperado[k]} y salió ${r[k]}`);
  }
  console.log(`::notice::Abre bien: ${path.basename(ejecutable)} (${r.build}, ${r.version}, ${r.figuras} figuras)`);
  cerrar();
  process.exit(0);
} catch (e) {
  console.log(`::error::${path.basename(ejecutable)}: ${e.message}`);
  cerrar();
  process.exit(1);
}
