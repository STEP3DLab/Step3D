'use strict';
const batchKey='medsi.plan.24.v2',batchUndo=[],batchRedo=[];
let batchState,batchResult,batchLocal=true;
function taboxEighty(){
 return {...copy(batchDefaults),parcel:6,sample:20,lcdHours:5,mode:'safe',request:80}
}
function batchRead(){
 if(!batchState){
  try{batchState=batchClean(JSON.parse(localStorage.getItem(batchKey)||'{}'))}
  catch(e){batchState=copy(batchDefaults);batchLocal=false}
  if(new URLSearchParams(location.search).get('box')==='tabox')batchState=pxSwitch(batchState,6);
  if(new URLSearchParams(location.search).get('run')==='tabox80'){
   batchUndo.push(batchState);
   batchState=taboxEighty()
  }
  if(new URLSearchParams(location.search).get('design')==='trio'){
   const a=batchState;
   if(a.style0||a.style1||a.style2||!a.fill||a.finish){
    batchUndo.push(a);
    batchState={...a,style0:0,style1:0,style2:0,finish:0,fill:true,prices:{...a.prices}};
    if(a.style2)delete batchState.prices.sub
   }
  }
 }return batchState
}
function batchStore(next){
 const pageURL=new URL(location.href);
 if(pageURL.searchParams.get('run')==='tabox80'||pageURL.searchParams.get('design')==='trio'||pageURL.searchParams.get('box')==='tabox'){
  if(pageURL.searchParams.get('box')==='tabox')pageURL.searchParams.delete('box');
  pageURL.searchParams.delete('design');
  if(pageURL.searchParams.get('run')==='tabox80')pageURL.searchParams.delete('run');
  if(location.protocol.startsWith('http'))history.replaceState(history.state,'',pageURL.href)
 }
 batchState=batchClean(next);
 try{localStorage.setItem(batchKey,JSON.stringify(batchState));batchLocal=true}catch(e){batchLocal=false}
}
function batchBtn(action,label,value='',cls='btn',ic=''){
 return `<button type="button" class="${cls}" data-batch="${action}" data-value="${esc(value)}" ${cls.startsWith('pill')?'aria-pressed="'+cls.includes(' on')+'"':''}>${icon(ic)}${label}</button>`
}
function batchInput(k,label){
 const [min,max,step=1]=batchBounds[k];
 return `<label class="field">${label}<input type="number" min="${min}" max="${max}" step="${step}" inputmode="decimal" data-bp="${k}" value="${batchState[k]}"></label>`
}
function batchSelector(k,label,opts){
 return `<label class="field">${label}<select data-bp="${k}">${opts.map(([v,l])=>`<option value="${v}" ${batchState[k]===v?'selected':''}>${l}</option>`).join('')}</select></label>`
}
const batchTick=(k,t)=>`<label class="check"><input type="checkbox" data-bp="${k}" ${batchState[k]?'checked':''}>${t}</label>`;
const batchFields=l=>'<div class="bpFields">'+l.map(t=>batchInput(...t)).join('')+'</div>';
const bpPairs=l=>'<div class="bpPairs">'+l.map(([t,v])=>`<div><span>${t}</span><strong>${v}</strong></div>`).join('')+'</div>';
const bpTable=(cols,body)=>`<div class="tableBox"><table><thead><tr>${cols.map(k=>'<th>'+k+'</th>').join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
const bpRow=(list,cls='')=>`<tr class="${cls}">${list.map(v=>`<td>${v}</td>`).join('')}</tr>`;
const bpFold=(id,title,body,on=false)=>`<details data-fold="bp${id}" id="bp${id}" class="card space" ${on?'open':''}><summary>${title}</summary><div class="pad stack">${body}</div></details>`;
const bpDate=d=>d+' дек · '+batchWeekday(d);
const bpBroken=t=>t.unfilled?'Срок позволяет отгрузить '+num(t.q)+' из '+num(t.target)+'. Не хватает '+num(t.unfilled)+'. Все суммы ниже только за выполнимую часть.':!t.q?'В текущих условиях нет готовых наборов. Проверьте день приёмки, доступные станки и время сборки.':'';

const bpDesc=a=>[
 ['Коза в круге, фигурное сердце с кантом 1,1 мм и медальон.','Коза на полумесяце, фигурное сердце и звёзды.','Три арки с рельефными елями и козой.'][a.style0]+(a.fill?' Голубая вставка на сердце.':' Белый рельеф без заливки.'),
 ['Коза на шаре, линия пульса и знак колледжа.','Три снежных медальона с силуэтами на склоне.','Три марки с фигурной кромкой и зимними сюжетами.'][a.style1]+[' Белый PLA и три УФ-вставки.',' Только сердце с голубой вставкой.',' Один переход на синий PLA.'][a.finish],
 ['Коза и сердце с ёлочками. В медальоне буквы «КОЛЛЕДЖ МЕДСИ» из фанеры, между ними сквозные просветы.','Коза на шаре и сердце со сквозными звёздами. Лучи повторяются вокруг логотипа.','Две ажурные арки с елями. В третьей — знак колледжа под сводом.'][a.style2]
];
const bpTech=['Белый фотополимер','FDM','Берёзовая фанера'];
function bpSeries(t){
 const a=t.a;
 return '<div class="bpScope noPrint">'+batchSelector('single','В плане',[[0,'Все три серии'],[4,'FDM и фанера'],[5,'LCD и фанера'],[6,'LCD и FDM'],...batchNames.map((v,i)=>[i+1,bpLabel(a,i)])])+'</div>'
}
function bpSlider(i,a){
 const cur=a['style'+i];
 const arrow=(dir)=>`<button type="button" data-batch="slide" data-value="${i}-${dir}" title="${dir==='left'?'Предыдущий':'Следующий'} дизайн" aria-label="${dir==='left'?'Предыдущий':'Следующий'} дизайн · ${batchNames[i]}">${icon(dir)}</button>`;
 return `<div class="bpSlides noPrint">${arrow('left')}<div class="bpDots">${bpTitles[i].map((name,v)=>`<button data-batch="dot" data-value="${i}-${v}" title="${name}" aria-label="${name}" aria-pressed="${v===cur}"><i></i></button>`).join('')}</div><span>${cur+1} / 3</span>${arrow('right')}</div>`
}
function batchCards(t){
 const a=t.a;
 return `<div class="bpTrio">${batchNames.map((n,i)=>{
 const s=t.spec[i],name=bpLabel(a,i);
 return `<article class="card bpSet" data-line="${i}" aria-label="${batchNames[i]}">
 <button type="button" data-batch="zoom" data-value="${i}" aria-label="Увеличить набор «${name}»" class="bpArt" title="Увеличить">${batchView(i,a)}<span>${icon('zoom')}</span></button>
 <div class="bpBody">
 <div class="bpHead"><div class="kicker">0${i+1} &nbsp;/&nbsp; ${i===1?a.finish===2?'FDM · PLA':'FDM + УФ-смола':bpTech[i]}</div>${bpSlider(i,a)}</div>
 <div class="bpName" aria-live="polite"><h2>${name}</h2><b>${s.q?num(s.q)+' шт.':'В резерве'}</b></div>
 <p class="small">${bpDesc(a)[i]}</p>
 <div class="bpFoot"><div class="small">${s.q?'Затраты¹ '+rub(s.cost/s.q)+' за набор':'В расчёт не входит'}</div>
 <div class="buttons noPrint">${batchBtn('view','3D',i+'-0','btn','cube')+batchBtn('zip','ZIP',i,'btn','download')}</div></div></div></article>`
 }).join('')}</div>
 <div class="bpFinish noPrint"><div>${batchTick('fill','Голубая вставка на сердце из фотополимера')}</div>
 ${batchSelector('finish','Отделка FDM',[[0,'Три УФ-вставки'],[1,'УФ только на сердце'],[2,'Два цвета PLA']])}</div>
 <p class="bpCaption">¹ По расходу на одну тройку с упаковкой и работой. Единая цена учитывает полные пачки. Перелистывайте каждую серию отдельно. На карточках показаны сами тройки. Коробка в плане — «${pxBox(a).name}», ${pxBox(a).size.join(" × ")} мм. ${nav('pack','Показать упаковку','link noPrint')}</p>`
}
function bpZoom(i,a){
 dialog(bpLabel(a,i),`<div class="bpLarge" data-batchart="${i}">${batchView(i,a,true)}</div><div class="bpBigInfo">${bpSlider(i,a)}<p>${bpDesc(a)[i]}</p></div><div class="buttons mt">${roles.map((n,h)=>batchBtn('view',n,i+'-'+h,'btn','cube')).join('')+batchBtn('zip','Комплект ZIP',i,'btn primary','download')}</div>`)
}
function bpTurn(i,v,el){
 const wasOpen=$('pop').open;
 const old=document.querySelector('.bpSet[data-line="'+i+'"]'),offset=old.getBoundingClientRect().top;
 const a={...batchRead(),['style'+i]:(v+3)%3};
 if(i===2&&a.prices.sub!==undefined){a.prices={...a.prices};delete a.prices.sub;toast('Заказ резки пересчитан по новому контуру')}
 batchChange(a,true);
 if(wasOpen)bpZoom(i,a);
 const root=wasOpen?$('pop'):document,box=root.querySelector(wasOpen?'.bpLarge':'.bpSet[data-line="'+i+'"] .bpArt');
 if(!wasOpen)window.scrollBy(0,box.getBoundingClientRect().top-offset-1);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)box.querySelector('svg')?.animate([{opacity:.45,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:220});
 if(el)root.querySelector('[data-batch="'+el.dataset.batch+'"][data-value="'+el.dataset.value+'"]')?.focus({preventScroll:true})
}
function batchOverview(t){
 const {a,cap,q}=t,cold=bpBroken(t);
 const kpi=(label,m,h)=>`<div><span>${label}</span><strong>${m}</strong><small>${h}</small></div>`;
 const modes=[['safe','С запасом'],['limit','На пределе'],['order','Свой тираж']];
 return `<div class="bpTop">
 ${intro('Выпуск к 24 декабря','Одна цена за коробку с тремя подвесками во всех выбранных сериях.',
 batchBtn('zip','Все модели',3,'btn primary','download')+batchBtn('csv','План CSV','','btn','download')+batchBtn('print','Печать','','btn','print'),'Колледж МЕДСИ &nbsp; / &nbsp; декабрь 2026')}
 <section class="bpHero" aria-live="polite">
 ${kpi('План, наборов',num(q),'Предел '+num(cap.max)+' шт.')}
 ${kpi('Единая цена',q?rub(t.price):'—',q?'От 1 000 ₽ за набор':'Нужен тираж')}
 ${kpi('Затраты на набор',q?rub(t.basis/q)+' – '+rub(t.hard/q):'—','С закупкой целых упаковок')}
 ${kpi('Остаток за партию',q?rub(t.worst)+' – '+rub(t.base):'—',q?'После продажи всех '+num(q)+' наборов':'Нет выпуска')}
 </section>
 <div class="bpControls noPrint"><div class="pills">${modes.map(([v,l])=>batchBtn('mode',l,v,'pill'+(a.mode===v?' on':''))).join('')}
 ${a.mode==='order'?batchInput('request','Наборов')+[30,50,75].map(v=>batchBtn('qty',v,v,'pill'+(a.request===v?' on':''))).join(''):''}</div>
 ${bpSeries(t)}
 <div class="buttons">${batchBtn('go','Сроки','Calendar','link')+batchBtn('go','Загрузка','Setup','link')+batchBtn('go','Закупка','Supply','link')+batchBtn('go','Цена','Money','link')+nav('pack','Упаковка','link')}</div></div>
 ${cold?'<div class="warn">'+cold+'</div>':''}
 ${!batchLocal?'<div class="warn">Хранилище недоступно. Сохраните проект в JSON перед выходом.</div>':''}
 <p class="small bpAssume">Проба ${a.sample} декабря · ${cap.days.length} смен до сборки · ${[t.units[0]?'LCD '+num(a.lcd,1)+' игрушек/ч суммарно':'',t.units[1]?'Designer X '+a.fdm+' из 5'+(a.person?' + Kobra S1':''):'',t.units[2]?t.woodSheets+' лист. фанеры у подрядчика':''].filter(Boolean).join(' · ')||'Нет запуска'}. Окна печати и срок резки нужно подтвердить.</p>
 ${q&&t.benchmark<0?'<p class="warn">При проверочной цене '+rub(a.priceRef)+' за набор в дорогом сценарии не хватает '+rub(-t.benchmark)+'.</p>':''}
 ${q&&q>cap.safe?'<p class="warn">План превышает тираж с запасом. Подтвердите циклы, окна и поставку перед приёмом заказа.</p>':''}
 </div>${batchCards(t)}`
}
const bpScenarios=a=>[
 ['Без личного принтера','Те же окна Designer X',{person:false}],
 ['Один FDM без Kobra','Одно окно на Designer X',{fdm:1,person:false}],
 ['Без подрядчика','Резку исключаем',{sheets:0}],
 ['Задержка резки','Фанера поступит 23 декабря',{woodWhen:23}],
 ['Только один Designer X','Личная Kobra остаётся в работе',{person:true,fdm:1}],
 ['Ещё один Designer X','Потребуется согласовать окно',{fdm:Math.min(5,a.fdm+1)}],
 ['Две дополнительные смены','19 и 20 декабря, если согласованы',{weekend:true}]
];
function batchVariants(t){
 const {a}=t;
 return bpFold('Variants','Если изменится загрузка или задержится резка',`<p class="small">Сравнение с текущей конфигурацией. Каждая строка меняет только указанные условия и включает тираж с запасом.</p>`+bpTable(['Условия','С запасом','Предел','Разница','Цена с запасом',''],bpScenarios(a).map(([name,desc,opts],i)=>{
 const x=batchCalc({...a,...opts,mode:'safe'}),c=x.cap,delta=c.safe-t.q;
 return bpRow([`<b>${name}</b><br><small>${desc}</small>`,num(c.safe),num(c.max),(delta>0?'+':'')+delta,x.q?rub(x.price):'—',batchBtn('scenario','Применить',i,'pill')])
 }).join('')))
}
const bpPlans=[
 ['Три серии','Задействовать весь доступный парк в указанные окна.',{single:0,mode:'safe',finish:0}],
 ['FDM и фанера','Без фотополимерной печати. Заливка только в сердце из PLA.',{single:4,mode:'order',request:50,finish:1}],
 ['LCD и фанера','Если FDM занят. Одна вставка на сердце из фотополимера.',{single:5,mode:'order',request:50,fill:true}],
 ['Только фанера','Изготовление у подрядчика. В мастерской останутся контроль и сборка.',{single:3,mode:'order',request:30}]
];
function bpAlternatives(t){
 const a=t.a;
 return bpFold('Simple','Как упростить заказ и сохранить цену',`<p class="small">Варианты используют ваши окна, дизайн и тарифы. Отдельно сравниваем полную загрузку в пределах плана с запасом и небольшие заказы на 50 или 30 комплектов.</p>
 ${bpTable(['Вариант','LCD / FDM / дерево','Наборов','Единая цена','Остаток при росте затрат',''],bpPlans.map(([name,desc,o],i)=>{
 const x=batchCalc({...a,...o}),ok=x.q>0&&x.q<=x.cap.safe&&!x.unfilled&&x.units.filter(n=>n>0).length===[3,2,2,1][i],on=ok&&a.single===o.single&&x.q===t.q&&a.fill===x.a.fill&&a.finish===x.a.finish;
 return bpRow([`<b>${name}</b><br><small>${desc}</small>`,ok?x.units.join(' / '):'Проверьте загрузку',ok?num(x.q):'до '+num(x.cap.safe),ok?rub(x.price):'—',ok?finSigned(x.worst):'—',ok?batchBtn('simple',on?'В плане':'Выбрать',i,'pill'+(on?' on':'')):'—'],on?'active':'')
 }).join(''))}
 <p class="tiny">При небольшой партии меньше технологий означает меньше проб, разовых настроек и открытых пачек. Указанные объёмы требуют подтверждения подрядчиком и замера длительности циклов. В строках без запаса выбор отключён.</p>`)
}
function batchSetup(t){
 const {a}=t;
 return bpFold('Setup','Загрузка принтеров и доступные смены',`<div class="between"><h3>Сколько часов реально свободно</h3>${batchBtn('reset','Сбросить план','','link','reload')}</div>
 <div class="bpFields">${batchSelector('sample','Пробы готовы к вечеру',[17,18,19,20,21,22,23].map(d=>[d,bpDate(d)]))+batchInput('lcd','LCD всего, игрушек/ч')+batchInput('lcdHours','Окно LCD, ч/день')+batchInput('fdm','Доступно Designer X из 5')+batchInput('fdHours','На один Designer X, ч/день')+batchInput('kHours','На Kobra S1, ч/день')}</div>
 <div class="bpChecks">${batchTick('person','Личная Kobra S1 доступна')+batchTick('weekend','Работать 19 и 20 декабря')+batchTick('spools','Есть катушки под перемотку')}</div>
 <p class="small">Скорость LCD дана на все три принтера вместе. За единицу расчёта взята платформа на шесть игрушек. Введите фактическую производительность с учётом снятия, мойки и досветки. Для FDM считаются только целые запуски, которые помещаются в непрерывное окно.</p>
 ${batchFields([['fdTime','Designer X, мин / 9 шт.'],['kTime','Kobra S1, мин / 12 шт.'],['staff','Специалистов'],['hours','Длительность смены, ч'],['team','Практикантов'],['helpHours','Ручная работа, ч/чел.'],['use','Полезное время людей, %'],['loss','Брак по тройкам, %'],['slack','Запас мощности, %']])}
 <p class="small">Циклы заданы для «Кобальта». До проверки в слайсере для «Перевала» заложено на 15 % больше времени, для «Зимней почты» на 32 %. Текущие циклы ${bpCycles(a).join(' и ')} мин. Полезное время применяется к работе людей. Окно машины ограничено продолжительностью смены.</p>
 <h3>Заказ резки · лист 600 × 400 мм</h3>
 <div class="bpFields">${batchSelector('woodWhen','Фанера готова к утру',[18,19,20,21,22,23,24].map(d=>[d,bpDate(d)]))+batchInput('sheets','Листов максимум')+batchInput('slots','Троек на лист, до 20')+batchSelector('plyPack','Как покупаем',[[0,'По листу у подрядчика'],[1,'Пачка 5 листов']])+batchInput('cutRate','Резка, ₽/м')+batchInput('etchRate','Гравировка, ₽/см²')+batchInput('complex','За сложный рез, %')+batchInput('cutMin','Минимум заказа, ₽')}</div>
 <p class="small">Уменьшите число троек на лист, если подрядчику нужны большие поля. Для расчёта принята одна поставка основной партии фанеры. Если к 23-му резки не будет, укажите 0 листов. Собственный лазер и фрезеры в тираж не включены.</p>
 <h3>Затраты времени на комплект, мин</h3>
 ${batchFields([['iceHand','Сборка · LCD'],['fdHand','Сборка · FDM'],['plyHand','Сборка · фанера'],['uvTime','УФ на трёх деталях FDM']])}
 <p class="small">Базовые минуты включают доводку, ленту и простую упаковку. Для нового крепления и оформления сверху добавлено ${num(pxMinutes(a),1)} мин на каждую тройку до отбраковки. Итог по сериям — ${batchHands(a).join(" / ")} мин. Для «Перевала» и «Зимней почты» с тремя вставками дополнительно по 3 минуты на заполнение отдельных ячеек. Один пост УФ. Если формовка или отверждение дольше, увеличьте норму по результатам пробы.</p>
 <div class="buttons">${batchBtn('go','К выбору дизайна','Start','btn primary')+batchBtn('go','Стоимость работы','Rates','btn')}</div>`)
}
function batchCalendar(t){
 const {a,days,q,cap}=t;
 let packed=0;
 const lines=[...days,{day:24,raw:[0,0,0],jobs:[]}].map((d,i)=>{
  const before=days[i-1],now=before?batchSum(before.arrive):0;packed+=now;
  return bpRow(['<b>'+bpDate(d.day)+'</b>',...d.raw.map((n,k)=>!n?'—':n+(k<2?'<small>'+(k===0?d.by[0].length+' платф.':d.by[1].filter(v=>v.type===1).length+' X + '+d.by[1].filter(v=>v.type===2).length+' S1')+'</small>':'')),now?num(now)+' <small>'+before.arrive.join(' / ')+'</small>':'—',before?num(before.hand/60,1):'—',num(packed)],d.day===24?'active':'')
 }).join('');
 return `<section id="bpCalendar">${sub('Как успеть к 24 декабря',batchBtn('go','Изменить загрузку','Setup','link noPrint','edit'))}
 <div class="card pad stack">
 <div class="grid3 bpTasks">${['LCD','FDM','Фанера'].map((n,i)=>`<div><h4>${n} · ${t.units[i]} шт. в план</h4><p>${!t.units[i]?'В заказ не входит.':[`${num(a.lcd,1)} игрушек в час на парк × ${num(Math.min(a.lcdHours,a.hours),1)} ч. До ${cap.lcd*2} троек за смену.`,`За день до ${cap.x*a.fdm} запусков по 9 деталей и ${cap.s1} по 12. Это до ${cap.x*a.fdm*9+cap.s1*12} игрушек или ${cap.x*a.fdm*3+cap.s1*4} троек до брака.`,`${a.sheets} лист. × ${a.slots} троек. Одну отдаём на пробу. Получение к утру ${a.woodWhen} декабря.`][i]} Предел после брака — ${cap.good[i]} шт.</p></div>`).join('')}</div>
 <p class="small">До вечера ${a.sample} декабря проверить образцы, засечь полный цикл, подтвердить резку и поставку. Для проб нужны отдельные окна на тех же принтерах. Отдельно заложено пробных троек — ${t.sample.join(' / ')} в порядке LCD, FDM, фанера. Для резки один образец входит в заказ и проверяется до раскроя остальных деталей.</p>
 ${bpTable(['Дата','LCD','FDM','Фанера','Собрать','Ручная работа, ч','Готово'],lines)}
 <p class="tiny">LCD, FDM и фанера указаны в тройках до отбраковки. Под FDM указано число запусков Designer X и Kobra S1. В графе «Собрать» — распределение по сериям в том же порядке. Приёмка готовых деталей и упаковка следуют в следующую рабочую смену.</p>
 <p><b>24 декабря.</b> Собрать последние ${days.length?batchSum(days.at(-1).arrive):0} коробок. С утра проверить ранее собранные наборы, затем последнюю партию. Контроль и пересчёт — ${num((60+q*1.2)/60,1)} чел.-ч. Новых запусков нет.</p>
 <p class="small">Расчёт на ${a.staff} специалистов и ${a.team} помощников по ${num(Math.min(a.hours,a.helpHours),1)} ч. Заложено ${a.loss} % брака, затем ${a.slack} % свободной мощности с округлением вниз до пяти при пределе от 25 комплектов. Это оценка до замеров и подтверждения заказа.</p>
 </div></section>`
}
function bpOrderExamples(t){
 const {a,q,cap}=t;
 if(!q||cap.max<2)return '';
 const sizes=[...new Set([10,20,30,50,75,cap.safe,q,cap.max])].filter(n=>n>0&&n<=cap.max).sort((x,y)=>x-y);
 return `<div class="noPrint"><h3>Как меняется цена с тиражом</h3>
 <p class="small">Каждая строка — отдельный заказ с общей закупкой. Нажмите на тираж, чтобы пересчитать весь план. Объём выше ${cap.safe} шт. потребует сокращения запаса времени.</p>
 ${bpTable(['Тираж','LCD / FDM / дерево','Купить','Затраты на набор','При цене '+rub(a.priceRef)+'¹','Единая цена'],sizes.map(n=>{
 const x=n===q?t:batchCalc({...a,mode:'order',request:n});
 return bpRow([batchBtn('bounded',n+' шт.',n,'link'),x.units.join(' / '),rub(x.buy),rub(x.basis/n)+' – '+rub(x.hard/n),'<b class="'+(x.benchmark<0?'negative':'positive')+'">'+finSigned(x.benchmark)+'</b>','<strong>'+rub(x.price)+'</strong>'],n===q?'active':'')
 }).join(''))}
 <p class="tiny">¹ Остаток за весь тираж при росте затрат и продаже всех комплектов. Для другого объёма резки используем тарифы за метр и площадь гравировки.</p></div>`
}
function batchMoney(t){
 const {a,q,price,basis,hard}=t,rate=1-a.fee/100;
 const sign=v=>`<b class="${v<0?'negative':'positive'}">${finSigned(v)}</b>`;
 const priced=!!q?`<div class="grid2"><div><h3>Как получилась одна цена</h3>
 ${bpPairs([['Материалы по фактическому расходу',rub(t.raw)],['Закупка с округлением до пачек',rub(t.buy)],...(a.stock?[['Израсходовано со склада',rub(t.total('fromStock'))]]:[]),['Работа на оборудовании',rub(t.total('machine'))],['Подготовка и пробы',rub(t.total('setup'))],['Специалисты на линиях',rub(t.total('labor'))],['Ручной труд',rub(t.total('helper'))],['Контроль, логистика и прочее',rub(t.total('shared'))],['Себестоимость по расходу',rub(t.cost)],['Затраты с полной закупкой',rub(t.full)]])}</div>
 <div><h3>Что останется от выручки</h3>${bpPairs([['Выручка за '+num(q)+' наборов',rub(t.income)],['Удержания '+num(a.fee,1)+' %',rub(t.income-t.net)],['Бюджет для расчёта цены',rub(basis)],['При росте затрат',rub(hard)],['Остаток при обычных затратах',sign(t.base)],['Остаток при росте затрат',sign(t.worst)],['Нужно продать для покрытия затрат',num(t.recover)+' из '+num(q)],['Единая цена за комплект',rub(price)]])}</div></div>
 <div class="${t.benchmark<0?'warn':'info'}">При проверочной цене <b>${rub(a.priceRef)}</b> за тройку после затрат и удержаний останется от <b>${finSigned(t.benchmark)}</b> до <b>${finSigned(q*a.priceRef*rate-basis)}</b>. ${t.benchmark<0?'При росте затрат заказ убыточен.':a.priceRef<price?'Эта цена ниже расчётной рекомендации.':'Расчёт допускает единую цену '+rub(price)+' при таком объёме.'}</div>
 ${bpTable(['Серия','Коробок','Расход на набор¹','С закупкой¹','При удорожании¹'],t.spec.filter(x=>x.q).map(x=>bpRow([bpLabel(a,x.i),num(x.q),rub(x.cost/x.q),rub(x.full/x.q),rub(Math.max(x.high,x.stress)/x.q)])).join('')+bpRow(['Средневзвешенная',num(q),rub(t.cost/q),rub(t.full/q),rub(hard/q)],'active'))}
 ${t.spec.some(x=>x.q&&Math.max(x.stress,x.high)>x.q*price*rate)?`<div class="info">При росте затрат после удержаний с коробки поступит ${rub(price*rate)}. Полная закупка для серии «${t.spec.filter(x=>x.q&&Math.max(x.stress,x.high)>x.q*price*rate).map(x=>bpLabel(a,x.i)).join('», «')}» дороже этой суммы. Её покрывают остальные серии. Если заказчик выберет только одну серию, переключите состав заказа вверху и пересчитайте цену.</div>`:''}
 <p class="tiny">¹ Это затраты, все серии продаются по одной цене. Общие статьи распределены по числу коробок. Расчёт относится к одной смешанной партии. Отдельная серия и сквиш в разделах «Смета» и «Обоснование» имеют другие нормы.</p>
 <p class="small">Для всего заказа учитываем целые пачки и стоимость использованных складских остатков. Делим на ${q}, получаем ${rub(basis/q)}. При росте стоимости материалов на 10 % и работы с оборудованием и подготовкой на 15 % получается ${rub(hard/q)} за набор. Общие расходы остаются фиксированными.</p>
 <p class="small">При целевой марже ${num(a.margin,1)} % выручки и удержаниях ${num(a.fee,1)} % нужно ${rub(t.planned)}. Для защиты от убытка на дорогом сценарии партия требует от ${rub(t.min)}, а самая затратная серия по расходу — от ${rub(Math.ceil(t.lineFloor))}. Берём максимум из этих величин и 1 000 ₽, затем округляем вверх до 50 ₽. Получаем <strong>${rub(price)}</strong>. Остаток рассчитан до расходов, которые не внесены в форму.</p>`:'';
 return `<section id="bpMoney">${sub('Обоснование цены',q?'<span class="bpPrice">'+rub(price)+' за любой набор</span>':'')}
 <div class="card pad stack">
 <div class="bpFields noPrint">${batchInput('priceRef','Ваша цена для проверки, ₽')+batchInput('fee','Удержания, % выручки')+batchInput('margin','Целевая маржа, %')+batchInput('extra','Прочие за заказ, ₽')}</div>
 ${priced}
 ${bpOrderExamples(t)}
 <p class="small">В рыночных ориентирах отличаются отделка и упаковка. ${ext('https://fdprints.ru/produkciya/novogodnie-igrushki-s-logotipom','Три плоские акриловые игрушки')} — 270 ₽ при заказе от 100 наборов. ${ext('https://mielomasta.ru/catalog/gifts/elochnye-igrushki-3','Три деревянные игрушки из дуба')} — 900 ₽ в розницу. Премия за собственные формы и сборку оправдана только при согласованном образце и подтверждённом спросе.</p>
 </div>
 ${bpFold('Rates','Стоимость работы и оборудования',batchFields([['master','Специалист, ₽/ч'],['helper','Ручной труд, ₽/ч'],['mslaRate','LCD, ₽/мин'],['fdRate','FDM, ₽/мин'],['delivery','Доставка за заказ, ₽']])+`<p class="small">Ставки ориентировочные. Оплата считается за занятое время с поправкой на полезную долю смены. Если оплачивается полная смена, внесите недостающую сумму в прочие расходы. Учтены инструктаж и координация 90 мин, контроль 1,2 мин на коробку и 60 мин на сдачу. Подготовка линий в минутах для LCD, FDM и дерева соответственно 120 на все LCD, 90 плюс 18 на каждый FDM и 75 на файлы резки. Операторы тратят 18 минут на платформу LCD, 16 на платформу FDM или 25 со сменой цвета, минуту на проверку каждой тройки из фанеры. На заливку отведено 4 минуты на тройку LCD с сердцем и ${bpWork(a,1)} мин на тройку FDM. Станко-минуты учитывают ресурс и энергию отдельно от работы людей. Ставка удержаний условная, введите свои налоги и комиссии. При выходе в выходные учтите доплаты.</p>`)}
 </section>`
}

function batchSources(r){
 const query=r.id.startsWith('px')?(r.source?r.name:''):{box:'белая самосборная коробка 200 100 30',card:'матовая бумага А4 220 г 50 листов',band:'бумага А4 160 г матовая для печати',tape:'лента атласная 6 мм темно синяя 23 м',resin:'anycubic standard white 1 кг 405',uv:'прозрачная УФ смола для творчества 100 г',tint:'краситель прозрачный для УФ смолы голубой',white:'PLA белый 1.75 1 кг',blue:'PLA синий 1.75 1 кг',ply:'фанера березовая ФК 600 400 3 мм',ply5:'Фанера 3мм 600х400 пять листов',adhesive:'Лента двусторонняя 6мм 25м',fix:'скотч бумажный 15мм 25м',dose:'пипетки 50 шт',wash:'жидкость промывка фотополимер 1 л',gloves:'нитриловые перчатки 100 штук',wipes:'безворсовые салфетки 100 штук',sand:'бумага шлифовальная лист P400 10 шт'}[r.id];
 if(!query)return r.source?'<div class="bpLinks">'+ext(r.source,'Тарифы')+'</div>':'';
 return '<div class="bpLinks">'+(r.source?ext(r.source,'Карточка'):'')+['Ozon','WB','ЯМ'].map((x,i)=>ext(['https://www.ozon.ru/search/?text=','https://www.wildberries.ru/catalog/0/search.aspx?search=','https://market.yandex.ru/search?text='][i]+encodeURIComponent(query),x)).join('')+'</div>'
}
function bpStock(r,what){
 const price=what==='prices';
 return `<input type="number" min="0" max="10000000" step="0.01" value="${price?r.price:r.stock}" aria-label="${price?'Цена за фасовку':'На складе'} · ${r.name}" data-bp="${what}.${r.id}" inputmode="decimal">`
}
function batchSupply(t){
 const {a,rows}=t,boxes=pxCosts(t).quantity;
 const details=bpTable(['Материал или операция','Нужно','Фасовка','Цена фасовки, ₽',...(a.stock?['Остаток до']:[]),'Заказать','Сумма','После заказа'],rows.map(r=>bpRow([`<b>${r.name}</b>${batchSources(r)}`,num(r.need,2)+' '+r.unit+(r.id==='resin'||r.id==='uv'?'<br><small>≈ '+num(r.need/1120,3)+' л</small>':''),num(r.pack)+' '+r.unit,bpStock(r,'prices'),...(a.stock?[r.extra?bpStock(r,'stocks'):'—']:[]),num(r.packs)+' × '+num(r.pack)+' '+r.unit,rub(r.buy),num(r.remain,2)+' '+r.unit])).join(''));

 const box=pxCosts(t).box,l=t.laser;
 return `<section id="bpSupply">${sub('Что и в каком виде закупать',batchBtn('csv','Ведомость CSV','','link noPrint','download'))}
 <div class="card pad stack"><div class="bpBuy">
 <div><span class="label">Материалы, печать и услуги</span><h2>${rub(t.buy)}</h2><small>Из них на упаковку ${rub(t.packBuy)}</small></div>
 <div class="buttons noPrint">${batchInput('more','Доп. запас материалов, %')+batchTick('stock','Учесть склад')+batchBtn('rates','Сбросить цены','','link','reload')}</div></div>
 ${t.q?`<div class="grid2 bpTasks"><div><h4>Упаковка · ${rub(t.packBuy/t.q)} за набор с остатками</h4>
 ${pxPlanCaption(t)}
 </div><div><h4>Резка и гравировка · ${t.woodSheets} лист. в работу</h4><p>${t.attempt[2]?`На один набор приходится ${num(l.m,2)} м реза и ${num(l.cm,1)} см² полей гравировки. По ${ext('https://woodlaserpro.ru/','открытым тарифам')} с заданной надбавкой получаем ${rub(l.cut)} за рез и ${rub(l.etch)} за гравировку. Тираж для подрядчика с пробой — ${t.attempt[2]} троек. Минимум заказа ${rub(a.cutMin)}. ${a.prices.sub!==undefined?'Своя цена '+rub(a.prices.sub)+' применяется только для '+a.quoteQty+' троек этого дизайна. При другом объёме действуют тарифы.':'В строке заказа можно ввести общую цену подрядчика за резку и гравировку для этого объёма без фанеры.'}`:'Деревянная серия сейчас вне заказа.'}</p>
 <p>Площадь посчитана по прямоугольникам вокруг рисунка каждой игрушки. Фактическую стоимость определяет подрядчик. Фанера у него по листам — бюджетный ориентир. Если заказываете материал самостоятельно, в загрузке есть пачка из пяти листов.</p></div></div>`:''}
 <p class="small">Редактируйте цену целой фасовки в таблице. Пустое значение восстанавливает исходную оценку. Цены с учётом фасовки, проверка по карточкам 17–19 декабря. Для УФ-смолы, СИЗ, расходников, печати, логистики и работы заложен бюджет. Кнопки Ozon, WB и ЯМ открывают поиск.</p>
 ${rows.length?details:'<p>При нулевом выпуске закупки нет.</p>'}
 ${a.parcel===4&&box&&boxes>550?'<div class="warn">Запросите подтверждение объёма коробок. При проверке на сайте было 550 штук.</div>':''}
 <p class="small">На весь тираж с пробами в углубления уйдёт около ${num(batchSum(t.uv),2)} мл УФ-смолы до кромки, до потерь. Покупка учитывает ещё 25 % и 4 г на пробу колера. Масса смол по условной плотности 1,12 г/мл, для LCD добавлены 15 % и минимум 600 г на запуск. PLA рассчитан по сплошному объёму с запасом 12 % на основу и 25 % на второй цвет. Остатки по включённому складу уменьшают покупку, их стоимость остаётся в себестоимости.</p>
 <p class="small">Лента с запасом 6 %. На плёнку добавлено 10 %. К макетам добавлена проба каждого вкладыша. Мойка — 2 л на старт и 80 мл на платформу, если ванна уже заполнена, укажите имеющийся объём. Нормы уточнить после пробы. Оборудование, вытяжка, УФ-лампа и многоразовые средства защиты считаются имеющимися.</p></div></section>`
}
function batchMethods(t){
 const {a}=t;
 const links=['https://store.anycubic.com/blogs/3d-printing-guides/get-to-know-anycubic-photon-mono-m5','https://store.anycubic.com/products/photon-mono-m7','https://www.elegoo.com/pages/elegoo-saturn-4-ultra','https://picaso3d-russia.ru/product/picaso-designer-x/','https://store.anycubic.com/products/kobra-s1'];
 const techs=[0,1,2].map(f=>batchCalc({...a,mode:'order',request:t.q||1,finish:f}));
 return bpFold('Methods','Как сделать вставки и упростить сборку',`<div class="grid2 bpSteps">
 <div><h3>01 · Фотополимер</h3><p>Три плоские детали на набор, две тройки на платформе. Сначала проверить отрыв первого слоя, коробление после мойки и досветки, прочность ушка. Для белого цвета берём готовую смолу. Сплошное окрашивание и ручная роспись в выпуск не заложены.</p>
 <p>${a.fill?'В полностью отверждённом сердце углубление 0,6 мм. Чистый объём '+num(t.design[0][1].fill,2)+' мл. Проверить на пробе толщину, сцепление, цвет и отверждение внутри слоя.':'Белое рельефное сердце без цветной вставки.'}</p></div>
 <div><h3>02 · Глянцевая вставка на FDM</h3><p>${a.finish===2?'Основа белая до 2,2 мм, верх синий до 2,8 мм. При слое 0,2 мм, включая первый, сменить цвет перед 12-м слоем.':'Печатать белую основу плашмя. В детали с заливкой сплошное дно 2,2 мм и бортик 0,6 мм. Стенки остаются частью игрушки. Перед серией проверить на образце герметичность, гладкость верхнего слоя и адгезию. Тонкая заливка ниже кромки. Мелкие буквы и рамка остаются сухими.'}</p>
 <p>${a.finish===2?'Для экономии катушек проверьте паузу на одной машине.':'Вместимость в мл по порядку слева направо — '+t.design[1].map(p=>p.well?num(p.fill,2):'без заливки').join(' · ')+'.'} Для серии сначала засечь один полный запуск в свободное окно и проверить поверхность в боковом свете.</p></div>
 <div><h3>03 · Только рез и гравировка</h3><p>Передать подрядчику комплект листов Sheet из ZIP. Сначала гравировка ETCH, затем внутренние контуры и внешний рез CUT. ${a.style2===0?'Буквы и две боковые звезды остаются частью медальона. Удаляется фон. В центре гравируются только знак и тонкое кольцо.':''} Подтвердить читаемость букв, ширину тонких участков и чистую кромку на одной тройке. В качестве фона работает вкладыш. Морилка и окраска не требуются.</p></div>
 <div><h3>Одна проба до запуска</h3><p>Согласовать реальный оттенок и время засветки по инструкции к материалу. Сначала проверить совместимость смолы и колера, отсутствие липкости, полное отверждение на срезе и сцепление с пластиком. При дефекте выбрать сухой вариант. Эпоксидку оставляю для следующего тиража из-за выдержки и риска перезаливки.</p>
 <p>Вкладыш и этикетку напечатать в масштабе 100 % на одном пробном А4 каждого типа. Примерить внутрь коробки, проверить сгибы. Экранный синий #4C4BFF, для печати C84 M70 Y0 K0 с цветопробой.</p></div></div>
 ${t.units[1]?bpTable(['Отделка FDM','УФ на FDM¹','Работа с УФ¹','Затраты партии',''],techs.map((x,i)=>bpRow([['Три вставки','Только сердце','Два цвета PLA'][i],num(x.uv[1],2)+' мл',num(x.made[1]*bpWork(x.a,1))+' мин',x.q===t.q?rub(x.basis):'Предел '+x.q+' шт.',batchBtn('finish',a.finish===i?'Выбрано':'Выбрать',i,'pill'+(a.finish===i?' on':''))])).join(''))+'<p class="tiny">¹ Объём с пробами до потерь. Минуты на серийную заливку. Сравниваем один тираж при текущих ценах.</p>':''}
 <p class="info">Жидкая смола, УФ-лампа и мойка — работа подготовленного специалиста с вытяжкой и защитой глаз и кожи по паспорту материала. Практиканты после инструктажа получают только сухие и полностью отверждённые детали. На шлифовке нужны вытяжка и пылезащита.</p>
 <div class="bpLinks">${links.map((u,i)=>ext(u,['Mono M5','Mono M7','Saturn 4 Ultra','Designer X','Kobra S1'][i])).join('')+ext('https://www.cdc.gov/niosh/docs/2024-103/pdfs/2024-103.pdf','NIOSH · 3D-печать')+ext('https://www.padico.co.jp/en/uvled-resin2021/index.html','УФ-смола')}</div>`)
}
function batchPage(){
 const t=batchResult=batchCalc(batchRead());
 return `<div id="bpStart" class="bp">${batchOverview(t)+bpAlternatives(t)+batchSetup(t)+batchCalendar(t)+batchVariants(t)+batchMethods(t)+batchMoney(t)+batchSupply(t)}
 <div class="between space noPrint">${batchBtn('go','Наверх','Start','btn')+batchBtn('zip','Скачать все модели',3,'btn primary','download')}</div></div>`
}
function batchExport(t){
 const a=t.a;
 const list=[['Колледж МЕДСИ','План к 24 декабря 2026 г.'],['Наборов',t.q],['Предел',t.cap.max],['С запасом',t.cap.safe],['Сверх мощности',t.unfilled],['Единая цена, ₽',t.price],['Выручка, ₽',t.income],['Затраты, ₽',t.basis],['При росте затрат, ₽',t.hard],['Удержания, %',a.fee],['Остаток от, ₽',t.worst],['Остаток до, ₽',t.base],['Проверяемая цена, ₽',a.priceRef],['При этой цене, от, ₽',t.benchmark],['При этой цене, до, ₽',t.q*a.priceRef*(1-a.fee/100)-t.basis],
 ['Специалистов',a.staff],['Практикантов',a.team],['Брак, %',a.loss],['Проба к вечеру',bpDate(a.sample)],['Свободные часы LCD в день',a.lcdHours],['Доступные Designer X',a.fdm],['Окно Designer X, ч',a.fdHours],['Окно Kobra S1, ч',a.person?a.kHours:0],['Цикл X, мин',bpCycles(a)[0]],['Цикл S1, мин',bpCycles(a)[1]] ,['Целевой запас мощности, %',a.slack],['Вставка LCD',a.fill?'УФ':'Рельеф'],['FDM',['Три УФ-вставки','Сердце УФ','Два PLA'][a.finish]],['LCD игрушек/ч всего',a.lcd],['УФ, мл до потерь',batchSum(t.uv)],['Листов фанеры',t.woodSheets],['Общий рез, м',t.laser.m*t.attempt[2]],['Общая площадь, см²',t.laser.cm*t.attempt[2]],['Упаковка с печатью, ₽',t.packBuy],['Коробка',pxBox(a).name],['Вкладыш, мм',pxSize(a)],['Перегородки',a.ribs?'Да':'Нет'],['Сверх простой упаковки, мин/тройку',pxMinutes(a)],
 [],['Серия','Готово','Проба','Запуск','Материалы, ₽','Закупка, ₽','Машины, ₽','Специалисты, ₽','Сборка, ₽','Подготовка, ₽','Общие, ₽','Себестоимость, ₽'],
 ...t.spec.map(x=>[bpLabel(a,x.i),x.q,t.sample[x.i],t.made[x.i],x.material,x.buy,x.machine,x.labor,x.helper,x.setup,x.shared,x.q?x.cost/x.q:'']),
 [],['В работу',...[0,1,2].map(i=>bpLabel(a,i)),'День упаковки',...batchNames,'Упаковать','Ручной труд, чел.-ч','Платформ LCD','Запусков Designer X','Запусков Kobra S1','Специалист, полезных минут'],
 ...t.days.map(d=>[bpDate(d.day),...d.raw,bpDate(d.pack),...d.arrive,batchSum(d.arrive),d.hand/60,...[0,1,2].map(k=>d.jobs.filter(j=>j.type===k).length),batchSum(d.jobs,j=>j.work)]),
 [],['Статья','Ед.','Нужно','С запасом','Склад','В пачке','Цена пачки, ₽','Пачек','Закупка, ₽','Останется','Ссылка'],
 ...t.rows.map(r=>[r.name,r.unit,r.need,Math.max(r.want,r.minimum),r.stock,r.pack,r.price,r.packs,r.buy,r.remain,r.source]),
 [],['Закупка и услуги, ₽',t.buy],['Расход, ₽',t.raw],['Доставка, ₽',a.delivery],['Прочее, ₽',a.extra]];

 const fmt=x=>'"'+(typeof x==='number'?String(+x.toFixed(3)).replace('.',','):String(x??'')).replaceAll('"','""')+'"';
 saveFile('MEDSI_24_12_2026.csv','\uFEFF'+list.map(row=>row.map(fmt).join(';')).join('\r\n'),'text/csv;charset=utf-8')
}
function batchChange(x,keep=false){
 if(batchUndo.length>=35)batchUndo.shift();
 batchUndo.push(batchRead());batchRedo.length=0;batchStore(x);draw(keep)
}
function batchHistory(dir){
 const u=dir==='undo'?batchUndo:batchRedo,v=dir==='undo'?batchRedo:batchUndo;
 if(!u.length)return;
 v.push(batchRead());batchStore(u.pop());draw()
}
function batchScroll(key){
 const t=$('bp'+key);if(!t)return;
 if(t.tagName==='DETAILS')t.open=true;
 t.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
document.addEventListener('change',e=>{
 const f=e.target,k=f.dataset.bp;if(!k)return;
 const [name,id]=k.split('.'),x=copy(batchRead());
 if(id){
  if(f.value==='')delete x[name][id];else x[name][id]=+f.value;
  if(id==='sub'&&name==='prices')x.quoteQty=f.value===''?0:batchResult.attempt[2]
 }else if(f.type==='checkbox')x[name]=f.checked;
 else if(f.value!=='')x[name]=+f.value;
 else f.value=x[name];
 batchChange(x,true);
 const box=document.querySelector('[data-bp="'+k+'"]');
 if(box?.type==='number')box.value=id?batchResult.rows.find(r=>r.id===id)?.[name==='prices'?'price':'stock']??0:batchState[name];
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.bp&&e.target.type==='number')e.target.blur()});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-batch]');if(!b)return;
 const {batch:k,value:v}=b.dataset,[i,j,ext]=v.split('-'),a=batchRead();
 switch(k){
  case 'mode':batchChange({...a,mode:v});if(v==='order')document.querySelector('[data-bp=request]').select();break;
  case 'single':batchChange({...a,single:+v});break;
  case 'bounded':case 'qty':batchChange({...a,mode:'order',request:+v});break;
  case 'simple':batchChange({...a,...bpPlans[+v][2]});batchScroll('Start');break;
  case 'scenario':batchChange({...a,...bpScenarios(a)[+v][2],mode:'safe'});batchScroll('Start');break;
  case 'reset':batchChange(batchDefaults);batchScroll('Start');toast('Восстановлен план на будние дни');break;
  case 'rates':batchChange({...a,prices:{}});toast('Восстановлены цены материалов');break;
  case 'go':batchScroll(v);break;
  case 'zoom':bpZoom(+v,a);break;
  case 'slide':bpTurn(+i,a['style'+i]+(j==='left'?-1:1),b);break;
  case 'dot':bpTurn(+i,+j,b);break;
  case 'finish':batchChange({...a,finish:+v});break;
  case 'angle':{const on=$('batchPreview').camera(v);if(v==='coat')b.textContent=on?'Без цвета':'С цветом';break}
  case 'view':batchPreview(+i,+j,a);break;
  case 'download':{
   const m=batchModel(+i,+j,a),id='MEDSI_'+bpFile(+i,a)+'_'+(+j+1);
   saveFile(id+'.'+ext,ext==='stl'?stl(m.tris):stepFile(m,id));break
  }
  case 'zip':batchZip(+v,a,b);break;
  case 'print':window.print();break;
  case 'csv':batchExport(batchResult);break
 }
});

let bpTouch=null,bpMouseBlock=0;
const bpSwipeParent=t=>t.closest?.('.bpArt,.bpLarge');
document.addEventListener('touchstart',ev=>{
 const z=bpSwipeParent(ev.target);
 bpTouch=z&&ev.touches.length===1?{x:ev.touches[0].clientX,y:ev.touches[0].clientY,i:Number(z.dataset.value??z.dataset.batchart)}:null
},{passive:true});
document.addEventListener('touchend',ev=>{
 const orig=bpTouch;bpTouch=null;if(!orig||ev.changedTouches.length!==1)return;
 const d=ev.changedTouches[0],x=d.clientX-orig.x,y=Math.abs(d.clientY-orig.y);
 if(Math.abs(x)<40||Math.abs(x)<y*1.35)return;
 bpMouseBlock=performance.now()+420;
 bpTurn(orig.i,batchRead()['style'+orig.i]+(x>0?-1:1))
},{passive:true});
document.addEventListener('click',ev=>{if(performance.now()<bpMouseBlock&&bpSwipeParent(ev.target)){ev.preventDefault();ev.stopImmediatePropagation()}},true);
document.addEventListener('keydown',ev=>{
 const c=ev.target.closest?.('.bpSet,.bpBigInfo');if(!c||!['ArrowLeft','ArrowRight'].includes(ev.key))return;
 ev.preventDefault();c.querySelector('[data-batch=slide][data-value$="'+(ev.key==='ArrowLeft'?'left':'right')+'"]')?.click()
});
