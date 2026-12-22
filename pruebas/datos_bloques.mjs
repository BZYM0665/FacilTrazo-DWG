// Datos del bloque (medida, material, circuito…): Propiedades, copias, tabla, Excel y atributos de DWG/DXF.
import {abrir,ok,igual,titulo,fin} from './base.mjs';
const p=await abrir();
const op=async(o,a)=>{const r=await p.op(o,a);if(!r.ok)throw new Error(r.e);return r.r};
const datos=async(a={})=>(await op('datos_bloque',{accion:'leer',...a})).inserciones.map(i=>i.datos);
const poner=(ids,d)=>op('datos_bloque',{accion:'poner',ids,datos:d});
const resumen=async()=>(await op('datos_bloque',{accion:'resumen'})).filas.map(f=>[f.bloque,...Object.values(f.datos),f.cantidad]);
const inser=()=>p.evaluate(()=>[...__ftBk.inserciones(app.d.entities).values()].map(g=>g.M.map(e=>e.id)));
const forma=()=>p.evaluate(()=>app.d.entities.map(e=>{const r=resolveEntityProps(e),b=computeEntityBBox(e);return[e.type,app.d.layers.find(l=>l.id===e.layerId).name,r.color,e.text||'',...(b||[]).map(v=>Math.round(v*100)/100)]}));
const importar=t=>p.evaluate(t=>{const r=CadImport.convert(t,{unitFactor:1});applyCadImport(r,{file:{name:'x.dxf'}},'mm','open')},t);
const dxf=()=>p.evaluate(()=>__dxfText('2018').text);
const porDwg=v=>p.evaluate(async v=>decodeDxfBytes(await __dwgToDxf((await __dwgMake(v)).bytes)),v);
const base=async()=>{await p.limpio();await op('capas',{accion:'crear',nombre:'FRIO',color:'#0000ff'});await op('capas',{accion:'activar',nombre:'0'});
  const ids=await p.dibujar({tipo:'linea',p1:[0,0],p2:[100,60]},{tipo:'circulo',centro:[50,30],radio:20});
  await op('herramienta',{herramienta:'crear_bloque',seleccion:ids,pasos:[{punto:[0,0]},{dialogo:{campos:{'bc-name':'VALVULA'},pulsar:['aceptar']}}]});return ids};
const insertar=(capa,x)=>op('herramienta',{herramienta:'insertar_bloque',bloque:'VALVULA',capa,pasos:[{punto:[x,0]}]});

titulo('Poner, deshacer y copiar');
let ids=await base();const antes=await forma();
await poner([ids[0]],{Medida:'1"',Material:'Bronce',circuito:'Agua fría'});
igual(await datos(),[{Medida:'1"',Material:'Bronce',Circuito:'Agua fría'}],'se ponen con una sola figura del bloque');igual(await forma(),antes,'el dibujo no cambia');
await p.deshacer();igual(await datos(),[{}],'deshacer');await p.rehacer();igual((await datos())[0].Medida,'1"','rehacer');
const m=await insertar('FRIO',200);ok(/con los datos Medida 1/.test(JSON.stringify(m.mensajes)),'al insertar avisa que lleva los datos');
let I=await inser();igual((await datos())[1],{Medida:'1"',Material:'Bronce',Circuito:'Agua fría'},'la inserción nueva los conserva');
await poner(I[1],{Medida:'50x30','Marca de plano':'V-7',Material:null});igual(await datos(),[{Medida:'1"',Material:'Bronce',Circuito:'Agua fría'},{Medida:'50x30',Circuito:'Agua fría','Marca de plano':'V-7'}],'cambian solo en esa; quitar y agregar otro dato');
await p.mod({accion:'copiar',ids:I[1],dx:0,dy:300});igual((await datos())[2].Medida,'50x30','copiar');
await p.mod({accion:'capa',ids:I[1],capa:'0'});igual((await datos())[1].Medida,'50x30','cambiar de capa no los pierde');await p.deshacer();
igual((await op('leer',{ids:[I[0][0]]})).figuras[0].datos,{Medida:'1"',Material:'Bronce',Circuito:'Agua fría'},'leer los muestra');
const j=await p.evaluate(()=>serializeDocument(app.d));const D=await datos();await p.evaluate(j=>{app.d=deserializeDocument(j);invalidateEntitiesCache();onChange()},j);igual(await datos(),D,'guardar y abrir');
ok(!(await p.op('datos_bloque',{accion:'poner',datos:{Medida:'1'}})).ok&&!(await p.op('datos_bloque',{accion:'poner',ids:[99999],datos:{Medida:'1'}})).ok,'errores claros');

titulo('Tabla, Cubicación y Excel');
await poner((await inser())[2],{Medida:'50 X 30'});await insertar('0',900);
igual(await resumen(),[['VALVULA','1"','Bronce','Agua fría',2],['VALVULA','50x30','Agua fría','V-7',2]],'junta los iguales (50x30 = 50 X 30)');
const xl=await p.evaluate(()=>{const h=__ftBk.hojaDatos(app.d.entities);return[h.cols.map(c=>c.h),h.rows.map(r=>r[r.length-1])]});igual(xl,[['Bloque','Medida','Material','Circuito','Marca de plano','Cantidad'],[2,2]],'hoja del Excel');
await p.evaluate(()=>{setTool('mksector');setTool('select');EXTRA_COMMANDS.cubicar&&EXTRA_COMMANDS.cubicar()});
const abierto=await p.evaluate(()=>!!document.querySelector('#mk-blq').offsetParent);
ok(abierto&&await p.evaluate(()=>document.querySelectorAll('#mk-blq .mk-g').length===2&&/Total: 4/.test(document.querySelector('#mk-blq').textContent)),'panel de Cubicación');
if(abierto){await p.click('#mk-blq .mk-g[data-i="1"]');igual(await p.evaluate(()=>app.d.selection.length),4,'clic selecciona esos bloques');}
const [bajada]=await Promise.all([p.waitForEvent('download'),p.click('#mk-xlsx')]);ok(/Cubicacion_.*xlsx/.test(bajada.suggestedFilename()),'Excel de Cubicación sin mediciones, con bloques');if(process.env.FT_XLSX)await bajada.saveAs(process.env.FT_XLSX);
await p.click('#mk-close');

titulo('Propiedades, como el usuario');
await base();await insertar('FRIO',200);I=await inser();
await p.evaluate(ids=>{setTool('select');app.d.selection=ids;onChange()},I[0]);
await p.click('.ft-dat [data-t=MEDIDA]');await p.keyboard.type('3/4"');await p.keyboard.press('Tab');await p.keyboard.type('Cobre');await p.waitForTimeout(50);await p.keyboard.press('Enter');await p.keyboard.type('Retorno');await p.keyboard.press('Tab');await p.waitForTimeout(80);
igual(await datos(),[{Medida:'3/4"',Material:'Cobre',Circuito:'Retorno'},{}],'escribir los tres seguidos con Tab y Enter');
await p.fill('#ft-dat-nom','Fabricación');await p.fill('#ft-dat-val','Taller');await p.keyboard.press('Tab');await p.waitForTimeout(80);igual((await datos())[0]['Fabricación'],'Taller','otro dato');
await p.evaluate(ids=>{app.d.selection=ids;onChange()},I.flat());ok(await p.evaluate(()=>/\(2 bloques\)/.test(document.querySelector('.ft-dat').textContent)&&document.querySelector('.ft-dat [data-t=MEDIDA]').placeholder==='(varios valores)'),'varios bloques a la vez');
await p.fill('.ft-dat [data-t=MATERIAL]','Bronce');await p.keyboard.press('Tab');await p.waitForTimeout(80);igual((await datos()).map(d=>[d.Medida,d.Material]),[['3/4"','Bronce'],[undefined,'Bronce']],'cambia solo ese dato en todos');
await p.click('.ft-dat [data-t=CIRCUITO]');await p.keyboard.type('x');await p.keyboard.press('Delete');igual(await p.evaluate(()=>app.d.entities.length),4,'Supr dentro del campo no borra el dibujo');

titulo('DWG y DXF: atributos de AutoCAD');
await base();await poner((await inser())[0],{Medida:'1 1/2"',Material:'Latón ñandú',Circuito:'Agua fría'});await insertar('FRIO',200);I=await inser();await poner(I[1],{Medida:'50x30',Nota:'Ñuñoa'});
await p.mod({accion:'copiar',ids:I[1],dx:0,dy:300});I=await inser();await p.mod({accion:'rotar',ids:I[2],centro:[200,300],grados:90});
const f0=await forma(),d0=await datos();
let t=await dxf();if(process.env.FT_DXF)(await import('fs')).writeFileSync(process.env.FT_DXF,t);
igual([(t.match(/\nATTDEF\r?\n/g)||[]).length,(t.match(/\nATTRIB\r?\n/g)||[]).length],[4,11],'4 definiciones y los atributos de las 3 inserciones');
await importar(t);igual(await datos(),d0,'ida y vuelta DXF: datos');igual(await forma(),f0,'y dibujo');
for(const v of['2018','2004']){await importar(await porDwg(v));igual(await datos(),d0,'ida y vuelta DWG '+v+': datos');igual(await forma(),f0,'y dibujo')}

titulo('Atributos visibles de un DWG externo');
const A=(tag,v,y,oculto)=>`0\nATTRIB\n8\n0\n10\n0\n20\n${y}\n40\n5\n1\n${v}\n2\n${tag}\n70\n${oculto?1:0}\n`;
const ext=`0\nSECTION\n2\nBLOCKS\n0\nBLOCK\n8\n0\n2\nVAV\n70\n2\n10\n0\n20\n0\n0\nLINE\n8\n0\n10\n0\n20\n0\n11\n50\n21\n0\n0\nENDBLK\n8\n0\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n0\nINSERT\n8\nEQ\n66\n1\n2\nVAV\n10\n0\n20\n0\n${A('MARCA','V-1',10)}${A('CAUDAL','300',20,true)}0\nSEQEND\n8\n0\n0\nENDSEC\n0\nEOF\n`;
await importar(ext);igual(await datos(),[{Marca:'V-1',Caudal:'300'}],'se leen visibles y ocultos');igual((await forma()).map(x=>[x[0],x[3]]),[['line',''],['text','V-1']],'solo el visible se dibuja');
const tx=await p.evaluate(()=>app.d.entities.find(e=>e.type==='text').id),li=await p.evaluate(()=>app.d.entities.find(e=>e.type==='line').id);
await poner([li],{Marca:'V-2'});igual((await forma())[1][3],'V-2','cambiar el dato cambia el texto');await p.deshacer();igual([(await forma())[1][3],(await datos())[0].Marca],['V-1','V-1'],'deshacer');
await p.mod({accion:'propiedades',ids:[tx],valores:{texto:'V-3'}});igual((await datos())[0].Marca,'V-3','cambiar el texto cambia el dato');
await op('herramienta',{herramienta:'insertar_bloque',bloque:'VAV',pasos:[{punto:[500,0]}]});igual((await forma()).filter(x=>x[0]==='text').length,2,'insertar otra copia lleva su texto');
const f1=await forma(),d1=await datos();t=await dxf();ok(!/\nTEXT\r?\n/.test(t),'el visible sale como atributo, no como texto suelto');if(process.env.FT_DXF)(await import('fs')).writeFileSync(process.env.FT_DXF+'2.dxf',t);
const ord=L=>L.map(x=>JSON.stringify(x)).sort();
await importar(t);igual(await datos(),d1,'vuelve igual: datos');igual(ord(await forma()),ord(f1),'y dibujo');await importar(await porDwg('2018'));igual(await datos(),d1,'también por DWG');igual(ord(await forma()),ord(f1),'y dibujo');
await op('herramienta',{herramienta:'explotar',seleccion:(await inser())[0]});igual((await inser()).length,1,'descomponer quita los datos junto con el bloque');

titulo('Bloque de un dibujo anterior a la rev45');
await p.limpio();await op('capas',{accion:'crear',nombre:'FRIO',color:'#0000ff'});await p.evaluate(()=>{app.d.entities.push({...baseProps(app.d),layerId:'0',type:'line',blk:'VALVULA',id:newId(),groupId:9001,p1:{x:0,y:0},p2:{x:50,y:5}});onChange()});
const v0=await forma();await poner((await inser())[0],{Medida:'2"'});igual(await forma(),v0,'poner datos no cambia cómo se ve');await insertar('FRIO',300);igual([(await forma())[1][1],(await datos())[1]],['FRIO',{Medida:'2"'}],'otra copia toma la capa, como en la rev45');
igual(p.errores,[],'sin errores del programa');
await p.cerrar();fin();
