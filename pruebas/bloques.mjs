// Bloques como en AutoCAD: lo de la capa 0 y lo PorBloque toma la capa y el color de donde se inserta. Capa 0 protegida.
import {abrir,ok,igual,titulo,fin} from './base.mjs';
const p=await abrir();
const linea=(y,mas)=>({tipo:'linea',p1:[0,y],p2:[100,y],...mas});
const capas={FRIO:{color:'#0000ff'},CALOR:{color:'#ff0000',tipo_linea:'guiones'},OTRA:{color:'#00ff00'}};
const dib=async(...e)=>{const r=await p.op('dibujar',{capas_nuevas:capas,entidades:e});if(!r.ok)throw new Error(r.e);return r.r.ids};
const her=async a=>{const r=await p.op('herramienta',a);if(!r.ok)throw new Error(r.e);return r.r};
// Lo que se ve de cada figura: capa, color y tipo de línea
const ve=ids=>p.evaluate(ids=>app.d.entities.filter(e=>!ids||ids.includes(e.id)).map(e=>{const r=resolveEntityProps(e);return[app.d.layers.find(l=>l.id===e.layerId).name,r.color,r.lineType||'continuous']}),ids);
const inser=()=>p.evaluate(()=>{const m=new Map();for(const e of app.d.entities)if(e.blk){if(!m.has(e.groupId))m.set(e.groupId,[]);m.get(e.groupId).push(e.id)}return[...m.values()]});
const crear=(ids,nombre,todo)=>her({herramienta:'crear_bloque',seleccion:ids,pasos:[{punto:[0,0]},{dialogo:{campos:{'bc-name':nombre,'bc-heredar':!!todo},pulsar:['aceptar']}}]});
const poner=(nombre,capa,x)=>her({herramienta:'insertar_bloque',bloque:nombre,capa,pasos:[{punto:[x,0]}]});
const activar=n=>p.op('capas',{accion:'activar',nombre:n});
const C0=['0','#ffffff','continuous'];
// capa 0 · color PorBloque · color propio · capa OTRA
const base=async()=>{await p.limpio();await activar('0');
  const ids=await dib(linea(0),linea(10,{color:'porbloque',tipo_linea:'porbloque'}),linea(20,{color:'#123456'}),linea(30,{capa:'OTRA'}));
  await p.op('capas',{accion:'crear',nombre:'FRIO',color:'#0000ff'});await p.op('capas',{accion:'crear',nombre:'CALOR',color:'#ff0000',tipo_linea:'guiones'});await activar('0');return ids};

titulo('Crear e insertar');
let ids=await base();
igual(await ve(ids),[C0,C0,['0','#123456','continuous'],['OTRA','#00ff00','continuous']],'suelto, lo PorBloque se ve blanco');
await crear(ids,'VALVULA');igual((await ve(ids)).map(v=>v[0]),['0','0','0','OTRA'],'crear el bloque en la capa 0 no cambia nada');
await poner('VALVULA','FRIO',200);await poner('VALVULA','CALOR',400);
let I=await inser();igual(I.length,3,'tres inserciones');
igual(await ve(I[1]),[['FRIO','#0000ff','continuous'],['FRIO','#0000ff','continuous'],['FRIO','#123456','continuous'],['OTRA','#00ff00','continuous']],'en FRIO toma azul; color propio y otra capa se conservan');
const enCalor=await ve(I[2]);igual(enCalor.map(v=>v[1]),['#ff0000','#ff0000','#123456','#00ff00'],'en CALOR toma rojo');ok(enCalor[0][2]!=='continuous','y su tipo de línea');
igual(await ve(I[0]),[C0,C0,['0','#123456','continuous'],['OTRA','#00ff00','continuous']],'la primera sigue igual');

titulo('Cambiar después');
await p.op('capas',{accion:'propiedades',nombre:'FRIO',color:'#00aaff'});igual((await ve(I[1])).map(v=>v[1]),['#00aaff','#00aaff','#123456','#00ff00'],'cambiar el color de la capa cambia el bloque');
await p.mod({accion:'propiedades',ids:I[1],valores:{color:'#ff00ff'}});igual((await ve(I[1])).map(v=>v[1]),['#00aaff','#ff00ff','#123456','#00ff00'],'color puesto al bloque: solo lo PorBloque');
await p.deshacer();igual((await ve(I[1])).map(v=>v[1]),['#00aaff','#00aaff','#123456','#00ff00'],'deshacer');await p.rehacer();igual((await ve(I[1]))[1][1],'#ff00ff','rehacer');await p.deshacer();
await p.mod({accion:'capa',ids:I[1],capa:'CALOR'});igual((await ve(I[1])).map(v=>v[0]),['CALOR','CALOR','CALOR','OTRA'],'pasar el bloque a otra capa');
await p.deshacer();igual((await ve(I[1])).map(v=>v[0]),['FRIO','FRIO','FRIO','OTRA'],'deshacer');
await p.mod({accion:'propiedades',ids:[I[1][0]],valores:{color:'#111111'}});igual((await ve(I[1])).map(v=>v[1]),['#111111','#00aaff','#123456','#00ff00'],'una figura sola: cambia solo esa');await p.deshacer();
await p.mod({accion:'copiar',ids:I[1],dx:0,dy:500});igual((await ve((await inser())[3])).map(v=>v[1]),['#00aaff','#00aaff','#123456','#00ff00'],'la copia conserva su capa');
// con el panel, como el usuario
await p.evaluate(ids=>{setTool('select');app.d.selection=ids;onChange()},I[2]);
ok(await p.evaluate(()=>/Bloque «VALVULA»/.test(document.querySelector('.ft-blk-her').textContent)&&/CALOR/.test(document.querySelector('.ft-blk-her').textContent)),'Propiedades muestra el bloque y su capa');
await p.selectOption('#r33-layer',{label:'FRIO'});igual((await ve(I[2])).map(v=>v[0]),['FRIO','FRIO','FRIO','OTRA'],'capa desde Propiedades');await p.deshacer();igual((await ve(I[2]))[0][0],'CALOR','deshacer');

titulo('Que todo el bloque herede');
await p.evaluate(ids=>{app.d.selection=ids;onChange()},I[1]);await p.click('#ft-blk-heredar');
igual((await ve(I[1])).map(v=>v.slice(0,2)),Array(4).fill(['FRIO','#00aaff']),'botón de Propiedades: toda la inserción en azul');igual((await ve(I[2])).map(v=>v[1]),Array(4).fill('#ff0000'),'y la otra, en rojo');
await p.deshacer();igual((await ve(I[1])).map(v=>v[1]),['#00aaff','#00aaff','#123456','#00ff00'],'deshacer');
ids=await dib(linea(900,{capa:'OTRA'}),linea(910,{color:'#abcdef'}));await activar('OTRA');await crear(ids,'TODO',true);igual((await ve(ids)).map(v=>v[1]),['#00ff00','#00ff00'],'casilla al crear');
await poner('TODO','FRIO',3000);I=await inser();igual((await ve(I[I.length-1])).map(v=>v[1]),['#00aaff','#00aaff'],'insertado en FRIO');

titulo('Descomponer y desagrupar');
ids=await base();await activar('FRIO');await crear(ids,'B');igual((await ve(ids)).map(v=>v[0]),['FRIO','FRIO','FRIO','OTRA'],'creado con FRIO activa: queda insertado en FRIO');
await her({herramienta:'explotar',seleccion:ids});igual((await ve(ids)).map(v=>v[0]),['0','0','0','OTRA'],'descomponer: vuelve a la capa 0');igual(await p.evaluate(()=>app.d.entities.filter(e=>e.blk||e.bk).length),0,'sin restos del bloque');
await p.deshacer();igual((await ve(ids)).map(v=>v[0]),['FRIO','FRIO','FRIO','OTRA'],'deshacer');
await her({herramienta:'ungroup',seleccion:ids});igual((await ve(ids)).map(v=>v[1]),['#0000ff','#0000ff','#123456','#00ff00'],'desagrupar: queda como se ve');await p.deshacer();igual((await inser()).length,1,'deshacer devuelve el bloque');

titulo('Bloque dentro de otro, copiar entre dibujos y guardar');
ids=await base();await crear(ids,'DENTRO');const mas=await dib(linea(50));await crear([...ids,...mas],'FUERA');await poner('FUERA','CALOR',500);
I=await inser();igual((await ve(I[1])).map(v=>v[1]),['#ff0000','#ffffff','#123456','#00ff00','#ff0000'].map((c,i)=>i===1?'#ff0000':c),'lo de la capa 0 llega hasta la inserción de afuera');
const antes=await ve();const j=await p.evaluate(()=>serializeDocument(app.d));
await p.evaluate(j=>{app.d=deserializeDocument(j);invalidateEntitiesCache();onChange()},j);igual(await ve(),antes,'guardar y abrir');
await p.op('capas',{accion:'propiedades',nombre:'CALOR',color:'#aa0000'});igual((await ve((await inser())[1]))[0][1],'#aa0000','y sigue vivo después de abrir');
await p.limpio();await p.op('capas',{accion:'crear',nombre:'CALOR',color:'#990000'});await p.evaluate(j=>__ftInsertDocJson(j,'x.dft'),j);
igual((await ve((await inser())[1]))[0].slice(0,2),['CALOR','#990000'],'insertado en otro dibujo usa la capa de igual nombre');
ok(await p.evaluate(()=>{const s=new Set(app.d.layers.map(l=>l.id));return app.d.entities.every(e=>!e.bk||s.has(e.bk.l))}),'sin capas perdidas');

titulo('Capa 0 protegida');
await base();ok(!(await p.op('capas',{accion:'propiedades',nombre:'0',nuevo_nombre:'MUROS'})).ok,'la IA no la renombra');
await p.evaluate(()=>{executeCommand(app.d,new ChangeLayerPropertiesCommand(app.d,'0',{name:'X',color:'#eeeeee'}))});igual(await p.evaluate(()=>[app.d.layers[0].name,app.d.layers[0].color]),['0','#eeeeee'],'el nombre no cambia; el color sí');
await p.evaluate(()=>{openLayerModal('0')});ok(await p.evaluate(()=>document.getElementById('layer-name').disabled&&document.getElementById('layer-delete').disabled),'ventana de la capa: nombre y Eliminar desactivados');await p.evaluate(()=>closeLayerModal());
await p.evaluate(()=>deleteLayer('0'));ok(await p.evaluate(()=>app.d.layers.some(l=>l.name==='0')&&!document.querySelector('.modal-overlay.visible')),'no se elimina');
ids=await dib(linea(70));await crear(ids,'Q');await poner('Q','FRIO',100);
await p.evaluate(()=>{const L=app.d.layers.find(l=>l.name==='FRIO');executeCommand(app.d,new RemoveLayerCommand(app.d,L.id,'0'))});I=await inser();igual((await ve(I[1]))[0][0],'0','eliminar la capa de una inserción la pasa a la otra');
await p.deshacer();igual((await ve(I[1]))[0][0],'FRIO','deshacer');

titulo('DWG y DXF: ida y vuelta sin el paquete propio (como si viniera de AutoCAD)');
ids=await base();await crear(ids,'VALVULA');await poner('VALVULA','FRIO',200);await poner('VALVULA','CALOR',400);I=await inser();
await p.mod({accion:'propiedades',ids:I[1],valores:{color:'#ff00ff'}});
await p.mod({accion:'escalar',ids:I[2],centro:[400,0],factor:2});await p.mod({accion:'rotar',ids:I[2],centro:[400,0],grados:90});
const orig=await ve();
const estr=t=>p.evaluate(t=>{const L=t.split(/\r?\n/),E=[];let c=null;for(let i=0;i+1<L.length;i+=2){const k=+L[i];if(k===0)E.push(c={t:L[i+1],g:{}});else if(c&&!(k in c.g))c.g[k]=L[i+1]}
  let b=null;const def=[];const ins=[];for(const e of E){if(e.t==='BLOCK')b=e.g[2];else if(e.t==='ENDBLK')b=null;else if(b&&b[0]!=='*'&&e.t==='LINE')def.push([b,e.g[8],e.g[62]||'',e.g[6]||''].map(x=>x.trim()));else if(e.t==='INSERT')ins.push([e.g[2],e.g[8],(e.g[62]||'').trim()])}return{def,ins}},t);
const txt=await p.evaluate(()=>__dxfText('2018').text);let x=await estr(txt);
igual(x.def.map(d=>d.slice(0,2)),[['VALVULA','0'],['VALVULA','0'],['VALVULA','0'],['VALVULA','OTRA']],'una sola definición, con lo heredable en la capa 0');igual([x.def[1][2],x.def[1][3].toUpperCase()],['0','BYBLOCK'],'y PorBloque');
igual(x.ins.map(i=>i.slice(0,2)),[['VALVULA','0'],['VALVULA','FRIO'],['VALVULA','CALOR']],'cada inserción con su capa');igual(x.ins[1][2],'6','y su color');
const importar=t=>p.evaluate(t=>{const r=CadImport.convert(t,{unitFactor:1});applyCadImport(r,{file:{name:'x.dxf'}},'mm','open')},t);
for(const v of['DXF','DWG 2018','DWG 2004']){
  await p.evaluate(j=>{app.d=deserializeDocument(j);invalidateEntitiesCache();onChange()},await p.evaluate(()=>window.__j=window.__j||serializeDocument(app.d)));
  const t=v==='DXF'?txt:await p.evaluate(async v=>{const r=await __dwgMake(v);return decodeDxfBytes(await __dwgToDxf(r.bytes||new Uint8Array(await r.blob.arrayBuffer())))},v.slice(4));
  await importar(t);igual(await ve(),orig,v+': se ve igual');
  I=await inser();igual(I.length,3,v+': 3 inserciones');
  await p.op('capas',{accion:'propiedades',nombre:'CALOR',color:'#770000'});igual((await ve(I[2])).map(v=>v[1]),['#770000','#770000','#123456','#00ff00'],v+': la herencia sigue viva');
}
titulo('Grupo con dos bloques en capas distintas, y color de la capa 0');
await p.limpio();await p.evaluate(()=>{app.d.layers.push({id:'A',name:'A',color:'#ff0000',visible:true,locked:false,lineWeight:'0.25',lineType:'continuous'},{id:'B',name:'B',color:'#0000ff',visible:true,locked:false,lineWeight:'0.25',lineType:'continuous'});app.d.layers[0].color='#808080';app.d.layers[0].lineWeight='0.50';app.d.layers[0].lineType='dashed';
  const L=(y,l,blk,mas)=>({...baseProps(app.d),type:'line',layerId:l,p1:{x:0,y},p2:{x:50,y:y+5},...(blk?{blk,groupId:9001,bk:{l},bh:'l'}:{}),...mas});app.d.entities.push(L(0,'A','X'),L(10,'B','Y'),L(20,'0'));onChange()});
const mezcla=await ve();await importar(await p.evaluate(()=>__dxfText('2018').text));igual(await ve(),mezcla,'cada figura vuelve con su capa y su color');igual(await p.evaluate(()=>{const l=app.d.layers.find(l=>l.name==='0');return[l.color,l.lineWeight,l.lineType]}),['#808080','0.50','dashed'],'la capa 0 conserva color, grosor y tipo de línea');
titulo('Copias de un bloque antiguo con distinto color');
await p.limpio();await p.evaluate(()=>{const B={...baseProps(app.d),type:'line',blk:'VIEJO'};const L=(g,y,c)=>({...B,id:newId(),groupId:g,p1:{x:0,y},p2:{x:50,y:y+5},color:c});app.d.entities.push(L(9001,0,'#ff0000'),L(9002,100,'#00ff00'),L(9003,200,'#ff0000'));onChange()});
const viejo=await ve();await importar(await p.evaluate(()=>__dxfText('2018').text));igual(await ve(),viejo,'cada una conserva su color en el DWG/DXF');
igual(p.errores,[],'sin errores del programa');
await p.cerrar();fin();
