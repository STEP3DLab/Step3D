
'use strict';
let finGroup='tech',finStatusFilter='all',finMats=new Set(['ply','pmma','resin','epoxy']),finMeasure='cash',finCureConfirmed=false,finFrame=0,finEditing=null;
const finMatNames={ply:'Фанера',pmma:'Акрил',resin:'Фотополимер',epoxy:'Эпоксидная смола'};
const finCaps=new Map();
try{let f=JSON.parse(localStorage.getItem('medsi.finance.27')||'null');if(f){caseFromZero=f.zero!==false;caseExtra=f.extra?10:0;finCureConfirmed=!!f.cure}}catch(_){}
function saveFinSettings(){try{localStorage.setItem('medsi.finance.27',JSON.stringify({zero:caseFromZero,extra:caseExtra,cure:finCureConfirmed}))}catch(_){}}
function finRunDefs(st){
 const canonical=makeSet(7);
 function recipe(mats,clear=false){
  let d=copy(canonical);
  d.items.forEach((t,i)=>{
   let m=mats[i];t.mat=m;t.ml=0;
   if(m==='ply'){Object.assign(t,{base:'#F0D8B5',ink:'#784A30',glass:false,decor:'laser',logoMode:'mono'})}
   else if(m==='pmma'){Object.assign(t,{base:clear?'#E6F0F5':'#FFFFFF',glass:clear,ink:clear?'#FFFFFF':'#234579',decor:clear?'laser':'print',logoMode:clear?'mono':'brand'})}
   else if(m==='resin'){Object.assign(t,{base:'#FFF9F2',glass:false,decor:'print',logoMode:'brand'})}
   else {Object.assign(t,{base:'#E5E6FA',glass:true,decor:'print',logoMode:'brand'})}
  });return d
 }
 const defs=[
 ['mine','Мой комплект',copy(st.d),'tech'],
 ['birch','Три из фанеры',recipe(['ply','ply','ply']),'tech'],
 ['white','Три из белого акрила',recipe(['pmma','pmma','pmma']),'tech'],
 ['clear','Три из прозрачного акрила',recipe(['pmma','pmma','pmma'],true),'tech'],
 ['lcd','Три из фотополимера',recipe(['resin','resin','resin']),'tech'],
 ['epoxy','Три из эпоксидки',recipe(['epoxy','epoxy','epoxy']),'tech'],
 ['hybrid','Акрил + печатное сердце',recipe(['pmma','resin','pmma']),'tech'],
 ['cast','Эпоксидная коза + LCD',recipe(['epoxy','resin','resin']),'tech'],
 ['castwood','Эпоксидная коза + фанера',recipe(['epoxy','ply','ply']),'tech'],
 ['castacrylic','Эпоксидная коза + акрил',recipe(['epoxy','pmma','pmma']),'tech'],
 ['original','Эпоксидка + LCD + фанера',recipe(['epoxy','resin','ply']),'tech'],
 ['heartwood','Литое сердце + фанера',recipe(['ply','epoxy','ply']),'tech'],
 ...series.map(v=>[String(v.i),v.title,makeSet(v.i),'series'])
 ];
 return defs.map(([key,title,d,group])=>{
  if(key!=='mine')for(let k of ['pack','sleeve','colorBox'])d[k]=st.d[k];
  let mats=d.items.map(t=>t.mat);
  let method=mats.every(m=>m===mats[0])?finMatNames[mats[0]]:mats.map(m=>finMatNames[m]).join(' · ');
  if(isStand(d))method+=' + подставка';
  return {key,title,group,d,mats,method}
 })
}
function finWorkspace(run,st,compare){
 const cfg={...st.cfg,stock:caseFromZero?{}:st.cfg.stock,over:compare&&run.key!=='mine'?{}:st.cfg.over,ready:st.cfg.ready<'2026-12-17'?'2026-12-17':st.cfg.ready,deadline:st.cfg.deadline>'2026-12-24'?'2026-12-24':st.cfg.deadline};
 return {...st,d:run.d,cfg}
}
function finPlan(w,e,stress=true){
 const slow={...e},c=w.cfg;
 if(stress){
  for(let k of ['design','work','preLCD','preFDM','msla','laser'])slow[k]*=1.15;
  if(e.casts){
   let cycle=finCureConfirmed?c.epoxyCycle:Math.max(36,c.epoxyCycle);
   slow.wait=cycle*60;slow.prep=1+Math.ceil(cycle/24);
  }
 }
 return plan(w,false,e.q,slow,shifts(c))
}
function finLimit(w){
 if(!isBrand(w.d))return 0;
 const {q,qs,price,ps,stock,prices,over,overs,marked,target,targetSq,extra,extras,...cfg}=w.cfg;
 const key=JSON.stringify([w.d,cfg,finCureConfirmed]);
 if(finCaps.has(key))return finCaps.get(key);
 let lo=0,hi=5001;
 while(hi-lo>1){
  let n=(hi+lo)>>1,e=estimate(w,false,n,true);
  if(finPlan(w,e).ok)lo=n;else hi=n
 }
 if(finCaps.size>200)finCaps.clear();finCaps.set(key,lo);return lo
}
function finCalc(run,st,n,compare=true,manual=false,withLimit=true){
 const w=finWorkspace(run,st,compare),c=w.cfg,q=Math.max(1,Math.floor(n)),e=estimate(w,false,q,!(manual||run.key==='mine'&&q===st.cfg.q));
 const extra=caseExtra;
 const fixed=['uv','aux','wash','lidink','print'];
 const rows=e.rows.map(r=>{
  const want=r.amount*(fixed.includes(r.k)?1:1+extra/100);
  const count=Math.max(0,Math.ceil((want-r.stock)/r.pack-1e-9));
  return {...r,count,spend:count*r.price,want,remain:r.stock+count*r.pack-r.amount}
 });
 const buy=sum(rows,'spend');
 const {high,cover,recommend}=setPricing(e,c,buy);
 const cash=e.revenue-(e.cost-e.raw)-buy;
 const stressCash=e.revenue-cover;
 const p=finPlan(w,e),pBase=finPlan(w,e,false),brand=isBrand(run.d);
 const cap=withLimit?finLimit(w):0;
 return {...run,w,e,rows,buy,high,cash,stressCash,profit:e.profit,stressProfit:e.revenue-high,p,pBase,brand,cap,recommend:Math.max(e.price,recommend),floor:recommend,feasible:brand&&p.ok}
}
function finFmt(a,b){
 if(Math.abs(a-b)<.5)return rub(a);
 return rub(Math.min(a,b)).replace(' ₽','')+'…'+rub(Math.max(a,b))
}
function finSigned(v){return (v>0?'+':'')+rub(v)}
function finSignedRange(a,b){
 let lo=Math.min(a,b),hi=Math.max(a,b);
 return Math.abs(lo-hi)<.5?finSigned(lo):finSigned(lo).replace(' ₽','')+' … '+finSigned(hi)
}
function finStatus(v){
 if(!v.brand)return ['Нет знака','muted'];
 if(!v.feasible)return ['Не успеваем','late'];
 if(v.cash<0||v.profit<0)return ['Убыток','loss'];
 if(v.stressCash<0||v.stressProfit<0)return ['Риск убытка','late'];
 return ['В плюсе','gain']
}
function finButton(key,label,val='',on=false){
 return '<button type="button" class="pill'+(on?' on':'')+'" data-fin="'+esc(key)+'" data-value="'+esc(val)+'" aria-pressed="'+!!on+'">'+label+'</button>'
}
function finFilter(v){
 if(finGroup!=='all'&&v.group!==finGroup&&v.key!=='mine')return false;
 if(!v.mats.some(m=>finMats.has(m)))return false;
 if(finStatusFilter==='ready'&&!v.feasible)return false;
 if(finStatusFilter==='gain'&&finStatus(v)[1]!=='gain')return false;
 if(finStatusFilter==='loss'&&!(v.feasible&&finStatus(v)[1]!=='gain'))return false;
 if(finStatusFilter==='late'&&v.feasible)return false;
 return true
}
function finSelectOptions(defs,selected){
 return ['tech','series'].map(g=>'<optgroup label="'+(g==='tech'?'Материалы на одной форме «Кобальт»':'Все коллекции')+'">'+defs.filter(r=>r.group===g).map(r=>'<option value="'+r.key+'" '+(r.key===selected?'selected':'')+'>'+esc(r.title)+'</option>').join('')+'</optgroup>').join('')
}
function finControls(compare,defs,chosen){
 const c=state.cfg,max=Math.max(150,c.q);
 return `<section class="card pad finControls noPrint">
 <div class="finFields"><label class="field">Количество готовых комплектов<input id="finQty" data-fin="qty" type="number" min="1" max="5000" inputmode="numeric" value="${c.q}"></label><label class="field">Продажа за комплект, ₽<input id="finPrice" data-fin="price" type="number" min="0" max="100000" inputmode="numeric" value="${c.price}"></label>
 ${compare?`<label class="field finSeries">Разобрать конкретный набор<select data-fin="series" id="finSeries">${finSelectOptions(defs,chosen.key)}</select></label>`:''}</div>
 <div class="finRange"><input id="finSlider" data-fin="slider" aria-label="Количество комплектов" type="range" min="1" max="${max}" step="1" value="${c.q}"><div class="between tiny"><span>1 комплект</span><span id="finSliderMax">${max} комплектов</span></div></div>
 <div class="pills">${[10,20,30,50,80,100,150].map(n=>finButton('lot',n+' шт.',n,c.q===n)).join('')}</div>
 <div class="finToggles"><label class="check"><input type="checkbox" data-fin="stock" ${!caseFromZero?'checked':''}> Использовать остатки со склада</label><label class="check"><input type="checkbox" data-fin="reserve" ${caseExtra?'checked':''}> Доп. закупка 10%</label></div>
 </section>`
}
function finSettings(compare){
 const c=state.cfg,df=(k,t)=>dataField(k,t);
 const list=[['wage','Работа, ₽/ч'],['people','Мастеров'],['hours','Часов в смене'],['util','Загрузка, %'],['loss','Брак, %'],['reserve','Резерв, %'],['target','Целевая маржа, %'],['extra','Прочие расходы, ₽'],['lasers','Лазеров'],['printers','LCD-принтеров'],['fdms','FDM-принтеров'],['laserm','Лазер, мин/тройку'],['platetime','LCD, мин/платформу'],['hand','Мин/набор (0 = авто)']];
 return `<details class="card space noPrint" data-fold="financeSettings"><summary>Настроить расчёт и сроки</summary><div class="pad stack">
 <div class="fields x4">${list.map(([k,t])=>df(k,t)).join('')}${['ready','deadline'].map((k,i)=>`<label class="field">${i?'Последний день производства':'Материалы готовы с'}<input type="date" data-field="${k}" data-scope="cfg" value="${c[k]}" min="2026-12-17" max="2026-12-24"></label>`).join('')}</div>
 ${chk('weekends','Работаем и в выходные',c.weekends)}
 <div class="divider"></div><h3>Литьё эпоксидной смолы</h3><div class="fields x4">${[['copies','Гнёзд на каждую форму'],['epoxyCycle','Цикл выемки, ч'],['tinMl','Силикон, мл/гнездо'],['frame','Опалубка, г/гнездо'],['epoxyD','Эпоксидка, г/мл'],['tinD','Силикон, г/мл'],['resinD','LCD, г/мл'],['ribbon','Лента, см/игрушку']].map(([k,t])=>df(k,t)).join('')}</div>
 <label class="check"><input type="checkbox" data-fin="cure" ${finCureConfirmed?'checked':''}> Цикл литья подтверждён пробной отливкой</label>
 <p class="tiny">Без пробы в расчёте срока используется минимум 36 ч на цикл. Для тонких отливок Artline может потребоваться до 72 ч и более. <a href="https://artline-shop.ru/epoksidnaya-smola-yuvelirnaya-crystal/" target="_blank" rel="noopener">Инструкция производителя</a>.</p>
 ${compare?'':`<h4>Объём каждой игрушки, мл (0 = из модели)</h4><div class="fields x3">${state.d.items.map((t,i)=>dataField('ml',(i+1)+' · '+roles[t.id%3],'piece'+i,t.ml)).join('')}</div>`}
 ${btn('resetRates','Сбросить параметры','','link','reload')}</div></details>`
}
function finStats(v,secondary=false){
 const {e,cap,p}=v,[s,cls]=finStatus(v),remaining=v.stressCash;
 const controls=v.key==='mine'?nav('studio','Изменить набор','btn','edit'):(v.feasible?finButton('adopt','В смету',v.key):'')+finButton('construct','В конструктор',v.key);
 return `<section class="finFocus" id="${secondary?'finActual':'finFocus'}">
 <div class="finChosen card"><div class="finThumb">${board(v.d,{lite:true})}</div><div><small>${esc(v.method)}</small><h2>${esc(v.key==='mine'?titleOf(v.d):v.title)}</h2><span class="finTag ${cls}">${s}</span><p class="tiny">Тираж ${e.q} компл. = ${e.q*3} игрушек · запуск ${e.qty} компл.</p><div class="buttons noPrint">${controls}</div></div></div>
 ${!v.feasible?`<div class="card pad finBlocked"><h3>${!v.brand?'Нужен фирменный знак':'Запрошенный тираж не выполнить к 25 декабря'}</h3><div class="between"><div><p>Запрошено: <b>${e.q}</b> · максимум: <b>${cap} компл.</b> · цена заказа: <b>${rub(e.price)}</b>.</p><small>${!cap?'Нет доступных смен для выпуска даже одного комплекта при этих условиях.':'Нельзя рассчитывать прибыль на недоступный к сроку тираж.'}</small></div>${cap?finButton('lot','Рассчитать '+cap+' компл.',cap):''}</div></div>`:`<div class="finMetrics">${metric('Себестоимость 1 комплекта',finFmt(e.unit,v.high/e.q),'Цена продажи '+rub(e.price),'main')}
 ${metric('Результат после закупки',finSignedRange(v.stressCash,v.cash),'Вся партия · до налогов',colorsign(remaining))}
 ${metric('После закупки на 1 комплект',finSignedRange(v.stressCash/e.q,v.cash/e.q),'С учётом целых фасовок',colorsign(remaining))}
 ${metric('Максимум до 25.12',num(cap)+' компл.','Готовность '+dateStr(p.by),'positive')}</div>
 <div class="finSmallStats"><span>Выручка <b>${rub(e.revenue)}</b></span><span>Закупка <b>${finFmt(v.buy,v.buy*1.1)}</b></span><span>По расходу <b class="${colorsign(v.stressProfit)}">${finSignedRange(v.stressProfit,v.profit)}</b></span><span>Цена предложения <b>${rub(v.recommend)}</b></span></div>
 ${v.recommend>e.price?info('Вы указали '+rub(e.price)+'. С учётом закупки, целевой маржи и минимума за набор рекомендуем '+rub(v.floor)+'.', 'warn'):''}`}
 </section>`
}
function finVal(v,which,stress){
 return which==='cost'?(stress?v.high/v.e.q:v.e.unit):which==='profit'?(stress?v.stressProfit:v.profit):(stress?v.stressCash:v.cash)
}
function finCurve(v,compare){
 if(v.cap<1)return '';
 const n=Math.max(2,Math.min(v.cap,Math.max(30,v.e.q,200))),step=Math.max(1,Math.ceil(n/96));
 const qs=[...new Set([1,...Array.from({length:Math.ceil(n/step)},(_,i)=>Math.min(n,(i+1)*step)),Math.min(v.cap,v.e.q),...(v.cap&&v.cap<=n?[v.cap]:[])])].filter(q=>q<=v.cap).sort((a,b)=>a-b);
 const vals=qs.map(q=>{let x=finCalc(v,state,q,compare,false,false);return [q,finVal(x,finMeasure,false),finVal(x,finMeasure,true)]});
 const cost=finMeasure==='cost',ref=cost?v.e.price:0;
 const arr=vals.flatMap(x=>x.slice(1));arr.push(ref,finVal(v,finMeasure,true),finVal(v,finMeasure,false));
 let lo=Math.min(0,...arr),hi=Math.max(0,...arr);if(hi===lo)hi=lo+1;
 const mobile=typeof window!=="undefined"&&window.innerWidth<600,W=mobile?390:720,H=mobile?245:280,L=mobile?61:79,R=mobile?12:19,T=24,B=43,xx=q=>L+(q-1)/(n-1)*(W-L-R),yy=z=>T+(hi-z)/(hi-lo)*(H-T-B);
 const path=i=>vals.map((x,j)=>(j?'L':'M')+xx(x[0]).toFixed(2)+' '+yy(x[i]).toFixed(2)).join(' ');
 const ticks=Array.from({length:5},(_,i)=>lo+(hi-lo)*i/4);
 const xt=[...new Set([1,Math.round(n/4),Math.round(n/2),Math.round(n*3/4),n])];
 const qx=xx(v.e.q),cy=yy(finVal(v,finMeasure,true)),bx=xx(Math.max(1,Math.min(n,v.cap||1)));
 const label=cost?'Себестоимость, ₽/комплект':finMeasure==='profit'?'Результат по расходу, ₽':'Результат после закупки, ₽';
 return `<div class="card pad finGraph"><div class="between finGraphHead"><div><h3>Как результат меняется с тиражом</h3><small>${label}</small></div><div class="pills noPrint">${[['cash','После закупки'],['profit','По расходу'],['cost','Себестоимость']].map(([k,l])=>finButton('measure',l,k,k===finMeasure)).join('')}</div></div>
 <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}; выбранный тираж ${v.e.q}"><rect x="${bx}" y="${T}" width="${Math.max(0,W-R-bx)}" height="${H-T-B}" fill="#f3e9e5" opacity="${v.cap<n?.8:0}"/>
 ${ticks.map(z=>`<line x1="${L}" y1="${yy(z)}" x2="${W-R}" y2="${yy(z)}" stroke="#e4e7ee"/><text x="${L-8}" y="${yy(z)+4}" text-anchor="end" font-size="12" fill="#58677b">${esc(num(z))}</text>`).join('')}
 <line x1="${L}" y1="${yy(ref)}" x2="${W-R}" y2="${yy(ref)}" stroke="#657087" stroke-dasharray="5 4"/>
 <path d="${path(1)}" fill="none" stroke="#4c4bff" stroke-width="2.7" stroke-linejoin="round"/><path d="${path(2)}" fill="none" stroke="#bd7442" stroke-width="2.4" stroke-dasharray="5 3" stroke-linejoin="round"/>
 <line x1="${qx}" y1="${T}" x2="${qx}" y2="${H-B}" stroke="#7b85a1" stroke-dasharray="3 3"/><circle cx="${qx}" cy="${cy}" r="5" fill="#bd7442" stroke="white" stroke-width="2"><title>${v.e.q} компл.: ${rub(finVal(v,finMeasure,true))}</title></circle>
 ${xt.map(q=>`<text x="${xx(q)}" y="${H-22}" font-size="12" fill="#58677b" text-anchor="middle">${q}</text>`).join('')}
 <text x="${W-R}" y="${H-5}" text-anchor="end" fill="#58677b" font-size="12">комплектов</text></svg>
 <div class="finLegend"><span><i style="background:#4c4bff"></i>Базовый расчёт</span><span><i style="background:#bd7442"></i>Рост затрат</span><span><i style="background:#f0ded5"></i>За пределом срока</span><span>${cost?'Пунктирная ось — цена продажи':'Нулевая линия — безубыточность'}</span></div>
 <p class="tiny">${v.e.q} компл.: <b>${finMeasure==='cost'?finFmt(finVal(v,finMeasure,true),finVal(v,finMeasure,false)):finSignedRange(finVal(v,finMeasure,true),finVal(v,finMeasure,false))}</b>${!compare&&Object.keys(state.cfg.over).length?' · график по нормам, карточки — с ручным расходом':''}.</p></div>`
}
function finFilters(){
 return `<div class="card pad finFilter noPrint"><div class="finFilterTop"><div class="pills">${[['tech','Технологии'],['series','22 коллекции'],['all','Все варианты']].map(([k,l])=>finButton('group',l,k,k===finGroup)).join('')}</div><label class="field">Показывать<select data-fin="status">${[['all','Все, включая убытки'],['ready','Успеваем к сроку'],['gain','Только в плюсе'],['loss','Убыток или риск'],['late','Не успеваем']].map(([k,l])=>`<option value="${k}" ${finStatusFilter===k?'selected':''}>${l}</option>`).join('')}</select></label></div>
 <div class="between finFilterActions"><small>Фильтр включает все наборы с отмеченными материалами, в том числе смешанные.</small>${finButton('focus','↑ К выбранному расчёту')}</div><div class="finToggles">${Object.entries(finMatNames).map(([k,l])=>`<label class="check"><input type="checkbox" data-fin="filtermat" value="${k}" ${finMats.has(k)?'checked':''}> ${l}</label>`).join('')}</div></div>`
}
function finBars(rows){
 if(!rows.length)return info('Нет вариантов по выбранным фильтрам.');
 const scale=Math.max(1,...rows.filter(v=>v.feasible).map(v=>Math.abs(finVal(v,finMeasure,true))));
 return `<div class="card pad finBars"><h3>${finMeasure==='cost'?'Себестоимость за комплект':finMeasure==='profit'?'Результат по расходу за партию':'После закупки за партию'} · при росте затрат</h3>
 ${rows.map(v=>{
  let z=v.feasible?finVal(v,finMeasure,true):0,p=Math.min(50,Math.abs(z)/scale*50),cl=finMeasure==='cost'?'cost':z<0?'loss':'gain';
  return `<button type="button" class="finBarRow ${v.key===caseKey?'selected':''} ${!v.feasible?'unready':''}" data-fin="choose" data-value="${v.key}" aria-label="${esc(v.title+' '+rub(z)+' '+finStatus(v)[0])}"><span>${esc(v.title)}<small>${!v.feasible?'Максимум '+v.cap+' компл.':v.key==='mine'?'Текущий состав':''}</small></span><span class="finTrack"><i class="${cl}" style="left:${z<0?50-p:50}%;width:${p}%"></i></span><b class="${finMeasure==='cost'?'':colorsign(z)}">${!v.feasible?'—':finMeasure==='cost'?rub(z):finSigned(z)}</b></button>`
 }).join('')}<small>Нажмите на строку для разбора. Без полосы — тираж не успевает к сроку.</small></div>`
}
function finTable(rows,selected){
 return `<div class="finTable"><div class="finTableHead"><span>Серия / технология</span><span>Себест. 1 компл.</span><span>По расходу, партия</span><span>После закупки, партия</span><span>После закупки, 1 компл.</span><span>До 25.12</span></div>${rows.map(v=>{
  let [s,cls]=finStatus(v),q=v.e.q;return `<button type="button" class="finTableRow ${selected===v.key?'selected':''}" data-fin="choose" data-value="${v.key}"><span class="finName"><b>${esc(v.title)}</b><small>${esc(v.method)}</small><span class="finTag ${cls}">${s}</span></span><span data-label="Себестоимость / комплект">${v.feasible?finFmt(v.e.unit,v.high/q):'—'}</span><span data-label="По расходу / партия" class="${colorsign(v.stressProfit)}">${v.feasible?finSignedRange(v.stressProfit,v.profit):'—'}</span><span data-label="После закупки / партия" class="${colorsign(v.stressCash)}"><b>${v.feasible?finSignedRange(v.stressCash,v.cash):'—'}</b></span><span data-label="После закупки / комплект" class="${colorsign(v.stressCash)}">${v.feasible?finSignedRange(v.stressCash/q,v.cash/q):'—'}</span><span data-label="Предел к сроку"><b>${v.cap} компл.</b><small>${v.feasible?'до '+dateStr(v.p.by):'выше предела'}</small></span></button>`
 }).join('')}</div>`
}
function finBreakdown(v,compare){
 const e=v.e,price=e.price,need=price>0?Math.ceil((e.revenue-v.stressCash)/price):null;let breakEven=0;for(let n=1;n<=v.cap;n++){const x=finCalc(v,state,n,compare,false,false);if(x.feasible&&x.stressCash>=0&&x.stressProfit>=0){breakEven=n;break}}
 const costLines=[['Материалы и упаковка',e.raw],['Мастер-модели / подготовка',e.one],['Сборка и отделка',e.labor],['Станки',e.machine],['Резерв и прочие',e.buffer+e.addCost]];
 let total=e.cost;
 return `<div class="grid2 space finBreak"><div class="card pad"><h3>Структура себестоимости</h3><div class="finStackBar">${costLines.map(([l,z],i)=>`<i style="width:${total?z/total*100:0}%;background:${['#7388bd','#b0b9d9','#4c4bff','#91c4c5','#d3b59c'][i]}" title="${esc(l+' '+rub(z))}"></i>`).join('')}</div>${costLines.map(([l,z])=>line(l,rub(z))).join('')}${line('Итого на партию',rub(total))}${e.casts?line('Сырьё для оснастки (включено)',rub(sum(e.rows.filter(r=>['tin','resin','petg'].includes(r.k)),'used'))):''}</div>
 <div class="card pad"><h3>Окупаемость и срок</h3>${line('Себестоимость / компл.',finFmt(e.unit,v.high/e.q))}${line('Цена без убытка с закупкой',rub(guidePrice((e.revenue-v.stressCash)/e.q,0)))}${line('Порог с минимумом 1 000 ₽ · маржа '+v.w.cfg.target+'%',rub(v.floor))}${line('Рекомендуемая продажа',rub(v.recommend))}${line('Продать для окупаемости',need===null?'—':need+' из '+e.q+' компл.')}${line('Первый безубыточный тираж в срок',breakEven?breakEven+' компл.':'Нет')}${line('Подготовка + выпуск',v.p.total+' из '+v.p.days+' смен')}${line('Узкое место',v.p.limit)}
 <div class="dateGrid">${shifts(v.w.cfg).map((d,i)=>`<div class="day ${i<v.p.first?'pre':i<v.p.total?'run':'rest'}">${dateStr(d)}<small>${i<v.p.first?'проба':i<v.p.total?'выпуск':'резерв'}</small></div>`).join('')}</div><p class="tiny">Целые фасовки, труд и станки учтены. Налоги и доставка — в «Прочих». Рост затрат: сырьё +10%, труд и станки +15%.</p></div></div>`
}
function finLotTable(v,compare){
 const lots=[...new Set([5,10,20,30,50,80,100,150,v.e.q,...(v.cap?[v.cap]:[])])].sort((a,b)=>a-b);
 return `<details class="card space" data-fold="finLots"><summary>Таблица по тиражам · ${esc(v.title)}</summary><div class="pad"><div class="tableBox"><table><thead><tr><th>Комплектов</th><th>Себестоимость / шт.</th><th>Закупка</th><th>По расходу</th><th>После закупки</th><th>Срок</th></tr></thead><tbody>${lots.map(n=>{let x=finCalc(v,state,n,compare,false,false);return `<tr><td>${finButton('lot',n+' компл.',n,n===v.e.q)}</td><td>${x.feasible?finFmt(x.e.unit,x.high/n):'—'}</td><td>${x.feasible?rub(x.buy):'—'}</td><td class="${colorsign(x.stressProfit)}">${x.feasible?finSignedRange(x.stressProfit,x.profit):'—'}</td><td class="${colorsign(x.stressCash)}">${x.feasible?finSignedRange(x.stressCash,x.cash):'—'}</td><td>${x.feasible?dateStr(x.p.by):'Не успеваем'}</td></tr>`}).join('')}</tbody></table></div></div></details>`
}
function finCastTable(defs){
 const ref=defs.find(v=>v.key==='epoxy'),c=state.cfg;
 return `<details class="card space" data-fold="finCast"><summary>Эпоксидка: сколько форм и какой цикл</summary><div class="pad stack"><p class="small">Три литых мотива. ${c.copies} гнёзд на мотив = ${c.copies*3} гнёзд всего. Мастер-модели, опалубки, силикон, проба и финиш включены.</p><div class="tableBox"><table><thead><tr><th>Гнёзд / мотив</th><th>Цикл, ч</th><th>Предел к сроку</th><th>Себестоимость / комплект</th><th>После закупки за партию</th></tr></thead><tbody>${[...new Set([3,6,12,c.copies])].sort((a,b)=>a-b).flatMap(k=>[24,36,72].map(h=>{
 let st={...state,cfg:{...c,copies:k,epoxyCycle:h}},v=finCalc(ref,st,c.q,true);if(v.cap>0&&!v.feasible)v=finCalc(ref,st,v.cap,true);
 return `<tr><td>${k}</td><td>${h}${h===24&&!finCureConfirmed?'*':''}</td><td>${v.cap} компл.</td><td>${v.feasible?finFmt(v.e.unit,v.high/v.e.q)+' · '+v.e.q+' шт.':'—'}</td><td class="${colorsign(v.stressCash)}">${v.feasible?finSignedRange(v.stressCash,v.cash):'—'}</td></tr>`
 })).join('')}</tbody></table></div><p class="tiny">* Без подтверждения пробой срок для 24 ч также считается с минимумом 36 ч. Все строки — отдельные альтернативы, их пределы нельзя складывать.</p></div></details>`
}
function finPurchase(v,compare){
 if(!compare)return `<details class="card space" data-fold="finBuy"><summary>Материалы, цены, остатки склада и закупка · ${rub(v.buy)}</summary><div class="pad">${ingredients({...v.e,buy:v.buy,rows:v.rows.map(r=>({...r,buy:r.spend,left:r.remain}))},false)}</div></details>`;
 return `<details class="card space" data-fold="finBuy"><summary>Список закупки для выбранного набора · ${rub(v.buy)}</summary><div class="pad"><div class="tableBox"><table><thead><tr><th>Материал</th><th>Нужно</th><th>Купить упаковок</th><th>Сумма</th><th>Остаток</th></tr></thead><tbody>${v.rows.map(r=>`<tr><td>${esc(r.name)}</td><td>${num(r.amount,2)} ${r.unit}</td><td>${r.count} × ${num(r.pack,2)} ${r.unit}</td><td>${rub(r.spend)}</td><td>${num(r.remain,2)} ${r.unit}</td></tr>`).join('')}</tbody></table></div><div class="buttons mt">${finButton('adopt','Перенести в смету',v.key)}</div></div></details>`
}
function finMain(compare,defs,chosen){
 const q=state.cfg.q;
 const selected=finCalc(chosen,state,q,compare,!compare);
 let detail=selected.feasible?selected:selected.cap>0?finCalc(chosen,state,selected.cap,compare,false):null;
 let html=finStats(selected)+(detail?(detail!==selected?sub('Реальный максимум · '+detail.e.q+' компл.')+finStats(detail,true):'')+finCurve(detail,compare):'');
 if(compare){
  const all=defs.map(r=>finCalc(r,state,q,true)),rows=all.filter(finFilter);
  rows.sort((a,b)=>(b.feasible-a.feasible)||(b.stressCash-a.stressCash));
  html+=sub('Сравнение при '+q+' комплектах')+finFilters()+finBars(rows)+`<details class="card space" data-fold="finExact"><summary>Точные суммы: ${rows.length} вариантов</summary><div class="pad">${finTable(rows,chosen.key)}</div></details>`+finCastTable(defs)
 }
 if(detail)html+=finBreakdown(detail,compare)+finPurchase(detail,compare||detail!==selected)+finLotTable(detail,compare);
 if(!compare)html+=(selected.feasible?joint(false):'')+`<div class="buttons mt noPrint">${nav('supplies','Материалы и магазины','btn','arrow')}${nav('pack','Упаковка','btn','arrow')}${nav('heart','Сквиш','btn','arrow')}</div>`;
 else html+=`<details class="card space" data-fold="finMarket"><summary>Цены аналогичных наборов на рынке</summary><div class="pad">${caseMarkets()}</div></details>`;
 return html
}
function financePage(compare){
 const defs=finRunDefs(state),chosen=compare?(defs.find(r=>r.key===caseKey)||defs[0]):defs[0];
 const tools=compare?finButton('export','↓ Расчёт CSV')+nav('cost','Моя смета','btn','left'):nav('case','Сравнить технологии','btn primary','compare')+btn('csv','Скачать смету CSV',0,'btn','download');
 return `<div class="finPage">${intro(compare?'Экономика коллекции':'Смета тиража',compare?'Сравнение всех материалов при одинаковом количестве.':'Ваш текущий комплект · три игрушки и упаковка.',tools+btn('print','Печать',0,'btn','print'))}
 <div class="finTopNote">Срок выдачи: <b>25 декабря 2026</b> · Производство до 24.12 · Все результаты до налогов</div>
 ${finControls(compare,defs,chosen)}${finSettings(compare)}<div id="finResults">${finMain(compare,defs,chosen)}</div>
 <details class="card space" data-fold="finRules"><summary>Как считаем</summary><div class="pad stack"><p>«По расходу» учитывает только израсходованную часть материалов. «После закупки» учитывает полные упаковки, запас на складе, работу, подготовку, оборудование и резерв. Остаток сырья сохраняется. Для наборов округляем расчётную цену вверх до 50 ₽, минимум 1 000 ₽. Если вы задали более высокую цену продажи, сохраняем её. Смешанный тираж с общей упаковкой и частично занятыми принтерами считается в «Плане выпуска».</p><p>Число «Максимум до 25.12» — расчётный предел готовых комплектов при заданных сменах, оборудовании, браке и времени на пробы; не количество в заказе. Предел рассчитан с +15% времени. Для недоступного тиража цена не публикуется. При наличии доступного выпуска показана отдельная смета на его максимум.</p><p>Нормы, ставки и цены ориентировочные. Для тонкой эпоксидки срок зависит от пробы; поставки и реальную доступность станков необходимо подтвердить. Смета учитывает остатки по введённым значениям, а сравнение может использовать сценарий закупки с нуля.</p></div></details></div>`
}
function finRefresh(){
 if(!['cost','case'].includes(page)||!$('finResults'))return;
 const compare=page==='case',defs=finRunDefs(state),chosen=compare?(defs.find(r=>r.key===caseKey)||defs[0]):defs[0];
 const open=new Map([...$('finResults').querySelectorAll('details[data-fold]')].map(t=>[t.dataset.fold,t.open]));
 $('finResults').innerHTML=finMain(compare,defs,chosen);
 $('finResults').querySelectorAll('details[data-fold]').forEach(t=>{if(open.has(t.dataset.fold))t.open=open.get(t.dataset.fold)});
 const q=state.cfg.q,slider=$('finSlider');
 if($('finQty')&&document.activeElement!==$('finQty'))$('finQty').value=q;
 if($('finPrice')&&document.activeElement!==$('finPrice'))$('finPrice').value=state.cfg.price;
 if(slider){slider.max=Math.max(150,q);slider.value=q;$('finSliderMax').textContent=slider.max+' комплектов'}
 document.querySelectorAll('[data-fin="lot"]').forEach(b=>{const on=+b.dataset.value===q;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
 if($('finSeries'))$('finSeries').value=chosen.key
}
function finExport(){
 const q=state.cfg.q,defs=finRunDefs(state);
 let rows=[['МЕДСИ — экономика','Срок до 25.12.2026'],['Цена',state.cfg.price,'Склад',caseFromZero?'С нуля':'С учётом остатков','Доп. закупка, %',caseExtra],['Серия','Материал','Комплектов','Игрушек','Себестоимость за комплект','Стресс-себестоимость','Результат по расходу','Стресс по расходу','Закупка фасовок','После закупки','Стресс после закупки','На комплект после закупки','Стресс на комплект','Рекомендуемая цена','Предел до срока','Статус','Готовность']];
 for(const d of defs)for(const n of [...new Set([10,20,30,50,80,100,150,q])]){
  const v=finCalc(d,state,n,true);rows.push([d.title,d.method,n,n*3,...(v.feasible?[v.e.unit,v.high/n,v.profit,v.stressProfit,v.buy,v.cash,v.stressCash,v.cash/n,v.stressCash/n,v.recommend]:Array(10).fill('—')),v.cap,finStatus(v)[0],v.feasible?v.p.by:'Не успеваем'])
 }
 saveFile('MEDSI_Экономика.csv','\ufeff'+rows.map(r=>r.map(x=>typeof x==='number'?String(+x.toFixed(2)).replace('.',','):'"'+String(x).replaceAll('"','""')+'"').join(';')).join('\r\n'),'text/csv;charset=utf-8')
}
function finSetQty(n){n=clamp(Math.round(n),1,5000);if(n!==state.cfg.q){state.cfg.q=n;forget()}}
function finAdopt(key,to){
 const r=finRunDefs(state).find(d=>d.key===key);if(!r)return;
 const v=finCalc(r,state,state.cfg.q,true);if(to==='cost'&&!v.feasible){if(!v.cap){toast('Нет доступного тиража');return}if(!confirm('Перенести доступный тираж '+v.cap+' компл. вместо '+state.cfg.q+'?'))return}
 remember();state.d=copy(r.d);if(to==='cost'&&!v.feasible)state.cfg.q=v.cap;slot=0;modelThickness=0;relief=-1;forget();persist();navigate(to);toast('Состав и тираж перенесены')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-fin]');if(!b||!['cost','case'].includes(page))return;
 const k=b.dataset.fin,v=b.dataset.value;
 if(k==='export')return finExport();
 if(k==='focus'){const el=$('finFocus');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(k==='adopt'||k==='construct')return finAdopt(v,k==='adopt'?'cost':'studio');
 if(k==='lot'){remember();finSetQty(+v);persist()}
 if(k==='group')finGroup=v;
 if(k==='choose')caseKey=v;
 if(k==='measure')finMeasure=v;
 finRefresh()
});
document.addEventListener('input',e=>{
 const a=e.target,k=a.dataset.fin;if(!['qty','slider','price'].includes(k)||!['cost','case'].includes(page)||a.value==='')return;
 const n=+a.value;if(!Number.isFinite(n)||n<0)return;
 if(finEditing!==a){remember();finEditing=a}
 if(k==='price')state.cfg.price=clamp(Math.round(n),0,100000);else finSetQty(n);
 cancelAnimationFrame(finFrame);finFrame=requestAnimationFrame(finRefresh)
});
document.addEventListener('change',e=>{
 const a=e.target,k=a.dataset.fin;if(!k||!['cost','case'].includes(page))return;
 if(['qty','slider','price'].includes(k)){finEditing=null;if(a.value==='')a.value=k==='price'?state.cfg.price:state.cfg.q;persist();finRefresh();return}
 if(k==='series')caseKey=a.value;
 if(k==='status')finStatusFilter=a.value;
 if(k==='filtermat'){if(a.checked)finMats.add(a.value);else finMats.delete(a.value)}
 if(k==='stock')caseFromZero=!a.checked;
 if(k==='reserve')caseExtra=a.checked?10:0;
 if(k==='cure'){finCureConfirmed=a.checked;finCaps.clear()}
 saveFinSettings();finRefresh()
});


function finCard(run,st=state,compare=true){
 const requested=finCalc(run,st,st.cfg.q,compare,!compare),v=requested.feasible?requested:requested.cap?finCalc(run,st,requested.cap,compare,false):null;
 const [status,cls]=finStatus(requested);
 return {requested,v,status,cls};
}
function finQuoteHTML(q){
 const {requested:r,v,status,cls}=q;
 return `<small class="quote"><span class="finTag ${cls}">${status}</span>
 ${!r.feasible?`<span>До 25.12: <b>${r.cap} компл.</b></span>`:''}
 ${v?`<span>${r.feasible?'Себестоимость':'Себест. при '+v.e.q+' шт.'} <b>${finFmt(v.e.unit,v.high/v.e.q)}</b></span>${!r.feasible?`<span class="finTag ${finStatus(v)[1]}">${finStatus(v)[0]} при ${v.e.q} шт.</span>`:''}<span>После закупки/компл. <b class="${colorsign(v.stressCash)}">${finSignedRange(v.stressCash/v.e.q,v.cash/v.e.q)}</b></span><span>Цена предложения <b>${rub(v.recommend)}</b></span>`:''}</small>`
}
function finExportCurrent(){
 const run=finRunDefs(state)[0],v=finCalc(run,state,state.cfg.q,false,true);
 if(!v.feasible){toast('Выберите доступный тираж для выгрузки');return}
 let rows=[['МЕДСИ',titleOf(v.d)],['Комплектов',v.e.q],['Продажа',v.e.price],['Склад',caseFromZero?'С нуля':'Со склада'],['Себестоимость',v.e.unit,v.high/v.e.q],['После закупки на партию',v.stressCash,v.cash],['Рекомендованная продажа',v.recommend],['Предел к 25.12',v.cap],['Материал','Ед.','Потребность','Купить упаковок','Цена упаковки','Закупка','Остаток'],...v.rows.map(r=>[r.name,r.unit,r.amount,r.count,r.price,r.spend,r.remain])];
 saveFile('MEDSI_Смета.csv','\ufeff'+rows.map(r=>r.map(x=>typeof x==='number'?String(+x.toFixed(2)).replace('.',','):'"'+String(x).replaceAll('"','""')+'"').join(';')).join('\r\n'),'text/csv;charset=utf-8');
}

function finMaterials(st=state){const v=finCalc(finRunDefs(st)[0],st,st.cfg.q,false,true);return {...v.e,buy:v.buy,rows:v.rows.map(r=>({...r,buy:r.spend,left:r.remain}))}}
