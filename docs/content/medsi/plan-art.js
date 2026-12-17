'use strict';
function batchPart(i,j,fill=true){
 const t=batchShapes[i][j];return i===0&&j===1&&!fill?{...t,depth:.5,ml:t.ml+t.fill*(1+.5/.6)}:t
}
function batchLoops(loops){
 return loops.map(points=>'M'+points.map(([x,y])=>x.toFixed(3)+' '+(-y).toFixed(3)).join('L')+'Z').join(' ')
}
function batchCenter(p){return [(p.box[0]+p.box[2])/2,(p.box[1]+p.box[3])/2]}
function batchView(i,a,large=false){
 const id=uid(),trays=['#A0ADDA','#E0E4F2','#24345E'],t=trays[i];
 let defs=shadow(id+'B',1.3,2.1,1.82,.36)+shadow(id+'T',.68,1.46,1.07,.43)+shadow(id+'A',.34,.57,.33,.68);
 defs+=grad(id+'t',[[mix(t,'#FFFFFF',.095)],[t],[mix(t,'#19234C',.15)]])+grad(id+'w',[['#FFFDF7'],['#FBFAF7'],['#EAE8E8']])+grad(id+'i',[['#ADEBFF'],['#7FBCEF'],['#98AEFA']])+grad(id+'o',[['#FBEBD1'],['#EFD2AD'],['#E9C79F']]);
 const line=batchShapes[i].map((d,j)=>{
  const p=batchPart(i,j,a.fill),[dx,dy]=batchCenter(p),x=38+62*j-dx,y=(i===1&&j===0?50:53)+dy,
        shape=batchLoops(p.body),sign=batchLoops(p.face),shade=i===2?'#9C7654':'#A5A1AE',
        face=i===0?(j===1&&a.fill?url(id+'i'):'#FFFEFB'):i===1?'#293F8C':'#91623D';
  const mark=c=>path(sign,c,'fill-rule="evenodd"'),base=c=>path(shape,c,'fill-rule="evenodd"');
  defs+='<clipPath id="'+id+'P'+j+'">'+path(shape,'#000','clip-rule="evenodd"')+'</clipPath>';
  const grain=i!==2?'':array(52,k=>stroke('M-32 '+(k*1.15-31)+'q13 '+(Math.sin(k)*2.5).toFixed(1)+' 32 .4t32 .3',k%3?'#914B2538':'#fff9f9a0',.095+k%4*.038));
  const ink=i===0?(j===1&&a.fill?move(mark('#7991AD'),.14,.4)+mark(face)+move(stroke('M-13 -5Q-12 -12 -6 -12','#FFFFFF9A',.67),0,0):'<g filter="url(#'+id+'A)">'+mark(face)+'</g>'):i===1?move(mark('#181C555C'),.18,.4)+mark(face):mark(face);
  const s=move(base(shade),.28,.75)+base(url(id+(i===2?'o':'w')))+'<g clip-path="url(#'+id+'P'+j+')">'+grain+path(shape,'none','stroke="#FFFFFFA0" stroke-width=".52"')+'</g>'+ink;
  const rx=x+p.eye[0],ry=y+p.eye[1];
  return move('<g filter="url(#'+id+'T)">'+s+'</g>',x,y)+rect(rx-3.5,11,7,.86,'#19244B',.4)+path('M'+(rx-1.7)+' 11.35h3.4L'+(rx+1.04)+' '+ry+'q-1.04 1.4 -2.08 0Z','#263866')+stroke('M'+(rx-.55)+' 11.5L'+(rx-.2)+' '+ry,'#8FA7CC',.24)
 }).join('');
 const box=rect(0,0,200,100,'#FFFEFC',1)+rect(2.6,2.55,194.8,94.9,url(id+'t'),.48)+path('M2.6 97.45V2.55H197.4L196.3 3.6H3.6V96Z','#13132C1E');
 return svg('<defs>'+defs+'</defs><g filter="url(#'+id+'B)">'+box+'</g>'+line,large?'-8 -7 216 115':'-10 -10 220 121',batchNames[i]+' · эскиз коробки с тремя подвесками')
}
function batchSleeve(cut){
 const color='#4C4BFF';
 const print=rect(0,0,78,264,color)+logo('#FFFFFF',57,39,81.5,true);
 const lines=path('M0 0H78V276H0Z','none','stroke="#EA2F54" stroke-width=".13"')+[31,132,163,264].map(y=>stroke('M0 '+y+'h78','#00ACCC',.13)).join('');
 return svg(cut?lines:print,'-3 -3 84 282',cut?'CUT & FOLD':'Печать 1:1','width="84mm" height="282mm"')
}
function batchInsert(i){
 const centers=batchShapes[i].map((p,j)=>34+62*j-batchCenter(p)[0]+p.eye[0]);
 const cuts=centers.map(x=>stroke('M'+(x-3.5)+' 7.3h7','#ED254D',.1)).join('');
 return svg(stroke('M0 0H192V92H0Z','#ED254D',.16)+cuts,'-3 -3 198 98','Вкладыш 192 × 92','width="198mm" height="98mm"')
}
function batchSheet(i,n){
 const parts=batchShapes[i],xy=[];
 if(i===0)for(let y=0;y<2;y++)for(let j=0;j<3;j++)xy.push([j,(j-1)*55.6,(.5-y)*59.5]);
 if(i===1)for(let j=0;j<3;j++)for(let col=0;col<n;col++)xy.push([j,(col-(n-1)/2)*55,[55,-9,-65][j]]);
 if(i===2)for(let j=0;j<3;j++)for(let col=0;col<4;col++)xy.push([j,145+(col-1.5)*65,97.5+(1-j)*63]);
 return xy.map(([j,x,y])=>{const [cx,cy]=batchCenter(parts[j]);return [j,x-cx,y-cy]})
}
function batchWood(){
 const shifted={face:[],body:[]};
 for(const [j,x,y]of batchSheet(2,4)){
  for(const k of ['face','body'])for(const p of batchShapes[2][j][k])shifted[k].push(p.map(([a,b])=>[a+x,b+y]))
 }
 const etch='<g id="ETCH">'+path(batchLoops(shifted.face),'#254897','fill-rule="evenodd"')+'</g>';
 const cut='<g id="CUT">'+path(batchLoops(shifted.body),'none','stroke="#F52037" stroke-width=".06"')+'</g>';
 const sheet=svg(group('translate(0 195)',etch+cut),'0 0 290 195','4 тройки · 12 заготовок','width="290mm" height="195mm"');
 return {sheet,shifted}
}
function batchModel(i,j,a){const p=batchPart(i,j,a.fill);return modelGeo(p,p.z,p.depth)}
function batchGuide(i,a){
 return ['КОЛЛЕДЖ МЕДСИ  /  '+batchNames[i]+'  /  декабрь 2026',
 'Три игрушки и один короб. Все размеры в мм, импорт в масштабе 100 %. STL и STEP не содержат цвета. Самостоятельные файлы и раскладки — альтернативы. Сначала изготовьте и примите пробный комплект.',
 ...batchShapes[i].map((_,j)=>{const p=batchPart(i,j,a.fill);return (j+1)+'  '+roles[j]+' · '+num(p.box[2]-p.box[0],2)+' × '+num(p.box[3]-p.box[1],2)+' · основа '+num(p.z,2)+' · '+(p.depth>0?'выступ ':'углубление ')+num(Math.abs(p.depth),2)+' · '+num(p.ml,3)+' мл'}),
 [
  'LCD: плоско, рисунком вверх, без готовых настроек экспозиции. Платформа содержит 6 деталей (2 комплекта). После пробы одной тройки проверьте на полной платформе отрыв, низ, коробление и отверстия. Доводка и полное отверждение по паспорту смолы. '+(a.fill?'Белое сердце: карман 0,60 мм под полупрозрачную УФ-смолу. Чистый объём '+num(batchShapes[0][1].fill,3)+' мл. Колер и время засветки по инструкции к конкретной системе. Проверьте отверждение на срезе пробы, адгезию и отсутствие липкости.':'Все три белые детали с рельефом без цветной заливки.'),
  'FDM: один материал PLA двух цветов. Белая основа — до Z=2,20 мм включительно. Синий — первый слой рельефа выше 2,20 мм, до 2,80 мм. При слое 0,20 мм с такой же высотой первого слоя это смена перед слоем 12. Проверьте паузу в ПО и чистоту сопла на пробе. Designer X — 9 деталей, Kobra S1 — 12. Проверьте габарит и зазор под юбку в своём слайсере. Печатать плашмя без опор.',
  'Фанера ФК 3 мм. Заготовка 290 × 195 мм, 4 комплекта. SVG с полями. DXF в миллиметрах, начало по габариту контура, центрировать по центру заготовки. ETCH — гравировка рисунка, CUT — сквозной рез. Сначала гравировка, затем отверстия и наружный контур. Проверить крепление, перемычки, припуск под инструмент и ширину лазерного реза в CAM. 0,22 мм — ориентир для пробы гравировки, не режим станка. Глубина V-гравировки зависит от профиля инструмента. Лазер — только после приёмки и теста.'
 ][i],
 'Белая коробка 200 × 100 × 30. Примерить вкладыш 192 × 92. Пояс 78 × 276: файл Print — нанесение, CutFold — красная линия реза и голубые линии сгиба, не выводить их при печати. Проверьте обхват и сгибы на реальной коробке. Синий на экране #4C4BFF, для печати C84 M70 Y0 K0 с цветопробой. Лента индиго 6 мм, по 26 см на игрушку.',
 'К станкам и жидким смолам допускаются подготовленные сотрудники. Действуйте по паспорту материала и оборудования. Отдельно проверьте вытяжку, защиту глаз, защиту кожи и безопасное обращение с отходами. Партия — после проверки образца.'
 ].join('\r\n\r\n')
}
function batchFiles(i,a){
 const names=['Goat','Heart','Medal'],files=[],models=names.map((name,j)=>{
  const p=batchPart(i,j,a.fill),model=batchModel(i,j,a),base=batchKeys[i]+'_'+(j+1)+'_'+name;
  files.push([base+'.stl',stl(model.tris)],[base+'.step',stepFile(model,base)]);
  if(i===2)files.push([base+'.dxf',laserFile(p,'dxf')],[base+'.svg',laserFile(p,'svg')]);
  return model
 });
 if(i!==2)for(const n of i===0?[2]:[3,4]){
  const tris=batchSheet(i,n).flatMap(([j,x,y])=>models[j].tris.map(t=>t.map(([a,b,c])=>[a+x,b+y,c])));
  files.push([['','','LCD_6','DesignerX_9','KobraS1_12'][n]+'_plate.stl',stl(tris)])
 }else{
  const w=batchWood();files.push(['Birch_12_sheet.svg',w.sheet],['Birch_12_sheet.dxf',laserFile(w.shifted,'dxf')])
 }
 files.push(['Box_1_Insert.svg',batchInsert(i)],['Box_2_Print.svg',batchSleeve(false)],['Box_3_CutFold.svg',batchSleeve(true)],['Sketch.svg',batchView(i,a,true)],['README.txt','\uFEFF'+batchGuide(i,a)]);
 return files
}
async function batchZip(i,a,el){
 if(el){el.disabled=true;el.setAttribute('aria-busy','true')}
 try{
  await new Promise(r=>requestAnimationFrame(r));
  const files=i===3?[0,1,2].flatMap(q=>batchFiles(q,a).map(([name,body])=>[batchKeys[q]+'/'+name,body])):batchFiles(i,a);
  saveFile('MEDSI_24_'+(batchKeys[i]||'Collection')+'.zip',zipFiles(files));toast('Архив собран')
 }catch(e){console.error(e);toast('Не удалось собрать архив. Проверьте настройки браузера.')}
 finally{if(el){el.disabled=false;el.removeAttribute('aria-busy')}}
}
function batchPreview(i,j,a){
 let p=batchPart(i,j,a.fill),label=roles[j],id='batchPreview';
 dialog(batchNames[i]+' · '+label,`<div class="batchPreview"><div class="figure"><canvas id="${id}" width="740" height="680" aria-label="Вращать модель" style="width:100%;touch-action:none;cursor:grab"></canvas><div class="bpCamera">${batchBtn('angle','Спереди','front','btn')+batchBtn('angle','Сбоку','edge','btn')+batchBtn('angle','Без цвета','coat','btn')}</div></div><div class="stack"><div class="pills">${roles.map((z,k)=>batchBtn('view',z,i+'-'+k,'pill'+(j===k?' on':''))).join('')}</div><div>${batchView(i,a,true)}</div><div class="small">${num(p.box[2]-p.box[0],1)} × ${num(p.box[3]-p.box[1],1)} мм · основа ${num(p.z,2)} мм · ${p.depth>0?'рельеф':'выемка'} ${num(Math.abs(p.depth),2)} мм</div><p class="small">Поверните деталь мышью или пальцем. Цвет показан условно. В STEP и STL только геометрия.</p><div class="buttons">${batchBtn('download','STL',i+'-'+j+'-stl','btn primary','download')}${batchBtn('download','STEP',i+'-'+j+'-step','btn','download')}</div></div></div>`);
 const canvas=$(id);turntable(canvas,batchModel(i,j,a).tris,i===2?'#D2AB7D':'#D3D6DB',false,0,batchTexture(p,i,j,a));canvas.camera('turn')
}

function batchTexture(p,i,j,a){
 const c=document.createElement('canvas'),scale=12;
 c.width=72*scale;c.height=90*scale;
 const g=c.getContext('2d',{willReadFrequently:true});
 g.scale(scale,scale);g.translate(36,45);
 let color=i===2?'#906139':i===1?'#293f8c':'#F9F8F5';
 if(i===0&&j===1&&a.fill){
  color=g.createLinearGradient(-12,-14,14,15);
  color.addColorStop(0,'#a4e3fa');color.addColorStop(.58,'#77b9ed');color.addColorStop(1,'#8b99ed')
 }
 g.fillStyle=color;g.fill(new Path2D(batchLoops(p.face)),'evenodd');
 return {img:g.getImageData(0,0,c.width,c.height).data,scale,w:c.width,active:true}
}
