'use strict';
const bpTray=(i,a)=>[['#A0ADDA','#929ACC','#96B3C9'],['#CFD9EC','#B7C5DE','#D6CFE6'],['#1B2F58','#423963','#233F55']][i][a['style'+i]];
const bpFile=(i,a)=>batchKeys[i]+'_'+(a['style'+i]+1)+(i===1?['_UV','_HeartUV','_PLA'][a.finish]:i===0&&a.fill?'_UV':'');
function batchLoops(loops){
 return loops.map(points=>'M'+points.map(([x,y])=>x.toFixed(3)+' '+(-y).toFixed(3)).join('L')+'Z').join(' ')
}
function batchCenter(p){return [(p.box[0]+p.box[2])/2,(p.box[1]+p.box[3])/2]}
function batchView(i,a,large=false){
 const id=uid(),t=bpTray(i,a);
 let defs=shadow(id+'B',1.3,2.1,1.82,.36)+shadow(id+'T',.68,1.46,1.07,.43)+shadow(id+'A',.34,.57,.33,.68);
 defs+=grad(id+'t',[[mix(t,'#FFFFFF',.095)],[t],[mix(t,'#19234C',.15)]])+grad(id+'w',[['#FFFDF7'],['#FBFAF7'],['#EAE8E8']])+grad(id+'i',[['#ADEBFF'],['#7FBCEF'],['#98AEFA']])+grad(id+'o',[['#FBEBD1'],['#EFD2AD'],['#E9C79F']]);
 defs+=grad(id+'b',[['#a5cdee'],['#608acd'],['#344e9c']]);
 const line=bpParts(i,a).map((d,j)=>{
  const p=batchPart(i,j,a),[dx,dy]=batchCenter(p),x=38+62*j-dx,y=(i===1&&a.style1===0&&j===0?50:53)+dy,
        shape=batchLoops(p.body),sign=batchLoops(p.well||p.face),shade=i===2?'#9C7654':'#A5A1AE',
        face=i===0?(j===1&&a.fill?url(id+'i'):'#FFFEFB'):i===1?(p.well?url(id+'b'):a.finish===1?'#FFFFFF':'#293F8C'):'#895531';
  const mark=c=>path(sign,c,'fill-rule="evenodd"'),base=c=>path(shape,c,'fill-rule="evenodd"');
  defs+='<clipPath id="'+id+'P'+j+'">'+path(shape,'#000','clip-rule="evenodd"')+'</clipPath>';
  const grain=i!==2?'':array(52,k=>stroke('M-32 '+(k*1.15-31)+'q13 '+(Math.sin(k)*2.5).toFixed(1)+' 32 .4t32 .3',k%3?'#914B2538':'#fff9f9a0',.095+k%4*.038));
  const white='<g filter="url(#'+id+'A)">'+mark('#FFFEFC')+'</g>';
  const ink=i===1&&p.well?move(mark('#566ba2'),.15,.26)+mark(face)+path(batchLoops(p.dry),'#85899c','fill-rule="evenodd"'):i===1&&a.finish===1?white:i===0?(j===1&&a.fill?move(mark('#7991AD'),.14,.4)+mark(face)+'':'<g filter="url(#'+id+'A)">'+mark(face)+'</g>'):i===1?move(mark('#181C555C'),.18,.4)+mark(face):mark(face);
  const s=move(base(shade),.28,.75)+base(url(id+(i===2?'o':'w')))+'<g clip-path="url(#'+id+'P'+j+')">'+grain+path(shape,'none','stroke="#FFFFFFA0" stroke-width=".52"')+'</g>'+ink;
  const rx=x+p.eye[0],ry=y+p.eye[1];
  return move('<g filter="url(#'+id+'T)">'+s+'</g>',x,y)+rect(rx-3.5,11,7,.86,'#19244B',.4)+path('M'+(rx-1.7)+' 11.35h3.4L'+(rx+1.04)+' '+ry+'q-1.04 1.4 -2.08 0Z','#263866')+stroke('M'+(rx-.55)+' 11.5L'+(rx-.2)+' '+ry,'#8FA7CC',.24)
 }).join('');
 const box=rect(0,0,200,100,'#FFFEFC',1)+rect(2.6,2.55,194.8,94.9,url(id+'t'),.48)+path('M2.6 97.45V2.55H197.4L196.3 3.6H3.6V96Z','#13132C1E');
 return svg('<defs>'+defs+'</defs><g filter="url(#'+id+'B)">'+box+'</g>'+line,large?'-8 -7 216 115':'-10 -10 220 121',bpLabel(a,i)+' · эскиз коробки с тремя подвесками')
}
function batchSleeve(cut){
 const color='#4C4BFF';
 const print=rect(0,0,78,264,color)+logo('#FFFFFF',57,39,81.5,true);
 const lines=path('M0 0H78V276H0Z','none','stroke="#EA2F54" stroke-width=".13"')+[31,132,163,264].map(y=>stroke('M0 '+y+'h78','#00ACCC',.13)).join('');
 return svg(cut?lines:print,'-3 -3 84 282',cut?'CUT & FOLD':'Печать 1:1','width="84mm" height="282mm"')
}
function batchInsert(i,a){
 const centers=bpParts(i,a).map((p,j)=>34+62*j-batchCenter(p)[0]+p.eye[0]);
 const cuts=centers.map(x=>stroke('M'+(x-3.5)+' 7.3h7','#ED254D',.1)).join('');
 return svg(stroke('M0 0H192V92H0Z','#ED254D',.16)+cuts,'-3 -3 198 98','Вкладыш 192 × 92','width="198mm" height="98mm"')
}
function batchSheet(i,n,a){
 const parts=bpParts(i,a),xy=[];
 if(i===0)for(let y=0;y<2;y++)for(let j=0;j<3;j++)xy.push([j,(j-1)*55.6,(.5-y)*59.5]);
 if(i===1)for(let j=0;j<3;j++)for(let col=0;col<n;col++)xy.push([j,(col-(n-1)/2)*55,(a.style1===0?[55,-9,-65]:[60,0,-60])[j]]);
 if(i===2)for(let k=0;k<n;k++)for(let j=0;j<3;j++)xy.push([j,39+(k%10)*58,357.5-(3*Math.floor(k/10)+j)*63]);
 return xy.map(([j,x,y])=>{const [cx,cy]=batchCenter(parts[j]);return [j,x-cx,y-cy]})
}
function bpCutOrder(p){
 // Every wooden ornament has a continuous outer boundary. Cut its openings before releasing it.
 const byArea=p.body.slice().sort((x,y)=>Math.abs(area(x))-Math.abs(area(y)));
 return {...p,body:byArea}
}
function batchWood(a,n){
 const shifted={face:[],body:[]};
 for(const [j,x,y]of batchSheet(2,n,a)){
  for(const k of ['face','body'])for(const p of bpLine(2,a)[j][k])shifted[k].push(p.map(([a,b])=>[a+x,b+y]))
 }
 shifted.body=bpCutOrder(shifted).body;
 const etch='<g id="ETCH">'+path(batchLoops(shifted.face),'#254897','fill-rule="evenodd"')+'</g>';
 const cut='<g id="CUT">'+path(batchLoops(shifted.body),'none','stroke="#F52037" stroke-width=".06"')+'</g>';
 const sheet=svg(group('translate(0 400)',etch+cut),'0 0 600 400',n+' троек','width="600mm" height="400mm"');
 return {sheet,shifted}
}
function batchModel(i,j,a){const p=batchPart(i,j,a);return modelGeo(p,p.z,p.depth)}
function batchGuide(i,a){
 return ['КОЛЛЕДЖ МЕДСИ  /  '+bpLabel(a,i)+'  /  декабрь 2026',
 'Три игрушки и один короб. Все размеры в мм, импорт в масштабе 100 %. STL и STEP не содержат цвета. Самостоятельные файлы и раскладки — альтернативы. Сначала изготовьте и примите пробный комплект.',
 ...bpParts(i,a).map((_,j)=>{const p=batchPart(i,j,a);return (j+1)+'  '+roles[j]+' · '+num(p.box[2]-p.box[0],2)+' × '+num(p.box[3]-p.box[1],2)+' · основа '+num(p.z,2)+' · '+(p.depth>0?'выступ ':'углубление ')+num(Math.abs(p.depth),2)+' · '+num(p.ml,3)+' мл'}),
 [
  (a.style0===0?'Фигурное сердце. Ширина белого канта 1,10 мм вне зоны ушка. ':'')+'LCD. Одна платформа содержит шесть подвесок. Печатать плашмя рисунком вверх. Проверить адгезию, коробление, ушко и полное отверждение. '+(a.fill?'На сердце закрытый карман 0,60 мм под голубую УФ-смолу, до '+num(bpParts(0,a)[1].fill,3)+' мл без потерь.':'Рельефное белое сердце без заливки.'),
 (a.style1===0?'Центры кругов на шаре и медальоне совмещены. ':'')+'FDM. Белый PLA. Designer X — 9 деталей, Kobra S1 — 12. Проверить поля с учётом юбки, первый слой и монолитность дна. '+(a.finish===2?'Смена цвета после 2,20 мм на синий перед 12-м слоем, если все слои по 0,20 мм.':(a.finish===1?'Залить только сердце. Остальные подвески белые.':'Залить голубым только крупные углубления, текст и обод оставить сухими.')+' Дно 2,20 мм, бортик 0,60 мм. Ёмкость ванночек от козы к медальону в мл — '+bpParts(1,a).map(t=>num(t.well?t.fill:0,3)).join(' / ')+'. Объём до кромки, без потерь. Лить тонко на горизонтали. На отдельном образце проверить герметичность, адгезию и полное отверждение.'),
 (a.style2===0?'Медальон «КОЛЛЕДЖ МЕДСИ». Буквы из фанеры и две боковые звезды остаются в изделии. Вырезать фон между буквами. На центральном диске гравировать знак и тонкую окружность. Проверить на пробе после компенсации ширины реза. ':'')+'Фанера ФК, 3 мм. Один лист 600 × 400 мм, до 20 троек. Файлы Sheet в масштабе 1:1 в мм. Слой ETCH — гравировка заливкой, затем CUT — отверстия и наружный рез. Уточнить поле, ширину реза и проверить пробную тройку до тиража. Одиночные детали и листы — альтернативы. Если серия исключена из сметы, в архиве пример одной тройки.'
 ][i],
 'Белая коробка 200 × 100 × 30. Примерить вкладыш 192 × 92. Пояс 78 × 276 мм. Печатать файл Print. Линии реза и сгиба в файле CutFold не выводить в печать. Проверьте обхват и сгибы на реальной коробке. Синий на экране #4C4BFF, для печати C84 M70 Y0 K0 с цветопробой. Лента индиго 6 мм, по 26 см на игрушку.',
 'К станкам и жидким смолам допускаются подготовленные сотрудники. Действуйте по паспорту материала и оборудования. Отдельно проверьте вытяжку, защиту глаз, защиту кожи и безопасное обращение с отходами. Партия — после проверки образца.'
 ].join('\r\n\r\n')
}
function bpA4(i,a,bands,cut){
 const w=bands?78:192,h=bands?276:92,sw=bands?2:3;
 const inside=array(sw,k=>{
  const x=bands?21+90*k:9,y=bands?10.5:9+95*k;
  const panel=bands?batchSleeve(cut):batchInsert(i,a);
  const artwork=panel.slice(panel.indexOf('>')+1,panel.lastIndexOf('</svg>'));
  const crop=stroke('M-2 0H-.3 M0 -.4V-1.4 M'+w+' -1.4V-.4 M'+(w+.3)+' 0h1.7 M-2 '+h+'h1.7 M0 '+(h+.4)+'v1 M'+w+' '+(h+.4)+'v1 M'+(w+.3)+' '+h+'h1.7','#4c5165',.12);
  return move(cut?artwork:crop+(bands?artwork:rect(-.6,-.6,w+1.2,h+1.2,bpTray(i,a))),x,y)
 });
 return svg(inside,'0 0 210 297',cut?'Рез и сгиб':'Печать на А4','width="210mm" height="297mm"')
}
function batchFiles(i,a){
 const names=['Goat','Heart','Medal'],files=[],models=names.map((name,j)=>{
  const p=batchPart(i,j,a),model=batchModel(i,j,a),base=bpFile(i,a)+'_'+(j+1)+'_'+name;
  files.push([base+'.stl',stl(model.tris)],[base+'.step',stepFile(model,base)]);
  if(i===2)files.push([base+'.dxf',laserFile(bpCutOrder(p),'dxf')],[base+'.svg',laserFile(bpCutOrder(p),'svg')]);
  return model
 });
 if(i!==2)for(const n of i===0?[2]:[3,4]){
  const tris=batchSheet(i,n,a).flatMap(([j,x,y])=>models[j].tris.map(t=>t.map(([a,b,c])=>[a+x,b+y,c])));
  files.push([['','','LCD_6','DesignerX_9','KobraS1_12'][n]+'_plate.stl',stl(tris)])
 }else{
  let left=batchCalc(a).attempt[2]||1;
  for(let d=1;left>0;d++){
   const n=Math.min(left,a.slots),w=batchWood(a,n),id='Birch_Sheet_'+d+'_'+n+'sets';
   files.push([id+'.svg',w.sheet],[id+'.dxf',bpWoodDXF(w.shifted)]);left-=n
  }
 }
 files.push(['A4_Insert_Print.svg',bpA4(i,a,false,false)],['A4_Insert_Cut.svg',bpA4(i,a,false,true)],['A4_Band_Print.svg',bpA4(i,a,true,false)],['A4_Band_CutFold.svg',bpA4(i,a,true,true)],['Sketch.svg',batchView(i,a,true)],['README.txt','\uFEFF'+batchGuide(i,a)]);
 return files
}
async function batchZip(i,a,el){
 if(el){el.disabled=true;el.setAttribute('aria-busy','true')}
 try{
  await new Promise(r=>requestAnimationFrame(r));
  const files=i===3?[0,1,2].flatMap(q=>batchFiles(q,a).map(([name,body])=>[bpFile(q,a)+'/'+name,body])):batchFiles(i,a);
  saveFile('MEDSI_24_'+(i===3?'Collection_'+[0,1,2].map(k=>bpFile(k,a)).join('_'):bpFile(i,a))+'.zip',zipFiles(files));toast('Архив собран')
 }catch(e){console.error(e);toast('Не удалось собрать архив. Проверьте настройки браузера.')}
 finally{if(el){el.disabled=false;el.removeAttribute('aria-busy')}}
}
function batchPreview(i,j,a){
 let p=batchPart(i,j,a),label=roles[j],id='batchPreview';
 dialog(bpLabel(a,i)+' · '+label,`<div class="batchPreview"><div class="figure"><canvas id="${id}" width="740" height="680" aria-label="Вращать модель" style="width:100%;touch-action:none;cursor:grab"></canvas><div class="bpCamera">${batchBtn('angle','Спереди','front','btn')+batchBtn('angle','Сбоку','edge','btn')+batchBtn('angle','Без цвета','coat','btn')}</div></div><div class="stack"><div class="pills">${roles.map((z,k)=>batchBtn('view',z,i+'-'+k,'pill'+(j===k?' on':''))).join('')}</div><div>${batchView(i,a,true)}</div><div class="small">${num(p.box[2]-p.box[0],1)} × ${num(p.box[3]-p.box[1],1)} мм · основа ${num(p.z,2)} мм · ${p.depth>0?'рельеф':'выемка'} ${num(Math.abs(p.depth),2)} мм</div><p class="small">Поверните деталь мышью или пальцем. Цвет показан условно. В STEP и STL только геометрия.</p><div class="buttons">${batchBtn('download','STL',i+'-'+j+'-stl','btn primary','download')}${batchBtn('download','STEP',i+'-'+j+'-step','btn','download')}</div></div></div>`);
 const canvas=$(id);turntable(canvas,batchModel(i,j,a).tris,i===2?'#D2AB7D':'#D3D6DB',false,0,batchTexture(p,i,j,a));canvas.camera('turn')
}

function batchTexture(p,i,j,a){
 const c=document.createElement('canvas'),scale=12;
 c.width=72*scale;c.height=90*scale;
 const g=c.getContext('2d',{willReadFrequently:true});
 g.scale(scale,scale);g.translate(36,45);
 let color=i===2?'#906139':i===1?(p.well?'#5685ce':a.finish===1?'#FAFAFE':'#293f8c'):'#F9F8F5';
 if(i===0&&j===1&&a.fill){
  color=g.createLinearGradient(-12,-14,14,15);
  color.addColorStop(0,'#a4e3fa');color.addColorStop(.58,'#77b9ed');color.addColorStop(1,'#8b99ed')
 }
 g.fillStyle=color;g.fill(new Path2D(batchLoops(p.well||p.face)),'evenodd');if(p.dry){g.fillStyle='#8d93a7';g.fill(new Path2D(batchLoops(p.dry)),'evenodd')}
 return {img:g.getImageData(0,0,c.width,c.height).data,scale,w:c.width,active:true}
}

function bpWoodDXF(s){
 const pts=s.body.flat(),dx=Math.min(...pts.map(p=>p[0])),dy=Math.min(...pts.map(p=>p[1]));
 const src=laserFile(s,'dxf').split('\r\n');
 for(let k=0;k<src.length-1;k+=2)if(src[k]==='10'||src[k]==='20')src[k+1]=(+src[k+1]+(src[k]==='10'?dx:dy)).toFixed(4);
 return src.join('\r\n')
}
