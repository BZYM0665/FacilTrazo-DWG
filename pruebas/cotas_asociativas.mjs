// Cotas lineales, de radio y de diámetro ligadas a su figura, y aviso cuando quedan sueltas.
import {abrir,ok,igual,titulo,fin} from './base.mjs';
const p=await abrir();
const H=(p1,p2,y)=>({tipo:'cota',modo:'horizontal',p1,p2,posicion:[(p1[0]+p2[0])/2,y]});
const V=(p1,p2,x)=>({tipo:'cota',modo:'vertical',p1,p2,posicion:[x,(p1[1]+p2[1])/2]});
const A=(p1,p2,pos)=>({tipo:'cota',modo:'alineada',p1,p2,posicion:pos});
const rect={tipo:'rectangulo',x:0,y:0,ancho:100,alto:50};
const nueva=async(...e)=>{await p.limpio();return p.dibujar(...e)};

titulo('Rectángulo con cota de ancho y de alto');
let [r]=await nueva(rect);let [h,v]=await p.dibujar(H([0,0],[100,0],-15),V([100,0],[100,50],115));
igual((await p.cota(h)).est,'ligada','queda ligada al crearla');
await p.mod({accion:'mover',ids:[r],dx:30,dy:20});
let c=await p.cota(h);igual([c.t,c.p1,c.p2,c.p3[1]],['100',[30,20],[130,20],5],'mover solo el rectángulo: la cota lo sigue');
await p.deshacer();c=await p.cota(h);igual([c.p1,c.p2,c.p3],[[0,0],[100,0],[50,-15]],'deshacer la devuelve');
await p.rehacer();igual((await p.cota(h)).p1,[30,20],'rehacer');await p.deshacer();
await p.mod({accion:'escalar',ids:[r],centro:[0,0],factor:2});
c=await p.cota(h);let w=await p.cota(v);igual([c.t,c.p3[1],w.t,w.p3[0]],['200',-15,'100',215],'escalar x2 solo el rectángulo: 200 y 100, misma separación');
await p.deshacer();igual([(await p.cota(h)).t,(await p.cota(v)).t],['100','50'],'deshacer');
await p.mod({accion:'escalar',ids:[r,h,v],centro:[0,0],factor:2});
c=await p.cota(h);igual([c.t,c.p3[1],c.est],['200',-30,'ligada'],'escalar todo junto: sigue ligada');await p.deshacer();
await p.mod({accion:'propiedades',ids:[r],valores:{ancho:140}}).catch(()=>p.evaluate(id=>{executeCommand(app.d,new ModifyEntityCommand(app.d,id,{w:140}));onChange()},r));
igual((await p.cota(h)).t,'140','cambiar el ancho en Propiedades');await p.deshacer();
await p.mod({accion:'rotar',ids:[r],centro:[0,0],grados:30});
c=await p.cota(h);igual([c.t,c.est],['100','ligada'],'rotar 30° solo el rectángulo: sigue midiendo 100');await p.deshacer();
c=await p.cota(h);igual([c.t,c.p3],['100',[50,-15]],'deshacer la rotación');
await p.mod({accion:'borrar',ids:[r]});igual((await p.cota(h)).est,'suelta','borrar la figura: la cota queda marcada');
await p.deshacer();igual((await p.cota(h)).est,'ligada','deshacer el borrado: ligada de nuevo');

titulo('Escalar o mover la cota sola');
await p.mod({accion:'escalar',ids:[h],centro:[0,0],factor:2});
c=await p.cota(h);igual([c.t,c.est],['200','suelta'],'escalar la cota sola: queda suelta');
await p.waitForTimeout(150);
let msg=await p.evaluate(()=>document.body.innerText.match(/⚠ La cota quedó suelta[^\n]*/)?.[0]||'');ok(/mide 200 y su figura mide 100/.test(msg),'mensaje en pantalla: '+msg);
await p.evaluate(id=>{app.d.selection=[id];onChange()},h);
ok(await p.$('#prop-dim-volver'),'Propiedades ofrece «Volver a su figura»');
await p.click('#prop-dim-volver');c=await p.cota(h);igual([c.t,c.p1,c.p2,c.est],['100',[0,0],[100,0],'ligada'],'volver a su figura');
await p.deshacer();igual((await p.cota(h)).est,'suelta','ese arreglo también se deshace');
await p.evaluate(id=>{app.d.selection=[id];onChange()},h);await p.click('#prop-dim-dejar');igual((await p.cota(h)).est==='suelta',false,'«Dejarla suelta» quita el aviso');
await p.deshacer(2);igual([(await p.cota(h)).t,(await p.cota(h)).est],['100','ligada'],'deshacer todo');
let R=await p.ia('modificar',{acciones:[{accion:'escalar',ids:[h],centro:[0,0],factor:2}]});ok(R.ok&&/sueltas de su figura/.test(JSON.stringify(R.result.avisos||'')),'la IA recibe el aviso');await p.deshacer();
R=await p.ia('modificar',{acciones:[{accion:'escalar',ids:[r],centro:[0,0],factor:2}]});ok(R.ok&&!R.result.avisos,'escalar la figura no da aviso');await p.deshacer();
R=await p.ia('herramienta',{herramienta:'escalar',seleccion:[h],pasos:[{punto:[0,0]},{valor:0.8}]});ok(R.ok&&/sueltas de su figura/.test(JSON.stringify(R.result.avisos||'')),'la IA recibe el aviso también al usar la herramienta Escalar');await p.deshacer();
R=await p.op('leer',{ids:[h]});ok(/"ligada":"ligada"/.test(JSON.stringify(R.r)),'leer informa si está ligada');

for(const[f,t]of[[0.8,'80'],[0.5,'50']]){await p.mod({accion:'escalar',ids:[h],centro:[0,0],factor:f});c=await p.cota(h);igual([c.t,c.est],[t,'suelta'],'escalar la cota sola x'+f+' (el punto cae sobre el mismo lado): también avisa');await p.deshacer();igual((await p.cota(h)).est,'ligada','deshacer')}
await p.mod({accion:'mover',ids:[h],dx:0,dy:-10});igual((await p.cota(h)).est,'suelta','mover la cota sola');await p.deshacer();

titulo('Copiar, pegar e insertar');
let m=await p.mod({accion:'copiar',ids:[r,h],dx:300,dy:0});let cr=m.copias_ids[0],ch=m.copias_ids[1];
await p.mod({accion:'escalar',ids:[cr],centro:[300,0],factor:3});
igual([(await p.cota(ch)).t,(await p.cota(h)).t],['300','100'],'la copia sigue a su figura copiada y la original no cambia');
m=await p.mod({accion:'copiar',ids:[h],dx:0,dy:-400});c=await p.cota(m.copias_ids[0]);igual([c.p1,c.est],[[0,-400],'libre'],'copiar solo la cota: libre, sin aviso y sin saltar de lugar');
await p.limpio();await p.dibujar({tipo:'linea',p1:[500,500],p2:[600,500]},{tipo:'circulo',centro:[900,900],radio:7});
let ins=await p.evaluate(()=>{ // insertar un .dft cuyos números de figura coinciden con otros de este dibujo
  const ids=app.d.entities.map(e=>e.id);
  const j=JSON.stringify({version:70,layers:[{id:'0',name:'0',color:'#fff',visible:true,locked:false,lineWeight:'0.25'}],activeLayerId:'0',units:{unitType:'mm',precision:2},dimSettings:{textHeight:2,arrowSize:1.4,showUnit:false},entities:[
   {id:ids[0],layerId:'0',type:'line',color:'bylayer',p1:{x:0,y:0},p2:{x:80,y:0}},{id:ids[1],layerId:'0',type:'circle',color:'bylayer',center:{x:0,y:50},radius:20},
   {id:9001,layerId:'0',type:'dimension',dimType:'horizontal',p1:{x:0,y:0},p2:{x:80,y:0},p3:{x:40,y:-10},linRef:{p1:{id:ids[0],k:'v0',x:0,y:0},p2:{id:ids[0],k:'v1',x:80,y:0}}},
   {id:9002,layerId:'0',type:'dimension',dimType:'diameter',p1:{x:20,y:50},center:{x:0,y:50},radius:20,circRef:ids[1],circLast:{x:0,y:50,r:20}}]});
  const f=typeof insertDocJson==='function'?insertDocJson:window.__ftInsertDocJson;if(!f)return null;f(j,'x.dft');onChange();
  return app.d.entities.filter(e=>e.type==='dimension').map(e=>computeDimensionGeom(e).text)});
if(ins)igual(ins,['80','⌀40'],'insertar otro dibujo: las cotas no saltan a figuras con el mismo número');else console.log('  (insertar .dft no es accesible desde la prueba)');

titulo('Figuras de varias líneas y otras formas');
let [a,b]=await nueva({tipo:'linea',p1:[0,0],p2:[200,0]},{tipo:'linea',p1:[0,80],p2:[200,80]});
[h]=await p.dibujar(V([50,0],[50,80],50));
await p.mod({accion:'mover',ids:[b],dx:0,dy:40});c=await p.cota(h);igual([c.t,c.p1,c.p2],['120',[50,0],[50,120]],'distancia entre dos paralelas: sigue a la que se mueve');await p.deshacer();
await p.mod({accion:'mover',ids:[b],dx:70,dy:40});c=await p.cota(h);igual([c.t,c.p1[0],c.p2[0]],['120',50,50],'y se mantiene perpendicular');await p.deshacer();
[h]=await p.dibujar(A([50,0],[50,80],[70,40]));await p.mod({accion:'mover',ids:[a],dx:70,dy:-20});igual((await p.cota(h)).t,'100','también la alineada');
let [l1]=await nueva({tipo:'linea',p1:[0,0],p2:[30,40]});[h]=await p.dibujar(A([0,0],[30,40],[5,30]));let c0=await p.cota(h);
await p.mod({accion:'rotar',ids:[l1],centro:[0,0],grados:90});c=await p.cota(h);igual([c.t,c.p2,c.p3],['50',[-40,30],[-30,5]],'alineada: gira con su línea del mismo lado');await p.deshacer();igual(await p.cota(h),c0,'deshacer exacto');
await p.mod({accion:'escalar',ids:[l1],centro:[0,0],factor:2});c=await p.cota(h);
const sep=q=>Math.round(Math.abs(q.p3[0]*0.8-q.p3[1]*0.6)*1e3)/1e3;igual([c.t,sep(c)],['100',sep(c0)],'alineada escalada: misma separación');
let [q1,q2]=await nueva({tipo:'circulo',centro:[0,0],radio:10},{tipo:'circulo',centro:[60,0],radio:10});let [d1,d2]=await p.dibujar(H([0,0],[60,0],-30),{tipo:'cota',modo:'diametro',figura:q2,posicion:[80,20]});
await p.mod({accion:'mover',ids:[q2],dx:40,dy:0});igual([(await p.cota(d1)).t,(await p.cota(d2)).centro],['100',[100,0]],'distancia entre centros');
await p.mod({accion:'escalar',ids:[d2],centro:[0,0],factor:2});c=await p.cota(d2);igual([c.t,c.est],['⌀40','suelta'],'escalar solo la cota de diámetro: suelta');
await p.evaluate(id=>{app.d.selection=[id];onChange()},d2);await p.click('#prop-dim-volver');c=await p.cota(d2);igual([c.t,c.centro,c.est],['⌀20',[100,0],'ligada'],'diámetro: volver a su figura');
await p.deshacer(2);igual([(await p.cota(d2)).t,(await p.cota(d2)).est],['⌀20','ligada'],'deshacer');
let [pl]=await nueva({tipo:'polilinea',puntos:[[0,0],[100,0],[100,60]]});[h,v]=await p.dibujar(H([0,0],[100,0],-15),V([100,0],[100,60],120));
await p.evaluate(id=>{const e=app.d.entities.find(x=>x.id===id);executeCommand(app.d,new ModifyEntityCommand(app.d,id,{points:[{x:0,y:0},{x:50,y:0},{x:100,y:0},{x:100,y:60}]}));onChange()},pl);
igual([(await p.cota(h)).t,(await p.cota(v)).t],['100','60'],'agregar un vértice a la polilínea no mueve las cotas');
let [x1,x2]=await nueva({tipo:'linea',p1:[-50,0],p2:[50,0]},{tipo:'linea',p1:[0,-50],p2:[0,70]},{tipo:'linea',p1:[80,0],p2:[80,30]});
[h]=await p.dibujar(H([0,0],[80,0],-20));await p.mod({accion:'mover',ids:[x2],dx:10,dy:0});igual((await p.cota(h)).t,'70','cruce de dos líneas: sigue al cruce');
[r]=await nueva(rect);[h]=await p.dibujar(H([0,0],[100,0],-15));
await p.evaluate(id=>{const e=app.d.entities.find(x=>x.id===id),L=(a,b)=>({id:newId(),layerId:e.layerId,color:e.color,type:'line',p1:a,p2:b});
 executeCommand(app.d,new ReplaceEntityCommand(app.d,id,[L({x:0,y:0},{x:100,y:0}),L({x:100,y:0},{x:100,y:50}),L({x:100,y:50},{x:0,y:50}),L({x:0,y:50},{x:0,y:0})]));onChange()},r);
igual((await p.cota(h)).est,'ligada','descomponer el rectángulo: sigue ligada a sus líneas');
await p.deshacer();await p.mod({accion:'escalar',ids:[r],centro:[0,0],factor:2});igual((await p.cota(h)).t,'200','y al deshacer, otra vez al rectángulo');
[r]=await nueva(rect);[h]=await p.dibujar(H([0,300],[100,300],320));await p.mod({accion:'mover',ids:[r],dx:9,dy:9});c=await p.cota(h);igual([c.p1,c.est],[[0,300],'libre'],'cota puesta en el aire: no se mueve ni avisa');

titulo('Con el mouse');
[r]=await nueva(rect);[h]=await p.dibujar(H([0,0],[100,0],-15));
await p.evaluate(()=>{view.scale=4;view.offsetX=400;view.offsetY=500;render()});
const tira=async(a,b)=>{const A=await p.pantalla(...a),B=await p.pantalla(...b);await p.mouse.move(...A);await p.mouse.down();await p.mouse.move((A[0]+B[0])/2,(A[1]+B[1])/2,{steps:6});await p.mouse.move(...B,{steps:6});await p.mouse.up();await p.waitForTimeout(100)};
await p.evaluate(id=>{app.d.selection=[id];onChange()},r);
await tira([100,25],[140,25]);let an=await p.evaluate(id=>app.d.entities.find(e=>e.id===id).w,r);
c=await p.cota(h);ok(an>120&&Math.abs(parseFloat(c.t.replace(',','.'))-an)<0.01,'arrastrar el borde del rectángulo: la cota queda en '+c.t+' (ancho '+an+')');
await p.keyboard.press('Control+z');igual((await p.cota(h)).t,'100','Ctrl+Z');
await p.evaluate(id=>{app.d.selection=[id];onChange()},h);await tira([100,0],[100,50]);
c=await p.cota(h);igual([c.p2,c.est],[[100,50],'ligada'],'arrastrar un punto de la cota a otra esquina: se liga ahí');

titulo('Guardar y abrir');
[r]=await nueva(rect);[h]=await p.dibujar(H([0,0],[100,0],-15));
let j=await p.evaluate(()=>serializeDocument(app.d));
await p.evaluate(j=>{app.d=deserializeDocument(j);invalidateEntitiesCache();onChange()},j);
await p.mod({accion:'escalar',ids:[r],centro:[0,0],factor:2});igual((await p.cota(h)).t,'200','abierto de nuevo, sigue ligada');

await p.evaluate(j=>{const o=JSON.parse(j);const r=o.entities.find(e=>e.type==='rectangle');r.w=70;r.x=5;app.d=deserializeDocument(JSON.stringify(o));invalidateEntitiesCache();onChange()},j);
c=await p.cota(h);igual([c.t,c.p1],['100',[0,0]],'editado con una versión anterior: al abrir no se mueve nada');

igual(p.errores,[],'sin errores del programa');await p.cerrar();fin();
