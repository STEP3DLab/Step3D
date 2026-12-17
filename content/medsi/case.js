'use strict';
// All alternatives are separate production runs. Results never aggregate their capacities.
const caseDeal=1000;
let caseKey='mine',caseQty=0,caseExtra=0,caseFromZero=true,caseOnly=false,caseSort='cash',caseRate=1000;
const caseMoney=(from,to)=>Math.round(from)===Math.round(to)?rub(from):num(Math.min(from,to))+'…'+rub(Math.max(from,to));
const caseK=(v)=>'<span class="'+colorsign(v)+'">'+rub(v)+'</span>';
function caseOptions(st){
 let one=makeSet(7),two=makeSet(7),three=makeSet(7),four=makeSet(7);
 for(let t of one.items)Object.assign(t,{mat:'ply',glass:false,base:'#F0D8B5',ink:'#784A30',decor:'laser',logoMode:'mono'});
 for(let t of two.items)Object.assign(t,{mat:'pmma',glass:false,base:'#FFFFFF'});
 three.items[0].mat='epoxy';
 four.items[1]=copy(makeSet(7).items[1]);
 four.items[0]=copy(two.items[0]);four.items[2]=copy(two.items[2]);
 let entries=[
 ['mine','Мой набор · '+titleOf(st.d),copy(st.d)],
 ['birch','Кобальт · берёза',one],
 ['white','Кобальт · белый акрил',two],
 ['hybrid','Кобальт · сердце LCD',four],
 ['cast','Кобальт · литая коза',three],
 ...series.map(v=>[String(v.i),v.title,makeSet(v.i)])
 ];
 return entries.map(([key,title,d])=>{
  if(key!=='mine')for(let p of ['pack','colorBox','sleeve'])d[p]=st.d[p];
  const cfg={...st.cfg,price:caseRate,over:{},stock:caseFromZero?{}:st.cfg.stock,ready:st.cfg.ready<'2026-12-17'?'2026-12-17':st.cfg.ready,deadline:st.cfg.deadline>'2026-12-24'?'2026-12-24':st.cfg.deadline};
  const w={...st,cfg,d};
  const mats={resin:'LCD',pmma:'акрил',epoxy:'эпоксидка',ply:'фанера'};
  let method=d.items.map(t=>mats[t.mat]).join(' · ');
  if(new Set(d.items.map(t=>t.mat)).size===1)method=({ply:'Резка фанеры',pmma:'Резка акрила',resin:'Печать на LCD',epoxy:'Литьё эпоксидной смолы'})[d.items[0].mat];
  if(isStand(d))method+=' + подставка';
  if(key==='birch')method='Лазерная резка и гравировка берёзы';if(key==='white')method='Белый акрил с УФ-печатью';
  let run={key,title,method,w,days:shifts(cfg)};
  run.max=isBrand(d)?caseLimit(run):0;
  return run
 })
}
function caseTime(run,q){
 const e=estimate(run.w,false,q,true);
 // Growth in local work and machine times. The cure itself has its own setting.
 const slow={...e};
 for(let k of ['design','work','preLCD','preFDM','msla','laser'])slow[k]*=1.15;
 const p=plan(run.w,false,q,slow,run.days);
 return {e,p}
}
function caseLimit(run){
 let lo=0,hi=5001;
 while(hi-lo>1){let q=(hi+lo)>>1;if(caseTime(run,q).p.ok)lo=q;else hi=q}
 return lo
}
function caseCost(run,q,extra=caseExtra){
 const {e,p}=caseTime(run,q),c=run.w.cfg,markup=1.10;
 const fixed=['uv','aux','wash','lidink','print'];
 const rows=e.rows.map(r=>{
  let want=r.amount*(fixed.includes(r.k)?1:1+extra/100);
  let packs=Math.max(0,Math.ceil((want-r.stock)/r.pack-1e-9));
  return {...r,want,packs,spend:packs*r.price,remain:r.stock+packs*r.pack-r.amount}
 });
 const buy=sum(rows,'spend'),work=e.labor+e.one+e.machine;
 const high=(e.raw*markup+work*1.15)*(1+c.reserve/100)+e.addCost;
 const cash=e.profit+e.raw-buy,low=e.revenue-high,lowCash=low+(e.raw-buy)*markup;
 const cover=Math.max(high,high+(buy-e.raw)*markup);
 const ask=guidePrice(high/q,c.target),floor=guidePrice(cover/q,0),recommend=Math.max(1000,Math.ceil(Math.max(ask,floor)/50)*50);
 return {q,e,p,rows,buy,work,high,low,cash,lowCash,ask,floor,recommend,clear:Math.min(lowCash,low)>0,margin:caseRate>0?100*low/e.revenue:0}
}
function caseLots(run,q){
 let v=run.max;
 return [...new Set([1,3,5,8,10,15,20,25,30,40,50,60,70,80,90,100,120,150,200,300,500,1000,state.cfg.q,q,v].filter(n=>n>0&&n<=v&&(n>=10||n===q||n===v||v<10||n===state.cfg.q)))].sort((a,b)=>a-b)
}
function caseInfo(){
 const list=caseOptions(state),chosen=list.find(a=>a.key===caseKey)||list[0];
 const limit=Math.max(...list.map(a=>a.max)),desired=caseQty||state.cfg.q;
 const q=Math.min(limit,desired);
 let viable=list.filter(a=>a.max>=q&&q>0);
 let comparable=viable.filter(v=>v.key!=='mine'||!viable.some(b=>b.key!=='mine'&&JSON.stringify(b.w.d)===JSON.stringify(v.w.d)));
 for(const r of viable)r.x=caseCost(r,q);
 const ordered=comparable.sort((a,b)=>b.x.lowCash-a.x.lowCash||b.x.low-a.x.low);
 let pick=ordered.find(a=>a.x.clear);
 let by=ordered.slice();
 if(caseSort==='unit')by.sort((a,b)=>a.x.high-b.x.high);
 if(caseSort==='max')by.sort((a,b)=>b.max-a.max||b.x.lowCash-a.x.lowCash);
 let focus=Math.min(q,chosen.max);
 return {chosen,list,limit,q,desired,focus,x:focus?caseCost(chosen,focus):null,pick,by}
}
function caseAction(a,k){
 const h=caseInfo();
 switch(a){
  case 'caseLot':caseQty=+k;break;
  case 'caseStock':if(k==='stock'||k==='zero')caseFromZero=k==='zero';else caseExtra=+k;break;
  case 'caseList':caseOnly=!caseOnly;break;
  case 'caseRate':caseRate=+k;break;
  case 'caseSort':caseSort=k;break;
  case 'casePick':{let [id,n]=k.split(':');caseKey=id;if(n)caseQty=+n;break}
  case 'caseSave':return caseExport(h);
  case 'caseAdopt':case 'caseUse':{
   let r=h.list.find(v=>v.key===k);if(!r||!r.max)return;
   let count=Math.min(h.q,r.max);
   remember();state.d=copy(r.w.d);slot=0;state.cfg.q=count;state.cfg.price=caseRate;forget();persist();caseKey='mine';caseQty=0;
   navigate(a==='caseAdopt'?'cost':'studio');toast('Перенёс состав, тираж и цену. Склад и ставки сохранены.');return
  }
 }
 draw();
 if(a==='casePick')$('economicsDetail')?.scrollIntoView({block:'start'})
}
function caseExport(h){
 let rows=[['Колледж МЕДСИ','Обоснование цены','Готовность до 25.12.2026'],['Цена, ₽',caseRate,'Дозакупка, %',caseExtra,'Склад',caseFromZero?'С нуля':'С учётом остатков'],['Целевая маржа, %',state.cfg.target,'Резерв, %',state.cfg.reserve,'Брак, %',state.cfg.loss,'Ставка, ₽/час',state.cfg.wage],['Коробка',packs[state.d.pack][0],'Первая смена',h.chosen.days[0]||'—','Последняя смена',h.chosen.days.at(-1)||'—'],['Верхняя оценка','Цены фасовок и услуг +10%, время работы и машин +15%. Налоги, логистика и комиссии только в прочих.'],[],
 ['Серия','Состав','Тираж','В запуск','До','Лимит','Выручка','Себест. от','Себест. до','Результат от','Результат до','Закупка от','Закупка до','После закупки от','После закупки до','Цена при целевой марже с покрытием закупки']];
 for(const r of h.list)for(const q of caseLots(r,h.q)){
  const v=caseCost(r,q);
  rows.push([r.title,r.method,q,v.e.qty,v.p.by,r.max,v.e.revenue,v.e.unit,v.high/q,v.low,v.e.profit,v.buy,v.buy*1.1,v.lowCash,v.cash,v.recommend])
 }
 if(h.x){
  rows.push([],['Закупка',h.chosen.title,h.focus],['Позиция','Ед.','Расход','Запас на складе','Фасовка','Цена фасовки','Купить шт.','Сумма от','Сумма до','Остаток']);
  for(const r of h.x.rows)rows.push([r.name,r.unit,r.amount,r.stock,r.pack,r.price,r.packs,r.spend,r.spend*1.1,r.remain])
 }
 rows.push([],['Ценовые ориентиры', 'Цена', 'Условия','Источник'],...marketOffers);
 const str=rows.map(row=>row.map(v=>typeof v==='number'?String(+v.toFixed(3)).replace('.',','):'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n');
 saveFile('MEDSI_Obosnovanie.csv','\ufeff'+str,'text/csv;charset=utf-8')
}
const marketOffers=[
 ['FDPrints',420,'3 акриловые подвески 8 см с УФ-печатью, 20–50 наборов. При 51–99 шт. — 350 ₽. Подарочный короб не указан.','https://fdprints.ru/produkciya/novogodnie-igrushki-s-logotipom'],
 ['Mielo Masta',900,'3 украшения из массива дуба. Розничное предложение без расчёта персонализации колледжа.','https://mielomasta.ru/catalog/gifts/elochnye-igrushki-3'],
 ['NataLis_decor',1000,'3 силуэтные игрушки из эпоксидной смолы с декором. Розница на Ярмарке Мастеров.','https://www.livemaster.ru/item/57486228-suveniry-i-podarki-nabor-elochnyh-igrushek-3-sht-iz-epoksidno'],
 ['«Ёлочка»',1500,'3 ёлочки из эпоксидной смолы с блёстками. Цвет по заказу, розница на Ярмарке Мастеров.','https://www.livemaster.ru/item/55924584-suveniry-i-podarki-elochnye-igrushki-elochka-nabor-3-sht']
];
function caseMarkets(){
 return `<section class="space marketIntro">${sub('Сколько стоят три игрушки')}<p>Цены продавцов на 16 декабря 2026 года, без доставки. Оптовое предложение по акрилу и розничные работы из массива и смолы различаются по тиражам и отделке. Индивидуальные силуэты, примерка в коробку и сборка входят в нашу смету.</p><div class="caseMarket">${marketOffers.map(([title,price,note,url])=>`<article class="card"><small>${ext(url,title)}</small><strong>${rub(price)}</strong><p>${note}</p></article>`).join('')}</div></section>`
}
function casePage(){return '<h1>Обоснование</h1>'}
function caseSelector(h){
 const {chosen:r,limit,q,desired,list}=h;
 const steps=[...new Set([10,20,30,40,50,60,80,100,120,state.cfg.q,r.max,q].filter(k=>k&&k<=limit))].sort((a,b)=>a-b);
 const c=state.cfg;
 return `<div class="card pad stack caseSwitch">
 <div class="caseFlex"><div><h3>Тираж для сравнения</h3><div class="pills mt noPrint">${steps.map(n=>tab('caseLot',num(n),n,n===q)).join('')}<label class="caseFree"><input id="caseCount" type="number" min="1" max="${limit}" aria-label="Сравнить другой тираж" value="${q}"> шт.</label></div></div>
 <label class="field noPrint">Серия для разбора<select id="caseChoice">${list.map(v=>`<option value="${v.key}" ${r.key===v.key?'selected':''}>${v.title} · ${v.max?num(v.max)+' шт.':'нет смен'}</option>`).join('')}</select></label></div>
 <div class="caseControls noPrint"><div class="pills">${tab('caseStock','С нуля','zero',caseFromZero)}${tab('caseStock','С учётом склада','stock',!caseFromZero)}</div><div class="pills">${tab('caseStock','По потребности',0,!caseExtra)}${tab('caseStock','Купить ещё 10%',10,caseExtra===10)}</div>
 ${c.price!==caseDeal?`<div class="pills">${tab('caseRate','1 000 ₽',caseDeal,caseRate===caseDeal)}${tab('caseRate','Из сметы · '+rub(c.price),c.price,caseRate===c.price)}</div>`:''}${nav('cost','Ставки и график','link','edit')}</div>
 <p class="small">${dateStr(r.days[0])}–${dateStr(r.days.at(-1))} · смен ${r.days.length} · мастеров ${c.people} × ${num(c.hours,1)} ч при загрузке ${c.util}% · ${rub(c.wage)}/ч · брак ${num(c.loss,1)}% · резерв ${num(c.reserve,1)}% · ${packs[state.d.pack][0].toLowerCase()}. ${caseFromZero?'Закупка с нуля.':'Запасы из сметы.'} ${caseExtra?'К потребности добавлено 10% до округления фасовок.':'Минимум целых фасовок.'}</p></div>
 ${desired!==q&&limit?info('Для '+desired+' комплектов времени недостаточно. Максимум среди доступных серий — '+q+' шт. Ниже показан этот тираж.','warn'):''}`
}
function caseTable(h){
 const {q,pick,by,chosen,list}=h;
 const items=by.filter(r=>!caseOnly||r.x.clear);
 const explain=pick?`<div class="winner card"><div class="winImg">${board(pick.w.d,{lite:true})}</div><div class="winNote"><div class="kicker">Больше всего останется после закупки · ${num(q)} шт.</div><h2>${pick.title}</h2><p>${pick.method}. При выручке ${rub(pick.x.e.revenue)} после покупки фасовок, оплаты работ, оборудования и резерва останется <b>${caseMoney(pick.x.lowCash,pick.x.cash)}</b>. Готовность до ${dateStr(pick.x.p.by)}.</p>
 <div class="buttons noPrint">${btn('casePick','Разобрать расчёт',pick.key,'btn primary','arrow')}${btn('caseUse','В конструктор',pick.key,'btn','edit')}</div></div></div>`:info('Ни одна из доступных серий не покрывает все расходы в обоих сценариях. Проверьте тираж, цены и остатки на складе.','warn');
 const row=({title,method,x,key,max})=>`<tr ${key===chosen.key?'class="selCase"':''}><td>${btn('casePick',title,key,'link')}<small>${method}</small></td><td>${caseMoney(x.e.unit,x.high/q)}</td><td>${caseMoney(x.low,x.e.profit)}</td><td class="${colorsign(x.lowCash)}">${caseMoney(x.lowCash,x.cash)}</td><td>${rub(x.recommend)}</td><td>${dateStr(x.p.by)}<small>до ${max} шт.</small></td></tr>`;
 return explain+`<section class="space">${sub('Сравнение на '+num(q)+' шт.',`<div class="pills noPrint">${tab('caseList','Только в плюсе',0,caseOnly)}${['Остаток','Затраты','Выпуск'].map((n,i)=>tab('caseSort',n,['cash','unit','max'][i],caseSort===['cash','unit','max'][i])).join('')}</div>`)}
 <p class="small">Каждый вариант занимает мастерскую отдельно. Учитываем только серии, которые укладываются в срок даже при росте трудозатрат и машинного времени на 15%. В верхней оценке затрат цены материалов и услуг повышены на 10%. Упаковка общая для всех вариантов. Выберите серию, чтобы посмотреть остальные тиражи.</p>
 ${items.length?`<div class="tableBox mt"><table class="caseGrid"><thead><tr><th>Серия и материал</th><th>Себестоимость<br>за набор</th><th>По расходу<br>за партию</th><th>После закупки<br>за партию</th><th>Цена с запасом<br>за набор</th><th>Срок<br>и предел</th></tr></thead><tbody>${items.map(row).join('')}</tbody></table></div>`:info('В этом тираже нет вариантов с положительным результатом в обоих расчётах. Снимите фильтр или выберите другой тираж.')}
 <p class="small mt">В колонке «По расходу» списывается только использованная доля упаковок. В колонке «После закупки» учтены все купленные пачки и листы. Складские остатки имеют стоимость, даже если их не нужно покупать сейчас.</p></section>`
}
function caseDetail(h){
 const {chosen:r,focus:q,x}=h;
 if(!x)return `<section id="economicsDetail">${sub(r.title)}${info(isBrand(r.w.d)?'В графике нет времени даже на пробный выпуск этой серии. Выберите более быстрый способ.':'Сначала включите знак МЕДСИ на одной из игрушек.','warn')}${nav('studio')}</section>`;
 let {e,high,low,recommend,ask,floor,p,buy,rows}=x;
 const memo=caseCost(r,q,caseExtra?0:10);
 const c=state.cfg;
 const delta=Math.abs(buy-memo.buy);
 const gross=e.revenue;
 const need=caseRate?Math.ceil((gross-x.lowCash)/caseRate-1e-9):Infinity;
 const take=need<=q?'Чтобы покрыть затраты на всю партию в дорогом сценарии, нужно продать от '+need+' из '+q+' наборов по '+rub(caseRate)+'.':'В дорогом сценарии продажа всей партии после закупки даст дефицит '+rub(-x.lowCash)+'.';
 const costBreak=`<section class="caseSums"><div class="card pad"><h3>Куда уходят ${rub(gross)}</h3>
 ${line('Материалы и упаковка по расходу',rub(e.raw))}${line('Подготовка · '+num(e.design,0)+' мин',rub(e.one))}${line('Работа · '+num(e.work/60,1)+' ч',rub(e.labor))}${line('Станки и принтеры',rub(e.machine))}${line('Резерв и прочие расходы',rub(e.buffer+e.addCost))}${line('Себестоимость партии',rub(e.cost))}${line('Результат по расходу',caseK(e.profit))}${line('После покупки фасовок',caseK(x.cash))}<p class='mt small'>${take}</p></div>
 <div class="card pad"><h3>Какую цену поставить</h3>${line('По базовой смете · маржа '+c.target+'%',rub(e.recommended))}${line('Если вырастут расходы',rub(ask))}${line('Цена без убытка с закупкой',rub(floor))}${line('Цена с запасом',rub(recommend))}${line('Клиенту за набор',rub(Math.max(caseRate,recommend)))}
 <p class="mt">${caseRate>=recommend?'Можно сохранить цену '+rub(caseRate)+'. Она покрывает закупку и даёт целевую маржу даже при росте затрат.':x.clear?'По '+rub(caseRate)+' останется положительный результат, но до цены с целевой маржой в дорогом сценарии не хватает '+rub(recommend-caseRate)+' за комплект.':'Цена '+rub(caseRate)+' не гарантирует покрытия затрат. Проверьте склад или упростите технологию.'}</p>
 <p class="small mt">При марже ${c.target}% из выручки ${rub(caseRate)} на себестоимость отводится до ${rub(caseRate*(1-c.target/100))}. Делим верхнюю оценку затрат на ${num(1-c.target/100,2)} и округляем вверх до 10 ₽. Если закупка требует больше, повышаем цену до покрытия всей партии.</p></div></section>`;
 const seriesRow=n=>{
   const v=caseCost(r,n);
   return `<tr class="${q===n?'selCase':''}"><td>${btn('caseLot',num(n)+' шт.',n,'link')}</td><td>${v.e.qty}</td><td>${caseMoney(v.e.unit,v.high/n)}</td><td>${caseMoney(v.low,v.e.profit)}</td><td class="${colorsign(v.lowCash)}">${caseMoney(v.lowCash,v.cash)}</td><td>${rub(v.recommend)}</td><td>${dateStr(v.p.by)}</td></tr>`
 };
 return `<section id="economicsDetail"><div class="subhead"><h2>${r.title} · ${q} шт.</h2><div class="buttons noPrint">${btn('caseUse','В конструктор',r.key,'btn','edit')}${btn('caseAdopt','Перенести в смету',r.key,'btn primary','arrow')}</div></div>
 ${q<h.q?info('Эта серия не успевает к сроку при выбранном тираже. Показываем её отдельный расчёт на доступный максимум — '+q+' шт.','warn'):''}
 <p>${r.method} · в запуск ${e.qty} комплектов · готовность до ${dateStr(p.by)} · основное ограничение — ${p.limit.toLowerCase()}.</p>
 <div class="grid4 space caseFacts">${metric('Себестоимость набора',caseMoney(e.unit,high/q),'Цена продажи '+rub(caseRate),'main')}${metric('Результат по расходу',caseMoney(low,e.profit),'Весь тираж, до налогов',colorsign(low))}${metric('Купить на партию',caseMoney(buy,buy*1.1),'Целые фасовки и услуги')}${metric('После закупки',caseMoney(x.lowCash,x.cash),'Включая работу и резерв',colorsign(x.lowCash))}</div>
 ${costBreak}
 <details class="card space" data-fold="caseReceipts"><summary>Что купить на ${q} шт. · ${rub(buy)} в базовых ценах</summary><div class="pad stack"><p>При закупке с запасом 10% ${delta?'потребуется дополнительно '+rub(delta)+'.':'сумма не меняется. Минимальных фасовок достаточно.'} Остаток после выпуска можно использовать для других заказов.</p>
 <div class="tableBox"><table><thead><tr><th>Позиция</th><th>Расход</th><th>На складе</th><th>Фасовка</th><th>Купить</th><th>Сумма</th><th>Остаток</th></tr></thead><tbody>${rows.map(a=>`<tr><td>${a.name}</td><td>${num(a.amount,3)} ${a.unit}</td><td>${num(a.stock,2)}</td><td>${num(a.pack,2)} ${a.unit}</td><td>${a.packs}</td><td>${rub(a.spend)}</td><td>${num(a.remain,3)} ${a.unit}</td></tr>`).join('')}</tbody></table></div>
 <p class="small">Цены, упаковки и склад меняются в смете. Кнопка переноса применит серию, тираж и цену продажи, сохранив склад и ставки. Дополнительный запас закупки остаётся сценарием сравнения. Его спецификация доступна в CSV.</p></div></details>
 ${sub('Как меняется результат с тиражом')}<div class="tableBox"><table class="caseGrid"><thead><tr><th>Сдать</th><th>Запуск</th><th>Себестоимость<br>за набор</th><th>По расходу<br>за партию</th><th>После закупки<br>за партию</th><th>Цена с запасом</th><th>До</th></tr></thead><tbody>${caseLots(r,q).map(seriesRow).join('')}</tbody></table></div></section>`
}

function castingReport(h){
 const r=h.list.find(a=>a.key==='cast');
 const build=(copies,cycle=state.cfg.epoxyCycle)=>{
  let v={...r,w:{...r.w,cfg:{...r.w.cfg,copies,epoxyCycle:cycle}}};v.max=caseLimit(v);return v
 };
 const field=[...new Set([1,3,6,9,12,state.cfg.copies])].sort((a,b)=>a-b).map(k=>build(k)).filter(v=>v.max);
 const rows=field.map(v=>{
  let b=caseCost(v,v.max);
  return {k:v.w.cfg.copies,max:v.max,qty:b.e.qty,x:b}
 });
 const viable=rows.filter(a=>a.x.clear);
 const common=Math.min(r.max,h.q,...['7','birch','white','hybrid'].map(key=>h.list.find(v=>v.key===key).max));
 const test=common?['birch','white','hybrid','7','cast'].map(key=>{
  let v=h.list.find(b=>b.key===key);
  let a=caseCost(v,common);
  return `<tr><td>${btn('casePick',v.title,v.key+':'+common,'link')}<small>${v.method}</small></td><td>${caseMoney(a.e.unit,a.high/common)}</td><td>${rub(a.buy)}</td><td class="${colorsign(a.lowCash)}">${caseMoney(a.lowCash,a.cash)}</td><td>${v.max}</td></tr>`
 }).join(''):'';
 const c=r.w.cfg,stretched=build(c.copies,Math.max(c.epoxyCycle,36));
 let eq=estimate(r.w,false,1,true),toolRows=eq.rows.filter(a=>['resin','tin','petg'].includes(a.k)),costs=sum(toolRows,'used');
 const note=!rows.length?'По графику нет времени на готовую партию с новой оснасткой.':viable.length?'Для полного тиража закупка и работа окупаются при таком количестве форм на козу — '+viable.map(z=>z.k).join(', ')+'. Сначала проверьте реальное время выемки.':'При проверенных вариантах на предельном тираже нельзя уверенно покрыть одновременно закупку и работу. Для этого заказа разумнее обойтись без новых молдов. При повторном заказе оснастку можно использовать снова, если тест подтвердит её ресурс.';
 return `<section class="caseCasting">${sub('Стоит ли лить козу из эпоксидки')}
 <div class="card pad"><div class="caseSums"><div><h3>Сколько стоит один и тот же силуэт</h3><p class="mt">Сравниваем одну композицию «Кобальт». У версии из берёзы рисунок и знак выгравированы. На белом акриле пейзаж печатается по плоскости. Скруглённую кромку даёт LCD. В литом варианте коза из эпоксидки, сердце и медальон печатаются на LCD.</p><p class="mt"><b>${note}</b></p></div>
 <div><h3>Как расходуется время</h3><p class="mt">Мастер-модели на LCD и опалубки на FDM → доводка → силиконовые формы → пробная отливка → серия → финиш. На ${c.copies} гн. только сырьё для мастеров, опалубок и молдов стоит ${rub(costs)} по расходу.</p><p class="mt">${toolRows.map(t=>t.k==='resin'?'Смола для мастеров '+num(t.amount,1)+' г':t.k==='tin'?'силикон '+num(t.amount,1)+' г':'PETG '+num(t.amount,1)+' г').join(', ')}. Цикл ${c.epoxyCycle} ч даёт до ${r.max} наборов. ${c.epoxyCycle<36?'При 36 ч на цикл останется до '+stretched.max+' шт.':''} Точный срок выемки и полного отверждения подтвердите пробой.</p></div></div>
 ${test?`<h3 class="mt">Тот же силуэт · ${common} шт.</h3><div class="tableBox mt"><table class="caseGrid"><thead><tr><th>Способ</th><th>Затраты на набор</th><th>Купить от</th><th>После закупки за партию</th><th>Предел, шт.</th></tr></thead><tbody>${test}</tbody></table></div>`:''}
 ${rows.length?`<details data-fold="parallel" class="space card"><summary>Что дадут дополнительные формы</summary><div class="pad stack"><p>У каждой строки свой предельный тираж. Больше гнёзд ускоряют литьё, но требуют новых мастеров, силикона, печати и подготовки. После этого выпуск ограничивает ещё и LCD-печать двух других деталей.</p><div class="tableBox"><table><thead><tr><th>Гнёзд</th><th>Сдать</th><th>Заливок серии</th><th>Закупка от</th><th>На набор</th><th>После закупки за партию</th></tr></thead><tbody>${rows.map(({k,max,x})=>`<tr><td>${k}</td><td>${max}</td><td>${x.e.shots}</td><td>${rub(x.buy)}</td><td>${caseMoney(x.e.unit,x.high/max)}</td><td class="${colorsign(x.lowCash)}">${caseMoney(x.lowCash,x.cash)}</td></tr>`).join('')}</tbody></table></div></div></details>`:''}</div></section>`
}
function casePage(){
 if(caseRate!==1000&&caseRate!==state.cfg.price)caseRate=1000;
 const h=caseInfo(),c=state.cfg;
 return `<div class="business">${intro('Обоснование цены','Продажа по '+rub(caseRate)+' за комплект из трёх подвесок с упаковкой. Передача 25 декабря 2026 года.',(h.limit?btn('caseSave','Расчёт CSV','','btn','download'):'')+btn('print','Печать',0,'btn primary','print'))}
 ${h.limit?caseSelector(h)+caseTable(h)+caseDetail(h)+castingReport(h):`<div class="card pad stack"><h3>Нет доступного тиража</h3><p>При выбранных датах и мощности мастерской к 24 декабря не остаётся времени на выпуск. Проверьте первую рабочую смену, график и наличие материалов.</p>${nav('cost','Проверить график','btn primary','arrow')}</div>`}
 ${caseMarkets()}
 <details class="card space" data-fold="caseRules"><summary>Как читать цифры и ограничения</summary><div class="pad stack">
 <p>Выручка равна количеству переданных наборов, умноженному на цену. Все изделия предполагаются проданными. Показан расчётный результат до налогов. Доставка, комиссия, платёжные сборы и прочие расходы входят только в сумме, указанной в строке «Прочие» (сейчас ${rub(c.extra)}).</p>
 <p>Нижняя граница себестоимости получена при ставках из сметы. Верхняя добавляет к ценам материалов и услуг 10%, к длительности ручной работы, подготовки и станочных операций 15%. На оба сценария начисляется резерв ${num(c.reserve,1)}%. При росте затрат результат уменьшается. Это проверка устойчивости расчёта. Перед заказом уточните цены и сроки у поставщиков.</p>
 <p>Списываем материалы пропорционально расходу. Для закупки вычитаем склад, затем округляем до целых фасовок по каждому цвету и типу. При закупке с запасом 10% добавляем к количеству до вычета склада, кроме работ, печати, промывки и нормированных расходников. Резерв рассчитывается по расходу. Входящие остатки при учёте склада считаются ранее оплаченными. После закупки также вычитаем расчётную стоимость собственного труда и оборудования.</p>
 <p>В сравнении используются нормы для каждого тиража и объёмы деталей. Ручные поправки общего количества материала для одного заказа остаются в смете. Все серии считаются отдельно, без параллельного выпуска сквишей. Время считается с доступности материалов, не раньше 17 декабря, до конца 24 декабря. Сначала подготовка и технологические паузы, затем работа людей и станков параллельно. Пробу на лазере учитываем в подготовке, для печати рисунка резервируем смену. У литья отдельное время на силикон, тест и финиш. Для серии нужны свободные станки и подтверждённые сроки поставки. Предел выпуска — расчётная оценка, а не обещание отгрузки.</p>
 </div></details></div>`
}
document.addEventListener('change',e=>{
 if(e.target.id==='caseCount'){caseQty=clamp(Math.round(Number(e.target.value)||1),1,+e.target.max);draw()}
 if(e.target.id==='caseChoice'){caseKey=e.target.value;draw();$('economicsDetail')?.scrollIntoView({block:'start'})}
});

