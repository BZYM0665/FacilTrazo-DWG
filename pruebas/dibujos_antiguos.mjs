// Un dibujo guardado con una versión anterior (rev42a) abre igual: mismas cotas, mismo tamaño, sin quedar "sin guardar".
// Lo esperado (dibujo_rev42a.json) se obtuvo abriendo este mismo dibujo con la rev42a.
import fs from 'fs';import path from 'path';import {abrir,ok,igual,titulo,fin,aqui} from './base.mjs';
const F=path.join(aqui,'dibujo_rev42a.json');
const leer=(p,J)=>p.evaluate(async J=>{app.d=deserializeDocument(J);invalidateEntitiesCache();onChange();zoomExtents();await new Promise(r=>setTimeout(r,300));for(let i=0;i<3;i++)onChange();
  const red=(k,v)=>typeof v==='number'?Math.round(v*1e6)/1e6:v;
  return{cotas:app.d.entities.filter(e=>e.type==='dimension').map(e=>JSON.parse(JSON.stringify(computeDimensionGeom(e),red))),alto:dimSettings.textHeight,flecha:dimSettings.arrowSize,sucio:window.__ftTabDirty({d:app.d,active:true})}},J);
const p=await abrir();
if(process.env.FT_GRABAR){const J=JSON.parse(fs.readFileSync(process.env.FT_GRABAR,'utf8'));fs.writeFileSync(F,JSON.stringify({dibujo:J,esperado:await leer(p,JSON.stringify(J))}));console.log('grabado')}
else{
  const f=JSON.parse(fs.readFileSync(F,'utf8'));titulo('Dibujo guardado con la rev42a');
  const r=await leer(p,JSON.stringify(f.dibujo));
  r.cotas.forEach((c,i)=>igual(c,f.esperado.cotas[i],'cota '+(i+1)+': '+c.text));
  igual([r.alto,r.flecha],[f.esperado.alto,f.esperado.flecha],'tamaño de letra y flecha');igual(r.sucio,false,'no queda marcado como «sin guardar»');
  igual(p.errores,[],'sin errores del programa');
}
await p.cerrar();fin();
