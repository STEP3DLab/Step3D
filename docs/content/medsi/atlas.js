'use strict';
const hasPortrait=(n,r)=>n===7||r<2&&[8,10,12,13,14,15,16,19].includes(n)||r===1&&[11,18].includes(n);
const cutLetters=t=>t.id%3===2&&[0,13,19].includes(t.id/3|0)&&t.cut&&t.top==='КОЛЛЕДЖ'&&t.bottom==='МЕДСИ';
const colorLogo=t=>t.logo&&t.logoMode!=='mono';
const paintLogo=t=>t.logoMode==='mono'?t.ink:t.logoMode==='white'?'#FFFFFF':t.logoMode==='blue'?'#4C4BFF':'brand';
const colorPrint=t=>t.decor!=='plain'&&t.decor!=='laser'&&[5,7,9,12,17,18].includes(t.id/3|0);
const structure=(n,r)=>r===2&&[10,12,13,14,15,16].includes(n);
const cutHanger=(n,r)=>n===6||r===2&&[10,12,13,16].includes(n);
const facetToy=(n,r)=>[13,15].includes(n)&&r<2;
const useRound=t=>hasPortrait(t.id/3|0,t.id%3)&&!facetToy(t.id/3|0,t.id%3);
const starPath=(R,small,points=4)=>'M'+Array.from({length:2*points},(_,i)=>[Math.sin(i*Math.PI/points)*(i%2?small:R),-Math.cos(i*Math.PI/points)*(i%2?small:R)].join(',')).join(' ')+'Z';
function geometry(t){
 const n=t.id/3|0,r=t.id%3;
 let g={...baseGeometry(t),bridge:'',drill:'',mount:null,inner:''};
 if(hasPortrait(n,r)){
  let q=porcelain[r];
  Object.assign(g,{shape:q.d+orb(...q.eye,q.r),flip:false,eye:q.eye,offset:r===0?-5:r===1?-.7:0})
 }
 if(r===2&&![2,7,9].includes(n))g.shape=A.disc;
 if(n===11&&r===2){
  g.shape+=orb(0,0,19.65);g.bridge=stroke('M-20 1H-14L-12 -2L-9 4L-6 1H20',t.base,1.52)+fir(0,4.1,1.15,t.base);
  if(t.logo)g.mount=[0,10,13.5]
 }
 if(cutLetters(t)){
  g.open=true;
  if(n===0){
   // Same continuous contour as the production medallion, at the studio's nominal 58 mm.
   g.shape=batchLoops(bpLibrary[2][0][2].body.map(loop=>loop.map(([x,y])=>[x/.9,y/.9])));
   g.flip=false
  }else g.shape=A.disc+orb(0,0,25.34)+orb(0,0,17.4)
 }
 if(structure(n,r)){
  let radius=n===13?(g.open?15.5:16):n===12?15:n===15?19:17.6;
  g.shape+=orb(0,0,radius);
  if([14,15].includes(n))g.bridge=path(starPath(radius+1.6,n===15?8.9:5.6,n===15?8:4),t.base);
 }
 if(cutHanger(n,r)){
  const p=n===6,z=n===12?10:n===13?9.75:p?(r===1?11.1:r===0?19.9:20):11.8;
  const y=p?26.62:n===13?15.7:n===12?15.55:17.6,x=p&&r===0?1:0;
  let b=p?(r===0?move(path(A.goat,t.base,'fill-rule="evenodd"'),0,0,.91):r===1?move(path(heartD,t.base),0,2):circ(21,t.base)):n===12?path(starPath(11.6,3.1),t.base):circ(n===13?10.6:12.2,t.base);
  if(p)g.shape=A.disc+orb(0,0,26);
  g.bridge=b+circ(2.6,t.base,x,-z)+circ(p?2.35:2.12,t.base,x,-y);
  g.drill=circ(1.12,'#000',x,-z)+circ(.97,'#000',x,-y);
  g.inner=stroke('M'+x+' '+(-z)+'V'+(-y),t.ribbon,.65);
  if(p&&r===0&&t.logo)g.mount=[-2,1,12.8];
  if(n===12&&t.logo)g.mount=[0,0,9.7]
 }
 if((n===0&&r===1||[0,11].includes(n)&&r===0)&&t.logo)g.mount=[0,10,15.2];
 if([14,15].includes(n)&&r===2&&t.logo)g.mount=[0,0,12];
 if(g.mount){
  let [x,y,w]=g.mount;
  const W=w*1.21+3,H=w*.61*1.21+2.2;
  if([0,11].includes(n)){
   let X=n===11&&r===2?18.6:25.8;
   g.bridge+=stroke('M'+(-X)+' '+y+'H'+X,t.base,1.75)
  }
  g.bridge+=rect(x-W/2,y-H/2,W,H,t.base,2)
 }
 return g
}
function offsetArt(t,g){
 let n=t.id/3|0,r=t.id%3;
 if(g.mount)return g.mount;
 if(r===2){
  if(n===2)return [0,.2,14.9];
  if(n===6)return [0,0,15.5];
  if(n===9)return [0,1,17.3];
  if([10,13,16].includes(n))return [0,0,13];
  if(n===0&&g.open)return [0,0,17.2/.9];
  if(n===7)return [0,0,20.6];
  return [0,0,20.6]
 }
 if(hasPortrait(n,r))return r?[0,-3,n===13||n===15?16:20]:[-4.06,22.6,n===13||n===15?10:15];
 return [0,0,r===1?16:14.2]
}
function sprig(c,k){
 let a=stroke('M-11 0Q-3 .7 11 -2',c,.77);
 for(let i=0;i<6;i++){let x=i*3.25-10,y=.33-(i*i)*.048;
  a+=stroke('M'+x+' '+y+'l3.5 -4.5 M'+(x+.15)+' '+y+'l4.4 3.1',c,.6)}
 return move(a,0,0,k)
}
function illustration(t,g){
 const ink=t.ink,b=t.base,n=t.id/3|0,r=t.id%3,laser=t.decor==='laser',plain=t.decor==='plain';
 let s='',edge='';
 const fir2=(x,y,k)=>move(path('M0 -12L-2.85 -6.5L-1.5 -6.5L-4.1 -3.1L-2.2 -3.1L-5 .1L-.65 .1V1.45H.65V.1H5L2.2 -3.1L4.1 -3.1L1.5 -6.5H2.85Z',ink),x,y,k);
 function mountains(j){
  let c=laser?ink:mix(b,ink,.54),f=laser?ink:mix(b,ink,.78),fg=laser?ink:'#C09142';
  let ridge=stroke('M-13 -1.35L-8 -3.2L-5 -2.65L-.9 -6L5 -2.55L8.2 -3.6L13.5 -1',c,.65);
  let woods=fir2(-9,5.4,.89)+fir2(-4.65,6,.58)+fir2(-1.5,7.05,.4);
  let banks=stroke('M-12 7.5Q-6 7.3 -1 8.7T9 9.8',f,.93)+stroke('M1 5.6Q7.6 3.3 13 4.1',c,.6);
  if(!laser)ridge=path('M-13 -1.2L-8 -3.2L-5 -2.6L-.9 -6.1L5 -2.55L8.2 -3.6L13.5 -1L6.8 -.7L-.8 -4.6L-6 -.75Z',c)+stroke('M-13 -.1L-8 -.8L-4 .6L3 -1L9 .5L13.2 0',mix(b,ink,.3),.64);
  let a=ridge+banks+woods+star(4.2,-8.35,1.72,fg);
  if(j===1)return group('translate(0 8.3) scale(-1.35 1.31)',a);
  if(j===2)return move(stroke('M-11 8L-6 6.1L-3 7.15L2 5L8.6 7.3L11 6.6',c,.64)+fir2(-7,10,.37)+fir2(-4,10.7,.26)+stroke('M-3 11.3Q2 9 8 10',f,.74),0,.86,1);
  return move(a,-4.06,24.05,1)
 }
 if(r===2){
  if(g.open){
   if(n===0)edge=ring(13/.9,ink,.37/.9);
   else{
    s=lettering(t.top,true,b,t.typeScale,true)+lettering(t.bottom,false,b,t.typeScale,true);
    if(n!==13)edge=ring(16.35,ink,.45)
   }
  }else if(structure(n,r)||n===11){
   s=lettering(t.top,true,ink,t.typeScale)+lettering(t.bottom,false,ink,t.typeScale);
   if(n===11||n===15)s=move(lettering(t.top,true,ink,68)+lettering(t.bottom,false,ink,68),0,0,1.105);
   if(n===12)s+=group('translate(-21.6 0) rotate(-82)',sprig(ink,.72))+group('translate(21.6 0) rotate(98)',sprig(ink,.72));
  }else{
   ({s,edge}=baseIllustration({...t,logo:false},g));
   if(n===7){s=lettering(t.top,true,ink,t.typeScale)+lettering(t.bottom,false,ink,t.typeScale)+ring(15.75,ink,.52);edge=ring(26.9,ink,.54);if(!plain&&t.size<=108)s+=mountains(2)}
   if(n===17)s+=stroke('M-28 1H-16M16 1H28',ink,.62)
  }
 }else if(n===7){if(!plain)s=mountains(r)}
 else if([8,10,16,19].includes(n)){
  if(!plain&&((n===10||n===19)&&r===0||n===16&&r===1)){
   let a=r===0?-4:0,v=r===0?24:6,clr=laser?ink:'#C49945';
   s=array(11,i=>{let x=(i-5)*2.16;return move(path('M-1 -.35L.1 -1L1 .28L-.34 1Z',clr),a+x,v+11.5-.039*x*x+(i%2)*1.1,.43+i%3*.17)})
  }
 }
 else if(n===6)s='';
 else if(n===12){
  let branch=sprig(ink,1.04);
  s=r===0?group('translate(-4.1 24) rotate(-37)',branch)+group('translate(7 -6.4) rotate(-62)',sprig(ink,.59)):group('translate(-13.6 6) rotate(41)',branch)+group('translate(13.6 6) rotate(139)',branch)+star(0,16.8,2,ink)
 }
 else if([14,13,15].includes(n))s='';
 else if(n===17){
  s=star(-13,-18,2.3,ink)+(r===0?
    stroke('M-29 1H-14Q-6 2 3 -9Q7 -15 12 -10L17 -7L14 -5L11 -6Q9 3 0 6L-9 8L-18 16L-20 15L-12 5L-14 1M7 -11Q1 -23 -10 -13Q-2 -25 12 -12M9 0L16 -1L14 5L11 5L12 2L7 3M15 1H29',ink,.72):
    stroke('M-29 1H-21L-19 -2L-17 5L-14 -4L-12 1H-7M7 1H12L14 -2L16 3L18 1H29M-3 -14C-13 -16 -16 -6 -9 0L0 8L9 0C16 -6 13 -16 3 -14M0 8V11',ink,.85)+ring(2.8,ink,.8,0,14)+circ(1.1,ink,-3,-14)+circ(1.1,ink,3,-14)+circ(1.15,ink,0,14))
 }
 else if(n===18){
  s=r?stroke('M-23 9Q-18 2 -9 4T18 -6',ink,.86)+star(9,-5.2,4.3,ink)+star(-10,7.2,1.7,ink):group('scale(.89 .89)',path(A.goat,'none','stroke="'+ink+'" stroke-width=".62"'))+star(-16,-13,2.4,ink)+ring(26.5,ink,.55);
  if(r===0)s+=stroke('M-22 13Q-3 1 9 17',ink,.58)
 }
 else if(n===20)s=ring(24.2,ink,1.2)+(r?stroke(heartD,ink,1.15)+move(veins(ink),0,1,.91):move(path(A.goat,ink,'fill-rule="evenodd"'),0,0,.9));
 else if(n===21)s=path(r?A.cameoH:A.cameoG,ink,'transform="scale(1 -1)" fill-rule="evenodd"')+ring(27.1,ink,1.2);
 else if(n===9){
  s=r?stroke(heartD,ink,.91)+star(0,-2,5,ink)+group('translate(-11 12) rotate(43)',sprig(ink,.94))+group('translate(11 12) rotate(135)',sprig(ink,.94))+snow(ink):move(path(A.goat,ink,'fill-rule="evenodd"'),0,-3,.84)+snow(ink)+fir2(-16,21,.73)+fir2(12,20,.64)+stroke('M-21 23Q-14 17 -6 22T22 17',ink,1.04);
  edge=stroke('M-23 -26H23V29H-23Z',ink,.61)
 }
 else if(n===5){
  s=(r?move(path(heartD,ink),0,-5,.6):move(path(A.goat,ink,'fill-rule="evenodd"'),-2,-4,.82)+circ(3,t.ribbon,15,-17))+
  stroke('M-24 10L-14 8L-7 12L3 7L10 10L22 6',mix(ink,b,.25),.9)+stroke('M-21 14Q-9 10 -2 15T19 15',ink,1.33)+fir2(14,12,.63)+fir2(19,11,.47)+ring(27.2,ink,.53)
 }
 else ({s,edge}=baseIllustration({...t,logo:false},g));
 if(plain&&r!==2)s=edge='';
 if(r===2&&n===18)s+=path('M-9 -8Q-2 -15 5 -11Q-6 -9 -9 0Z',ink);
 if(n===6&&r===2)s=move(lettering(t.top,true,ink,t.typeScale)+lettering(t.bottom,false,ink,t.typeScale)+ring(15.38,ink,.58),0,0,.756);
 if(!t.logo)return {s,edge,mount:''};
 const [x,y,w]=offsetArt(t,g),ww=w*t.size/100;
 const halo=paintLogo(t)==='brand'&&(lum(t.base)<.49||t.glass);
 const back=halo?group('translate('+x+' '+y+') scale('+(ww/550.64)+') translate(-592.852 -500)',path(A.brand,'white','stroke="white" stroke-linejoin="round" stroke-width="'+(1.1*550.64/ww)+'"')):'';
 if((s||edge)&&!g.open&&r!==2){
  const id=uid(),mask='M-35 -44H35V44H-35Z M'+(x-ww/2-.7)+' '+(y-ww*.305-.64)+'h'+(ww+1.4)+'v'+(ww*.61+1.28)+'h-'+(ww+1.4)+'Z';
  s='<defs><clipPath id="'+id+'">'+path(mask,'black','clip-rule="evenodd"')+'</clipPath></defs><g clip-path="url(#'+id+')">'+s+edge+'</g>';edge=''
 }
 return {s,edge,mount:back+logo(paintLogo(t),ww,x,y)}
}

function jewel(t){
 const n=t.id/3|0,r=t.id%3;
 if(!facetToy(n,r)&&!(n===15&&r===2))return [];
 function cut(x,y,pts,z,f,angle=0){
  const v=pts.map(([a,b])=>[x+a,y+b]),c=Math.cos(angle),s=Math.sin(angle),u=pts.map(([a,b])=>[x+f*(a*c-b*s),y+f*(a*s+b*c)]);
  return {v,u,z}
 }
 function rays(N,R,v=R){return Array.from({length:N},(_,i)=>[Math.sin(i*2*Math.PI/N)*(i%2?v:R),-Math.cos(i*2*Math.PI/N)*(i%2?v:R)])}
 if(r===2)return [cut(0,0,rays(16,16.3,7.3),2.65,.18)];
 if(r===1)return [cut(0,-3,[[0,-12.5],[6,-17.8],[13,-20.5],[19,-19.8],[24,-14.6],[26,-7],[24,0],[19,8],[10,18],[0,26],[-10,18],[-19,8],[-24,0],[-26,-7],[-24,-14.6],[-19,-19.8],[-13,-20.5],[-6,-17.8]],2.6,.56)];
 return [cut(-4.05,24.05,rays(n===15?16:12,15.65,n===15?7.3:15.65),2.37,n===15?.2:.52,n===15?0:.16),
 cut(-3,-15,[[-14,4],[-10,-3],[-4,-6.5],[3,-6],[11,-6.5],[15,-8.7],[12,-1.6],[6,3],[-1,3.9],[-8,6.9]],1.65,.45)]
}
function jewelArt(t){
 return jewel(t).map(({v,u})=>v.map((a,i)=>{
  let j=(i+1)%v.length;
  let tri=(p,k)=>path('M'+p.join(' ')+'Z',mix(t.base,k>0?'#FFFFFF':'#2A2351',Math.abs(k)));
  return tri([a,v[j],u[i]],.26*Math.cos(i*2.1+.6))+tri([u[j],u[i],v[j]],.32*Math.cos(i*1.4-.4))
 }).join('')).join('')
}
function printMark(d){
 if(d.pack===3)return '';
 let c=d.colorBox==='mono'?d.sleeve:'brand';
 if(d.pack===4)return logo(c,74,100,50,true);
 let pulse='M90 50H98L100 47L102 53L105 40L108 59L110 50H120C112 44 118 39 122 43C126 39 132 44 124 50L122 52L120 50M124 50H137L139 47L141 53L144 41L147 58L149 50H174';
 if(c==='brand'){
  let id=uid();return logo(c,64,58,50,true)+'<defs>'+grad(id,[['#797CAE'],['#08A6A6']], 'x2="1" y2="0"')+'</defs>'+stroke(pulse,url(id),.8)
 }
 return logo(c,64,58,50,true)+stroke(pulse,c,.8)
}
const mmPage=(str,w,h,title='МЕДСИ')=>svg(str,'0 0 '+w+' '+h,title,'width="'+w+'mm" height="'+h+'mm"');
function lidFile(d){return mmPage(printMark({...d,pack:d.pack===5?5:4}),200,100,'Крышка МЕДСИ 200 × 100 мм')}
function lidMaster(d){
 const cut='M0 0H200V100H0Z';
 let ink=printMark({...d,pack:d.pack===5?5:4,colorBox:'mono',sleeve:'#000000'});
 return mmPage(group('translate(200 0) scale(-1 1)',ink),200,100,'Зеркальное клише, чёрная печать')
}
function inkSVG(t,pure=false){
 let g=geometry(t),id=uid(),{s,edge,mount}=illustration(t,g);
 let base=path(g.shape,'#222','clip-rule="evenodd" '+(g.flip?'transform="scale(1 -1)"':''))+g.bridge;
 let cut='<defs><clipPath id="'+id+'">'+base+'</clipPath></defs>';
 return cut+'<g clip-path="url(#'+id+')">'+(g.open?'':s)+edge+mount+'</g>'
}
function stencilFile(t){
 return mmPage(group('translate(36 45)',inkSVG(t)),72,90,'Лицо, 72 × 90 мм')
}
function printSheet(d,jig=false){
 const positions=[38,100,162];
 return mmPage(d.items.map((t,i)=>{
  let g=geometry(t);
  const content=jig?path(g.shape,'none','stroke="red" stroke-width=".06" fill-rule="evenodd" '+(g.flip?'transform="scale(1 -1)"':'')):inkSVG(t);
  return move(content,positions[i],50)
 }).join(''),200,100,'Нанесение 1:1')
}

