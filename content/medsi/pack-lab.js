'use strict';
let pxClassic=false,pxModel=0,pxMode='show';
const pxInPlan=()=>page==='plan'||page==='pack'&&!pxClassic;
const pxFix=n=>+n.toFixed(3);
const pxName=a=>a.ribs?'Fold':'Flat';
function pxGeometry(i,a){
 const W=pxWidth(a),H=pxHeight(a),raw=W+(a.ribs?24:0);
 const parts=bpParts(i,a).map((p,j)=>{
  const [dx,dy]=batchCenter(p),x=(a.parcel===6?W/2+(j-1)*55:(j+.5)*W/3)-dx;
  const h=p.box[3]-p.box[1],tall=h>57.7,top=7+(H-92)*.26;
  const y=H/2+(tall?0:3)+dy;
  const yb=y-dy+h*(tall ? .295 : j===1&&p.box[2]-p.box[0]>h ? .165 : .22);
  const hits=[];
  for(const loop of p.body)for(let k=0;k<loop.length;k++){
   let [u,v]=loop[k],[s,t]=loop[(k+1)%loop.length];v=y-v;t=y-t;
   if(Math.abs(v-yb)<=3.5)hits.push(u+x);
   for(const at of [yb-3.5,yb+3.5])if(t!==v&&at>=Math.min(t,v)&&at<=Math.max(t,v))hits.push(x+u+(at-v)*(s-u)/(t-v))
  }
  const lo=Math.min(...hits)-.95,hi=Math.max(...hits)+.95;
  const eye=x+p.eye[0],margin=a.ribs?12*j:0;
  const slots=[[eye-2.5,top,eye+2.5,top],...[lo,hi].map(X=>[X,yb-3.5,X,yb+3.5])];
  return {x,y,eye,top,lo,hi,yb,margin,slots,box:[x+p.box[0],y-p.box[3],x+p.box[2],y-p.box[1]]}
 });
 const holes=parts.flatMap(o=>o.slots.map(([a,b,c,d])=>[a+o.margin,b,c+o.margin,d].map(pxFix)));
 const folds=a.ribs?[0,1].flatMap(k=>[0,6,8,14].map(u=>pxFix((1+k)*W/3-1+12*k+u))):[];
 return {W,H,raw,parts,holes,folds}
}
const pxText=(txt,x,y,size,fill='#1B3157',anchor='middle',font='Arial',style='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" font-family="'+font+'" text-anchor="'+anchor+'" '+style+'>'+esc(txt)+'</text>';
const pxLine=([x,y,s,t],c,w=.16)=>stroke('M'+x+' '+y+' L'+s+' '+t,c,w);
const pxStar=(x,y,n,c)=>path('M'+x+' '+(y-n)+'l'+[n*.18,n*.82,n*.74,n*.18,-n*.74,n*.18,-n*.18,n*.82,-n*.18,-n*.82,-n*.74,-n*.18,n*.74,-n*.18].join(' ')+'Z',c);
function pxCard(i,a){
 const c=bpTray(i,a),n=bpLabel(a,i);
 return rect(0,0,90,48,'#FFFFFF')+logo('brand',29,19.5,8,true)+pxText('ЗИМА   /   2027',84,8.9,2.4,'#526298','end','Arial','letter-spacing=".38"')+
 stroke('M5 15H31l1.5 -2.4 1.5 4 2 -6 1.6 4.4H69',c,.34)+pxStar(72,15,2.1,'#858ACC')+stroke('M75 15H85',c,.34)+
 pxText('С Новым годом!',5,25,6.8,'#1B2F58','start','Georgia, Times New Roman, serif')+
 pxText('Пусть рядом будут те, о ком хочется заботиться.',5,32,3.15,'#354974','start')+
 rect(0,40,90,8,c)+pxText(n.toUpperCase(),5,45.2,2.45,lum(c)>.32?'#223766':'#FFFFFF','start','Arial','font-weight="600" letter-spacing=".42"')+
 pxText('3 ПОДВЕСКИ',85,45.2,2.3,lum(c)>.32?'#223766':'#FFFFFF','end','Arial','letter-spacing=".28"')
}
function pxBadge(a){
 if(pxBox(a).kind==='blind')return rect(0,0,90,42,'#FFFFFF')+logo('brand',49,45,14,true)+pxText('Зимняя коллекция',45,30,6,'#213568','middle','Georgia, Times New Roman, serif')+pxText('2 0 2 7',45,37,3.3,'#636DAC')+pxStar(31,35.8,1.3,'#7073BA')+pxStar(59,35.8,1.3,'#7073BA');
 return rect(0,0,60,22,'#fff')+logo('brand',33,20,11,true)+stroke('M40 5V17','#B6BEDA',.25)+pxText('2027',50,12.6,4.7,'#465187','middle','Georgia, Times New Roman, serif')
}
function pxRender(i,a,mode='show'){
 const b=pxBox(a),{W,H,parts}=pxGeometry(i,a),[w,h,z]=b.size,xx=(w-W)/2,yy=(h-H)/2,ink='#223769',col=bpTray(i,a),paper=b.kraft?'#D8B88F':'#FFFEFB',id=uid();
 const defs='<defs>'+shadow(id+'shade',1.3,2,2,.22)+grad(id+'bg',[[mix(col,'#FAFAFF',.09)],[col],[mix(col,'#111D44',.13)]])+grad(id+'side',[[mix(paper,'#3A3750',.18)],[mix(paper,'#3A3750',.11)]])+'</defs>';
 const spacing=6,d=z*.63;
 let back=rect(0,0,w,h,paper,1)+rect(2,2,w-4,h-4,b.kraft?'#CEAA80':'#EEECE8',.8)+path('M2 2H'+(w-2)+'l-1 1H3V'+(h-3)+'l-1 1Z','#252C462E');
 let inner=rect(0,0,W,H,url(id+'bg'),.3);
 if(a.ribs)for(let k of [1,2]){
  const X=k*W/3;
  inner+=rect(X-1,0,4,H,'#151C4929')+rect(X-1,0,2,H,mix(col,'#FFFFFF',.6))+rect(X+.75,0,.4,H,'#2E345B42')
 }
 const corners=Array.from([[0,0,0],[W,0,90],[W,H,180],[0,H,270]],([x,y,d])=>group('translate('+x+' '+y+') rotate('+d+')',path('M0 0H10L0 10Z',mode==='back'?'#EFCA92':'#FFFFFF4F')+stroke('M0 10L10 0',mode==='back'?'#CD984C':'#ffffffAF',.26))).join('');
 const pull=rect(W/2-1.5,H-6,3,7,'#253862',1.25);
 if(mode==='mount'||mode==='back'){
  if(mode==='back')inner=rect(0,0,W,H,'#FFFEFA');
  if(mode==='mount')inner+=batchView(i,a,true,parts);
  let onTop='';
  for(let o of parts){
   if(mode==='back'){
    const x=W-o.eye,l=W-o.hi,r=W-o.lo;
    inner+=rect(x-1.6,o.top,3.2,22,'#324775',.6)+rect(x-11,o.top+8,22,10,'#CAD8EDAA',.5)+rect(l,o.yb-3,13,6,'#9EBAC4')+rect(r-13,o.yb-3,13,6,'#9EBAC4');
    for(let f of [l+6,r-6])inner+=rect(f-4,o.yb-9,8,18,'#CFDCF3BC',.7);
    for(let [x0,y0,x1,y1]of o.slots)inner+=pxLine([W-x0,y0,W-x1,y1],ink,.6)
   }else{
    inner+=rect(o.lo,o.yb-3,o.hi-o.lo,6,'#67CBD754')+stroke('M'+o.lo+' '+(o.yb-3)+'H'+o.hi+'M'+o.lo+' '+(o.yb+3)+'H'+o.hi,'#35809D',.3);
    for(let s of o.slots)onTop+=pxLine(s,'#F45851',.9)
   }
  }
  if(mode==='back'){
   inner+=rect(W/2-1.6,H-22,3.2,22,'#1E315E')+rect(W/2-10,H-20,20,12,'#CFDCF3A1',.5);
   if(a.ribs)for(let k of [1,2])inner+=stroke('M'+k*W/3+' 1V'+(H-1),'#AAC4D8',1.2)
  }
  return svg(defs+'<g filter="url(#'+id+'shade)">'+inner+corners+(mode==='mount'?pull:'')+'</g>'+onTop,'-8 -8 '+(W+16)+' '+(H+16),mode==='back'?'Оборот вкладыша с местами фиксации':'Лицевая сторона с прорезями и фиксаторами')
 }
 inner+=batchView(i,a,true,parts);
 for(let o of parts)inner+=rect(o.lo,o.yb-3,o.hi-o.lo,6,'#FDFEFF0E')+pxLine([o.lo,o.yb-3,o.hi,o.yb-3],'#FFFFFFA0',.18)+o.slots.slice(1).map(s=>pxLine(s,'#272F5842',.4)).join('');
 let lid='';
 if(mode==='show'){
  if(b.kind==='blind')lid=rect(0,0,w,h,paper,1)+rect(1.7,1.7,w-3.4,h-3.4,'#F9F8F5',1)+move(pxBadge(a),w/2-45,h/2-21);
  else{
   lid=path('M2 2H'+w*.43+'L'+w*.14+' '+(h-2)+'H2Z','#FCFEFF15')+path('M'+w*.75+' 2h13l-48 '+(h-4)+'h-13Z','#FFFFFF23');
   if(b.kind==='frame'){
    const f=a.parcel===6?15:9;
    lid+=path('M0 0H'+w+'V'+h+'H0Z M'+f+' '+f+'H'+(w-f)+'V'+(h-f)+'H'+f+'Z',paper,'fill-rule="evenodd"')+stroke('M'+f+' '+(h-f)+'V'+f+'H'+(w-f),'#DADAE2',.6)
   }else lid+=stroke('M1 1H'+(w-1)+'V'+(h-1)+'H1Z','#F9F8F3',.52)
  }
 }
 const front=rect(0,h,w,d,url(id+'side'),.6)+stroke('M0 '+h+'H'+w,'#00002323',.2)+
 (b.kind==='blind'?stroke('M0 '+(h+d*.35)+'H'+w,'#ADACB688',.24):group('translate('+(w/2-30)+' '+(h+(d-22*.63)/2)+') scale(1 .63)',pxBadge(a)));
 return svg(defs+'<g filter="url(#'+id+'shade)">'+back+move(inner+corners+pull,xx,yy)+lid+front+'</g>',[-spacing,-spacing,w+2*spacing,h+d+2*spacing+2].join(' '),'Схема упаковки · '+b.name+' · '+bpLabel(a,i))
}
function pxCrop(w,h){
 return stroke('M-1.6 0h1.2 M0 -1.6v1.2 M'+w+' -1.6v1.2 M'+(w+.4)+' 0h1.2 M-1.6 '+h+'h1.2 M0 '+(h+.4)+'v1.2 M'+w+' '+(h+.4)+'v1.2 M'+(w+.4)+' '+h+'h1.2','#5B647A',.135)
}
function pxSheet(i,a,kind='hand'){
 const {W,H,raw,holes,folds}=pxGeometry(i,a),land=a.ribs,sw=land?297:210,sh=land?210:297;
 const plot=kind==='cut',manual=kind==='hand',ink=lum(bpTray(i,a))>.32?'#36466C':'#C3CFEA';
 const border=(w,h)=>plot?stroke('M0 0H'+w+'V'+h+'H0Z','#ED254D',.1):pxCrop(w,h);
 const art=(plot?'':rect(-.55,-.55,raw+1.1,H+1.1,bpTray(i,a)))+border(raw,H)+
  (plot||manual?holes.map(q=>pxLine(q,plot?'#ED254D':ink,.14)).join(''):'')+
  (plot||manual?folds.map(x=>plot?pxLine([x,0,x,H],'#00ACCC',.11):pxLine([x,-1.7,x,-.1],'#384468',.19)+pxLine([x,H+.1,x,H+1.7],'#384468',.19)).join(''):'');
 let s='';
 for(let k=0;k<2;k++){
  const x=land?9:(210-raw)/2,y=land?(210-2*H-6)/2+k*(H+6):8+k*(H+5);
  s+=move(art,x,y);
  const p=(plot?'':pxCard(i,a))+border(90,48);
  s+=land?group('translate(284 '+(12+k*96)+') rotate(90)',p):move(p,12+k*96,238);
 }
 if(!plot)s+=group(land?'translate(230 80) rotate(90)':'translate(80 290)',stroke('M0 -1V1M0 0H50M50 -1V1','#475B75',.17)+pxText('50 мм',54,.8,2.4,'#475B75','start'));
 return svg(s,'0 0 '+sw+' '+sh,'Два вкладыша и две открытки · '+bpLabel(a,i),'width="'+sw+'mm" height="'+sh+'mm"')
}
function pxLabels(a,cut=false){
 const closed=pxBox(a).kind==='blind',[w,h,c,r]=closed?[90,42,2,6]:[60,22,3,10];
 const X=(210-w*c)/(c+1),Y=(297-h*r)/(r+1);
 return svg(array(r,y=>array(c,x=>move(cut?stroke('M0 0H'+w+'V'+h+'H0Z','#ED254D',.1):pxBadge(a)+pxCrop(w,h),X+(w+X)*x,Y+(h+Y)*y))),'0 0 210 297','Этикетки','width="210mm" height="297mm"')
}
function pxJig(i,a){
 const {raw,H,holes}=pxGeometry(i,a);
 const box=(x,y,w,h)=>[[x,H-y-h],[x+w,H-y-h],[x+w,H-y],[x,H-y]];
 const body=[box(0,0,raw,H),...holes.map(([x,y,u,v])=>box(x-.5,y-.5,u-x+1,v-y+1))];
 const model=modelGeo({body,face:[]},1.2,0);
 // Shared grid vertices avoid T-junctions between collinear marking slots.
 const cuts=k=>[...new Set(body.flat().map(p=>pxFix(p[k])))].sort((a,b)=>a-b);
 const X=cuts(0),Y=cuts(1),ts=[],z=1.2;
 const cells=Y.slice(1).map((v,j)=>X.slice(1).map((u,i)=>!body.slice(1).some(l=>inside([(X[i]+u)/2,(Y[j]+v)/2],l))));
 const quad=(a,b,c,d)=>ts.push([a,b,c],[a,c,d]);
 for(let j=0;j<cells.length;j++)for(let k=0;k<cells[j].length;k++){
  if(!cells[j][k])continue;
  const x=X[k],y=Y[j],u=X[k+1],v=Y[j+1];
  const A=[x,y,0],B=[u,y,0],C=[u,v,0],D=[x,v,0],E=[x,y,z],F=[u,y,z],G=[u,v,z],I=[x,v,z];
  quad(D,C,B,A);quad(E,F,G,I);
  if(!cells[j-1]?.[k])quad(A,B,F,E);
  if(!cells[j][k+1])quad(B,C,G,F);
  if(!cells[j+1]?.[k])quad(C,D,I,G);
  if(!cells[j][k-1])quad(D,A,E,I)
 }
 model.tris=ts;
 return model
}
function pxReadme(i,a){
 const b=pxBox(a),g=pxGeometry(i,a);
 return ['КОЛЛЕДЖ МЕДСИ   /   '+bpLabel(a,i)+'   /   '+b.name,
 'Коробка '+b.size.join(' × ')+' мм. Поставщик '+b.vendor+', '+b.sku+'   '+b.link,
 a.parcel===6?'TABOX. Примерить по центру. Окно от 167 × 74 мм. Шаг 55 мм, фиксация в двух точках. Подвески не должны касаться друг друга.':'',
 'До запуска собрать коробку и измерить чистое дно между стенками. Рабочий вкладыш '+pxSize(a)+' мм, заготовка '+g.raw+' × '+g.H+' мм. Примерить по одному листу. Для плотной посадки оставить 1–2 мм с каждой стороны. Если поле меньше, поменять размер в разделе «Упаковка».',
 'Печать на А4 без подгонки при 100 %. Для ручной работы — только Hand, тонкие штрихи прорезать. Для плоттера — Print и Cut по одному началу координат. Красный рез, голубой сгиб. Два вкладыша и две открытки 90 × 48 на листе. Этикетки Labels на самоклейке общие для всех серий, их заказывать один раз.',
 a.ribs?'Наметить сгибы с изнанки тупой биговкой. Координаты от левого края заготовки, мм — '+g.folds.join(' / ')+'. Два одинаковых ребра. Если смотреть на торец, от плоскости подняться на 6 мм, пройти 2 мм горизонтально и опуститься на 6 мм. Продолжить в плоскости. Прихватить каждое ребро снизу в двух местах прозрачным скотчем, удерживая ножки на расстоянии 2 мм.':'Плоский вариант. Девять прямых прорезей. Закрепить вкладыш на дне после установки игрушек.',
 'На каждую подвеску 26 см атласа шириной 3 мм. Продеть в ушко, оба конца протянуть через горизонтальную прорезь 5 мм. На обороте отрегулировать петлю, завязать, сложить и прихватить скотчем за ленту. Оставить край скотча загнутым для снятия.',
 'Из прозрачного полотна шириной 100 мм нарезать поперёк полоски 6 × 100 мм. Закруглить углы. Уложить поверх нижней части каждой подвески, концы продеть через пару вертикальных прорезей по 7 мм. Мягко подтянуть без прогиба. На обороте загнуть к середине, укоротить до 12–15 мм, прихватить скотчем. Клей касается только оборота и хвостов крепежа. Не давить на рога, ажур и заливку.',
 'Сложить пополам ещё 7 см ленты, закрепить скотчем сзади посередине нижнего края. Небольшой язычок вывести вверх для снятия. Надеть 4 прозрачных фотоуголка на собранный вкладыш и приклеить только их основания ко дну. Осторожно вынуть и вернуть вкладыш. Открытку закрепить ещё в четырёх уголках снаружи на дне или под глухой крышкой. '+(b.kind==='blind'?'Наклейку 90 × 42 мм разместить по центру крышки.':'Наклейку 60 × 22 мм разместить по центру передней стенки. Если мешает стык, перенести на оборот, рядом с открыткой.'),
 'Шаблон Jig — необязательный трафарет для разметки карандашом, 1,2 мм. Не резать ножом по пластику. Нанести тонкую ось каждого паза с отступом 0,5 мм от концов. Резать картон отдельно по стальной линейке. Проверить поле принтера и размеры после печати.',
 'Проба на всех трёх сериях. Полностью отверждённые сухие детали, чистые срезы. После пробной перевозки и пяти переворотов смещение менее 1 мм, касания, следов и давления крышки. Если видны потёртости, ослабить ленту и заменить плёнку более мягкой. Повторить проверку. Для снятия потянуть за нижний язычок, слегка выгнуть картон и вынуть из уголков. Затем освободить прозрачные полоски с изнанки и вытянуть петли через прорези.'].join('\r\n\r\n')
}
function pxFiles(i,a){
 return [['A4_Hand.svg',pxSheet(i,a)],['A4_Print.svg',pxSheet(i,a,'print')],['A4_Cut.svg',pxSheet(i,a,'cut')],['A4_Labels.svg',pxLabels(a)],['A4_Labels_Cut.svg',pxLabels(a,true)],['Jig.stl',stl(pxJig(i,a).tris)],['Jig.step',stepFile(pxJig(i,a),'Marking_Jig')],['Package.svg',pxRender(i,a)],['Assembly.txt','\uFEFF'+pxReadme(i,a)]]
}
function pxBtn(action,label,v='',cls='pill',active=null,ic=''){
 return '<button type="button" class="'+cls+(active?' on':'')+'" data-px="'+action+'" data-val="'+esc(v)+'" '+(active!==null?'aria-pressed="'+active+'"':'')+'>'+icon(ic)+label+'</button>'
}
function pxSwitch(a,k){
 const b={...a,parcel:k,ribs:k===6?false:a.ribs,pxW:0,pxH:0};
 return b
}
function pxPlanCaption(t){
 const {a}=t,b=pxBox(a),{quantity,box}=pxCosts(t);
 return '<p>'+b.name+' · '+b.size.join(' × ')+' мм. Вкладыш '+pxSize(a)+' мм, '+(a.ribs?'две складные перегородки':'без перегородок')+'. Две точки крепления на подвеску, четыре прозрачных уголка на вкладыш. На А4 два вкладыша и две открытки. Файлы печати и разметки в ZIP.</p>'+
 '<p>С примеркой и 3 % запаса нужно '+t.boxCount+' коробок. Купить '+quantity+' шт. по '+b.pack+' в пачке. '+(t.boxOrder>t.buyBox?'Выбрана выгодная оптовая ступень. ':'')+'Остаток сверх запаса '+num(box?.remain||0)+' шт. '+(a.outer?'Включена внешняя тара. ':'Транспортная тара своя. ')+(a.bags?'Включены пакеты.':'Без пакетов.')+'</p>'+nav('pack','Сравнить коробки и крепления','link noPrint','arrow')
}
function pxGallery(t){
 const a=t.a,b=pxBox(a),i=pxModel,g=pxGeometry(i,a),c=pxCosts(t),q=t.q;
 const btnMode=(v,l)=>pxBtn('view',l,v,'pill',pxMode===v);
 const target=Math.ceil((a.parcel===6?110:g.W*2/3)+52.2+4);
 const caption={show:b.kind==='frame'?'Окно показано условно. Для трёх исходных серий нужен проём по центру от '+target+' × 74 мм с запасом по 2 мм.':'Эскиз закрытой упаковки. Перед тиражом проверьте чистое дно и посадку крышки.',open:'Вид сверху. Лента проходит через ушко, прозрачный поясок обхватывает нижнюю часть.',mount:'Красным отмечены девять прорезей. Голубым показаны три прозрачные полоски по 6 × 100 мм.',back:'Вид сзади. Подогнуть хвосты к центру и закрепить скотчем. Бежевым показаны съёмные уголки.',paper:'Открытка 90 × 48 мм и общая этикетка. Пропорции логотипа сохранены.'};
 const drawing=pxMode!=='paper'?pxRender(i,a,pxMode):svg('<defs>'+shadow('pxShadow',1.2,1.8,1.9,.18)+'</defs><g filter="url(#pxShadow)">'+move(pxCard(i,a),7,12)+move(pxBadge(a),b.kind==='blind'?104:119,b.kind==='blind'?15:25)+'</g>','0 -6 201 86','Макет открытки и этикетки');
 return '<div class="pxHero"><section class="card pxPreview"><div class="pills">'+[0,1,2].map(n=>pxBtn('model',bpLabel(a,n),n,'pill',i===n)).join('')+'</div><div class="pxArt">'+drawing+'</div><div class="pxBottom"><div class="pills">'+btnMode('show','Крышка')+btnMode('open','Внутри')+btnMode('mount','Крепёж')+btnMode('back','Оборот')+btnMode('paper','Печать')+'</div><p class="small">'+caption[pxMode]+(!t.units[i]?' Эта серия сейчас вне тиража.':'')+'</p></div></section>'+
 '<section class="card pad pxChoice"><div class="between"><span class="kicker">'+b.shop+' · '+b.sku+'</span>'+ext(b.link,'К товару')+'</div><h2>'+b.name+'</h2><p>'+b.size.join(' × ')+' мм &nbsp; · &nbsp; '+rub(c.box?.price??b.price)+' / '+b.pack+' шт.</p><p class="small">'+b.note+'</p>'+
 '<h4>Как зафиксировать подвески</h4><div class="pills">'+pxBtn('ribs','Плоский вкладыш',0,'pill',!a.ribs)+(a.parcel===6?'':pxBtn('ribs','Два ребра',1,'pill',a.ribs))+'</div><p class="small">'+(a.ribs?'Две перегородки по 6 мм. Восемь сгибов и ещё 2 минуты на тройку.':'Лента сверху и прозрачная полоска снизу. Два крепления удерживают игрушку от поворота.')+'</p>'+
 '<div class="pxMoney"><div><small>Подарочная упаковка</small><strong>'+(q?rub(c.kit/q):'—')+'</strong><small>на набор без сборки</small></div><div><small>Закупить на '+q+' шт.</small><strong>'+rub(t.packBuy)+'</strong><small>'+(a.outer?'включая перевозочную тару':'без внешних коробов')+'</small></div></div>'+
 '<div class="buttons">'+pxBtn('zip','Шаблоны и 3D','', 'btn primary',null,'download')+pxBtn('jump','Сборка','pxMount','btn')+'</div></section></div>'
}
function pxCompare(t){
 const a=t.a;
 return sub('Коробки без принтов','<div class="pills">'+pxBtn('lot','План на 50',1,'pill',t.q===50&&a.single===4)+pxBtn('eighty','План на 80',80,'pill',t.q===80&&a.parcel===6)+pxBtn('lot','Три серии',0,'pill',a.single===0&&a.mode==='safe'&&t.q!==80)+nav('plan','К плану','link','arrow')+'</div>')+
 '<p class="small">Цены за целые пачки. TABOX и варианты с Ozon проверены 19 декабря, остальные цены ориентировочные. План на 50 — 22 комплекта из PLA и 28 из фанеры при исходной загрузке. «План на 80» открывает исходные три серии в TABOX с пробой 20 декабря и окном LCD 5 часов в день. «Три серии» пересчитывает тираж при текущей загрузке. Выбор меняет закупку и цену в плане выпуска.</p>'+
 '<div class="pxOptions">'+pxBoxes.map((b,k)=>{
  const v=k===a.parcel?t:batchCalc(pxSwitch(a,k)),p=pxCosts(v),picked=k===a.parcel;
  const pic=svg(rect(2,2,48,27,b.kraft?'#D3AA79':'#F9F9F9',1)+rect(2,29,48,5,b.kraft?'#AC8158':'#C9CAD7')+(b.kind==='blind'?logo('brand',28,26,15.5,true):rect(b.kind==='clear'?3:6,b.kind==='clear'?3:6,b.kind==='clear'?46:40,b.kind==='clear'?25:19,'#9DADD3',.6)+[12.5,26,39.5].map(x=>circ(5.5,'#fff',x,15.5)).join('')+path('M4 28L13 3H23L14 28Z','#ffffff41')),'0 0 52 36',b.name);
  return '<article class="card '+(picked?'pxPicked':'')+'"><button data-px="choose" data-val="'+k+'" aria-pressed="'+picked+'">'+pic+'<span><small>'+b.shop+' · '+b.size.join('×')+'</small><b>'+b.name+'</b><small>'+rub(p.box?.price??b.price)+' / '+b.pack+' шт. &nbsp; · &nbsp; '+(p.box?.packs||0)+' пач.</small></span><i>'+(picked?'✓':'')+'</i></button><div class="between"><span>'+(v.q?num(p.kit/v.q,1)+' ₽ / набор':'Выпуск 0')+'</span>'+ext(b.link,'Карточка')+'</div></article>'
 }).join('')+'</div><p class="tiny">Для сравнения включены целые пачки коробок, вкладыши, ленты, печать, уголки и фиксаторы. Транспортная тара, труд и необязательные пакеты указаны отдельно. Наличие и доставка по адресу в Москве не подтверждены. На Яндекс Маркете показана архивная цена.</p>'
}
function pxFolds(a){
 const g=pxGeometry(0,a);
 const X=g.W/3,draw=[];
 for(let i=1;i<=2;i++){
  const x=X*i-1;
  draw.push('H'+x+'v-6h2v6')
 }
 let y=stroke('M0 15'+draw.join('')+'H'+g.W,'#213E81',.85);
 for(let i=1;i<=2;i++){
  const x=X*i;
  y+=pxLine([x-6,16.3,x+6,16.3],'#62B4AE',1.25)+pxText('2 мм',x,6.6,3.8)+pxText('6 мм',x+4,12.9,3.6,'#2A4376','start')
 }
 const note=pxText('Вид с торца',0,6.8,3.6,'#42517E','start','Arial','font-weight="600"');
 return svg(y+note,'-2 0 '+(g.W+4)+' 20','Два сгиба от плоскости высотой 6 и шириной 2 миллиметра')
}
function pxMount(t){
 const a=t.a,b=pxBox(a),i=pxModel,g=pxGeometry(i,a);
 const sizeInput=(key,name,val,lo,hi)=>'<label class="field">'+name+'<input type="number" step="1" min="'+lo+'" max="'+hi+'" data-pxdim="'+key+'" value="'+val+'"></label>';
 const cuts=g.parts.map((o,k)=>bpRow([['Коза','Сердце','Медальон'][k],num(o.eye+o.margin,1)+' / '+num(o.top,1),num(o.lo+o.margin,1)+' и '+num(o.hi+o.margin,1),num(o.yb,1)])).join('');
 return '<section id="pxMount">'+sub('Как собрать набор',pxBtn('png','Схема SVG',0,'link',null,'download'))+
 '<div class="pxAssembly card pad"><div><div class="pxWhite">'+pxRender(i,a,'mount')+'</div><div class="pills">'+[0,1,2].map(n=>pxBtn('model',bpLabel(a,n),n,'pill',i===n)).join('')+'</div><p class="small">Прорези отмечены красным. Нижние пояски прозрачные. Ни клей, ни скотч не касаются подвесок.</p></div>'+
 '<ol class="pxSteps"><li><b>Вырезать карту и сделать 9 прорезей</b><p>Распечатать Hand в масштабе 100 %. Прорезать три горизонтали по 5 мм и шесть вертикалей по 7 мм. '+(a.ribs?'До установки игрушек согнуть два ребра по схеме ниже. Прихватить ножки снизу скотчем в двух местах на каждом ребре.':'Оставить картон плоским.')+'</p></li>'+
 '<li><b>Закрепить каждую подвеску сверху</b><p>26 см атласной ленты шириной 3 мм продеть в ушко. Оба конца увести в одну верхнюю прорезь. Сзади завязать, сложить и прихватить скотчем за ленту.</p></li>'+
 '<li><b>Ограничить боковой ход</b><p>Прозрачную плёнку шириной 100 мм нарезать поперёк по 6 мм. Скруглить углы. Уложить полоску поперёк нижней части игрушки, концы убрать в боковые прорези. Подтянуть без прогиба, оставить хвосты 12–15 мм, загнуть к центру и зафиксировать сзади скотчем. Оставить язычок для снятия.</p></li>'+
 '<li><b>Посадить карту в четыре фотоуголка</b><p>Снизу добавить петлю из 7 см ленты для подъёма. Надеть уголки на карту, снять защитный слой, прижать основания ко дну. Карту можно слегка выгнуть и вынуть. На пробе проверить сцепление уголков с картоном.</p></li>'+
 '<li><b>Закрыть и оформить</b><p>'+(b.kind==='blind'?'Наклейка 90 × 42 мм по центру крышки. Открытка в четырёх уголках изнутри.':'Этикетка 60 × 22 мм на передней стенке без перекрытия окна. Если там стык, перенести вниз. Открытка в четырёх уголках снаружи на дне.')+' Свободный наполнитель внутри не нужен.</p></li></ol></div>'+
 (a.ribs?'<div class="card pad space">'+pxFolds(a)+'<p class="small">Слева направо пройдите тупой биговкой по восьми меткам. Оба ребра поднимите к лицевой стороне. Бирюзовым показан скотч, удерживающий сгибы снизу.</p></div>':'')+
 '<details class="card space" data-fold="pxCut"><summary>Подогнать под купленную коробку · '+pxSize(a)+' мм</summary><div class="pad stack"><p>Измерьте чистое дно между внутренними стенками. Оставьте 1–2 мм с каждой стороны. Здесь задаются размеры готовой карты. Чертёж, трафарет и посадочные места пересчитаются без масштабирования украшений.</p>'+
 '<div class="pxSettings">'+sizeInput('pxW','Ширина карты, мм',g.W,180,Math.min(196,b.size[0]-2))+sizeInput('pxH','Высота карты, мм',g.H,84,Math.min(a.ribs?96:110,b.size[1]-2))+pxBtn('restore','Исходный размер','','btn')+'</div>'+
 '<p class="small">Диапазон по ширине 180–'+Math.min(196,b.size[0]-2)+' мм. Высота 84–'+Math.min(a.ribs?96:110,b.size[1]-2)+' мм. Уменьшать всё при печати нельзя. При ширине карты 180 мм нужен проём по центру от '+(a.parcel===6?167:177)+' × 74 мм. При меньшем проёме выбирайте прозрачную крышку. У самой широкой тройки три круга по 52,2 мм.</p>'+
 '<h3>'+bpLabel(a,i)+' · заготовка '+g.raw+' × '+g.H+' мм</h3>'+bpTable(['Деталь','Верх, X / Y','Низ, X₁ и X₂','Низ, Y'],cuts)+
 '<p class="small">Размеры до центров прорезей на развёртке от её левого верхнего угла. X вправо, Y вниз. '+(a.ribs?'Сгибы от левого края, мм — '+g.folds.map(n=>num(n,2)).join(' · ')+'. Подъём 6, полка 2, спуск 6.':'Плоская карта без сгибов.')+'</p></div></details>'+
 '<div class="grid2 space"><div class="card pad stack"><h3>Макеты для своей печати</h3><div class="pxCardArt">'+svg(move(pxCard(i,a),1,1),'0 0 92 50','Открытка')+'</div><div class="buttons">'+pxBtn('hand','А4 · '+bpLabel(a,i),0,'btn',null,'download')+pxBtn('labels','Этикетки',0,'btn',null,'download')+'</div><p class="small">Два вкладыша и две открытки на одном А4. Трафарет в смету не включён. Отдельно '+pxSealCount(a)+' этикеток на самоклейке. В ZIP есть чистая печать, рез, развёртки для ножа и трафареты STL и STEP для трёх серий. Печать только на совместимом носителе. Проверьте контрольные 50 мм и оттенок на пробе.</p></div>'+
 '<div class="card pad stack"><h3>Что проверить на пробе</h3><div class="pxBack">'+pxRender(i,a,'back')+'</div><p class="small">На обороте видны сложенные ленты и пояски. Пять раз переверните закрытую коробку, пронесите в пакете и откройте. Цель — сдвиг менее 1 мм, без царапин и следов давления. Проверьте уголки и возможность снять игрушки. Тест нужен на каждой серии.</p><p class="small">Трафарет нужен только для разметки. Печатать плашмя, 1,2 мм, один раз на серию. Штрихи можно нанести прямо на бумагу. Для ножа используйте стальную линейку.</p></div></div></section>'
}
function pxShopping(t){
 const {q,a}=t,{kit,bag,shipping,extra,quantity}=pxCosts(t),net=q*1000*(1-a.fee/100);
 const rows=t.rows.filter(r=>bpPackIds.includes(r.id));
 return sub('Закупка на '+q+' комплектов',batchBtn('csv','Смета CSV','','link','download'))+
 '<div class="card pad stack"><div class="pxSettings">'+batchTick('outer','Купить внешние короба')+batchTick('bags','Пакет к каждому набору')+batchInput('mountMin','На крепление, мин')+(a.outer?batchInput('inCarton','В коробе, шт.'):'')+'</div><div class="grid3">'+
 metric('Подарочная упаковка',rub(kit),quantity+' коробок с округлением')+
 metric('Внешняя тара и пакеты',rub(shipping+bag),'Короба '+rub(shipping)+' · пакеты '+rub(bag))+
 metric('Ручная работа сверх базовой',rub(extra),num(pxMinutes(a),1)+' мин на тройку до отбраковки')+'</div>'+
 (q?'<div class="info"><b>При продаже по 1 000 ₽</b> и удержаниях '+num(a.fee,1)+' % расчётный остаток за партию от '+rub(net-t.hard)+' до '+rub(net-t.basis)+'. Затраты с игрушками, работой, доставкой и упаковкой '+rub(t.basis/q)+'–'+rub(t.hard/q)+' на набор. Рекомендация плана '+rub(t.price)+' за любой набор. '+(t.lineFloor>1000?'При росте затрат для самой дорогой серии потребуется как минимум '+rub(batchCeil(t.lineFloor))+' за комплект с учётом удержаний.':'')+' '+nav('plan','Смотреть расчёт','link','arrow')+'</div>':'<p class="warn">В плане нет доступного выпуска. Проверьте смены и лимиты.</p>')+
 '<p>Ориентиры на 17–19 декабря 2026 г. Измените цены за упаковку в таблице. Дополнительный запас и склад меняются в плане. В стоимости закупки ниже нет труда, он уже включён в стоимость работы по сериям.</p>'+
 (q?bpTable(['Что купить','Нужно¹','Пачка','Цена пачки, ₽','Пачек','Купить','Всего'],rows.map(r=>bpRow([r.source?ext(r.source,r.name):r.name,num(r.need,2)+' '+r.unit,num(r.pack)+' '+r.unit,bpStock(r,'prices'),r.packs,num(r.packs*r.pack)+' '+r.unit,rub(r.buy)])).join('')):'')+
 '<div class="between"><b>На закупку, включая печать</b><h3>'+rub(t.packBuy)+'</h3></div><p class="tiny">¹ Перед вычетом склада и дополнительным запасом. На коробки 3 % и один образец, вкладыши по сериям с пробой, на атлас 6 %, плёнку 10 %.'+(a.parcel===6?' На скотч дополнительно 6 %.':'')+' По два вкладыша и две открытки на А4. Цветная печать по 24 ₽ за А4 — оценка. Бумага для вкладыша рассчитана на струйный принтер. Транспортные прокладки и скотч — бюджет. Уголки, плёнку и бумагу проверить на одном образце.</p></div>'+
 '<div class="card pad space stack"><h3>Доставка к 24 декабря</h3><p>20–21 декабря забрать коробки после подтверждения наличия. При выдаче проверить дно и окно. На пробе с настоящими подвесками проверить устойчивость всех трёх наборов и время сборки. После пробы нарезать вкладыши, 22–23-го упаковать первые партии. На 24-е оставить последние '+(t.days.length?batchSum(t.days.at(-1).arrive):0)+' наборов, контроль и передачу.</p><p>Внешний короб 500 × 300 × 200 мм. Примерка на 16 комплектов — по два в длину и ширину, четыре яруса. Разделить ярусы жёстким картоном с опорой на борта. Если крышки прогибаются, уменьшить число ярусов и изменить вместимость в расчёте. Заполнить пустоты по периметру. При вместимости '+a.inCarton+' шт. понадобится '+batchCeil(q/a.inCarton)+' внешних коробов. '+(a.outer?'Учтена покупка пачками по 5 шт.':'Используется своя тара.')+' Подписать серию и количество на торце. Не ставить груз на окна.</p></div>'
}
async function pxPrintDownload(button,eighty=false){
 const key=eighty?'medsiTabox80':'medsiTaboxPDF';
 const file=eighty?'MEDSI_TABOX_80.pdf':'MEDSI_TABOX_1to1.pdf';
 const label=button.textContent;
 try{
  button.disabled=true;button.textContent='Готовим PDF…';
  if(!window[key])await new Promise((ok,bad)=>{
   const script=document.createElement('script');
   script.src=eighty?'tabox-80.js?v=1':'tabox-print.js?v=1912p1';script.onload=ok;script.onerror=bad;document.head.append(script)
  });
  const str=atob(window[key]);
  if(!str.startsWith('%PDF-')||str.length!==(eighty?1515534:1513325))throw new Error('incomplete');
  const bytes=new Uint8Array(str.length);
  for(let i=0;i<bytes.length;i++)bytes[i]=str.charCodeAt(i);
  saveFile(file,bytes,'application/pdf')
 }catch(e){
  button.outerHTML=ext('https://github.com/STEP3DLab/Step3D/blob/main/content/medsi/'+file,'Открыть файл на GitHub');
  toast('PDF доступен по ссылке на GitHub')
 }finally{button.disabled=false;button.textContent=label}
}
function pxAvailability(t){
 const a=t.a,active=a.parcel===6,base=location.protocol==='file:'?'https://step3dlab.github.io/Step3D/content/medsi/':'';
 const eighty=active&&t.q===80&&t.units.join(',')==='24,24,32';
 const label=eighty?'Печать на 80 · PDF':'Примерка и печать · PDF';
 const proof=location.protocol==='file:'?ext(eighty?'MEDSI_TABOX_80.pdf':'MEDSI_TABOX_1to1.pdf',label):pxBtn('proof',label,eighty?'80':'','btn',null,'download');
 const plan80=eighty?'<p class="small"><b>'+t.units.map((q,i)=>bpLabel(a,i)+' · '+q).join(' &nbsp; / &nbsp; ')+'</b><br>На фотополимер выделено '+num(a.lcdHours,1)+' ч в день на весь парк при скорости '+num(a.lcd,1)+' игрушек/ч. На коробки с запасом нужно '+t.boxCount+' шт. Вкладыши по сериям — '+t.inserts.join(' / ')+' листов А4, этикетки — '+t.tags+'. В PDF на стр. 6 указана базовая смета для исходных трёх серий. Текущие цены и тираж — в таблице закупки.</p>':'';
 const required=pxCosts(t).quantity;
 const pilot='<div class="pills" style="margin:12px 0 8px"><b style="font-size:13px">Готовность пробных игрушек</b>'+[20,21,22].map(d=>pxBtn('pilot',d===20?'До 20-го вкл.':d+' декабря',d,'pill',a.single===0&&a.mode==='safe'&&(d===20?a.sample<=20:a.sample===d))).join('')+'</div><p class="tiny">Прогноз к 24 декабря зависит от даты пробы и загрузки мастерской. Дата самовывоза выбирается отдельно.</p>';
 return '<section class="card pad pxRush" style="border-color:#b3bde1;margin-bottom:16px"><div class="between"><div><div class="kicker">Проверка 19 декабря · Москва</div><h3 style="margin:.4em 0">TABOX · 25 штук за 550&nbsp;₽</h3></div><div class="buttons">'+
 (active?'':pxBtn('choose','Выбрать TABOX',6,'btn primary'))+proof+'</div></div>'+
 (active?pilot+plan80+'<p><b>Выпуск '+t.q+' шт. &nbsp; / &nbsp; Коробки '+required+' шт.</b> &nbsp; Корзина приняла 100 шт. за 2 200&nbsp;₽. Резерва нет.</p><p><b>Самовывоз 20–21 декабря</b> только после подтверждения количества и времени. «Фуд Сити», 2 этаж, 2-18-033, ежедневно с 9 до 18. '+ext('https://vipupack.ru/delivery','Как забрать')+' · <a href="tel:+79890471903">+7 989 047-19-03</a></p><p class="small">Для вкладыша '+pxSize(a)+' мм нужно ровное дно от '+(pxWidth(a)+2)+' × '+(pxHeight(a)+2)+' мм. Прозрачная часть по центру от 167 × 74 мм. Шаг 55 мм, без перегородок. Примерка на листе 1. PDF для карты 186 × 110 мм и исходных серий. Для своих настроек выберите «Шаблоны и 3D».</p>':
 '<p class="small">У WB для коробок с двойным бортом указано 24 декабря. Для Ozon срок не подтверждён. Для самовывоза в Москве есть вариант с компактным вкладышем. Размер окна надо проверить на месте.</p>')+
 '<details style="margin-top:10px"><summary>Сроки расходников и запасные варианты</summary><div class="stack" style="padding-top:12px"><p>При выборе TABOX в смете ниже открываются ссылки на замены. На WB ориентир для белой ленты, прозрачной плёнки, скотча и бумаги — 21 декабря. Для фотоуголков и самоклейки — 22-е, для внешних коробов — 23-е. Проверьте сроки и количество в своём пункте выдачи. Бумага 260 г/м² только для совместимого струйного принтера.</p><p>Если уголки задерживаются, приклейте снизу к бумаге четыре полоски двустороннего скотча и уберите открытку под вкладыш. Не заклеивайте хвосты креплений. При задержке плёнки три чистых прозрачных листа А4 дают до 294 полосок 6 × 100 мм. Проверьте края на царапины. Логотип есть на медальоне и открытке. Для перевозки подойдут и имеющиеся короба после примерки.</p><p>Если 100 штук нет, '+ext('https://p-tov.ru/product/kontejner-bumazhnyj-na-vynos-1000ml-200h120h40mm-eco-tabox-pro-s-oknom-czvet-belyj-osq-h1-225/','Протовар, Нахабино')+' предлагает короб на 225 шт. за 4 551,75 ₽. Если окно узкое, '+ext('https://upakovkaserp.ru/upakovka-dlya-konditerskikh-izdeliy/korobka-pod-shokolad/korobka-20-12-4sm-pryanik/','Упаковка Серпухов')+' предлагает пластиковую крышку и внутренний размер 200 × 120 × 40 мм, 80 штук по 66 ₽. Перед выездом уточните остаток, прозрачность и дату.</p></div></details></section>'
}
function packagePage(){
 if(pxClassic)return '<div class="pxSwitch">'+pxBtn('classic','← Упаковка трёх серий',0,'btn')+'</div>'+classicPackage();
 const t=batchResult=batchCalc(batchRead());
 return '<div class="pxLab">'+intro('Упаковка','Три подвески в одной коробке. Выбор меняет смету в плане выпуска.',pxBtn('classic','Другие макеты',1,'btn')+nav('plan','План · '+t.q+' шт.','btn','arrow'),'Колледж МЕДСИ &nbsp; / &nbsp; Зима 2027')+pxAvailability(t)+pxGallery(t)+
 (t.a.parcel===6?'':'<div class="card pad"><div class="buttons"><b style="margin-right:auto">Готовые тиражи на 50 и 75 наборов</b>'+ext('MEDSI_Packaging.pdf','Памятка PDF · 4 стр.')+'<a class="btn" href="'+'MEDSI_Packaging_Kit.zip" download>Макеты ZIP · 2,1 МБ ↓</a></div><p class="tiny">Для исходных трёх серий. Папка 01 — для пробы, 05 — для тиража на А4 с вкладышем 186 × 110 мм и белой коробкой с окном. Страницы в 05 уже повторены. Печатайте одну копию файла при 100 %. Если изменили размер или дизайн, выберите «Шаблоны и 3D» выше.</p></div>') +
 pxCompare(t)+pxMount(t)+pxShopping(t)+'</div>'
}
document.addEventListener('change',ev=>{
 const el=ev.target,k=el.dataset.pxdim;
 if(!k)return;
 const x=copy(batchRead());x[k]=el.value?clamp(Math.round(+el.value),+el.min,+el.max):0;batchChange(x,true);
 el.value=k==='pxW'?pxWidth(batchState):pxHeight(batchState)
});
document.addEventListener('click',ev=>{
 const button=ev.target.closest('[data-px]');if(!button)return;
 const {px:k,val:v}=button.dataset,a=batchRead(),i=pxModel;
 switch(k){
 case 'classic':pxClassic=!!+v;draw();window.scrollTo(0,0);break;
 case 'jump':$(v)?.scrollIntoView({block:'start'});break;
 case 'model':pxModel=+v;draw();break;
 case 'view':pxMode=v;draw();break;
 case 'ribs':batchChange({...a,ribs:!!+v,pxH:0});break;
 case 'restore':batchChange({...a,pxW:0,pxH:0});break;
 case 'choose':if(+v!==a.parcel)batchChange(pxSwitch(a,+v));pxMode='show';draw();document.querySelector('.pxHero')?.scrollIntoView({block:'start'});break;
 case 'proof':pxPrintDownload(button,v==='80');break;
 case 'eighty':batchChange(taboxEighty());pxMode='show';draw();document.querySelector('.pxRush')?.scrollIntoView({block:'center'});break;
 case 'pilot':batchChange({...a,sample:+v,single:0,mode:'safe'});break;
 case 'lot':batchChange({...a,...bpPlans[+v][2]});break;
 case 'hand':saveFile('MEDSI_'+bpFile(i,a)+'_A4_'+pxName(a)+'.svg',pxSheet(i,a),'image/svg+xml');break;
 case 'labels':saveFile('MEDSI_Labels_A4.svg',pxLabels(a),'image/svg+xml');break;
 case 'png':saveFile('MEDSI_Fix_'+bpFile(i,a)+'.svg',pxRender(i,a,'mount'),'image/svg+xml');break;
 case 'zip':{
  const files=[0,1,2].flatMap(n=>pxFiles(n,a).filter(([key])=>!key.includes('Labels')).map(([name,data])=>[bpFile(n,a)+'/'+name,data]));
  saveFile('MEDSI_Pack_'+pxBox(a).sku+'_'+pxName(a)+'.zip',zipFiles([...files,['A4_Labels.svg',pxLabels(a)],['A4_Labels_Cut.svg',pxLabels(a,true)]]));break
 }
 }
});
