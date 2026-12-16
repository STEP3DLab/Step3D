'use strict';
function unpackMesh(data){
 const N=new DataView(data.buffer).getUint32(0,true),v=new Float32Array(data.buffer,4,N*3),p=new Uint16Array(data.buffer,4+N*12);
 const pts=Array.from({length:N},(_,i)=>Array.from(v.subarray(i*3,i*3+3)));
 let tris=[];
 for(let i=0;i<p.length;i+=3)tris.push([pts[p[i]],pts[p[i+1]],pts[p[i+2]]]);
 return tris
}
async function inkMap(t){
 const scale=18,w=72*scale,h=90*scale,can=document.createElement('canvas');
 can.width=w;can.height=h;const cx=can.getContext('2d');
 let photo=new Image(),uri=URL.createObjectURL(new Blob([svg(inkSVG(t),'-36 -45 72 90','',`width="${w}" height="${h}"`)],{type:'image/svg+xml'}));photo.src=uri;
 try{await photo.decode();cx.drawImage(photo,0,0);return {img:cx.getImageData(0,0,w,h).data,scale,w,active:true}}finally{URL.revokeObjectURL(uri)}
}
function makeGuide(d){
 return ['КОЛЛЕДЖ МЕДСИ • '+titleOf(d),
 'Файлы в миллиметрах. Импорт 100 %. Модель не содержит шнуров, колец и печатной краски.',
 '1. STL для печати и STEP для САПР. Гладкие детали 3 мм со скруглённой кромкой идут с отдельным макетом. В папке Relief, если она есть, альтернативные модели с плоскими гранями и выпуклым декором 0,65 мм. Их не складывают с гладкими.',
 '2. Для лазера используйте DXF или SVG без суффикса UV. ETCH — гравировка, CUT — рез. Режьте сначала отверстия, затем внешний контур. Компенсацию пропила подберите пробой. Для надписей с мелкими штрихами используйте гравировку или УФ.',
 '3. Макеты с UV — отдельная краска, печатать без масштабирования. Совместите Set_UV и Set_layout по центру страницы 200 × 100 мм. Красный контур не печатать. Для укладки используйте пробный кондуктор с компенсацией под фактическую заготовку. Проверить плоскость и зазор головки. На прозрачной или тёмной основе создайте подбел по рисунку в RIP. Сначала сделайте пробу на одном экземпляре. Перед переносом серии проверьте адгезию. Одна игрушка — поле 72 × 90 мм, начало в центре поля.',
 '4. Для однотонной гравировки выберите версию «Гравировка» в конструкторе. Вкрапления потали — ориентир расположения. Ветви, горы и ели уже сведены к простым контурам. Цветное изображение на гладкой плоскости можно сделать УФ-печатью или трансфером. На гранёной поверхности используйте только ровную площадку под знак или нанесите его отдельно.',
 '5. Упаковка — готовый белый короб, 200 × 100 × 30 мм. Для чистой крышки пропустить нанесение. Lid_UV — прямое нанесение на поле 200 × 100 мм. Lid_mirror — зеркальный позитив для клише. Не отзеркаливайте второй раз. Печать по разложенной крышке. Insert — вкладыш, вырезать по контуру и сделать прорези. Сначала промерьте реальное дно.',
 '6. На экране синий #4C4BFF, спецификация фирменного синего для печати C84 M70 Y0 K0. Градиент печатайте с цветопробой по профилю вашего принтера. Буквы КОЛЛЕДЖ МЕДСИ кириллические.',
 ...d.items.map((t,i)=>pad(i+1)+' · '+series[t.id/3|0].title+' · '+roles[t.id%3]+' · '+techNote(t))].join('\n\n')
}
function techNote(t){
 let n=t.id/3|0,r=t.id%3;
 if(t.decor==='laser')return 'Один цвет. Гравируйте слой ETCH. На рельефной печати вместо цвета останется выпуклый профиль.';
 if(t.decor==='plain')return 'Только основа и включённая маркировка.';
 if(facetToy(n,r)||n===15&&r===2)return 'Объёмные грани требуют печати или литья. Лазер даёт только плоский контур.';
 if(cutHanger(n,r))return 'Отдельные рамка и вставка. Соединить через отверстия металлическим колечком.';
 if(n===7)return 'Плоское лицо со скруглённой кромкой. Пейзаж переносится целиком из файла УФ. Для лазера доступна упрощённая версия.';
 if(n===12)return 'Одна ветвь из линий. Перенос по плоскости или гравировка в один проход.';
 if(n===10&&r===0||[16,19].includes(n)&&r<2)return 'Крап повторяется поталью или в один проход по цветному макету.';
 if(colorPrint(t)||colorLogo(t))return 'Для цвета используйте макет УФ. Градиент можно заменить одноцветным знаком.';
 return ['ply','pmma'].includes(t.mat)?'Резка по CUT, гравировка по ETCH. Сначала проверьте ширину реза.':'Плоская спинка. Печатайте позитив, для литья снимите форму с обработанного мастера.'
}
async function viewObject(tris,t,i,rounded){
 let v=volMesh(tris),n=t.id/3|0;
 const tex=await inkMap(t);
 dialog(roles[t.id%3]+' · '+series[n].title,`<div class="viewPair"><div class="figure canvasStage"><canvas id="view3d" width="800" height="770"></canvas><div class="pills">${btn('camera','Спереди','front','pill')}${btn('camera','Объём','turn','pill')}${btn('camera','Сбоку','edge','pill')}${ib('camera','Уменьшить','out','minus')}${ib('camera','Увеличить','in','plus')}</div></div><div class="stack viewAside"><div><p class="kicker">Исходный образец</p>${photo(series[n].img,series[n].title,'fullRef')}</div><h3>${dims(t).join(' × ')} мм · ${num(v,2)} мл</h3><p class="small">${rounded?'Скруглённая основа 3 мм. ':''}${techNote(t)}</p><button class="btn soft" data-do="camera" data-i="coat" aria-pressed="true">Скрыть нанесение</button><p class="tiny">В STL и STEP цвет отсутствует. Вращайте деталь мышью или пальцем.</p></div></div><div class="buttons space">${btn('models','К файлам','','btn primary','left')}${btn('setVol','В смету · '+num(v,2)+' мл',i+':'+v.toFixed(2),'btn','check')}</div>`);
 turntable($('view3d'),tris,t.base,false,i,tex)
}
