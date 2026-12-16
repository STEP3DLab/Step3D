'use strict';
// All lengths are millimetres. The CAD scene and the laser drawing share section curves.
const utf=s=>new TextEncoder().encode(s),rev=a=>a.slice().reverse();
const area=p=>p.reduce((s,[x,y],i)=>{let a=p[(i+1)%p.length];return s+x*a[1]-y*a[0]},0)/2;
const orient=(p,pos=true)=>area(p)>0===pos?p:rev(p);
const shiftZ=(p,z)=>p.map(([x,y])=>[x,y,z]);
const cross=(a,b,c)=>{let [x,y,z]=b.map((q,i)=>q-a[i]),[u,v,w]=c.map((q,i)=>q-a[i]);return [y*w-z*v,z*u-x*w,x*v-y*u]};
function normal(a,b,c){let h=cross(a,b,c),l=Math.hypot(...h);if(l<1e-12)throw Error('Вырожденный треугольник');return h.map(x=>x/l)}
function facets(loops,z,up=true){
 let o=triangulate.flatten(loops),xy=o.vertices;
 if(loops.length===4&&loops.every(p=>p.length===4)){
  // Change scan direction for coplanar slot edges without moving the actual vertices.
  xy=xy.map((u,i)=>i%2?o.vertices[i-1]:-o.vertices[i+1])
 }
 let indices=triangulate(xy,o.holes,2);
 let pts=shiftZ(loops.flat(),z),out=[];
 if(triangulate.deviation(o.vertices,o.holes,2,indices)>1e-6)throw Error('Не удалось построить плоскость');
 for(let i=0;i<indices.length;i+=3){let a=pts[indices[i]],b=pts[indices[i+1]],c=pts[indices[i+2]];
  out.push((cross(a,b,c)[2]>0)===up?[a,b,c]:[a,c,b])}
 return out
}
function wall(p,lo,hi){
 let a=shiftZ(p,lo),b=shiftZ(p,hi);
 return p.map((u,i)=>{let j=(i+1)%p.length;return [a[i],a[j],b[j],b[i]]})
}
function stl(tris){
 let b=new ArrayBuffer(84+50*tris.length),v=new DataView(b);
 new Uint8Array(b).set(utf('MEDSI Winter 2027 / mm'));v.setUint32(80,tris.length,true);let p=84;
 for(let t of tris){
  for(let pts of [normal(...t),...t])for(let u of pts){v.setFloat32(p,u,true);p+=4}
  p+=2
 }
 return new Uint8Array(b)
}
function volMesh(tris){
 let v=0;for(let [a,b,c]of tris){const u=cross(a,b,c);v+=(a[0]*u[0]+a[1]*u[1]+a[2]*u[2])/6}
 return v/1000
}
function inside([x,y],p){
 let c=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  let a=p[i],b=p[j];if(((a[1]>y)!==(b[1]>y))&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c
 }return c
}
function polyTree(rings){
 let p=rings.map(v=>({p:v,a:Math.abs(area(v)),subs:[],level:0})).sort((a,b)=>b.a-a.a);
 for(let i=0;i<p.length;i++){
  for(let j=i-1;j>=0;j--)if(inside(p[i].p[0],p[j].p)){p[i].level=p[j].level+1;p[j].subs.push(p[i]);break}
 }
 return p.filter(e=>!(e.level%2)).map(e=>[orient(e.p),...e.subs.map(q=>orient(q.p,false))])
}
function shorten(pts,epsilon){
 const keep=new Set([0,pts.length-1]),stack=[[0,pts.length-1]];
 while(stack.length){
  let [i,j]=stack.pop(),[x,y]=pts[i],dx=pts[j][0]-x,dy=pts[j][1]-y,l=dx*dx+dy*dy||1,h=epsilon*epsilon,m=-1;
  for(let k=i+1;k<j;k++){
   let u=pts[k][0]-x,v=pts[k][1]-y,a=clamp((u*dx+v*dy)/l,0,1),d=(u-a*dx)**2+(v-a*dy)**2;
   if(d>h){h=d;m=k}
  }
  if(m!==-1){keep.add(m);stack.push([i,m],[m,j])}
 }
 return pts.filter((_,i)=>keep.has(i))
}
// March alpha iso-lines, with a fixed diagonal convention at ambiguous cells.
function outlines(p,w,h,res,tol,threshold){
 const base=w*h;
 let adj=new Map();
 function edge(a,b){for(let [x,y] of [[a,b],[b,a]]){if(!adj.has(x))adj.set(x,[y]);else adj.get(x).push(y)}}
 for(let y=0;y<h-1;y++)for(let i=y*w,stop=i+w-1;i<stop;i++){
  let k=(p[i]>127?1:0)|(p[i+1]>127?2:0)|(p[i+1+w]>127?4:0)|(p[i+w]>127?8:0);
  if(k===15||k===0)continue;
  let a=i,b=base+i+1,c=i+w,d=base+i;
  if(k===1||k===14)edge(a,d);
  if(k===2||k===13)edge(a,b);
  if(k===3||k===12)edge(d,b);
  if(k===4||k===11)edge(b,c);
  if(k===5){edge(a,d);edge(b,c)}
  if(k===6||k===9)edge(a,c);
  if(k===7||k===8)edge(d,c);
  if(k===10){edge(a,b);edge(c,d)}
 }
 function decode(id){
  let i=id%base,v=id>=base,t=clamp((127.5-p[i])/(p[i+(v?w:1)]-p[i]),.045,.955);
  return [(i%w+.5+(v?0:t)-w/2)/res,(h/2-Math.floor(i/w)-.5-(v?t:0))/res]
 }
 let rings=[];
 for(let [first]of adj){
  let at=first,last=-1,ring=[];
  do{let q=adj.get(at);if(!q||q.length!==2)throw Error('Незамкнутый контур');
   ring.push(decode(at));adj.delete(at);let next=q[0]===last?q[1]:q[0];last=at;at=next
  }while(at!==first);
  if(ring.length<8||Math.abs(area(ring))<threshold)continue;
  ring.push(ring[0]);let z=shorten(ring,tol);z.pop();
  if(z.length>3&&Math.hypot(z[0][0]-z.at(-1)[0],z[0][1]-z.at(-1)[1])<tol*.65)z.pop();
  // Sub-micron dither removes coincident diagonals on text and long common baselines.
  z=z.map(([x,y],j)=>[x+.00019*Math.sin(5.7*j+1.5*x+y),y+.00019*Math.cos(2.1*j-x-y)]);
  if(z.length>2)rings.push(z)
 }
 return rings
}
async function maskImage(content,res=20){
 const w=72*res,h=90*res,can=document.createElement('canvas');can.width=w;can.height=h;
 const s=svg(content,'-36 -45 72 90','',`width="${w}" height="${h}"`);
 let im=new Image();let u=URL.createObjectURL(new Blob([s],{type:'image/svg+xml'}));im.src=u;
 try{await im.decode()}finally{URL.revokeObjectURL(u)}
 let ctx=can.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,w,h);
 const d=ctx.getImageData(0,0,w,h).data;
 let p=new Uint8Array(w*h);for(let i=0;i<p.length;i++)p[i]=d[i*4+3];
 return p
}
function segments(t){
 let n=t.id/3|0,r=t.id%3,g=geometry(t),{s,edge,mount}=illustration(t,g);
 let base=path(g.shape,'#222',`fill-rule="evenodd" ${g.flip?'transform="scale(1 -1)"':''}`),ink=s+edge+mount,drill='';
 if(g.open){base+=s;ink=(t.logo?logo(t.ink,20.4*t.size/100):star(0,0,9,t.ink))+edge}
 if(g.inner){
  let h=n===10?12:r===0?20.2:r===1?9.2:20.5;
  let x=r===0?1:0,y=n===10?17.2:27.12;
  // Independently cut bail and pendant. Keep a gap for an open metal ring.
  let z=n===10?10.8:r===0?19.9:r===1?11:r===2?20:18;
  let obj=n===10?circ(12.2):r===0?move(path(A.goat,'#282838','fill-rule="evenodd"'),0,0,.91):r===1?move(path(heartD,'#282838'),0,2):circ(21);
  base+=obj+circ(2.6,'#333',x,-z)+circ(2.35,'#333',x,-y+.5);
  drill=circ(1.1,'#111',x,-z)+circ(.97,'#111',x,-y+.5);
 }
 return {base,ink,drill}
}
async function profiles(t){
 let n=t.id/3|0,r=t.id%3,res=24,w=72*res,h=90*res;
 let {base,ink,drill}=segments(t);
 let [b,f,m]=await Promise.all([maskImage(base,res),maskImage(ink,res),drill?maskImage(drill,res):null]);
 if(m)for(let i=0;i<b.length;i++)if(m[i])b[i]=Math.min(b[i],255-m[i]);
 let stencil=new Uint8Array(b.length);
 for(let i=0;i<b.length;i++)if(f[i]&&b[i]){
  let ok=true;
  for(let j of [-5,5,-w*5,w*5,4+w*4,-4+w*4,-4-w*4,4-w*4])if(!b[i+j]||b[i+j]<192){ok=false;break}
  if(ok)stencil[i]=f[i]
 }
 let body=outlines(b,w,h,res,.034,.1),face=outlines(stencil,w,h,res,.031,.038);
 return {body,face}
}
function modelGeo(profile,thick,depth){
 let parts=[],tris=[];
 for(const base of polyTree(profile.body)){
  let strokes=profile.face.filter(p=>inside(p[0],base[0])&&!base.slice(1).some(h=>inside(p[0],h)));
  if(!depth)strokes=[];
  let faces=[];
  const cap=(loops,z,up)=>{
   faces.push(loops.map(p=>shiftZ(up?p:rev(p),z)));
   tris.push(...facets(loops,z,up))
  };
  const sides=(p,lo,hi)=>{for(let a of wall(p,lo,hi)){faces.push([a]);tris.push([a[0],a[1],a[2]],[a[0],a[2],a[3]])}};
  cap(base,0,false);for(let p of base)sides(p,0,thick);
  for(let poly of polyTree(base.concat(strokes)))cap(poly,thick,true);
  for(let poly of polyTree(strokes)){cap(poly,thick+depth,true);for(let p of poly)sides(p,thick,thick+depth)}
  parts.push(faces)
 }
 return {parts,tris}
}
const real=v=>{if(Math.abs(v)<1e-10)return '0.';return v.toFixed(10).replace(/0+$/,'')};
function stepFile(model,name){
 let body=[],solidIDs=[];
 const arr=a=>'('+a.join(',')+')',v3=a=>arr(a.map(real));
 const add=s=>{body.push(s);return '#'+body.length};
 const point=p=>add("CARTESIAN_POINT('',"+v3(p)+")");
 const direction=p=>add("DIRECTION('',"+v3(p)+")");
 const axis=(p,z,x)=>add(`AXIS2_PLACEMENT_3D('',${p},${direction(z)},${direction(x)})`);
 let app=add("APPLICATION_CONTEXT('core data for automotive mechanical design processes')");
 add(`APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,${app})`);
 let ctx=add(`PRODUCT_CONTEXT('',${app},'mechanical')`);
 let prod=add(`PRODUCT('${name}','${name}','',(${ctx}))`);
 let form=add(`PRODUCT_DEFINITION_FORMATION('','',${prod})`);
 let defctx=add(`PRODUCT_DEFINITION_CONTEXT('part definition',${app},'design')`);
 let def=add(`PRODUCT_DEFINITION('design','',${form},${defctx})`);
 let shape=add(`PRODUCT_DEFINITION_SHAPE('','',${def})`);
 let origin=axis(point([0,0,0]),[0,0,1],[1,0,0]);
 for(let faces of model.parts){
  let pts=new Map(),edges=new Map();
  const pt=p=>{let k=p.join();if(!pts.has(k)){let pos=point(p);pts.set(k,[pos,add(`VERTEX_POINT('',${pos})`)])}return pts.get(k)};
  const unit=(a,b)=>{let d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d);return d.map(v=>v/l)};
  function edge(a,b){
   let [p,v]=pt(a),[,j]=pt(b),key=v+':'+j,opp=j+':'+v,l=edges.get(opp),sense='.F.';
   if(!l){let d=direction(unit(a,b)),vec=add(`VECTOR('',${d},1.)`),line=add(`LINE('',${p},${vec})`);
    l=add(`EDGE_CURVE('',${v},${j},${line},.T.)`);edges.set(key,l);sense='.T.'
   }else edges.delete(opp);
   return add(`ORIENTED_EDGE('',*,*,${l},${sense})`)
  }
  const ids=faces.map(loops=>{
   let r=loops[0],a=r[0],b=r[1],z=a[2]===r[2][2]?[0,0,area(r)>0?1:-1]:normal(...r);
   let plane=add(`PLANE('',${axis(pt(a)[0],z,unit(a,b))})`);
   let bounds=loops.map((p,i)=>{
    let list=p.map((v,j)=>edge(v,p[(j+1)%p.length]));
    let loop=add(`EDGE_LOOP('',${arr(list)})`);
    return add(`FACE_${i?'':'OUTER_'}BOUND('',${loop},.T.)`)
   });
   return add(`ADVANCED_FACE('',${arr(bounds)},${plane},.T.)`)
  });
  if(edges.size)throw Error('Граница модели не замкнулась');
  let shell=add(`CLOSED_SHELL('',${arr(ids)})`);solidIDs.push(add(`MANIFOLD_SOLID_BREP('${name}',${shell})`))
 }
 let mm=add('(LENGTH_UNIT() NAMED_UNIT(*) SI_UNIT(.MILLI.,.METRE.))'),rad=add('(NAMED_UNIT(*) PLANE_ANGLE_UNIT() SI_UNIT($,.RADIAN.))'),sr=add('(NAMED_UNIT(*) SI_UNIT($,.STERADIAN.) SOLID_ANGLE_UNIT())');
 let eps=add(`UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(1.E-7),${mm},'distance_accuracy_value','')`);
 let space=add(`(GEOMETRIC_REPRESENTATION_CONTEXT(3) GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT((${eps})) GLOBAL_UNIT_ASSIGNED_CONTEXT((${mm},${rad},${sr})) REPRESENTATION_CONTEXT('Context','3D'))`);
 let ref=add(`ADVANCED_BREP_SHAPE_REPRESENTATION('',${arr([origin,...solidIDs])},${space})`);
 add(`SHAPE_DEFINITION_REPRESENTATION(${shape},${ref})`);
 return `ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('MEDSI Winter 2027 mm'),'2;1');
FILE_NAME('${name}.step','2026-12-16T00:00:00',('Studio'),('Design'),'MEDSI','BRep','');
FILE_SCHEMA(('AUTOMOTIVE_DESIGN'));
ENDSEC;
DATA;
${body.map((s,i)=>'#'+(i+1)+'='+s+';').join('\n')}
ENDSEC;
END-ISO-10303-21;
`
}
function laserFile(prof,format){
 const pts=prof.body.flat(),get=i=>pts.map(a=>a[i]);
 let x=Math.min(...get(0)),y=Math.max(...get(1)),w=Math.max(...get(0))-x,h=y-Math.min(...get(1));
 const pt=([a,b])=>[(a-x).toFixed(4),(b-y+h).toFixed(4)];
 let layers=[['ETCH',prof.face,'#172EAF',5],['CUT',prof.body,'#ff0000',1]];
 if(format==='svg')return svg(layers.map(([k,r,c])=>`<g id="${k}">${path(r.map(o=>'M'+o.map(p=>{let [a,b]=pt(p);return a+','+(h-b).toFixed(4)}).join(' ')+'Z').join(''),k==='ETCH'?c:'none',k==='ETCH'?'fill-rule="evenodd"':'stroke="red" stroke-width="0.05"')}</g>`).join(''),`-1 -1 ${w+2} ${h+2}`,'MEDSI mm',`width="${w+2}mm" height="${h+2}mm"`);
 let d=['0','SECTION','2','HEADER','9','$ACADVER','1','AC1015','9','$INSUNITS','70','4','0','ENDSEC','0','SECTION','2','ENTITIES'];
 for(let [k,r,c,col] of layers)for(let o of r){
  d.push(0,'LWPOLYLINE',100,'AcDbEntity',8,k,62,col,100,'AcDbPolyline',90,o.length,70,1);
  for(let p of o){let [a,b]=pt(p);d.push(10,a,20,b)}
 }
 return d.concat([0,'ENDSEC',0,'EOF','']).join('\r\n')
}


function heartTriangles(size,part){
 const k=[44/51,1,60/51][size],th=[17/22,1,27/22][size],n=108,N=shapePoles[0].length;
 const weights=Array.from({length:n},(_,i)=>{
  let u=i/(n-1)*(N-3),p=Math.min(N-4,Math.floor(u)),lo=j=>clamp(j,0,N-3);
  let q=[1,0,0,0];
  for(let d=1;d<=3;d++){let v=0;for(let j=0;j<d;j++){
   let a=lo(p+j+1)-u,b=u-lo(p+1-d+j),t=q[j]/(a+b);
   q[j]=v+a*t;v=b*t
  }q[d]=v}
  return q.map((v,j)=>[p+j,v])
 });
 let grids=[[],[]],front=part===1,h=size===1?(front?18:12):Math.round((front?18:12)*th+.6);
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  let [x,y,z,b]=shapePoles.map(P=>{
   let sum=0;
   for(let [a,u] of weights[i])for(let [l,v]of weights[j])sum+=P[a][l]*u*v;
   return sum/10000
  });
  x*=k;y*=k;z*=th;b*=th;
  if(!part){grids[0].push([x,y,z]);grids[1].push([x,y,b])}
  else grids[0].push([front?x:-x,y,front?h-z:h+b])
 }
 let tris=[];
 for(let g=0;g<(part?1:2);g++){
  let a=grids[g],r=(g===0&&part!==2);
  for(let i=0;i<n-1;i++)for(let j=0;j<n-1;j++){
   let l=i*n+j,v=a[l],w=a[l+1],y=a[l+n+1],z=a[l+n];
   if((i===0&&j===n-2)||(j===0&&i===n-2)){if(r)tris.push([v,w,z],[w,y,z]);else tris.push([v,z,w],[w,z,y])}
   else if(r)tris.push([v,w,y],[v,y,z]);else tris.push([v,y,w],[v,z,y])
  }
 }
 if(part){
  const out=orient([[-26*k,-33*k],[26*k,-33*k],[26*k,33*k],[-26*k,33*k]]);
  let loops=[out];
  for(let x of [-21,21])for(let y of [-28,28])loops.push(orient(Array.from({length:64},(_,j)=>[x*k+1.7*Math.cos(j*Math.PI/32),y*k+1.7*Math.sin(j*Math.PI/32)]),false));
  let rim=[],a=grids[0];
  for(let j=0;j<n-1;j++)rim.push(a[j]);
  for(let i=0;i<n-1;i++)rim.push(a[(i+1)*n-1]);
  for(let j=n-1;j>0;j--)rim.push(a[(n-1)*n+j]);
  for(let i=n-1;i>0;i--)rim.push(a[i*n]);
  tris.push(...facets(loops,0,false),...facets(loops.concat([orient(rim,false)]),h,true));
  for(let p of loops)for(let [a,b,c,d] of wall(p,0,h))tris.push([a,b,c],[a,c,d])
 }
 return tris
}
function zipFiles(files){
 let local=[],central=[],offset=0,total=0;
 for(let [name,source] of files){
  let data=typeof source==='string'?utf(source):new Uint8Array(source);
  let crc=-1;
  for(let x of data){crc^=x;for(let j=0;j<8;j++)crc=crc&1?0xedb88320^(crc>>>1):crc>>>1}
  let n=utf(name),h=new Uint8Array(30+n.length),v=new DataView(h.buffer);
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,2048,true);v.setUint16(12,23952,true);v.setUint32(14,~crc,true);
  v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,n.length,true);h.set(n,30);
  let c=new Uint8Array(46+n.length),w=new DataView(c.buffer);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);c.set(h.slice(4,30),6);w.setUint32(42,offset,true);c.set(n,46);
  offset+=h.length+data.length;total+=c.length;local.push(h,data);central.push(c)
 }
 let end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,total,true);e.setUint32(16,offset,true);
 return new Blob([...local,...central,end],{type:'application/zip'})
}
function saveFile(name,body,type='application/octet-stream'){
 let u=URL.createObjectURL(body instanceof Blob?body:new Blob([body],{type})),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)
}
const partNames=['heart','front','back'];
const heartBlobs={},heartCache={};
async function readHeart(name){
 if(heartCache[name])return heartCache[name];
 if(!heartBlobs[name])await new Promise((ok,bad)=>{
  let s=document.createElement('script');s.src='heart/'+name+'.js';s.onload=ok;s.onerror=bad;document.head.append(s)
 });
 let b=Uint8Array.from(atob(heartBlobs[name]),x=>x.charCodeAt(0));
 const buffer=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 return heartCache[name]=new Uint8Array(buffer)
}
function decodeMesh(data){
 const v=new DataView(data.buffer),n=v.getUint32(80,true),triangles=[];
 for(let i=0;i<n;i++){
  let j=96+i*50;
  triangles.push([0,12,24].map(a=>[0,4,8].map(b=>v.getFloat32(j+a+b,true))))
 }
 return triangles
}
async function heartFile(part,format,size=state.s.size,batch=false){
 let name=sizes[size][0]+'_'+partNames[part]+'.'+format;
 let bin=format==='step'||part===2?await readHeart(name):stl(heartTriangles(size,part));
 if(batch)return [name,bin];
 saveFile('MEDSI_'+name,bin)
}
async function loadHeartAct(key,arg){
 let s=copy(state.s),i=+arg;
 try{
  if(key==='heartFile'){let [j,fmt]=arg.split(':');await heartFile(+j,fmt,s.size)}
  if(key==='heartView'){
   let t=i===2?decodeMesh(await readHeart(sizes[s.size][0]+'_back.stl')):heartTriangles(s.size,i);
   previewModel(t,i?'#BDBFDA':s.color,['Сердце','Лицевая форма','Тыльная форма'][i],true,i)
  }
  if(key==='allHeart'){
   toast('Собираю обе формы и сердце…');
   let files=await Promise.all([0,1,2].flatMap(j=>['step','stl'].map(f=>heartFile(j,f,s.size,true))));
   files.push(['README.txt','МЕДСИ • '+sizes[s.size][0]+' мм.\nheart — позитив, front — лицевая половина, back — тыльная половина с основным входом Ø4,4 мм и семью воздушными каналами. Сборка по четырём отверстиям Ø3,4 мм. Печатать углублениями вверх.\nДо тиража проверить совместимость, герметичность, температуру, проходимость отверстий и выемку одной пробы.']);
   saveFile('MEDSI_Heart_'+sizes[s.size][0]+'.zip',zipFiles(files));
   toast('Сердце и обе половины в одном архиве')
  }
 }catch(e){console.error(e);toast('Не удалось прочитать модель. Откройте сайт в актуальном Chrome или Safari и повторите.')}
}
const fileLabel=(t,i)=>'MEDSI_'+(i+1)+'_'+pad((t.id/3|0)+1)+'_'+['Goat','Heart','College'][t.id%3];
let relief=.65,modelThickness=0;
function modelsDialog(){
 const d=state.d;
 dialog('Модели выбранного набора',`<div class="stack"><div class="grid3">${d.items.map((t,i)=>`<div class="card pad"><div class="figure" style="background:${d.tray};display:flex;justify-content:center;height:156px">${mini(t,false)}</div><h3 class="mt">${i+1} · ${roles[t.id%3]}</h3><p class="small">${series[t.id/3|0].title} · ${materials[t.mat][0]}</p><div class="pills mt">${['STL','STEP','DXF','SVG'].map((l,j)=>btn('model',l,i+':'+l.toLowerCase(),j<2?'pill on':'pill')).join('')}</div>${btn('model','Посмотреть в 3D',i+':3d','link mt','zoom')}</div>`).join('')}</div>
 <div class="fields"><label class="field">Толщина основы, мм<select id="zBase">${[0,2,2.5,3,3.5,4,5].map(v=>`<option value="${v}" ${v===modelThickness?'selected':''}>${v||'По материалу'}</option>`).join('')}</select></label><label class="field">Рельеф для 3D, мм<select id="zDepth">${[0,.4,.65,.85,1.2].map(v=>`<option value="${v}" ${v===relief?'selected':''}>${v||'Без рельефа'}</option>`).join('')}</select></label></div>
 <div id="modStatus" role="status" class="info">Для лазера — слои CUT и ETCH в миллиметрах. Для печати — сплошной STEP с плоскими гранями и STL с тем же профилем. Текст и знак переносятся с эскиза. Цвет, ленты и покупные кольца в 3D не входят.</div>
 <p class="small">Кривые игрушек аппроксимированы контурами. Рельеф одноуровневый, спинка плоская. В режиме «По материалу» основа 3 мм, у эпоксидки 4 мм. Для гладкой основы поставьте рельеф 0. Учитывайте минимальные детали, ширину реза и сделайте пробу. ${issues(d)}</p>
 <div class="buttons">${btn('model','Все модели · ZIP','all:zip','btn primary','download')}${btn('svg','Эскиз набора','','btn','download')}</div></div>`)
}
async function exportToy(arg){
 let [slot,kind]=arg.split(':'),d=copy(state.d);
 if(!isBrand(d)&&slot==='all'){$('modStatus').textContent='Сначала включите знак хотя бы на одной игрушке.';return}
 modelThickness=+$('zBase').value;relief=+$('zDepth').value;
 let panel=$('modStatus');panel.textContent='Строю контуры и проверяю тела…';
 let controls=[...$('pop').querySelectorAll('[data-do=model]')];controls.forEach(c=>c.disabled=true);
 try{
  let files=[],notes=['МЕДСИ • '+titleOf(d),'Размеры в мм. Сначала тестовая деталь. Рез без компенсации пропила. CUT — сквозной рез, ETCH — гравировка. Прямые сегменты аппроксимируют кривые.',''];
  for(let i of slot==='all'?[0,1,2]:[Number(slot)]){
   let t=d.items[i],p=await profiles(t),z=modelThickness||(t.mat==='epoxy'?4:3),name=fileLabel(t,i);
   let model=modelGeo(p,z,relief);
   let ml=volMesh(model.tris);
   if(kind==='3d'){previewModel(model.tris,t.base,roles[t.id%3],false,i);return}
   for(let f of kind==='zip'?['stl','step','svg','dxf']:[kind]){
    let data=f==='stl'?stl(model.tris):f==='step'?stepFile(model,name):laserFile(p,f);
    files.push([name+'.'+f,data])
   }
   panel.textContent='Готово · '+num(ml,2)+' мл · тел '+model.parts.length+'.';
   notes.push([name,materials[t.mat][0],t.base,t.ink,t.ribbon,t.top,t.bottom,'слой '+z+' + '+relief+' мм',num(ml,2)+' мл','тел '+model.parts.length].join(' / '))
  }
  if(kind==='zip'){
   files.push(['readme.txt',notes.join('\r\n')],['sketch.svg',board(d)],['insert.svg',packFile(d,true)],['sleeve.svg',packFile(d,false)]);
   if(isStand(d))files.push(...standFiles());
   saveFile('MEDSI_Models.zip',zipFiles(files));panel.textContent='Собран архив моделей, эскиз и шаблоны упаковки.'
  }else saveFile(...files[0])
 }catch(e){console.error(e);panel.textContent='Не удалось построить модель. Попробуйте выключить ажур или поставить рельеф 0.'}
 finally{controls.forEach(c=>c.disabled=false)}
}
function standFiles(){
 let rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],out=[];
 for(let i=0;i<2;i++){
  let body=[rect(0,0,180,32)];if(i)for(let x of [33,90,147])body.push(rect(x-26.25,14.4,52.5,3.2));
  let p={body,face:[]},m=modelGeo(p,3,0),name=i?'Stand_slots_x2':'Stand_base_x1';
  out.push([name+'.step',stepFile(m,name)],[name+'.stl',stl(m.tris)],[name+'.dxf',laserFile(p,'dxf')])
 }
 return out
}


// Local depth buffer keeps the turntable usable without WebGL or a CDN.
function turntable(canvas,triangles,color,heart=false,part=0){
 let w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d'),img=ctx.createImageData(w,h),pix=img.data;
 let depth=new Float32Array(w*h),rx=heart?-.15:-.37,ry=heart?.19:-.24,zoom=1,drag,raf;
 let all=triangles.flat(),corners=[Infinity,Infinity,Infinity],far=[-Infinity,-Infinity,-Infinity];
 for(let a of all)for(let i=0;i<3;i++){corners[i]=Math.min(a[i],corners[i]);far[i]=Math.max(a[i],far[i])}
 let center=corners.map((x,i)=>(x+far[i])/2),scale=.79*Math.min(w/(far[0]-corners[0]),h/(far[1]-corners[1]));
 let coords=new Float32Array(triangles.length*9),N=new Float32Array(triangles.length*3),rgb=[1,3,5].map(k=>parseInt(color.slice(k,k+2),16));
 for(let i=0;i<all.length;i++){for(let j=0;j<3;j++)coords[i*3+j]=all[i][j]-center[j]}
 for(let i=0;i<triangles.length;i++)N.set(normal(...triangles[i]),3*i);
 const draw=()=>{
  pix.fill(0);depth.fill(-1e6);
  let ax=Math.cos(rx),bx=Math.sin(rx),ay=Math.cos(ry),by=Math.sin(ry),r=scale*zoom;
  let m=[ay,0,by,bx*by,ax,-bx*ay,-ax*by,bx,ax*ay],p=new Float64Array(9);
  for(let i=0;i<triangles.length;i++){
   let s=9*i,j=3*i;
   let nx=m[0]*N[j]+m[2]*N[j+2],ny=m[3]*N[j]+m[4]*N[j+1]+m[5]*N[j+2],nz=m[6]*N[j]+m[7]*N[j+1]+m[8]*N[j+2];
   if(nz<=0)continue;
   for(let k=0;k<9;k+=3){
    let a=coords[s+k],b=coords[s+k+1],c=coords[s+k+2];
    p[k]=w/2+r*(m[0]*a+m[2]*c);p[k+1]=h/2-r*(m[3]*a+m[4]*b+m[5]*c);p[k+2]=m[6]*a+m[7]*b+m[8]*c;
   }
   let x=p[0],y=p[1],z=p[2],u=p[3]-x,v=p[4]-y,l=p[6]-x,f=p[7]-y,det=u*f-v*l;
   if(Math.abs(det)<1e-8)continue;
   let left=Math.max(0,Math.ceil(Math.min(x,p[3],p[6]))),right=Math.min(w-1,Math.floor(Math.max(x,p[3],p[6]))),top=Math.max(0,Math.ceil(Math.min(y,p[4],p[7]))),bottom=Math.min(h-1,Math.floor(Math.max(y,p[4],p[7])));
   let shade=.48+.6*Math.max(0,-.47*nx+.59*ny+.65*nz),glow=41*Math.pow(Math.max(0,-.27*nx+.33*ny+.90*nz),14);
   let red=rgb[0]*shade+glow,green=rgb[1]*shade+glow,blue=rgb[2]*shade+glow;
   for(let yy=top;yy<=bottom;yy++)for(let xx=left;xx<=right;xx++){
    let k=((xx-x)*f-(yy-y)*l)/det;if(k< -1e-6)continue;
    let q=((yy-y)*u-(xx-x)*v)/det;if(q< -1e-6||q+k>1.000001)continue;
    let zz=z+k*(p[5]-z)+q*(p[8]-z),a=yy*w+xx;if(zz<depth[a])continue;
    depth[a]=zz;let t=a*4;pix[t]=red;pix[t+1]=green;pix[t+2]=blue;pix[t+3]=255
   }
  }
  ctx.putImageData(img,0,0)
 };
 const schedule=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)};
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,rx,ry]};
 canvas.onpointermove=e=>{if(!drag)return;ry=drag[3]+(e.clientX-drag[0])*.012;rx=drag[2]+(e.clientY-drag[1])*.012;schedule()};
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
 canvas.onwheel=e=>{if(!canvas.closest('dialog'))return;e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0012),.6,2.7);schedule()};
 canvas.ondblclick=()=>{rx=ry=0;zoom=1;schedule()};
 draw()
}
function previewModel(tris,color,title,heart=false,idx=0){
 let v=volMesh(tris);
 dialog(title+' · '+num(v,2)+' мл',`<div class="figure"><canvas style="width:100%;height:auto;display:block;cursor:grab;touch-action:none;max-height:58vh;object-fit:contain" width="920" height="700" id="view3d"></canvas></div><p class="small mt">Вращайте модель пальцем или мышью. Двойной щелчок вернёт вид спереди. Масштаб меняется колесом мыши.</p><div class="buttons space">${heart?btn('close','Назад'):btn('models','К файлам','','btn primary','left')}${!heart?btn('setVol','В смету · '+num(v,2)+' мл',idx+':'+v.toFixed(2),'btn','check'):''}</div>`,true);
 turntable($('view3d'),tris,color,heart,idx)
}

