'use strict';
let serial=0;
const uid=()=>'v'+(++serial)+'_', url=id=>'url(#'+id+')';
function mix(a,b,t){return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')}
function lum(col){return [1,3,5].map(i=>parseInt(col.slice(i,i+2),16)/255).reduce((a,c,i)=>a+[.2126,.7152,.0722][i]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4),0)}
function contrast(a,b){let x=lum(a)+.05,y=lum(b)+.05;return Math.max(x,y)/Math.min(x,y)}
const path=(d,c,att='')=>`<path d="${d}" fill="${c}" ${att}/>`;
const group=(transform,s,attr='')=>`<g transform="${transform}" ${attr}>${s}</g>`;
const move=(s,x=0,y=0,k=1)=>group(`translate(${x} ${y}) scale(${k})`,s);
const stroke=(d,c,w=.5)=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
const circ=(r,c='currentColor',x=0,y=0)=>`<circle r="${r}" cx="${x}" cy="${y}" fill="${c}"/>`;
const ring=(r,c,w=.5,x=0,y=0)=>`<circle r="${r}" cx="${x}" cy="${y}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
const array=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const orb=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 1 ${r*2} 0a${r} ${r} 0 1 1 ${-r*2} 0Z`;
// The compact Cyrillic lockup follows the business-card sample. The five-node symbol is the college PDF outline.
const labelRu='КОЛЛЕДЖ', nameRu='МЕДСИ';
const wordRU=[
 'M0 100V0H44L75 67L106 0H150V100H121V33L90 100H60L29 33V100Z',
 'M162 0H260V23H191V38H253V60H191V77H261V100H162Z',
 'M267 77H278Q290 57 290 20V0H387V77H400V122H373V100H294V122H267ZM309 77H358V23H319Q318 57 309 77Z',
 'M530 64Q524 103 468 103Q405 103 405 50Q405 -3 468 -3Q524 -3 530 36H497Q493 21 468 21Q437 21 437 50Q437 79 468 79Q493 79 497 64Z',
 'M540 0H570V64L627 0H659V100H629V36L572 100H540Z'
].join('');
function logo(c='#4C4BFF',w=24,x=0,y=0,full=false){
 const id=uid(),color=c==='brand',wide=full?1365:550.64;
 const linear=(suffix,axes,html)=>'<linearGradient gradientUnits="userSpaceOnUse" id="'+id+suffix+'" '+axes+'>'+html+'</linearGradient>';
 const fill=(a,k)=>'<stop offset="'+a+'" stop-color="'+k+'"/>';
 const ramp=fill(0,'#8FEFEA')+fill(.107,'#5FD4D1')+fill(.211,'#35BBBC')+fill(.32,'#15ABAD')+fill(.421354,'#08A6A6')+fill(1,'#7A80FB');
 const cardRamp=fill(0,'#9DDDD9')+fill(.22,'#50BCBD')+fill(.48,'#229C9E')+fill(1,'#797CA9');
 const defs=color?'<defs>'+linear('m',full?'x1="310" y1="560" x2="910" y2="345"':'x1="636.9287" y1="633.5077" x2="505.7608" y2="352.2172"',full?cardRamp.slice(0,cardRamp.lastIndexOf('<stop'))+fill(1,'#139D9F'):ramp)+linear('n','x1="0" y1="0" x2="659" y2="0"',fill(0,'#209E9F')+fill(.4,'#418F9E')+fill(1,'#797CAE'))+'</defs>':'';
 let mark=path(A.brand,color?url(id+'m'):c,'fill-rule="evenodd"');
 if(full){
  let top='',dx=0;
  for(let key of labelRu){let [a,d]=GL[key];top+=group('translate('+(dx+a/2)+' 0)',path(d,color?'#338F99':c,'stroke="'+(color?'#338F99':c)+'" stroke-width="5"'));dx+=a+18}
  mark+=group('translate(928 410) scale(.68 .596)',top)+group('translate(928 466) scale(1.144 1.163)',path(wordRU,color?url(id+'n'):c,'fill-rule="evenodd"'));
 }
 return defs+group('translate('+x+' '+y+') scale('+(w/wide)+') translate('+(full?-1000:-592.852)+' -500)',mark,'aria-label="'+(full?labelRu+' '+nameRu:'Знак МЕДСИ')+'" data-mark="medsi"')
}
const svg=(s,box,label='',attr='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" role="img" aria-label="${esc(label)}" ${attr}>${s}</svg>`;
function lettering(raw,isTop,c,ratio=100,open=false){
 let str=raw.trim().toUpperCase(),words=Array.from(str).map(k=>GL[k]||[48,'']);
 if(!words.length)return '';
 // Equal exterior angles around the vertical axis using actual outlines, including wide Ж and Д.
 let R=21.35,N=words.length,gap=N>8?14:19,span=words.reduce((a,b)=>a+b[0],0)+gap*(N-1);
 let h=Math.min(6.75*ratio/100,46*100/span),w=h;
 if(open){w=Math.min(8.8,50*100/span);h=9.15}
 const extra=Math.min(N<7?1.78:1,Math.max(0,(46-span*w/100)/Math.max(1,N-1)));
 let total=span*w/100+extra*(N-1),cur=-total/2,sign=isTop?1:-1;
 return words.map(([a,d])=>{
  let width=a*w/100,x=cur+width/2;cur+=width+gap*w/100+extra;
  let theta=sign*x/R*180/Math.PI;
  if(!d)return '';
  return group(`rotate(${theta.toFixed(3)}) translate(0 ${-sign*R}) scale(${w/100} ${h/100})`,path(d,c,open?'stroke="'+c+'" stroke-width="2"':''));
 }).join('');
}
function stamp(t,ink,sz=1,dx=0,dy=0,open=false){
 let s=lettering(t.top,true,ink,t.typeScale,open)+lettering(t.bottom,false,ink,t.typeScale,open);
 if(!open)s+=ring(15.38,ink,.54);
 if(!open&&t.top.length<10&&t.bottom.length<10)s+=star(-21.25,0,2.1,ink)+star(21.25,0,2.1,ink);
 
 return move(s,dx,dy,sz)
}
const star=(x,y,k,c)=>move(path('M0 -1Q.075 -.12 .34 -.105L.85 0Q.1 .09 .08 .42L0 1Q-.09 .1 -.33 .105L-.85 0Q-.08 -.08 0 -1Z',c),x,y,k);
const fir=(x,y,k,c)=>move(path('M0 -14Q-.5 -10 -3 -7L-1.45 -7L-4 -4.6L-2.25 -4.7L-5 -.8L-.6 -1.4V0H.6V-1.4L5 -.8L2.25 -4.7L4 -4.6L1.45 -7L3 -7Q.5 -10 0 -14',c),x,y,k);
const heartD='M0 -10C-8 -21 -20 -16 -19 -5C-18 4 -5 13 0 18C5 13 18 4 19 -5C20 -16 8 -21 0 -10Z';
const hill=(c,y=0)=>move(path('M-32 13Q-21 8 -8 16T16 15L35 9V37H-32Z',c),0,y);
const snow=(c)=>star(-14,-14,2,c)+star(12,-18,1.8,c)+star(19,-9,1.2,c)+star(-19,-4,1.2,c);
const veins=(c)=>stroke('M-24 0H-14L-11 -3L-7 3L-2 -10L3 10L7 -2L10 1L13 0H24',c,1.28);
function stampPath(){
 let d='M-27 -33';
 for(let i=0;i<9;i++)d+='h1.4a1.6 1.6 0 0 0 3.2 0h1.4';
 for(let i=0;i<11;i++)d+='v1.4a1.6 1.6 0 0 0 0 3.2v1.4';
 for(let i=0;i<9;i++)d+='h-1.4a1.6 1.6 0 0 0 -3.2 0h-1.4';
 for(let i=0;i<11;i++)d+='v-1.4a1.6 1.6 0 0 0 0 -3.2v-1.4';
 return d+'Z'+orb(0,-29.2,1.5)
}
const stampD=stampPath();
function baseGeometry(t){
 let n=t.id/3|0,r=t.id%3,shape=A.disc,flip=true,eye=[0,-30.34],offset=0,inner='',extra='';
 const open=t.cut&&n===0&&r===2&&t.top==='КОЛЛЕДЖ'&&t.bottom==='МЕДСИ';
 if((n===0||n===11)&&r===0)shape=A.woodG;
 if(n===0&&r===1)shape=A.woodH;
 if(n===2) {shape=A.arch;eye=[0,-37.42]}
 if(n===9){shape=stampD;flip=false;eye=[0,-29.2]}
 if([7,8,10].includes(n)&&r===0){shape=A.ball;flip=false;eye=[-3,-27.7];offset=7.3}
 if([7,8,10,11].includes(n)&&r===1){shape=A.heart;flip=false;eye=[0,-22.55];offset=-2.6}
 if(n===6||n===10&&r===2){
  shape+=orb(0,0,n===6?26:16);
  let b=n===10?circ(12.2,t.base):r===0?path(A.goat,t.base):r===1?path(heartD,t.base):circ(21,t.base);
  let h=n===10?12:r===0?22:r===1?15.7:21;
  let y=n===10?-16:-26;
  if(r===1&&n===6){b=move(b,0,2);h=9.5}
  inner=b+stroke('M0 '+y+'V'+(-h),t.ribbon,.82)+ring(1.4,t.ink,.53,0,-h);
  if(n===6&&r===0)inner+=ring(1.7,t.ink,.64,1,-20)
 }
 if(open)shape+=orb(0,0,25.34)+orb(0,0,17.4);
 return {shape,flip,eye,offset,inner,extra,open}
}
function baseIllustration(t,geometry){
 const n=t.id/3|0,r=t.id%3,c=t.ink,b=t.base,g=geometry,neg=d=>group('scale(1 -1)',path(d,c,'fill-rule="evenodd"'));
 let s='',edge='',mount='';
 const goat=path(A.goat,c,'fill-rule="evenodd"'),h=path(heartD,c);
 if(r===2){
  if(n===2)s=stroke('M-24 32H24V-10A24 24 0 0 0 -24 -10Z',c,1.2)+snow(c)+hill(c,13)+fir(18,28,.78,c)+fir(-18,28,.93,c)+stamp(t,c,.731,0,.2);
  else if(n===6)s=stamp(t,c,.756);
  else if(n===9)s=stamp(t,c,.84,0,1);
  else if(n===10)s=lettering(t.top,true,c,t.typeScale)+lettering(t.bottom,false,c,t.typeScale)+(t.logo?logo(c,16*t.size/100):star(0,0,9,c))+ring(11,c,.4);
  else if(g.open){s=stamp(t,b,1,0,0,true);edge=ring(16.3,c,.43)}
  else s=stamp(t,c);
  if(![2,6,9,10].includes(n)&&!g.open)edge+=ring(27.25,c,n===3?1.3:.48);
  if(n===1)edge+=ring(26.58,c,.22);
 }else if(n===0||n===11&&r===0){
  s=r===0?neg(A.woodI):ring(27.62,c,.28);
 }else if(n===1)s=neg(r?A.skyH:A.skyG);
 else if(n===2)s=neg(r?A.archH:A.archG)+path('M-24.4 25Q-9 28 0 26T24.4 24V33H-24.4Z',c);
 else if(n===3)s=neg(r?A.cameoH:A.cameoG);
 else if(n===4){
  let flakes=array(68,i=>{let a=i*2.4,l=19+8*((i*7)%23)/23;return circ(i%4?.17:.4,c,Math.sin(a)*l,Math.cos(a)*l)});
  s=(r?stroke(heartD,c,1.05)+star(0,-4,3,c):move(goat,-2,-4,.77))+flakes+fir(0,23,.87,c)+fir(-9,22,.55,c)+fir(15,20,.7,c)+ring(27.5,c,.46)
 }else if(n===5){
  s=(r?move(h,0,-4,.73):move(goat,-2,-3,.88)+circ(3.6,t.ribbon,15,-17))+snow(c);
  s+=hill(mix(b,c,.51),-2)+array(10,i=>fir(i*6-27,17+Math.sin(i)*3,.35+(i%4)*.12,mix(b,c,.55)))+hill(c,5)+hill(mix(b,c,.79),9)
 }else if(n===6){s=r?move(star(0,0,6,c),0,2):circ(.67,c,13,-9)}
 else if(n===7){
  s=hill(mix(b,c,.3),-3)+fir(-8,18,.84,c)+fir(6,17,.64,c)+fir(12,17,.88,c)+hill(mix(b,c,.67),3)+hill(b,6)+star(-9,6,1.55,t.ribbon);
  if(r===0)s+=circ(.67,c,16.8,-29)
 }else if(n===8||n===10&&r===0){
  s=array(23,i=>{let a=4.4*i,u=1+(i%4)*.15;return group('translate('+((r?0:-5)+Math.sin(a)*(3+i%10))+' '+(18+Math.cos(a)*5)+') rotate('+i*53+')',path('M-0.45 -.37L.32 -.23L.66 .45L-.5 .2Z',c,`opacity="${(u*.63).toFixed(2)}"`))});
  if(!r)s+=circ(.53,c,16.8,-29)
 }else if(n===9){
  if(r===0)s=rect(-22,-25,44,53,c)+move(path(A.goat,b,'fill-rule="evenodd"'),0,-4,.83)+snow(b)+fir(-17,21,.85,b)+fir(12,20,.66,b)+stroke('M-21 22Q-14 15 -6 21T22 16',b,1.25);
  else s=stroke(heartD,c,1)+star(0,0,5.8,c)+array(12,i=>{let a=Math.PI*2*i/12;return move(circ(.8,c),Math.cos(a)*15,Math.sin(a)*14)})+fir(0,26,.47,c)+snow(c)
 }else if(n===11&&r===1)s=veins(c);
 if(n===9)edge+=stroke('M-23 -26H23V29H-23Z',c,.53);
 if(r!==2&&t.logo){
  let free=[7,8,10].includes(n)&&r===1,ball=[7,8,10].includes(n)&&r===0;
  let ly=free?-1:ball?12:0,lx=ball?-5:0,zone=free?11.6:ball?9.2:9.6;
  mount=(free&&n!==7?'':circ(zone,b,lx,ly)+ring(zone-.3,c,.38,lx,ly))+logo(c,(free?23:ball?13:13.1)*t.size/100,lx,ly)
 }
 return {s,edge,mount}
}


function grad(id,colors,axis='x2=".88" y2=".91"'){
 return `<linearGradient id="${id}" ${axis}>${colors.map((v,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${v[0]||v}" stop-opacity="${v[1]??1}"/>`).join('')}</linearGradient>`
}
function shadow(id,dx,dy,sd,opacity){
 return `<filter id="${id}" x="-30%" y="-30%" width="170%" height="180%" color-interpolation-filters="sRGB"><feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${sd}" flood-color="#171124" flood-opacity="${opacity}"/></filter>`
}
function drawToy(t,lite=false){
 const g=geometry(t),n=t.id/3|0,r=t.id%3,id=uid(),mat=t.mat,src=t.base,glass=t.glass&&mat!=='ply',emboss=mat==='resin'||mat==='epoxy'||n===3;
 const vec=c=>path(g.shape,c,`fill-rule="evenodd" clip-rule="evenodd" ${g.flip?'transform="scale(1 -1)"':''}`);
 const clip=`clip-path="url(#${id}C)"`;
 const {s,edge,mount}=illustration(t,g);
 const shin=glass||mat==='epoxy'||mat==='pmma';
 let defs=`<clipPath id="${id}C">${vec('#000')}</clipPath>`+
 grad(id+'s',[[mix(src,'#FFFFFF',shin?.39:.19)],[src],[mix(src,'#140E36',.086)]])+
 grad(id+'g',[['#fff',.68],['#fff',0],['#fff',.18],['#fff',.03],['#fff',.02],['#fff',.4]])+
 grad(id+'r',[[mix(t.ribbon,'#080725',.3)],[mix(t.ribbon,'#FFFFFF',.19)],[t.ribbon],[t.ribbon],[mix(t.ribbon,'#080725',.14)]],'x2="1" y2="0"');
 if(!lite)defs+=shadow(id+'o',.65,1.28,1.04,.38)+shadow(id+'a',.43,.64,.46,.66);
 let wood=mat!=='ply'?'':array(lite?9:48,i=>stroke(`M-34 ${i*(lite?9:1.83)-44}q13 ${Math.sin(i).toFixed(2)*1.75} 30 1t41 -.7`,i%2?'#fff5ed':'#4c2a1c',.14+(i%6)*.055));
 let art=`<g ${clip}>${s}</g>${edge}${mount}`;
 if(g.bridge||g.open)art=s+edge+mount;
 if(g.open)art=edge+mount;
 if(facetToy(n,r)||n===15&&r===2)art=jewelArt(t)+art;
 const bridge=g.bridge+(g.open?s:'');
 let cutMask=g.drill?'mask="url(#'+id+'H)"':'';
 if(g.drill)defs+='<mask id="'+id+'H" maskUnits="userSpaceOnUse" x="-36" y="-45" width="72" height="90">'+rect(-36,-45,72,90,'#fff')+g.drill+'</mask>';
 if(!lite&&emboss&&!g.open)art=`<g filter="url(#${id}a)">${art}</g>`;
 let body=`<g opacity="${glass?.72:1}">${vec(url(id+'s'))}</g>`+
 `<g ${clip}><g opacity=".066">${wood}</g>${shin?vec(url(id+'g')):''}
 <g stroke="${glass?'#FCFCFF':mix(src,'#FFFFFF',.55)}" stroke-width="${mat==='epoxy'?1.48:.53}">${vec('none')}</g></g>`+
 bridge+art;
 if(cutMask)body='<g '+cutMask+'>'+body+'</g>';
 body+=g.inner;
 let edgeBody=group('translate(.15 .54)',vec(mix(src,'#281914',.33)),glass?'opacity=".24"':'');
 let toy=`<defs>${defs}</defs><g ${lite?'':`filter="url(#${id}o)"`}>${edgeBody}${body}</g>`;
 return {toy,g,id}
}
function mini(t,lite=true){
 let {toy,g}=drawToy(t,lite);
 return svg(move(toy,0,g.offset),'-34 -44 68 88',roles[t.id%3]);
}
function setPositions(d){
 let arches=d.items.every(isArch);
 return d.items.map((t,i)=>{let g=geometry(t),n=t.id/3|0,x=100+(i-1)*(arches?57:62),y=(n===2?51:53)+g.offset;return {x,y,sx:x+g.eye[0],sy:y+g.eye[1],slit:n===2?7.6:hasPortrait(n,t.id%3)&&t.id%3===0?7.45:12.8}})
}
function board(d,{lite=false,selected=-1,touch=false,closed=false}={}){
 let id=uid(),p=setPositions(d);
 let defs=shadow(id+'b',.8,2.6,2.75,.26)+grad(id+'t',[[mix(d.tray,'#ffffff',.09)],[d.tray],[mix(d.tray,'#050620',.089)]]);
 let parts=d.items.map((t,i)=>{
  let {toy,g,id:tId}=drawToy(t,lite),{x,y,sx,sy,slit}=p[i];
  const ribbon=(hasPortrait(t.id/3|0,t.id%3)?rect(sx-3.55,slit,7.1,.88,'#15162388',.45)+stroke(`M${sx-.45} ${slit+.28}V${sy-.34}q.45 1.27 .9 0V${slit+.28}`,url(tId+'r'),.93):rect(sx-3.55,slit,7.1,.88,'#15162388',.45)+path(`M${sx-2.36} ${slit+.26}L${sx-1.31} ${sy+.45}q1.3 1.1 2.62 0L${sx+2.36} ${slit+.26}Z`,url(tId+'r'),'stroke="#21203830" stroke-width=".16"'));
  let a=move(toy,x,y)+ribbon;
  if(touch)a+=rect(x-30.5,4,61,92,'transparent');
  if(selected===i)a+=rect(x-30.3,4.72,60.6,90,'none',2).replace('<rect','<rect stroke="#FFFFFF" stroke-width=".43" stroke-dasharray="1 1"')+circ(3.3,'#4C4BFF',x-25,10)+stroke(`M${x-26.5} 10l1 1 2 -2`,'white',.65);
  return `<g ${touch?`class="hit" role="button" tabindex="0" aria-label="Редактировать ${roles[t.id%3].toLowerCase()}" data-do="slot" data-i="${i}"`:''}>${a}</g>`
 }).join('');
 let box=rect(0,0,200,100,'#fffdf7',.85)+rect(2.55,2.55,194.9,94.9,url(id+'t'),.45)+rect(2.8,2.8,194.4,94.4,'none',.32).replace('<rect','<rect stroke="#231b301c" stroke-width=".52"');
 let wrap='';
 if(closed){
  if(d.pack>=3)wrap=rect(0,0,200,100,'#fffefd',1)+rect(.9,.9,198.2,98.2,'#EAE8E3',.8)+rect(1.3,1.3,197.4,97.4,'#fffeFC',.65)+printMark(d);
  else if(d.pack===0)wrap=rect(0,0,200,100,'#fffdf7',1)+rect(61,0,78,100,d.sleeve)+logo(contrast(d.sleeve,'#ffffff')>2?'#FFFFFF':'#152547',56,100,50,true);
  else wrap=sleeve(d);
 }
 return svg(`<defs>${defs}</defs><g ${lite?'':`filter="url(#${id}b)"`}>${box}</g>${parts}${wrap}`,'-10 -8 220 118',titleOf(d))
}
function sleeve(d){
 let c=d.sleeve,white=contrast(c,'#FFFFFF')>2?'#ffffff':'#142443',hole=d.pack===1;
 const uidC=uid();
 let cut='M0 0H200V100H0Z'+(hole?orb(162,53,27.8):'');
 let decor=path('M0 76Q37 57 87 73T200 68V100H0Z',mix(c,white,.24))+
 array(18,i=>fir(i*11+2,84+Math.sin(i)*6,(i*4%7)*.23+.36,mix(c,white,.44)))+
 path('M0 78Q39 90 94 81T200 82V100H0Z',mix(c,white,.7))+star(28,19,3.5,white)+star(122,26,2.2,white)+star(154,10,2,white)+
 (hole?ring(28.55,mix(c,white,.6),.5,162,53):'')+(hole?move(path(A.goat,white,'fill-rule="evenodd"'),65,42,1.36):logo(white,86,100,45,true));
 return `<defs><clipPath id="${uidC}">${path(cut,c,'clip-rule="evenodd"')}</clipPath></defs>${path(cut,c,'fill-rule="evenodd"')}<g clip-path="url(#${uidC})">${decor}</g>`
}
function packFile(d,insert){
 if(insert){
  let cuts=setPositions(d).map(p=>stroke(`M${p.sx-7.5} ${p.slit-4}h7`,'#ff0000',.12)).join('');
  return svg(stroke('M0 0H192V92H0Z','#ff0000',.16)+cuts,'-3 -3 198 98','Вкладыш, мм','width="198mm" height="98mm"')
 }
 if(d.pack>=3)return lidFile(d);
 let w=d.pack?200:78;
 let front=d.pack?sleeve(d):rect(0,0,78,100,d.sleeve)+logo(contrast(d.sleeve,'#ffffff')>2?'#FFFFFF':'#152547',56,39,50,true);
 let body=rect(0,0,w,264,d.sleeve)+move(front,0,132);
 let outline='M0 0H'+w+'V276H0Z'+(d.pack===1?orb(162,185,27.8):'');
 return svg(body+path(outline,'none','stroke="#ed244b" stroke-width=".16"')+[31,132,233,264].map(y=>path(`M0 ${y}H${w}`,'none','stroke="#00bdd4" stroke-width=".18" stroke-dasharray="2,1"')).join(''),`-3 -3 ${w+6} 282`,'Тестовый разворот, мм',`width="${w+6}mm" height="282mm"`)
}

