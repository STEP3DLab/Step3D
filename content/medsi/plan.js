'use strict';
const batchKey='medsi.plan.24.v1',batchUndo=[],batchRedo=[];
let batchState,batchResult,batchLocal=true;
function batchRead(){
 if(!batchState){
  try{batchState=batchClean(JSON.parse(localStorage.getItem(batchKey)||'{}'))}
  catch(e){batchState=copy(batchDefaults);batchLocal=false}
 }return batchState
}
function batchStore(next){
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
const bpDesc=a=>[`Коза в круге и медальон с логотипом напечатаны белым рельефом. ${a.fill?'У сердца полупрозрачная голубая вставка в кармане 0,6 мм.':'Сердце с белым рельефом в тон остальным подвескам.'}`,
 'Белый PLA с синим рельефом. Один раз меняем цвет сразу на всей платформе. Узор выступает на 0,6 мм.',
 'Три круглых медальона из светлой фанеры. Гравировка по дереву и тёмно-синий вкладыш. Без покраски.'];
function bpSeries(t){
 const {a,q}=t;
 const selector=batchSelector('single','Включить в план',[[0,'Все три серии'],...batchNames.map((v,i)=>[i+1,v])]);
 if(a.mode!=='order'||!q||t.unfilled)return '<div class="bpScope noPrint">'+selector+'</div>';
 const opts=[1,2,3].map(single=>batchCalc({...a,single})).filter(x=>x.q===q).sort((l,r)=>r.benchmark-l.benchmark);
 const x=opts[0];
 if(!x||x.benchmark<=t.benchmark+.01)return '<div class="bpScope noPrint">'+selector+'</div>';
 return `<div class="bpScope noPrint">${selector}<div class="info">Для этого заказа выгоднее запустить только «${batchNames[x.a.single-1]}». При цене ${rub(a.priceRef)} остаток за всю партию даже при росте затрат составит ${finSigned(x.benchmark)}. ${batchBtn('single','Выбрать серию',x.a.single,'link')}</div></div>`
}
const bpTech=['Фотополимер','Двухцветная FDM-печать','Фрезеровка и гравировка'];
function batchCards(t){
 const a=t.a;
 return `<div class="bpTrio">${batchNames.map((n,i)=>{
 const s=t.spec[i];
 return `<article class="card bpSet"><button data-batch="zoom" data-value="${i}" aria-label="Увеличить набор «${n}»" class="bpArt">${batchView(i,a)}<span>${icon('zoom')}</span></button>
 <div class="bpBody"><div class="kicker">0${i+1} &nbsp; / &nbsp; ${i===2&&t.cycles[6]?(t.cycles[5]?'Фрезер и лазер':'Лазер'):bpTech[i]}</div>
 <div class="bpName"><h2>${n}</h2><b>${s.q?num(s.q)+' шт.':'В резерве'}</b></div>
 <p class="small">${bpDesc(a)[i]}</p>
 <div class="bpFoot"><div class="small">${s.q?'Себестоимость '+rub(s.cost/s.q)+' за набор':'В расчёт не входит'}</div>
 <div class="buttons noPrint">${batchBtn('view','3D',i+'-0','btn','cube')+batchBtn('zip','ZIP',i,'btn','download')}</div></div></div></article>`
 }).join('')}</div>`
}
function batchOverview(t){
 const {a,cap,q}=t, n=batchSum(t.made),cold=bpBroken(t);
 const kpi=(label,m,h)=>`<div><span>${label}</span><strong>${m}</strong><small>${h}</small></div>`;
 const boxBuy=t.rows.find(r=>r.id==='box'),shortage=boxBuy&&boxBuy.packs*10>550,boxMax=shortage?batchFloor(batchFloor((550+boxBuy.stock)/(1+a.more/100))/1.03):0;
 const modes=[['safe','С запасом'],['limit','На пределе'],['order','Свой тираж']];
 return `<div class="bpTop">
 ${intro('Выпуск к 24 декабря','Три серии ёлочных украшений. В каждой коробке три подвески и логотип колледжа.',
 batchBtn('zip','Все модели',3,'btn primary','download')+batchBtn('csv','План CSV','','btn','download')+batchBtn('print','Печать','','btn','print'),'Колледж МЕДСИ &nbsp; / &nbsp; 17–24 декабря 2026')}
 <section class="bpHero" aria-live="polite">
 ${kpi('Готовых наборов',num(q),'Предел по расчёту '+num(cap.max)+' шт.')}
 ${kpi('Единая цена',q?rub(t.price):'—',q?'Безубыточность от '+rub(t.min):'Нужен тираж')}
 ${kpi('Затраты на набор',q?rub(t.basis/q)+' – '+rub(t.hard/q):'—','С закупкой целых упаковок')}
 ${kpi('Остаток за партию',q?rub(t.worst)+' – '+rub(t.base):'—',q?'При продаже всех '+num(q)+' наборов':'Нет выпуска')}
 </section>
 <div class="bpControls noPrint ${a.mode==='order'?'bpCustom':''}"><div class="pills">${modes.map(([v,l])=>batchBtn('mode',l,v,'pill'+(a.mode===v?' on':''))).join('')}
 ${a.mode==='order'?batchInput('request','Наборов')+ [50,100,200].map(v=>batchBtn('qty',v,v,'pill'+(a.request===v?' on':''))).join(''):''}</div>
 ${a.mode!=='order'?bpSeries(t):''}
 <div class="buttons">${batchBtn('go','Сценарии','Variants','link')+batchBtn('go','Смены и станки','Setup','link')+batchBtn('go','Закупка','Supply','link')+batchBtn('go','Цена','Money','link')}</div></div>
 ${a.mode==='order'?bpSeries(t):''}
 ${cold?'<div class="warn">'+cold+'</div>':''}
 ${shortage?`<div class="warn">В расчёте ${boxBuy.packs*10} коробок к покупке. При проверке у поставщика указано 550 шт. Если подтвердятся только эти коробки, можно упаковать до ${boxMax} наборов с учётом запасов. ${boxMax?batchBtn('bounded','Рассчитать этот тираж',boxMax,'link noPrint'):''}</div>`:''}
 ${!batchLocal?'<div class="warn">Хранилище браузера недоступно. Сохраните проект в JSON перед выходом.</div>':''}
 <p class="small bpAssume">Проба к вечеру ${a.sample} декабря · ${a.weekend?'включая выходные':'только будни'} · специалистов ${a.staff} · практикантов ${a.team} по ${num(Math.min(a.hours,a.helpHours),1)} ч · ${!a.laser?'без лазера':'лазер с '+a.laser+' декабря'}${a.person?' · с личной Kobra S1':''}. Нормы времени и цены требуют проверки на пробной партии.</p>
 ${q&&t.benchmark<0?'<p class="warn">При цене '+rub(a.priceRef)+' за набор в дорогом сценарии не хватает '+rub(-t.benchmark)+'. Согласуйте тираж и цену до закупки.</p>':''}
 ${q&&q>cap.safe?'<p class="warn">Выше тиража с запасом. Подтвердите циклы, смены, поставку и выход годных до приёма заказа.</p>':''}
 </div>${batchCards(t)}
 <div class="bpCaption">${q?'Выпуск '+num(q*3)+' годных игрушек. В работу идут '+num(n)+' троек и ещё '+num(batchSum(t.sample))+' пробных. ':''}В архивах есть STL, STEP, раскладки, макеты упаковки и инструкции.</div>`
}
const bpScenarios=a=>[
 ['Будни','Без лазера, текущий парк',{weekend:false,laser:0}],
 ['Ремонт в среду','Будни, лазер с 23 декабря',{weekend:false,laser:23}],
 ['Ремонт во вторник','Будни, лазер с 22 декабря',{weekend:false,laser:22}],
 ['Две доп. смены','19 и 20 декабря, без лазера',{weekend:true,laser:0}],
 ['Расширенный выпуск','Оба выходных, лазер с 22-го, от 5 специалистов и 11 практикантов',{weekend:true,laser:22,staff:Math.max(a.staff,5),team:Math.max(a.team,11)}]
];
function batchVariants(t){
 const {a}=t,baseline=batchCapacity({...a,weekend:false,laser:0}),rows=bpScenarios(a).map(([name,desc,opts],i)=>{
 const c=i?batchCapacity({...a,...opts}):baseline,sel=Object.keys(opts).every(k=>a[k]===opts[k]);
 return bpRow([`<b>${name}</b><br><small>${desc}</small>`,num(c.safe),num(c.max),(c.safe>baseline.safe?'+':'')+num(c.safe-baseline.safe),batchBtn('scenario',sel?'Выбрано':'Выбрать',i,'pill'+(sel?' on':''))],sel?'active':'')
 });
 const over={...a,weekend:true,laser:22,staff:Math.max(a.staff,5),team:Math.max(a.team,11)},full=batchCapacity(over);
 const next=batchCapacity({...a,sample:Math.min(a.sample+1,23)}),plain=batchCapacity({...a,fill:false}),own=batchCapacity({...a,person:false});
 return `<section id="bpVariants">${sub('Как увеличить тираж',batchBtn('go','Изменить параметры','Setup','link noPrint','edit'))}
 <div class="card pad stack"><p><strong>Проверьте возможность работы 19 и 20 декабря.</strong> ${a.sample>=20?'После пробы выходные уже не добавят смен.':'С вашим составом они дают ещё '+num(batchCapacity({...a,weekend:true,laser:0}).safe-baseline.safe)+' наборов с запасом без лазера.'} С дополнительными людьми и ремонтом 22-го ориентир составит <b>${num(full.safe)} шт.</b> Нужны материалы, люди и подтверждённый заказ на весь объём.</p>
 ${bpTable(['Условия работы','С запасом','Предел','К будням','В расчёт'],rows.join(''))}
 <p class="small">Выбор сценария включает тираж с запасом. Остальные параметры сохраняются. Если проверку образцов отложить до ${Math.min(a.sample+1,23)} декабря, останется <b>${num(next.safe)} шт.</b> Без личного принтера при текущем графике получится <b>${num(own.safe)} шт.</b>${a.fill?' Без заливки сердца расчёт даёт <b>'+num(plain.safe)+' шт.</b>':''}</p></div></section>`
}

function batchSetup(t){
 const {a}=t;
 return bpFold('Setup','Смены, оборудование и нормы времени',`<div class="between"><h3>Когда можно начать</h3>${batchBtn('reset','Сбросить план','','link','reload')}</div>
 <div class="bpFields">
 ${batchSelector('sample','Образец принят к вечеру',[17,18,19,20,21,22,23].map(d=>[d,bpDate(d)]))}
 ${batchSelector('laser','Приёмка лазера',[[0,'Не учитывать'],[22,'Во вторник, 22-го'],[23,'В среду, 23-го']])}
 ${batchInput('staff','Специалистов в смене')+batchInput('team','Практикантов на сборке')+batchInput('hours','Смена специалиста, ч')+batchInput('helpHours','Сборка на человека, ч')+batchInput('use','Полезное время, %')+batchInput('loss','Брак по комплектам, %')+batchInput('slack','Запас мощности, %')+batchInput('repair','Пуск лазера, мин')}
 </div><div class="bpChecks">${batchTick('weekend','Работать 19 и 20 декабря')+batchTick('person','Личная Kobra S1 на площадке')+batchTick('fill','Голубая УФ-вставка в сердце')+batchTick('spools','Есть пустые катушки под перемотку')}</div>
 <p class="small">На производство доступно ${num(batchMinutes(a))} полезных минут в смену. На ручную работу следующего дня есть ${num(batchTeam(a)/60,1)} чел.-ч. Время помощников ограничено длиной смены. Один специалист ведёт фотополимерную печать с постобработкой, второй ведёт группу FDM. На каждый работающий фрезер и лазер нужен свой оператор. При нехватке людей расчёт выбирает наиболее производительные линии.</p>
 <h3>Парк и длительность цикла</h3><div class="bpChecks">${batchTick('m5','Photon Mono M5')+batchTick('m7','Photon Mono M7')+batchTick('s4','Saturn 4 Ultra')}</div>
 ${batchFields([['fdm','PICASO Designer X, шт.'],['cnc','Фрезеры, шт.'],['m5time','M5, мин / 6 деталей'],['m7time','M7, мин / 6 деталей'],['s4time','4 Ultra, мин / 6 деталей'],['post','Мойка и досветка, мин'],['fdTime','Designer X, мин / 9 шт.'],['kTime','Kobra S1, мин / 12 шт.'],['cncTime','Фрезер, мин / 12 шт.'],['laserTime','Лазер, мин / 12 шт.']])}
 <p class="small">Впишите полный цикл от пуска до следующего пуска, включая снятие, замену цвета и перезагрузку. Для листа учтите установку, гравировку, резку и смену инструмента. Для LCD отдельно учтена очередь на одном посту мойки и досветки. Голубая вставка добавляет 5 минут на платформу. Сверьте цикл с инструкцией к вашей смоле.</p>
 <h3>Ручная работа на тройку, мин</h3>
 ${batchFields([['iceHand','Ледяная камея'],['fdHand','Кобальт'],['plyHand','Пульс берёзы']])}
 <p class="small">Включены доводка, удаление заусенцев, лента, подготовка короба и сборка. При расчёте максимума учитываются целые платформы и листы. Выход годных округляется вниз по каждой серии. Тираж с запасом дополнительно округляется вниз до десятков при пределе от 20 шт.</p>
 <div class="buttons">${batchBtn('go','К общему итогу','Start','btn primary')+batchBtn('go','Нормы затрат','Money','btn')}</div>`)
}
function bpByDevice(d,k){return d.jobs.filter(j=>j.type===k).length}
function batchCalendar(t){
 const {a,days,q}=t;
 let packed=0;
 const lines=[...days,{day:24,raw:[0,0,0],jobs:[]}].map((d,i)=>{
  let before=days[i-1],now=before?batchSum(before.arrive):0;
  packed+=now;
  const shifts=[0,1,2].map((v,h)=>{
   const devices=[[0,1,2],[3,4],[5,6]][h];
   return d.raw[h]?`<b>${d.raw[h]}</b> <small>· ${devices.map(k=>bpByDevice(d,k)).join(' / ')}</small>`:'—'
  });
  return bpRow(['<b>'+bpDate(d.day)+'</b>',...shifts,now?num(now)+' <small>· '+before.arrive.join(' / ')+'</small>':'—',before?num(before.hand/60,1):'—',num(packed)],d.day===24?'active':'')
 }).join('');
 const d0=days[0]?.day,first=t.days.find(v=>v.jobs.some(j=>j.type===6));
 let dev=t.cycles.map((v,i)=>{
  const parts=[6,6,6,9,12,12,12][i],span=[a.m5time,a.m7time,a.s4time,a.fdTime,a.kTime,a.cncTime,a.laserTime][i];
  return !v?'':bpRow([batchDevices[i],num(new Set(t.jobs.filter(j=>j.type===i).map(j=>j.device)).size),parts,span,v,num(v*span/60,1),num(v*parts/3)])
 }).join('');
 return `<section id="bpCalendar">${sub('График до отгрузки',batchBtn('csv','Задание по станкам','','link noPrint','download'))}
 <div class="card pad stack"><p><b>${bpDate(a.sample)}.</b> Проверить пробные тройки на каждой машине. До запуска нужно ${num(batchSum(t.sample)-Number(t.cycles[6]>0))} шт.${t.cycles[6]?' Ещё одну тройку проверить после ремонта лазера.':''} Согласовать цвет, комплектность и стоимость. Заказать упаковку и расходники с подтверждённой датой доставки.</p>
 ${bpTable(['Дата','Камея','Кобальт','Берёза','В коробки','Ручная работа, ч','Готово'],lines)}
 <p class="tiny">Первые три столбца после даты показывают запущенные тройки с браком и число циклов. В «Камее» порядок M5 / M7 / 4 Ultra, в «Кобальте» Designer X / S1, в «Берёзе» фрезеры / лазер. После количества коробок указано распределение по трём сериям в том же порядке. Сборка отстаёт на одну рабочую смену.</p>
 <div class="grid3 bpTasks"><div><h4>${d0?d0+'–23 декабря':'До 23 декабря'} · выпуск</h4><p>На первой полной платформе измерить время и пересчитать план. Выдать каждому посту эталон. Сохранять партии по дням, сверять брак к концу смены.</p></div>
 <div><h4>Каждая смена · сборка</h4><p>Передавать практикантам только принятые детали после полного отверждения. Разделить на доводку, ленты, вкладыши и упаковку. Проверять каждую тройку по образцу.</p></div>
 <div><h4>24 декабря · приёмка</h4><p>Закрыть последние ${days.length?batchSum(days.at(-1).arrive):0} коробок. С утра проверить ранее собранные наборы, затем последнюю партию. На ${num(q)} коробок выделено ${num((60+q*1.2)/60,1)} чел.-ч с финальным пересчётом. Новых запусков нет.</p></div></div>
 ${a.laser?`<p class="info">${first?'Лазер участвует с '+first.day+' декабря. Для ввода в работу зарезервировано '+a.repair+' мин. Только после пробного реза и приёмки.':'Лазер не нужен для выбранного тиража.'} При срыве ремонта по этим же сменам без лазера предел составит ${batchCapacity({...a,laser:0}).max} наборов. Пересчитайте распределение по сериям до подтверждения заказа.</p>`:''}
 </div>
 ${bpFold('Machines','Загрузка по моделям оборудования',bpTable(['Оборудование','Машин','Деталей / цикл','Мин / цикл','Циклов','Машино-часы','Запуск троек'],dev)+`<p class="small">Только серийные циклы. На пробу отдельно заложены тройки по линиям — ${t.sample.join(' / ')}. Время каждого поста в CSV дано в полезных минутах от начала смены. Ночные запуски не учтены.</p>`)}
 </section>`
}
function batchMoney(t){
 const {a,q,price,basis,hard}=t,rate=1-a.fee/100;
 const sign=v=>`<b class="${v<0?'negative':'positive'}">${finSigned(v)}</b>`;
 const priced=!!q?`<div class="grid2"><div><h3>Как получилась одна цена</h3>
 ${bpPairs([['Материалы по фактическому расходу',rub(t.raw)],['Закупка с округлением до пачек',rub(t.buy)],...(a.stock?[['Израсходовано со склада',rub(t.total('fromStock'))]]:[]),['Работа на оборудовании',rub(t.total('machine'))],['Подготовка и пробы',rub(t.total('setup'))],['Специалисты на линиях',rub(t.total('labor'))],['Ручной труд',rub(t.total('helper'))],['Контроль, логистика и прочее',rub(t.total('shared'))],['Себестоимость по расходу',rub(t.cost)],['Затраты с полной закупкой',rub(t.full)]])}</div>
 <div><h3>Что останется от выручки</h3>${bpPairs([['Выручка за '+num(q)+' наборов',rub(t.income)],['Удержания '+num(a.fee,1)+' %',rub(t.income-t.net)],['Бюджет для расчёта цены',rub(basis)],['При росте затрат',rub(hard)],['Остаток при обычных затратах',sign(t.base)],['Остаток при росте затрат',sign(t.worst)],['Нужно продать для покрытия затрат',num(t.recover)+' из '+num(q)],['Единая цена за комплект',rub(price)]])}</div></div>
 <div class="${t.benchmark<0?'warn':'info'}">При вашей цене <b>${rub(a.priceRef)}</b> за тройку после затрат и удержаний останется от <b>${finSigned(t.benchmark)}</b> до <b>${finSigned(q*a.priceRef*rate-basis)}</b>. ${t.benchmark<0?'При росте затрат заказ убыточен.':a.priceRef<price?'Эта цена ниже расчётной рекомендации.':'Расчёт допускает единую цену '+rub(price)+' при таком объёме.'}</div>
 ${bpTable(['Серия','Коробок','Расход на набор¹','С закупкой¹','При удорожании¹'],t.spec.filter(x=>x.q).map(x=>bpRow([batchNames[x.i],num(x.q),rub(x.cost/x.q),rub(x.full/x.q),rub(Math.max(x.high,x.stress)/x.q)])).join('')+bpRow(['Средневзвешенная',num(q),rub(t.cost/q),rub(t.full/q),rub(hard/q)],'active'))}
 <p class="tiny">¹ Это затраты, все серии продаются по одной цене. Общие статьи распределены по числу коробок. Расчёт относится к одной смешанной партии. Отдельная серия и сквиш в разделах «Смета» и «Обоснование» имеют другие нормы.</p>
 <p class="small">Для всего заказа учитываем целые пачки и стоимость использованных складских остатков. Делим на ${q}, получаем ${rub(basis/q)}. При росте стоимости материалов на 10 % и работы с оборудованием и подготовкой на 15 % получается ${rub(hard/q)} за набор. Общие расходы остаются фиксированными.</p>
 <p class="small">При целевой марже ${num(a.margin,1)} % выручки и удержаниях ${num(a.fee,1)} % нужно ${rub(t.planned)}. Для защиты от убытка на дорогом сценарии партия требует от ${rub(t.min)}, а самая затратная серия по расходу — от ${rub(Math.ceil(t.lineFloor))}. Большую из трёх величин округляем вверх до 10 ₽. Получаем <strong>${rub(price)}</strong>. Остаток рассчитан до расходов, которые не внесены в форму.</p>`:'';
 return `<section id="bpMoney">${sub('Обоснование цены',q?'<span class="bpPrice">'+rub(price)+' за любой набор</span>':'')}
 <div class="card pad stack">
 <div class="bpFields noPrint">${batchInput('priceRef','Ваша цена для проверки, ₽')+batchInput('fee','Удержания, % выручки')+batchInput('margin','Целевая маржа, %')+batchInput('extra','Прочие за заказ, ₽')}</div>
 ${priced}
 <p class="small">В рыночных ориентирах отличаются отделка и упаковка. ${ext('https://fdprints.ru/produkciya/novogodnie-igrushki-s-logotipom','Три плоские акриловые игрушки')} — 270 ₽ при заказе от 100 наборов. ${ext('https://mielomasta.ru/catalog/gifts/elochnye-igrushki-3','Три деревянные игрушки из дуба')} — 900 ₽ в розницу. Премия за собственные формы и сборку оправдана только при согласованном образце и подтверждённом спросе.</p>
 </div>
 ${bpFold('Rates','Стоимость работы и оборудования',batchFields([['master','Специалист, ₽/ч'],['helper','Ручной труд, ₽/ч'],['mslaRate','LCD, ₽/мин'],['fdRate','FDM, ₽/мин'],['cncRate','Фрезер, ₽/мин'],['laserRate','Лазер, ₽/мин'],['delivery','Доставка за заказ, ₽']])+`<p class="small">Ставки ориентировочные. Оплата считается за занятое время с поправкой на полезную долю смены. Если оплачивается полная смена, внесите недостающую сумму в прочие расходы. Учтены инструктаж и координация 90 мин, контроль 1,2 мин на коробку и 60 мин на сдачу. Подготовка линий в минутах для LCD, FDM и дерева соответственно 85 / 90 / 90 плюс 25 / 18 / 24 за каждую пробу. Станко-минуты учитывают ресурс и энергию отдельно от работы людей. Ставка удержаний условная, введите свои налоги и комиссии. При выходе в выходные учтите доплаты.</p>`)}
 </section>`
}

function batchSources(r){
 const query={box:'белая самосборная коробка 200 100 30',card:'картон А4 250 г цветной',band:'бумага А4 160 г матовая для печати',tape:'лента атласная 6 мм темно синяя 23 м',resin:'anycubic standard white 1 кг 405',uv:'прозрачная УФ смола для творчества 100 г',tint:'краситель прозрачный для УФ смолы голубой',white:'PLA белый 1.75 1 кг',blue:'PLA синий 1.75 1 кг',ply:'фанера березовая ФК 600 400 3 мм',mill:'фрезы ЧПУ фанера гравер'}[r.id];
 if(!query)return '';
 return '<div class="bpLinks">'+(r.source?ext(r.source,'Карточка'):'')+['Ozon','WB','ЯМ'].map((x,i)=>ext(['https://www.ozon.ru/search/?text=','https://www.wildberries.ru/catalog/0/search.aspx?search=','https://market.yandex.ru/search?text='][i]+encodeURIComponent(query),x)).join('')+'</div>'
}
function bpStock(r,what){
 const price=what==='prices';
 return `<input type="number" min="0" max="10000000" step="0.01" value="${price?r.price:r.stock}" aria-label="${price?'Цена за фасовку':'На складе'} · ${r.name}" data-bp="${what}.${r.id}" inputmode="decimal">`
}
function batchSupply(t){
 const {a,rows}=t,boxes=rows.find(r=>r.id==='box')?.packs*10||0;
 const details=bpTable(['Материал или операция','Нужно','В пачке','Цена пачки, ₽',...(a.stock?['Остаток до']:[]),'Купить пачек','Сумма','После заказа'],rows.map(r=>bpRow([`<b>${r.name}</b>${batchSources(r)}`,num(r.need,2)+' '+r.unit+(r.id==='resin'||r.id==='uv'?'<br><small>≈ '+num(r.need/1120,3)+' л</small>':''),num(r.pack)+' '+r.unit,bpStock(r,'prices'),...(a.stock?[bpStock(r,'stocks')]:[]),num(r.packs),rub(r.buy),num(r.remain,2)+' '+r.unit])).join(''));
 return `<section id="bpSupply">${sub('Что закупить',batchBtn('csv','Скачать ведомость','','link noPrint','download'))}<div class="card pad stack">
 <div class="bpBuy"><div><span class="label">Закупка и операции</span><h2>${rub(t.buy)}</h2><small>По расходу ${rub(t.raw)}</small></div>
 <div class="buttons">${batchInput('more','Доп. запас материалов, %')+batchTick('stock','Учесть склад')+batchBtn('rates','Вернуть исходные цены','','link','reload')}</div></div>
 ${boxes>550?`<div class="warn"><b>Проверьте упаковку.</b> Расчёт требует ${boxes} коробок к покупке. На странице поставщика при проверке было 550 шт. Нужны ещё ${boxes-550} шт. из другого источника либо подтверждение допоставки. Уточните цену всего объёма.</div>`:''}
 <p class="small">Цена в таблице указана за фасовку. Впишите котировки и склад в единицах столбца «Нужно». Очистка цены возвращает ориентир. Ozon, WB и ЯМ открывают поиск. Наличие, оттенок, совместимость и доставка требуют подтверждения.</p>
 ${rows.length?details:'<p>При нулевом выпуске закупка не нужна.</p>'}
 <p class="small">Коробки и бумага включают 3 % на повреждение. Лента по 26 см на подвеску плюс 6 %. Объёмы смол из геометрии деталей при условной плотности 1,12 г/мл, запас 15 % на LCD и 25 % на заливку плюс 4 г на пробу колера. PLA по объёму сплошного тела, 1,24 г/мл с припуском и сменой цвета. После взвешивания сверьте потребность с фактическим расходом. Для параллельной печати нужны две катушки на каждую машину. Если нет пустых, отключите перемотку в настройках смен.</p>
 <p class="small">Каждый лист 600 × 400 мм даёт четыре заготовки 290 × 195 мм. Заготовка на пробу учтена целиком. Стоимость промывки, инструмента, печати и других операций здесь оценочная. Посты и ставку специалистов см. в расчёте цены.</p>
 </div></section>`
}
function batchMethods(t){
 const {a}=t;
 const links=['https://store.anycubic.com/blogs/3d-printing-guides/get-to-know-anycubic-photon-mono-m5','https://store.anycubic.com/products/photon-mono-m7','https://www.elegoo.com/pages/elegoo-saturn-4-ultra','https://picaso3d-russia.ru/product/picaso-designer-x/','https://store.anycubic.com/products/kobra-s1'];
 return bpFold('Methods','Технология, упаковка и контроль образцов',`<div class="grid2 bpSteps">
 <div><h3>01 · Холодный белый</h3><p>Шесть деталей занимают 162,3 × 115,4 мм. Печатать плашмя рисунком вверх. Сначала проверить отрыв от плёнки, первый слой, коробление после мойки и досветки и прочность ушка. Дождаться полного отверждения по паспорту материала.</p>
 <p>${a.fill?'На уже отверждённом сердце одна глухая выборка под '+num(batchShapes[0][1].fill,2)+' мл полупрозрачной УФ-смолы. Наносит специалист. Колер и засветка по инструкции конкретной смолы. На пробе проверить адгезию и срез по всей глубине. При липкости или недосвете отключить вставку и скачать обновлённое сердце.':'В комплекте белое рельефное сердце. Время цветной заливки и расходы на неё исключены.'} Для эпоксидного литья потребовались бы мастер, опалубка, форма и проверка съёма. При таком сроке выгоднее отправлять готовые детали прямо с принтера на доводку.</p></div>
 <div><h3>02 · Один переход цвета</h3><p>На Designer X поле деталей 160 × 182 мм, на Kobra S1 — 215 × 182 мм. Проверить границы с юбкой. Белая основа до 2,2 мм, синий рельеф до 2,8 мм. При первом и остальных слоях 0,2 мм заменить PLA перед 12-м слоем. На пробе проверить паузу, очистку сопла и слипание букв.</p>
 <p>Запускать принтеры со сдвигом, чтобы оператор успевал менять катушки. Если личная Kobra S1 не под присмотром общего оператора, исключите её из расчёта.</p></div>
 <div><h3>03 · Берёзовая фанера</h3><p>Четыре тройки на заготовке 290 × 195 мм. Сначала гравировать слой ETCH, затем резать отверстия и наружный контур CUT. Проверить рабочее поле обоих фрезеров, крепление и припуск на инструмент. Пробой подтвердить читаемость «КОЛЛЕДЖ» и «МЕДСИ» с русской Д. Лазер подключать только после приёмки под непрерывным наблюдением.</p></div>
 <div><h3>Общий формат</h3><p>${ext('https://petrokorob.ru/kartonnaya-korobka-047/','Белая коробка КС-047')} 200 × 100 × 30 мм без печати. Вкладыш 192 × 92 мм, пояс 78 × 276 мм с белым логотипом. Уточнить внутренний размер, примерить пояс и проверить фиксацию игрушек при встряхивании. Цвет на экране #4C4BFF. Для печати C84 M70 Y0 K0 и цветопроба на выбранной бумаге.</p>
 <p>В каждом ZIP есть макет печати и отдельные линии реза и сгиба. Масштаб 100 %. Добавить по две полоски бумажного скотча для фиксации лент с обратной стороны.</p></div>
 </div><p class="info">Подготовленные операторы работают со станками, жидкими смолами и отходами. Проверить вытяжку и защиту кожи и глаз по паспорту материала. Практикантам после инструктажа передавать сухие и полностью отверждённые детали. Шлифование только при подходящей пылезащите и вытяжке.</p>
 <div class="bpLinks">${links.map((u,i)=>ext(u,batchDevices[i])).join('')+ext('https://www.cdc.gov/niosh/docs/2024-103/pdfs/2024-103.pdf','NIOSH · 3D-печать')+ext('https://ehs.mit.edu/workplace-safety-program/laser-cutter-safety/','MIT · лазер')+ext('https://www.padico.co.jp/en/uvled-resin2021/index.html','УФ-смола')}</div>`)
}
function batchPage(){
 const t=batchResult=batchCalc(batchRead());
 return `<div id="bpStart" class="bp">${batchOverview(t)+batchVariants(t)+batchSetup(t)+batchCalendar(t)+batchMethods(t)+batchMoney(t)+batchSupply(t)}
 <div class="between space noPrint">${batchBtn('go','Наверх','Start','btn')+batchBtn('zip','Скачать все модели',3,'btn primary','download')}</div>
 </div>`
}

function batchExport(t){
 const a=t.a;
 const list=[['Колледж МЕДСИ','План к 24 декабря 2026 г.'],['Наборов',t.q],['Предел',t.cap.max],['К заказу с запасом',t.cap.safe],['Сверх мощности',t.unfilled],['Единая цена, ₽',t.price],['Выручка, ₽',t.income],['Бюджет, ₽',t.basis],['Бюджет при росте затрат, ₽',t.hard],['Удержания, %',a.fee],['Остаток от, ₽',t.worst],['Остаток до, ₽',t.base],['Проверяемая цена, ₽',a.priceRef],['При этой цене, от, ₽',t.benchmark],['При этой цене, до, ₽',t.q*a.priceRef*(1-a.fee/100)-t.basis],
 ['Специалистов',a.staff],['Время смены, ч',a.hours],['Практикантов',a.team],['Часов на человека',Math.min(a.helpHours,a.hours)],['Полезное время, %',a.use],['Брак, %',a.loss],['Проба к вечеру',bpDate(a.sample)],['Вставка в сердце',a.fill?'УФ-смола':'Без заливки'],['Приёмка лазера',a.laser?bpDate(a.laser):'Не задействован'],
 [],['Серия','Продажа, шт.','Проба','Запустить','Материалы, ₽','Закупка, ₽','Станки, ₽','Специалисты, ₽','Практиканты, ₽','Подготовка, ₽','Общие, ₽','Себестоимость за шт., ₽'],
 ...t.spec.map(x=>[batchNames[x.i],x.q,t.sample[x.i],t.made[x.i],x.material,x.buy,x.machine,x.labor,x.helper,x.setup,x.shared,x.q?x.cost/x.q:'']),
 [],['В работу',...batchNames,'День упаковки',...batchNames,'Упаковать','Труд, чел.-ч'],
 ...t.days.map(d=>[bpDate(d.day),...d.raw,bpDate(d.pack),...d.arrive,batchSum(d.arrive),d.hand/60]),
 [],['Статья','Ед.','Нужно','С запасом','Склад','В пачке','Цена пачки, ₽','Пачек','Закупка, ₽','Останется','Ссылка'],
 ...t.rows.map(r=>[r.name,r.unit,r.need,Math.max(r.want,r.minimum),r.stock,r.pack,r.price,r.packs,r.buy,r.remain,r.source]),
 [],['Итого с округлением до пачек, ₽',t.buy],[],['План загрузки в полезных минутах от начала смены'],['Дата','Модель','Номер','Троек','Старт','Снятие','Начало постобработки','Готово к передаче'],
 ...t.days.flatMap(d=>d.jobs.slice().sort((x,y)=>(x.end-x.minutes)-(y.end-y.minutes)).map(j=>[bpDate(d.day),batchDevices[j.type],j.type===3?j.device-9-Number(a.person):j.type===5?j.device-19:1,j.count,j.end-j.minutes,j.end,j.postStart??'',j.release]))];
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
  if(f.value==='')delete x[name][id];else x[name][id]=+f.value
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
  case 'scenario':batchChange({...a,...bpScenarios(a)[+v][2],mode:'safe'});batchScroll('Start');break;
  case 'reset':batchChange(batchDefaults);batchScroll('Start');toast('Восстановлен план на будние дни');break;
  case 'rates':batchChange({...a,prices:{}});toast('Восстановлены цены материалов');break;
  case 'go':batchScroll(v);break;
  case 'zoom':dialog(batchNames[+v],`<div class="bpLarge">${batchView(+v,a,true)}</div><p>${bpDesc(a)[+v]}</p><div class="buttons mt">${roles.map((n,h)=>batchBtn('view',n,v+'-'+h,'btn','cube')).join('')+batchBtn('zip','Комплект ZIP',v,'btn primary','download')}</div>`);break;
  case 'angle':{const on=$('batchPreview').camera(v);if(v==='coat')b.textContent=on?'Без цвета':'С цветом';break}
  case 'view':batchPreview(+i,+j,a);break;
  case 'download':{
   const m=batchModel(+i,+j,a),id='MEDSI_'+batchKeys[+i]+'_'+(+j+1);
   saveFile(id+'.'+ext,ext==='stl'?stl(m.tris):stepFile(m,id));break
  }
  case 'zip':batchZip(+v,a,b);break;
  case 'print':window.print();break;
  case 'csv':batchExport(batchResult);break
 }
});
