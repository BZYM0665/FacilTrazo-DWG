// Hojas con ventanas de distinta escala: las cotas salen del mismo tamaño en el papel (pantalla, PDF, DXF y DWG).
import {abrir,ok,igual,titulo,fin} from './base.mjs';
const p=await abrir();
const rect=(x,y,w,h,mas)=>({tipo:'rectangulo',x,y,ancho:w,alto:h,...mas});
const cota=(modo,p1,p2,posicion,mas)=>({tipo:'cota',modo,p1,p2,posicion,...mas});
const vent=async v=>{const r=await p.op('hojas',{accion:'ventana',...v});if(!r.ok)throw new Error(r.e)};
const hoja=async(...vs)=>{const r=await p.op('hojas',{accion:'crear',nombre:'H',tamano:'A3'});if(!r.ok)throw new Error(r.e);for(const v of vs)await vent(v)};
// Alto en el papel de las cotas del modelo en cada ventana de la hoja
const papel=()=>p.evaluate(()=>app.d.entities.filter(v=>v.type==='viewport').map(v=>withModelCtx(v,()=>{const g=computeDimensionGeom(app.d.entities.find(e=>e.type==='dimension'));return[+(g.textHeight*v.scale).toFixed(4),+(g.arrowSize*v.scale).toFixed(4)]})));
// Pares código/valor del DXF: cotas de la hoja, alto de sus textos, capas y ventanas
const dxf=()=>p.evaluate(()=>{
  const L=__dxfText('2018').text.split('\r\n'),E=[];let c=null;
  for(let i=0;i+1<L.length;i+=2){const k=+L[i];if(k===0)E.push(c={t:L[i+1],g:[]});else if(c)c.g.push([k,L[i+1]])}
  const v=(e,k)=>(e.g.find(q=>q[0]===k)||[])[1],capa={};for(const e of E)if(e.t==='LAYER')capa[v(e,5)]=v(e,2);
  const alto={};let b=null;for(const e of E){if(e.t==='BLOCK')b=v(e,2);else if(e.t==='ENDBLK')b=null;else if(b&&e.t==='TEXT')alto[b]=+v(e,40)}
  const D=E.filter(e=>e.t==='DIMENSION').map(e=>({hoja:v(e,67)==='1',capa:v(e,8),alto:alto[v(e,2)],texto:v(e,1)}));
  return{modelo:D.filter(d=>!d.hoja),hoja:D.filter(d=>d.hoja),vent:E.filter(e=>e.t==='VIEWPORT').map(e=>e.g.filter(q=>q[0]===331).map(q=>capa[q[1]])),
    sueltos:E.filter(e=>v(e,67)==='1'&&['TEXT','LINE','SOLID','LWPOLYLINE'].includes(e.t)&&/COTAS/.test(v(e,8))).map(e=>e.t),capas:Object.values(capa)};
});
const G={escala:'1:10',rect:[20,150,170,240],zona:[-200,-200,1300,700]},D5={escala:'1:5',rect:[180,150,270,240],zona:[-50,-50,400,400]},C20={escala:'1:20',rect:[290,150,370,200],zona:[-200,-200,1300,700]};
const figuras=[rect(0,0,1200,600),rect(100,100,200,150),cota('horizontal',[0,0],[1200,0],[600,-120],{capa:'COTAS'}),cota('horizontal',[100,100],[300,100],[200,60],{capa:'COTAS'})];
const dibujo=async()=>{await p.limpio();const r=await p.op('dibujar',{capas_nuevas:{COTAS:{color:'#ff0000'}},entidades:figuras});if(!r.ok)throw new Error(r.e);return r.r.ids};

titulo('Tres ventanas: 1:10, 1:5 y 1:20');
await dibujo();await hoja(G,D5,C20);
igual(await papel(),[[2.5,1.75],[2.5,1.75],[2.5,1.75]],'letra de 2,5 mm y flecha de 1,75 mm en las tres');
igual(await p.evaluate(()=>app.d._ms.dim.textHeight),25,'en el modelo sigue mandando la ventana más grande');
let x=await dxf();
igual(x.modelo.map(d=>[d.texto,d.alto]),[['1200',25],['200',25]],'DXF: el modelo conserva sus dos cotas, sin repetidas');
igual(x.hoja.map(d=>[d.texto,+d.alto.toFixed(4)]),[['200',2.5],['1200',2.5],['200',2.5]],'DXF: en 1:5 y 1:20 van en la hoja, con 2,5 mm y su medida real');
igual(x.vent,[[],[],['COTAS'],['COTAS']],'DXF: la capa de cotas se apaga solo en esas ventanas');
ok(x.sueltos.length>0&&!x.sueltos.includes('TEXT'),'la cota que se sale del detalle muestra solo la parte visible');

titulo('Una sola escala: nada cambia en el archivo');
await dibujo();await hoja(G);x=await dxf();igual([x.modelo.length,x.hoja.length,x.vent],[2,0,[[],[]]],'sin cotas en la hoja ni capas apagadas');

titulo('Cotas en la misma capa que las figuras, y otros tipos de cota');
await p.limpio();let ids=await p.dibujar(rect(0,0,1200,600),rect(100,100,200,150),{tipo:'circulo',centro:[200,300],radio:40});
await p.evaluate(c=>{const P=(x,y)=>({x,y}),N=e=>executeCommand(app.d,new AddEntityCommand(app.d,{...baseProps(app.d),type:'dimension',...e}));
  N({dimType:'horizontal',p1:P(100,100),p2:P(300,100),p3:P(200,60)});
  N({dimType:'diameter',p1:P(240,300),p2:P(270,300),center:P(200,300),radius:40});
  N({dimType:'radial',p1:P(200,340),p2:P(200,370),center:P(200,300),radius:40});
  N({dimType:'aligned',p1:P(100,100),p2:P(300,250),p3:P(120,220)});
  N({dimType:'angular',p1:P(100,100),p2:P(300,100),p3:P(300,250),p4:P(180,120)});
  N({dimType:'vertical',p1:P(300,100),p2:P(300,250),p3:P(340,175),textHeight:30,arrowSize:20});onChange()},ids[2]);
await hoja(G,D5);x=await dxf();
igual([...new Set(x.hoja.map(d=>d.alto.toFixed(3)))],['2.500'],'todas en 2,5 mm');igual(x.hoja.map(d=>d.texto),['200','%%c80','R40','250'],'medidas reales: 200, Ø80, R40 y 250');
igual([x.vent[2].length,x.modelo.filter(d=>d.capa===x.vent[2][0]).length,x.modelo.filter(d=>d.capa==='0').length],[1,4,1],'las automáticas pasan a una capa propia; la de tamaño puesto a mano no se toca');
ok(!(await p.evaluate(()=>app.d.layers.some(l=>/COTAS/.test(l.name)))),'esa capa es solo del archivo: el dibujo abierto no cambia');

titulo('Letra en el papel (botón Cotas)');
await dibujo();await hoja(G,D5);
await p.click('#btn-anno-scale');await p.selectOption('#as-paper','3.5');
igual(await papel(),[[3.5,2.45],[3.5,2.45]],'3,5 mm en las dos ventanas');igual(await p.evaluate(()=>dimSettings.textHeight),3.5,'y en las cotas de la hoja');
await p.evaluate(()=>setSpace('model'));igual(await p.evaluate(()=>dimSettings.textHeight),35,'en el modelo');
const j=await p.evaluate(()=>serializeDocument(app.d));await p.op('nuevo');igual(await p.evaluate(()=>[dimSettings.annoPaper,dimSettings.textHeight]),[2.5,2.5],'un dibujo nuevo parte en 2,5 mm');
await p.evaluate(j=>{const d=deserializeDocument(j);app.d=d;invalidateEntitiesCache();onChange()},j);igual(await p.evaluate(()=>[dimSettings.annoPaper,dimSettings.textHeight]),[3.5,35],'se guarda con el dibujo');

titulo('Dibujos anteriores');
const abre=(j,q)=>p.evaluate(([j,q])=>{const o=JSON.parse(j);delete o.dimSettings.annoPaper;Object.assign(o.dimSettings,q);const d=deserializeDocument(JSON.stringify(o));app.d=d;invalidateEntitiesCache();onChange();setSpace(d.layouts[0].id)},[j,q]);
await abre(j,{annoFollow:true,annoScale:10,textHeight:20,arrowSize:14});igual(await papel(),[[2,1.4],[2,1.4]],'automático de rev43: sigue en 2 mm, ahora en todas las ventanas');
await abre(j,{annoFollow:undefined,annoScale:10,textHeight:20,arrowSize:14});igual(await papel(),[[2,1.4],[4,2.8]],'tamaño fijo: se ve igual que antes');
x=await dxf();igual([x.modelo.length,x.hoja.length,x.vent[2]],[2,0,[]],'y su DXF sale como antes');
igual(p.errores,[],'sin errores del programa');await p.cerrar();fin();
