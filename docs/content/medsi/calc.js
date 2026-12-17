'use strict';
// Pack prices are estimates for planning. Manufacturer instructions and the marketplace searches are distinct.
const goods={
 fasteners:['Крепёж М3 с гайками','шт.',50,440,'винты M3 45 мм с гайками шайбами 50 комплектов','По 4 винта на форму. Для большой формы проверьте длину 45–50 мм на собранных половинах. Используйте шайбы.'],
 ply:['Берёзовая фанера ФК 2/2','лист',5,968,'Фанера 600×400 3 мм 2/2 береза 5 листов','Фанера 600 × 400 × 3 мм. Раскладка до 45 круглых заготовок с полями или 36 арок. Сначала проверить кромку и внутренние слои.','ply'],
 pmma:['Акрил A3, прозрачный','лист',1,678,'Оргстекло ПММА прозрачное А3 420х297 3 мм литое','ПММА 420 × 297 × 3 мм. Уточнить размер у продавца. В смете 24 круга или 21 арка с одного листа. Для белой гравировки проверить матирование на обрезке.','pmma'],
 opal:['Акрил A3, цветной','лист',1,960,'Акрил ПММА молочный цветной 420х297 3мм лазер','ПММА 3 мм. Подобрать складской оттенок. Для нестандартного цвета использовать белый лист и печать по образцу.'],
 resin:['Печать мастер-моделей','г',1000,2593,'Anycubic стандартная серая смола 405 нм 1 кг','Серая смола LCD 405 нм. В расчёт печати заложен запас на поддержки. Режимы подобрать по инструкции к своей партии.','resin'],
 white:['Фотополимер, светлый','г',1000,2600,'белая смола для LCD 405 нм 1 кг','Белая смола 405 нм. Цветные варианты требуют окраски или готовой цветной смолы. Не добавлять краситель для эпоксидки в ванну.','white'],
 clear:['Прозрачный фотополимер','г',1000,3100,'смола LCD 405 нм high clear 1 кг прозрачная','Высокая прозрачность требует обработки. Для оттенка взять заводской цвет или проверить совместимое покрытие.','clear'],
 epoxy:['Artline Crystal Epoxy','г',1000,2000,'Artline Crystal Epoxy 1 кг набор с отвердителем','Эпоксидная система A + B, 1 кг. Для тонкой заливки 3–4 мм проверить выемку и срок полной прочности по этикетке выбранной партии.','epoxy','epoxyinfo'],
 tin:['Силикон для молдов 20A','г',1000,1550,'литьевой силикон для форм 20 шор А на олове 1 кг','Для эпоксидки. Ориентир по свойствам — Силифлекс 20. Аналог с маркетплейса может иметь другое время и пропорции. Держать отдельно от сквишей.','tin','tininfo'],
 petg:['PETG для опалубки и форм','г',1000,1350,'PETG без наполнителя натуральный 1.75 1кг','Печатать жёсткие стенки с герметичным дном. Для сквиша проверить поверхность на контрольной капле и предусмотреть разъём для выемки.','petg'],
 epcolor:['Колер для эпоксидки','мл',10,245,'краситель для эпоксидной смолы 10 мл прозрачный синий','Для прозрачности нужен совместимый прозрачный тонер, для опала — укрывистая паста. Расчётный запас не определяет дозировку.','epcolor'],
 gold:['Поталь в хлопьях','г',2,230,'поталь хлопья шампань для эпоксидной смолы 2 г','Проверить на пробе, особенно равномерность распределения мелких фрагментов.'],
 ink:['Грунт, колер и финиш','мл',100,520,'акриловая краска для дерева 100 мл матовая индиго','Для цветной заливки дерева или окраски смолы после печати. Резать чистую фанеру, затем красить. Состав и лак согласовать с основой.'],
 finish:['Изолирующее покрытие','мл',100,660,'лак для мастер модели из фотополимера 100 мл','Только система, проверенная с конкретным силиконом. Проба обязательна и после покрытия.'],
 uv:['Перенос рисунка','шт.',1,24,'УФ ДТФ наклейки на заказ 6 см','Условная ставка за рисунок до 60 мм на плоской детали. Выбрать прямую УФ-печать, трафарет или трансфер. Для настоящего золотого следа нужна металлизированная краска.'],
 ring:['Соединительные колечки','шт.',100,235,'колечки соединительные 5 мм бижутерия 100 штук','Примерить на образце. Кольцо должно свободно проходить через обе детали и полностью закрываться.','ring'],
 ribbon:['Атласная лента 6 мм','м',23,130,'лента атласная 6 мм 23 м синяя','26 см на одну подвеску по умолчанию. Образец сложить вдвое и протянуть в ушко. Закупку округляем по каждому цвету отдельно.','ribbon'],
 aux:['Расходники мастерской','набор',1,12,'наждачная бумага мелкая шлифовальные губки расходные материалы','Резерв на маскировку, очистку, абразивы и небольшие крепления.'],
 wash:['Постобработка печати','цикл',1,42,'жидкость для промывки фотополимерных моделей 1 л','Промывка, сушка, досветка. Для ванны брать средство по рекомендации изготовителя смолы.'],
 tools:['Комплект для замеса','шт.',50,490,'стаканчики мерные палочки для замеса силикона 50 штук','Чистые ёмкости и мешалки. Раздельные комплекты для силикона сквиша и оловянной формы.'],
 box:['Белый короб КС-047','шт.',10,570,'коробка белая 200х100х30 мм 20х10х3 самосборная 10 шт','План по 57 ₽ за штуку. Уточнить внутренний размер и сроки. Поставщик указывает 40 ₽ от 100 коробок. В калькуляторе цена меняется вручную.','box'],
 insert:['Вкладыш 250–300 г/м²','лист',50,700,'бумага плотная матовая А4 250 г 50 листов','Размер 192 × 92 мм. Два вкладыша с одного A4 с полями под обрез. Пробить три прорези для ленты.'],
 sleeve:['Обечайка 170–200 г/м²','лист',50,540,'бумага для печати матовая А4 180 г 50 листов','Два узких пояса или одна широкая обечайка с листа A4. Проверить допустимые поля принтера.'],
 lidink:['Нанесение на крышку','шт.',1,12,'краска для клише по картону синяя 30 мл','Условная ставка прямого нанесения на белую заготовку. Для штампа используйте одну краску, для цветного знака — прямую УФ-печать.'],
 print:['Печать и сборка обечайки','шт.',1,19,'двусторонний скотч 6 мм для картона 20 м','Плановая ставка на краску, склейку и биговку бумаги. Ручное время упаковки учтено в трудозатратах отдельно.'],
 sq:['EpoxyMaster SQUISH','г',1000,1449,'EpoxyMaster Squish силикон супермягкий для сквишей 1 кг','Обычная версия SQUISH SF-SQ-1000. A и B поровну по массе. Заложена матовая обработка поверхности после отверждения.','sq','sqinfo'],
 eco:['Ecoflex 00-30','г',900,4000,'Smooth-On Ecoflex 00-30 0.9 кг','Для более упругого образца. A и B поровну по массе. Рабочее время около 45 мин, отверждение 4 ч при 23 °C.','eco','ecoinfo'],
 scolor:['Колер для силикона','мл',10,220,'пигмент для платинового силикона 10 мл синий','Для мягкой смеси брать совместимый колер. Указан пример синего. Проверять оттенок и отверждение одной малой отливки.','scolor'],
 powder:['Покрытие от липкости','г',100,240,'тальк для сквишей без отдушек','Для SQUISH выбрать финиш по инструкции производителя. Делать пробу на следы и изменение тона после хранения.'],
 bag:['БОПП 80 × 120 с клапаном','шт.',100,189,'пакеты БОПП прозрачные 8х12 с клеевым клапаном 100 шт','Пробный пакет без натяга. Для крупного сердца взять 100 × 150 мм. Вкладывать после полного отверждения и проверки поверхности.','bag'],
 tag:['Карточка для сквиша','шт.',10,65,'визитка печать 50х70 картон мелованный 300','Печать 50 × 70 мм с фирменным блоком на лицевой стороне. Не окрашивать сам рельеф.']
};
const packKeys=['box','insert','sleeve','print','lidink'], squishKeys=['sq','eco','scolor','powder','bag','tag'];
const sizes=[[44,31,17,7.7355],[51,36,22,13.4492],[60,42,27,22.8454]];
const sVol=s=>s.ml||sizes[s.size][3];
function spec(key){return goods[key.split('@')[0]]}
function glabel(key){return spec(key)[0]+(key.includes('@')?' · '+key.split('@')[1]:'')}
function linkShop(key,vendor){
 const k=key.split('@')[0], row=spec(key),direct=({box:['obox','wbbox','ybox'],bag:['bag','sbag',''],ribbon:['ribbon','wire','']})[k]?.[vendor]||row[6];
 let link=sources[direct];
 const domains=['ozon.ru/','wildberries.ru/','market.yandex.ru/'];
 if(link&&link.includes(domains[vendor])&&(!key.includes('@')||k==='ribbon'&&['синяя','темно-синяя'].includes(colorWord(key.split('@')[1]))||k==='epcolor'&&colorWord(key.split('@')[1])==='синяя'))return [link,true];
 let needle=row[4];if(key.includes('@'))needle=needle.replace(' синяя','').replace(' индиго','').replace(' синий','')+' '+colorWord(key.split('@')[1]);let q=encodeURIComponent(needle);
 return [['https://www.ozon.ru/search/?text=','https://www.wildberries.ru/catalog/0/search.aspx?search=','https://market.yandex.ru/search?text='][vendor]+q,false]
}
function colorWord(h){
 const words={'FFFFFF':'белая','F4EAD3':'молочная','A8BEDC':'голубая','C9A254':'золотистая','BBA8E3':'сиреневая','192A54':'темно-синяя','4C4BFF':'синяя','731C38':'бордовая','161616':'черная','947054':'коричневая'};
 let dist=a=>[1,3,5].reduce((v,i)=>v+(parseInt(h.slice(i,i+2),16)-parseInt(a.slice(i-1,i+1),16))**2,0);
 return words[Object.keys(words).sort((a,b)=>dist(a)-dist(b))[0]]
}
function materialRows(amounts,c,sq,auto=false){
 const overrides=sq?c.overs:c.over;
 return Object.entries(amounts).filter(([k,x])=>x>0).map(([key,x])=>{
  let [name,unit,pack,price]=spec(key),k=key.split('@')[0];
  const stock=c.stock[key]||0,amount=(!auto&&overrides[key]!=null)?overrides[key]:x;
  let count=Math.ceil(Math.max(0,amount-stock)/pack-1e-9);
  count=Math.max(0,count);
  price=c.prices[key]??c.prices[k]??price;
  const density={sq:c.sqD,eco:1.07,epoxy:c.epoxyD,tin:c.tinD,resin:c.resinD,white:c.resinD,clear:c.resinD}[k];
  return {key,k,name:glabel(key),unit,pack,stock,price,amount,base:x,count,used:amount*price/pack,buy:count*price,left:stock+count*pack-amount,density,liters:density?amount/density/1000:0}
 })
}
function sum(a,what){return a.reduce((s,v)=>s+v[what],0)}
function shifts(c){
 let d=new Date(c.ready+'T12:00:00Z'),last=new Date(c.deadline+'T12:00:00Z'),out=[];
 for(;d<=last&&out.length<365;d.setUTCDate(d.getUTCDate()+1))if(c.weekends||![0,6].includes(d.getUTCDay()))out.push(d.toISOString().slice(0,10));
 return out
}
function estimate(st,sq=false,q=0,auto=false){
 const {d,s,cfg:c}=st;
 q=q||(sq?c.qs:c.q);
 const qty=Math.ceil(q/(1-c.loss/100)-1e-9),price=sq?c.ps:c.price;
 let req={},add=(k,v)=>req[k]=(req[k]||0)+v,hand=0,laser=0,msla=0,fdm=0,machine=0,setup=0,preDays=1,cycles=0,preLCD=0,preFDM=0,design=0,wait=0;
 let perShot=0,shots=0,prep=0,printed=0,casts=0;
 if(sq){
  const vol=sVol(s),wt=vol*(s.mix==='sq'?c.sqD:1.07);
  // One physical prototype and plain pigment test, then batch cycles.
  add(s.mix,(qty+1)*wt*1.075+5);
  add('scolor',Math.max(.45,(qty+1)*vol*.0018));
  if(s.mix==='sq')add('powder',(qty+1)*.24);
  if(s.mold==='fdm'){
   add('petg',c.sqmold*s.cav);preFDM=c.sqmold*s.cav*1.48;
  }else{
   add('resin',[55.1,88.3,156.1][s.size]*c.resinD*s.cav*1.18);add('wash',Math.ceil(s.cav/2));add('finish',s.cav*4);preLCD=Math.ceil(s.cav/2)*170;
  }
  shots=Math.ceil(qty/s.cav);perShot=s.cav;
  add('tools',shots+2);add('bag',q+1);add('tag',q);add('fasteners',s.cav*4);
  design=115+12*s.cav+(s.mold==='lcd'?45:0);
  hand=c.hands||2.8+(s.size===2?.52:0)+2.8/Math.min(qty,s.cav);
  if(!c.hands)hand=(2.8+(s.size===2?.52:0))+2.8*shots/qty;
  prep=1+(s.mold==='lcd'?1:0);
  wait=s.cycle;
 }else{
  let u=0,w=0,bases=0,arr=new Set(),laserWeight=0,customColor=0;
  const matCount=new Set(d.items.map(t=>t.mat)).size;
  hand=3.2+(d.pack===1?1.25:d.pack===2?.85:d.pack===3?0:d.pack>3?.6:.35);
  for(let t of d.items){
   let n=t.id/3|0,r=t.id%3,ml=vol(t);
   add('ribbon@'+t.ribbon,q*c.ribbon/100*1.05);
   if(cutHanger(n,r)){add('ring',qty*2);hand+=1.3}
   if(((n===10||n===19)&&r===0||n===16&&r===1)&&t.mat==='epoxy')add('gold',.009*qty);
   let paint=t.mat==='ply'&&!isNatural(t)||t.mat==='resin'&&!['#F5EDE2','#F9F2E8','#F6F1E7','#FFFFFF','#F7F5EF','#FFFAF4','#FFF9F2'].includes(t.base.toUpperCase())&&!t.glass;
   if(paint){add('ink'+(t.base?'@'+t.base:''),qty*2.3);hand+=1.35;customColor++}
   const monochrome=t.decor==='laser'&&['ply','pmma'].includes(t.mat);
   const decal=colorLogo(t)||!monochrome&&(colorPrint(t)||t.mat==='pmma'&&t.glass&&lum(t.ink)<.67||t.mat==='pmma'&&!t.glass&&(r===2||t.logo||n===11||n===12)||t.mat==='ply'&&(!isNatural(t)||!['#784A30','#72482E','#80532E','#423320','#802739'].includes(t.ink.toUpperCase()))||['resin','epoxy'].includes(t.mat)&&t.base!==t.ink&&(r===2||t.logo||[1,2,4,11,21].includes(n)));

   if(decal){add('uv',qty);hand+=.85}
   if(t.mat==='ply'||t.mat==='pmma'){
    let wood=t.mat==='ply';
    let key=wood?'ply':t.glass?'pmma':'opal@'+t.base;
    add(key,qty/(wood?(n===2||n===9?36:45):(n===2||n===9?21:24)));
    laserWeight+=([0,11].includes(n)?1:n===6?.84:n===9?.88:.53)+(decal?0:.29);
    bases++;hand+=wood?1.35:.97;
   }else if(t.mat==='resin'){
    let key=t.glass?'clear':'white';
    add(key,ml*qty*c.resinD*1.18);
    if(t.glass){add('finish',qty*1.6);hand+=1.8}
    if(t.glass)u+=qty;else w+=qty;
    hand+=2.18;
   }else{
    casts++;
    add('epoxy',(qty+1)*ml*c.epoxyD*1.1);
    add('epcolor@'+t.base,(qty+1)*ml*.003);
    add('resin',ml*c.resinD*1.2*c.copies);
    add('tin',c.tinMl*c.tinD*c.copies*1.09);
    add('petg',c.frame*c.copies);
    add('finish',2.3*c.copies);
    arr.add(t.base);hand+=2.75;
   }
  }
  if(isStand(d)){add('ply',qty*3/33);laserWeight+=1.56;hand+=1.6}
  if(casts){
   shots=Math.ceil(qty/c.copies);perShot=c.copies;
   preFDM=casts*c.copies*c.frame*1.5;
   preLCD=Math.ceil(casts*c.copies/4)*c.platetime;
   add('tools',(shots+1)*arr.size+Math.ceil(casts*c.copies/4));add('wash',Math.ceil(casts*c.copies/4));
   prep=1+Math.ceil(c.epoxyCycle/24);wait=c.epoxyCycle*60;
  }
  printed=Math.ceil(w/4)+Math.ceil(u/4);
  if(printed){add('wash',printed);msla=printed*c.platetime}
  laser=qty*c.laserm*laserWeight/3.6;
  if(d.pack===1)laser+=q*.72;
  hand=c.hand||hand+laser/qty;
  add('aux',qty);add('box',q);add('insert',q*.5);if(d.pack<3){add('sleeve',q*(d.pack===0?.5:1));add('print',q)}else if(d.pack>3)add('lidink',q);
  design=110+22*matCount+(bases?32:0)+(printed?55:0)+casts*(48+7*c.copies)+(isMix(d)?25:0)+(isStand(d)?20:0);
  if((customColor||req.uv)&&!casts)prep=1;
 }
 let work=qty*hand;
 machine=(msla+preLCD)*.82+(preFDM+fdm)*.58+laser*6;
 let rows=materialRows(req,c,sq,auto),raw=sum(rows,'used'),buy=sum(rows,'buy'),labor=work*c.wage/60,one=design*c.wage/60;
 let addCost=sq?c.extras:c.extra,subtotal=raw+machine+labor+one;
 let buffer=subtotal*c.reserve/100,cost=subtotal+buffer+addCost,unit=cost/q,revenue=q*price,profit=revenue-cost;
 const target=sq?c.targetSq:c.target;
 const recommended=Math.max(price,setPricing({raw,one,machine,labor,addCost,q,target,buy,sq},c).recommend),margin=revenue>0?profit/revenue*100:null;
 return {q,qty,rows,price,margin,recommended,target,raw,buy,one,machine,labor,unit,profit,revenue,cost,buffer,addCost,cash:profit+raw-buy,hand,work,design,laser,msla,preFDM,preLCD,casts,shots,perShot,prep,wait,printed}
}


// Schedule full preparation first. The slower of the equipment and staff determines each phase.
function plan(st,sq=false,q=0,e=null,days=null){
 const c=st.cfg;days=days||shifts(c);
 e=e||estimate(st,sq,q,true);
 const avail=c.hours*60*c.util/100;
 let designDays=Math.max(1,Math.ceil(e.design/(avail*c.people)),Math.ceil(e.preLCD/(avail*c.printers)),Math.ceil(e.preFDM/(avail*c.fdms)));
 let first=designDays+e.prep;
 const byHand=Math.ceil(e.work/(avail*c.people)),byLaser=Math.ceil(e.laser/(avail*c.lasers)),byLCD=Math.ceil(e.msla/(avail*c.printers));
 let limits=[['Сборка и отделка',byHand],['Лазер',byLaser],['Печать LCD',byLCD]];
 let daily=0,full=0;
 if(e.wait){
  if(sq){
   daily=Math.floor(avail/e.wait);
   // Overnight curing cannot increase shift throughput. A long cycle can finish on the next working day.
   full=daily?Math.ceil(e.shots/daily):e.shots+1;
   limits.push(['Формы для сквиша',full])
  }else{
   full=e.shots*Math.ceil(e.wait/1440)+1;
   limits.push(['Молды для смолы',full])
  }
 }
 limits.sort((a,b)=>b[1]-a[1]);
 let total=first+limits[0][1],free=days.length-first;
 return {first,days:days.length,total,free,limits,designDays,from:days[first],by:days[total-1],ok:days.length>=total,missing:Math.max(0,total-days.length),daily,limit:free<1?'Подготовка':limits[0][0]}
}
function maxBatch(st,sq=false,days=shifts(st.cfg)){
 let left=0,right=5001;
 while(right-left>1){
  let q=(left+right)>>1;
  if(plan(st,sq,q,null,days).ok)left=q;else right=q
 }
 return left
}
function findings(st,sq=false){
 let e=estimate(st,sq),days=shifts(st.cfg),p=plan(st,sq,0,e,days),max=maxBatch(st,sq,days);
 let start=0;
 for(let n=1;n<=Math.min(max,5000);n++){if(estimate(st,sq,n,true).profit>=0){start=n;break}}
 return {e,p,max,start}
}
function combine(st){
 let a=estimate(st),b=estimate(st,true),c=st.cfg,days=shifts(c),p1=plan(st,false,0,a,days),p2=plan(st,true,0,b,days);
 const first=p1.first+p2.first,avail=c.hours*60*c.util/100;
 const need=Math.max(Math.ceil((a.work+b.work)/(c.people*avail)),p1.total-p1.first,p2.total-p2.first);
 const agg={};
 for(const r of a.rows.concat(b.rows))agg[r.key]=(agg[r.key]||0)+r.amount;
 const combined=materialRows(agg,c,false,true);
 return {first,avail,days:days.length,total:first+need,ok:first+need<=days.length,combined,buy:sum(combined,'buy'),profit:a.profit+b.profit}
}
function maxJoint(st,sq=false){
 let lo=0,hi=5001;
 while(hi-lo>1){
  const q=(hi+lo)>>1;
  const w={...st,cfg:{...st.cfg,[sq?'qs':'q']:q}};
  if(combine(w).ok)lo=q;else hi=q
 }
 return lo
}
function best(st){
 const days=shifts(st.cfg);
 return series.map(({i,title})=>{
  let w={...st,d:makeSet(i)};
  const max=maxBatch(w,false,days);
  const a=estimate(w,false,st.cfg.q,true),b=max?estimate(w,false,max,true):null;
  return {i,title,max,u:a.unit,y:b?.profit||0}
 }).sort((a,b)=>(b.y>0)-(a.y>0)||b.max-a.max||b.y-a.y);
}


function guidePrice(unit,target=35){return Math.ceil(unit/(1-target/100)/10-1e-9)*10||0}

function setPricing(e,c,buy=e.buy){
 const high=(e.raw*1.1+(e.one+e.machine+e.labor)*1.15)*(1+c.reserve/100)+e.addCost;
 const cover=high-e.raw*1.1+buy*1.1;
 const economic=Math.max(guidePrice(high/e.q,e.target),guidePrice(cover/e.q,0));
 return {high,cover,recommend:e.sq?economic:Math.max(1000,Math.ceil(economic/50)*50)};
}

