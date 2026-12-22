// Base de las pruebas automáticas: abre index.html en Chromium (Playwright) y ofrece atajos.
import {createRequire} from 'module';import {fileURLToPath,pathToFileURL} from 'url';import path from 'path';
const require=createRequire(import.meta.url);const {chromium}=require('playwright');
export const aqui=path.dirname(fileURLToPath(import.meta.url));
const programa=pathToFileURL(process.env.FT_HTML||path.join(aqui,'..','index.html')).href;
export async function abrir(){
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900}});
  p.errores=[];p.on('pageerror',e=>p.errores.push(String(e)));
  p.on('console',m=>{if(m.type()==='warning'&&/Cotas|cota/i.test(m.text()))p.errores.push(m.text())});
  await p.goto(programa);
  await p.waitForFunction(()=>window.__ftIA&&window.ftDocs,null,{timeout:60000});
  p.cerrar=()=>b.close();
  p.op=(op,a)=>p.evaluate(async([op,a])=>{try{return{ok:true,r:await window.__ftIA.ops[op](a||{})}}catch(e){return{ok:false,e:String(e.message||e)}}},[op,a]);
  // Como la IA real: pasa por el enlace (avisos incluidos)
  p.ia=(op,a)=>p.evaluate(async([op,a])=>{const s=window.__s||(window.__s={send(x){this.u=JSON.parse(x)}});await window.__ftIA._handle(s,{t:'req',id:1,op,args:a||{}});return s.u},[op,a]);
  p.limpio=()=>p.evaluate(()=>{const d=createDocument();resetCadView();app.d=d;invalidateEntitiesCache();onChange();setTool('select')});
  p.dibujar=async(...e)=>{const r=await p.op('dibujar',{entidades:e});if(!r.ok)throw new Error(r.e);return r.r.ids};
  p.mod=async(...a)=>{const r=await p.op('modificar',{acciones:a});if(!r.ok)throw new Error(r.e);return r.r};
  p.cota=id=>p.evaluate(id=>{const e=(app.d.entities.concat(app.d._ms?app.d._ms.entities:[])).find(x=>x.id===id);const g=computeDimensionGeom(e),r=v=>v&&[Math.round(v.x*1e4)/1e4+0,Math.round(v.y*1e4)/1e4+0];return{t:g.text,p1:r(e.p1),p2:r(e.p2),p3:r(e.p3),centro:r(e.center),texto:r(e.textAt),est:window.__ftCotaEstado?window.__ftCotaEstado(e).estado:null}},id);
  p.deshacer=(n=1)=>p.evaluate(n=>{for(let i=0;i<n;i++)undo(app.d);onChange()},n);
  p.rehacer=()=>p.evaluate(()=>{redo(app.d);onChange()});
  p.pantalla=(x,y)=>p.evaluate(([x,y])=>{const s=worldToScreen(x,y),r=canvas.getBoundingClientRect();return[s.x+r.left,s.y+r.top]},[x,y]);
  return p;
}
let mal=0,n=0;
export function ok(c,m){n++;console.log((c?'  OK     ':'  FALLA  ')+m);if(!c)mal++}
export function igual(a,b,m){const A=JSON.stringify(a),B=JSON.stringify(b);ok(A===B,m+(A===B?'':'  → salió '+A+', se esperaba '+B))}
export function titulo(t){console.log('\n'+t)}
export function fin(){console.log('\n'+(mal?mal+' de '+n+' FALLARON':'TODO OK ('+n+' comprobaciones)'));process.exitCode=mal?1:0}
