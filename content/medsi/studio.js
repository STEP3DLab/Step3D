'use strict';
const STORE='medsi.winter.27.v3';
const pages={'palette':'Палитры','studio':'Конструктор','plan':'План выпуска','cost':'Смета','case':'Обоснование','supplies':'Материалы','pack':'Упаковка','heart':'Сквиш','saved':'Сравнение'};
let state=defaults(),pins=[],undo=[],redo=[],slot=0,view=0,palView=0,libraryType=-1,matsMode=0,sortMode=0,heartCompare=false,refIndex=0,focusMode='',stockFilter=false,activeFilter='all',isLocal=true;
let page=pages[location.hash.slice(1)]?location.hash.slice(1):'palette';
function safeColor(x,fall){return typeof x==='string'&&/^#[\da-f]{6}$/i.test(x)?x.toUpperCase():fall}
function safeLetters(x){return String(x).toUpperCase().replaceAll('MEDSI','МЕДСИ').replaceAll('МЕDСИ','МЕДСИ').split('').filter(c=>c===' '||Object.hasOwn(GL,c)).join('').slice(0,12)}
const fields={target:[0,90,1],targetSq:[0,90,1],
 q:[1,5000],qs:[1,5000],price:[0,100000],ps:[0,100000],wage:[0,20000],people:[1,50],hours:[1,16,.5],lasers:[1,20],printers:[1,50],fdms:[1,50],util:[20,100],loss:[0,60,.5],reserve:[0,100,.5],extra:[0,1e7],extras:[0,1e7],copies:[1,120],laserm:[.5,180,.1],platetime:[10,1200],epoxyCycle:[12,120],hand:[0,240,.1],hands:[0,240,.1],resinD:[.5,2,.01],epoxyD:[.5,2,.01],tinD:[.5,2,.01],sqD:[.5,2,.01],tinMl:[5,500,.1],frame:[2,500,.1],sqmold:[10,750],ribbon:[10,80],cav:[1,100],cycle:[40,600],ml:[0,250,.01]
};
function cleanNum(x,limits){let [a,b,k=1]=limits;return +clamp(Math.round((Number(x)||0)/k)*k,a,b).toFixed(5)}
function validKey(k){return /^([a-z]+)(@#[0-9A-F]{6})?$/.test(k)&&Object.hasOwn(goods,k.split('@')[0])}
function cleanProject(x){
 const s=defaults();if(!x||!Array.isArray(x.d?.items)||x.d.items.length!==3||!x.cfg||!x.s)throw Error();
 for(let [k,v] of Object.entries(s.cfg)){
  let a=x.cfg[k];
  if(typeof v==='number'&&fields[k]&&typeof a==='number')s.cfg[k]=cleanNum(a,fields[k]);
  if(typeof v==='boolean'&&typeof a==='boolean')s.cfg[k]=a;
  if(typeof v==='string'&&typeof a==='string'&&/^20\d\d-\d\d-\d\d$/.test(a)&&Number.isFinite(Date.parse(a)))s.cfg[k]=a;
  if(typeof v==='object'&&a&&typeof a==='object')for(const [key,n] of Object.entries(a).slice(0,500))if(validKey(key)&&(typeof n==='number'||typeof n==='boolean'))s.cfg[k][key]=k==='marked'?!!n:clamp(+n,0,1e8)
 }
 const d=x.d,n=cleanNum(d.series,[0,series.length-1]);s.d=makeSet(n);
 s.d.pal=cleanNum(d.pal,[-1,palettes.length-1]);s.d.stand=!!d.stand;s.d.pack=cleanNum(d.pack,[0,packs.length-1]);s.d.colorBox=d.colorBox==='mono'?'mono':'brand';
 for(let k of ['sleeve','tray'])s.d[k]=safeColor(d[k],s.d[k]);
 s.d.items=d.items.map(u=>{
  const j=cleanNum(u.id,[0,series.length*3-1]),v=item(j/3|0,j%3);
  if(Object.hasOwn(materials,u.mat))v.mat=u.mat;
  for(let k of ['base','ink','ribbon'])v[k]=safeColor(u[k],'#4C4BFF');
  for(let k of ['cut','glass','logo'])v[k]=!!u[k];
  for(let k of ['top','bottom'])v[k]=safeLetters(u[k]||'');
  v.logoMode=['brand','white','mono','blue'].includes(u.logoMode)?u.logoMode:v.logoMode;
  v.decor=['plain','print','laser'].includes(u.decor)?u.decor:'print';
  v.ml=cleanNum(u.ml,fields.ml);v.typeScale=cleanNum(u.typeScale,[70,108]);v.size=cleanNum(u.size,[50,121]);return v
 });
 s.s={color:safeColor(x.s.color,s.s.color),size:cleanNum(x.s.size,[0,2]),mix:x.s.mix==='eco'?'eco':'sq',mold:x.s.mold==='lcd'?'lcd':'fdm',cav:cleanNum(x.s.cav,fields.cav),cycle:cleanNum(x.s.cycle,fields.cycle),ml:cleanNum(x.s.ml,fields.ml)};
 s.s.cycle=Math.max(s.s.cycle,s.s.mix==='sq'?60:240);return s
}
try{let obj=JSON.parse(localStorage.getItem(STORE));if(obj){state=cleanProject(obj.state);pins=obj.pins.slice(0,24).map(p=>({name:String(p.name).slice(0,60),heart:!!p.heart,value:cleanProject(p.value)}))}}catch(e){isLocal=false}
const startURL=new URL(location.href);
if(page==='case'){
 let id=startURL.searchParams.get('example'),lot=startURL.searchParams.get('lot');
 if(['birch','white','clear','lcd','epoxy','hybrid','cast','castwood','castacrylic','original','heartwood','mine'].includes(id)||id!==null&&/^([0-9]|1[0-9]|2[01])$/.test(id))caseKey=id;
 if(lot&&/^\d{1,4}$/.test(lot)){caseQty=clamp(+lot,1,5000);state.cfg.q=caseQty;state.cfg.over={}}
}
const requested=Number(startURL.searchParams.get('series'));
if(requested>=1&&requested<=series.length&&Number.isInteger(requested)){
 let before=copy(state);state.d=makeSet(requested-1);state.cfg.over={};undo.push(before);
 startURL.searchParams.delete('series');
 try{history.replaceState({},'',startURL.href)}catch(e){}
}
function persist(){
 try{localStorage.setItem(STORE,JSON.stringify({state,pins}));isLocal=true}catch(e){isLocal=false}
 $('status').textContent=isLocal?'Автосохранение в этом браузере':'Сохраните проект в JSON до закрытия вкладки'
}
function remember(){undo.push(copy(state));if(undo.length>50)undo.shift();redo.length=0}
function forget(sq=false){state.cfg[sq?'overs':'over']={}}
function change(fn,clear='',patch=false){remember();fn();if(clear)forget(clear==='sq');persist();draw(patch)}
function toast(m){clearTimeout(toast.t);$('toast').textContent=m;$('toast').classList.add('on');toast.t=setTimeout(()=>$('toast').classList.remove('on'),2900)}
const glyph={
 minus:'M5 12H19',cube:'M12 2L21 7V17L12 22L3 17V7ZM3 7L12 12L21 7M12 12V22',
 closeup:'M10 4A6 6 0 1 0 10 16A6 6 0 1 0 10 4M15 15L21 21M10 7V13M7 10H13',
 save:'M12 20 3.5 11A5.5 5.5 0 0 1 12 4a5.5 5.5 0 0 1 8.5 7Z',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',close:'M5 5l14 14M5 19 19 5',
 undo:'M9 4 3 10l6 6M4 10h10q7 0 7 10',redo:'m15 4 6 6-6 6M20 10H10q-7 0-7 10',
 entry:'M3 6h7l2 3h9v11H3zM3 9h18',compare:'M3 5h7v14H3zM14 5h7v14h-7z',arrow:'M3 12h17m-6-6 6 6-6 6',
 zoom:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',edit:'m4 15 12-12 5 5L9 20H4zM13 6l5 5',swap:'M3 7h17l-4-4M21 17H4l4 4',
 grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
 copy:'M8 8h12v12H8zM4 16V4h12',plus:'M12 4v16M4 12h16',print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z',reload:'M4 4v6h6M4 10A8.5 8.5 0 1 1 4 16',
 left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',check:'m4 12 5 5L20 6',trash:'M4 6h16M7 6l1 15h8l1-15M10 6V3h4v3'
};
const icon=k=>glyph[k]?`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyph[k]}"/></svg>`:'';
const act=(action,i='')=>`data-do="${action}" data-i="${esc(i)}"`;
const btn=(action,label,i='',cls='btn',ic='',att='')=>`<button class="${cls}" ${act(action,i)} ${att}>${icon(ic)}${label}</button>`;
const ib=(k,l,i='',ic=k,dis=false)=>btn(k,'',i,'iconbtn',ic,`title="${esc(l)}" aria-label="${esc(l)}" ${dis?'disabled':''}`);
const tab=(a,l,i,on,cls='pill')=>btn(a,l,i,cls+(on?' on':''),'',`aria-pressed="${!!on}"`);
const nav=(p,l=pages[p],cls='btn',ic='')=>btn('nav',l,p,cls,ic);
const sub=(t,right='')=>`<div class="subhead"><h2>${t}</h2>${right}</div>`;
const intro=(title,sub='',tools='',tag='')=>`<section class="intro"><div>${tag?`<div class="kicker">${tag}</div>`:''}<h1>${title}</h1>${sub?`<p>${sub}</p>`:''}</div>${tools?`<div class="buttons">${tools}</div>`:''}</section>`;
function dataField(k,label,scope='cfg',cur=null,attr=''){
 let [min,max,step=1]=fields[k]||[0,1e7,.01],v=cur??state[scope]?.[k];
 return `<label class="field">${label}<input type="number" inputmode="decimal" min="${min}" max="${max}" step="${step}" value="${v}" data-field="${k}" data-scope="${scope}" ${attr}></label>`
}
const chk=(k,label,v,scope='cfg',extra='')=>`<label class="check"><input type="checkbox" data-field="${k}" data-scope="${scope}" ${v?'checked':''} ${extra}>${label}</label>`;
const range=(k,title,v,min,max)=>`<label class="range"><span class="between"><span>${title}</span><b id="read_${k}">${v}%</b></span><input type="range" data-field="${k}" data-scope="toy" min="${min}" max="${max}" value="${v}"></label>`;
const metric=(t,v,n='',clr='')=>`<div class="card metric ${clr}"><small>${t}</small><b>${v}</b><small>${n}</small></div>`;
const line=(t,v)=>`<div class="unitline"><span>${t}</span><b>${v}</b></div>`;
const info=(t,kind='info')=>t?`<div class="${kind}">${t}</div>`:'';
const photo=(path,alt,cls='')=>`<img class="${cls}" loading="eager" decoding="async" src="${refThumbs[path]||'img/'+path+'.webp'}" alt="${esc(alt)}">`;
const dateStr=s=>s?s.slice(8,10)+'.'+s.slice(5,7):'—';
function navigate(p,reset=true){
 if(!Object.hasOwn(pages,p))return;
 if(p==='pack'&&page!=='pack')pxClassic=(page==='supplies'||page==='heart'||page==='studio');
 // Keep selected comparison and quantity when navigating.
 if(page!==p){try{history.pushState({},'','#'+p)}catch(e){location.hash=p}}
 page=p;view=0;draw();if(reset){window.scrollTo(0,0);requestAnimationFrame(()=>window.scrollTo(0,0))}
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('popstate',()=>{page=pages[location.hash.slice(1)]?location.hash.slice(1):'palette';draw();window.scrollTo(0,0);requestAnimationFrame(()=>window.scrollTo(0,0))});
function header(){
 $('head').innerHTML=`<div class="wrap header"><button class="brand" ${act('nav','palette')} aria-label="Колледж МЕДСИ, палитры">${svg(logo('brand',116,60,17,true),'0 0 120 34','Колледж МЕДСИ')}<small>Мастерская<br>Зима 2027</small></button><nav aria-label="Разделы">${Object.keys(pages).filter(p=>p!=="saved").map(p=>tab('nav',pages[p],p,page===p,'navLink')).join('')}</nav><div class="tools">${ib('undo','Отменить, Ctrl+Z','','undo',!(pxInPlan()?batchUndo:undo).length)}${ib('redo','Повторить, Ctrl+Shift+Z','','redo',!(pxInPlan()?batchRedo:redo).length)}${ib('project','Мои проекты · сохранить или загрузить','','entry')}${btn('nav',String(pins.length),'saved','iconbtn'+(page==='saved'?' on':''),'save','title="Сравнить избранное" aria-label="Сравнить избранное"')}</div></div>`;
 let active=document.querySelector('nav button.on');if(active)active.parentElement.scrollLeft=Math.max(0,active.offsetLeft-active.parentElement.clientWidth/2)
}
function dialog(title,contents,narrow=false){
 const m=$('pop');m.className=narrow?'narrow':'';
 m.innerHTML=`<div class="bar"><h2>${title}</h2>${ib('close','Закрыть')}</div><div class="inside">${contents}</div>`;
 if(!m.open)m.showModal();m.scrollTop=0
}
const close=()=>$('pop').close();
function collection(){
 let d=state.d,ids=[7,0,13,17,12,16];if(!ids.includes(d.series))ids[5]=d.series;
 return `<div class="strip noPrint">${ids.map(n=>tab('series',photo(series[n].img,series[n].title)+series[n].title,n,!isMix(d)&&d.series===n,'thumb')).join('')}${btn('collection','Все '+series.length,'','allSeries','grid')}</div>`
}
function gallery(){
 dialog('Коллекция · '+series.length+' серии',`<div class="toolsRow"><p class="small">Нажмите на образец, чтобы открыть его в конструкторе. Продажа ${rub(state.cfg.price)}/компл. · запрошено ${state.cfg.q} шт. · ${caseFromZero?'закупка с нуля':'со склада'} · до 25.12. Для недоступных тиражей цены рассчитаны только на достижимый максимум.</p></div><div class="gallery">${[...series.slice(12),...series.slice(0,12)].map(({title,img,i})=>tab('series',photo(img,title)+`<div><strong>${pad(i+1)} · ${title}</strong><small>${[...new Set(makeSet(i).items.map(t=>materials[t.mat][0]))].join(' / ')}</small>${seriesQuote(i)}</div>`,i,state.d.series===i&&!isMix(state.d),'previewCard')).join('')}</div>`)
}
function library(){
 dialog('Выбор игрушки',`<div class="toolsRow"><div class="pills">${['Все '+series.length*3,'Козы','Сердца','Медальоны'].map((l,i)=>tab('libraryType',l,i-1,libraryType===i-1)).join('')}</div>${chk('keep','Сохранить мои цвета',window.keepColors||false,'ui')}</div><div class="grid5">${series.flatMap(({i,title})=>makeSet(i).items.filter(t=>libraryType<0||t.id%3===libraryType).map(t=>tab('piece',`<div class="obj" style="background:${makeSet(i).tray}">${mini(t,false)}</div><div><b>${roles[t.id%3]}</b><small>${pad(i+1)} · ${title}</small></div>`,t.id,state.d.items[slot].id===t.id,'piece'))).join('')}</div>`)
}
function paletteSection(){
 let d=state.d,sets=palettes.filter(p=>palView===0?p.i<6:palView===1?p.i===5||p.name.startsWith('МЕДСИ'):true);
 return `<section class="noPrint" id="palettes">${sub('Цветовые сочетания',`<div class="pills">${['Основные','Колледж МЕДСИ','Все '+palettes.length].map((l,i)=>tab('palView',l,i,palView===i)).join('')}</div>`)}
 <div class="paletteGrid">${sets.map(p=>tab('palette',`<div>${p.p.map(c=>`<i style="--c:${c}"></i>`).join('')}</div>${p.name}`,p.i,d.pal===p.i,'palette')).join('')}</div>
 <div class="card band space"><div class="brandGuide"><i class="sw" style="--c:linear-gradient(120deg,#8FEFEA,#08A6A6,#7A80FB,#4C4BFF)"></i><span><b>Палитра колледжа</b></span>${btn('copyhex','#4C4BFF','4C4BFF','link','copy')}</div><span class="small">Печать &nbsp; C84 &nbsp; M70 &nbsp; Y0 &nbsp; K0</span>${btn('brand','Палитра бренда','','link','arrow')}</div></section>`
}
function shade(label,k,v,scope='all'){
 let att=`data-field="${k}" data-scope="${scope}"`;
 return `<div class="shade"><label><i class="sw" style="--c:${v}"></i><input type="color" value="${v}" ${att}>${label}</label><input class="hex" type="text" maxlength="7" spellcheck="false" value="${v}" aria-label="${label} HEX" ${att}></div>`
}
function shades(t,include,scope){
 return `<div class="shades">${include?shade('Вкладыш','tray',state.d.tray,'d'):''}${shade('Основа','base',t.base,scope)}${shade('Рисунок','ink',t.ink,scope)}${shade('Лента','ribbon',t.ribbon,scope)}</div>`
}
function issues(d){
 let a=[],rolesChosen=d.items.map(t=>t.id%3);
 if(!isBrand(d))a.push('Нужен знак хотя бы на одной игрушке. Включите его в конструкторе.');
 if(!rolesChosen.includes(0))a.push('Для символа 2027 года добавьте козу.');
 if(!rolesChosen.includes(1))a.push('В подборке нет сердца.');
 if(d.items.some(t=>t.id%3===2&&(!t.top.trim()||!t.bottom.trim())))a.push('На медальоне пропущена одна надпись.');
 if(d.items.some(t=>t.id%3===2&&(t.top.trim().length>9||t.bottom.trim().length>9)))a.push('Для длинной надписи нужен тест читаемости в натуральную величину.');
 let weak=d.items.flatMap((t,i)=>{let col=t.glass?mix(t.base,d.tray,.26):t.base;return (t.logo||t.id%3===2)&&contrast(col,t.ink)<1.85&&(t.mat==='ply'||t.mat==='pmma'||t.ink!==t.base)?[i+1]:[]});
 if(weak.length)a.push('Малый контраст знака или текста на позиции '+weak.join(', ')+'.');
 if(d.items.some(t=>t.logo&&t.logoMode==='white'&&lum(t.base)>.76))a.push('Белый знак плохо виден на светлой основе. Выберите градиент или синий.');
 if(d.pack===1&&d.items[2].id%3!==2)a.push('В окно попадёт третья игрушка. Для медальона переставьте его вправо.');
 if(d.items.some(t=>t.cut))a.push('Ажурная надпись требует теста перемычек на лазере.');
 return a.join(' ')
}
function stage(d,editor=false){
 return `<div class="stage mainObject"><div class="top"><strong>${titleOf(d)}</strong><div class="inline noPrint"><div class="seg">${['Набор','Коробка'].map((v,i)=>tab('view',v,i,view===i,'')).join('')}</div>${ib('zoom','Увеличить эскиз')}</div></div>
 <div class="art" id="board">${board(d,{touch:view===0,selected:editor&&view===0?slot:-1,closed:view===1})}</div>
 <div class="btm"><span id="caption">${view===1?packs[d.pack][0]:d.pal<0?'Своя палитра':palettes[d.pal].name}</span>${ib('pin','В избранное','','save')}</div></div>`
}
function quickPanel(){
 let d=state.d,t=d.items[0],many=['base','ink','ribbon'].some(k=>d.items.some(v=>v[k]!==t[k]));
 return `<aside class="panel card"><div class="between"><h2>Цвета набора</h2>${ib('reset','Сбросить цвета','','reload')}</div>${shades(t,true,'all')}<div id="issue" class="warn">${issues(d)}</div>
 <p class="small">${many?'Здесь показаны цвета первой игрушки. ':''}Изменения применяются ко всей тройке. Нажмите на игрушку, чтобы настроить её отдельно.</p>
 <div class="end stack"><div class="buttons">${btn('pin','В избранное','','btn','save')}${btn('svg','SVG','','btn','download')}</div>${nav('studio','Настроить по отдельности','link','arrow')}</div></aside>`
}
function groupSettings(d){
 return `${shade('Вкладыш','tray',d.tray,'d')}<div class="between mt">${btn('spreadMat','Материал на все','','link')}${ib('tones','Цвета материала','','reload')}${ib('spread','Скопировать цвета','','copy')}</div>`
}
function editorPanel(){
 let d=state.d,t=d.items[slot],n=t.id/3|0,r=t.id%3,cut=cutLetters(t);
 return `<aside class="panel card"><div class="switches">${d.items.map((u,i)=>tab('slot',(i+1)+' · '+(u.id%3===2?'Знак':roles[u.id%3]),i,i===slot,'')).join('')}</div>
 <div class="between"><div><span class="tiny">${series[n].title} · ${dims(t).join(' × ')} мм</span><h2>${roles[r]}</h2></div>${ib('library','Заменить игрушку','','grid')}</div>
 <label class="field">Материал этой игрушки<select data-field="mat" data-scope="toy">${Object.entries(materials).map(([k,m])=>`<option value="${k}" ${t.mat===k?'selected':''}>${m[0]} · ${m[1]}</option>`).join('')}</select></label>
 ${t.mat!=='ply'?chk('glass','Прозрачная основа',t.glass,'toy'):''}
 ${shades(t,false,'toy')}${d.items.every(isArch)?chk('stand','Подставка',d.stand,'d'):''}
 ${[5,7,9,10,12,16,17,18,19].includes(n)?`<label class="field">Отделка<select data-field="decor" data-scope="toy">${[['print','По образцу'],['laser','Один цвет · гравировка'],['plain',r===2?'Только надпись и знак':'Без рисунка']].map(([v,l])=>`<option value="${v}" ${v===t.decor?'selected':''}>${l}</option>`).join('')}</select></label>`:''}
 <div class="markLine">${chk('logo','Знак МЕДСИ',t.logo,'toy')}${t.logo?svg(logo(paintLogo(t),25,0,0),'-16 -10 32 20','МЕДСИ'):''}</div>
 ${t.logo?`<div class="pills markChoices">${['Градиент','Синий','Белый','В тон'].map((l,i)=>tab('markMode',l,i,t.logoMode===['brand','blue','white','mono'][i])).join('')}</div>${range('size','Размер знака',t.size,50,121)}`:''}
 <details data-fold="types${r}" ${r===2?'open':''}><summary>${r===2?'Надпись':'Общие настройки'}</summary><div class="mt">
 ${r!==2?groupSettings(d):''}
 ${r===2?`<div class="fields mt">${['top','bottom'].map((k,i)=>`<label class="field">${i?'Снизу':'Сверху'}<input data-field="${k}" data-scope="toy" value="${esc(t[k])}" maxlength="12" spellcheck="false"></label>`).join('')}</div>${cut?'':range('typeScale','Размер букв',t.typeScale,70,108)}
 <div class="between mt">${btn('textreset','Вернуть надпись','','link')}${[0,13,19].includes(n)?chk('cut','Ажур',cut,'toy'):''}</div><p class="tiny mt">До 12 знаков. Длинные слова автоматически уменьшаются.${cut?' Для ажура надпись фиксирована.':''}</p>`:''}</div></details>
 ${r===2?`<details data-fold="shared"><summary>Общие настройки</summary>${groupSettings(d)}</details>`:''}
 <div id="issue" class="warn">${issues(d)}</div>
 <div class="between"><div class="row">${ib('swap','Сдвинуть влево',-1,'left',slot===0)}${ib('swap','Сдвинуть вправо',1,'right',slot===2)}</div>${ib('resetone','Вернуть игрушку','','reload')}</div>
 <div class="buttons">${btn('pin','В избранное','','btn','save')}${btn('svg','SVG','','btn','download')}</div>
 </aside>`
}
function seriesQuote(i){
 const run=finRunDefs(state).find(r=>r.key===String(i));
 return finQuoteHTML(finCard(run));
}
function miniPrice(){
 const q=finCard(finRunDefs(state)[0],state,false),r=q.requested,v=q.v;
 return `<div class="priceLine ${!r.feasible?'notReady':''}">
 ${!r.feasible?`<div class="quoteAlert"><span class="finTag ${q.cls}">${q.status}</span> Запрошено ${r.e.q} · максимум до 25.12 — ${r.cap} компл.</div>`:''}
 ${v?`<div><small>Себестоимость${r.feasible?'':' · '+v.e.q+' шт.'}</small><b>${finFmt(v.e.unit,v.high/v.e.q)}</b></div><div><small>Рекоменд. продажа</small><b>${rub(v.recommend)}</b></div>`:''}
 <div><small>Ваша цена</small><b>${rub(r.e.price)}</b></div>${nav('cost','Смета · '+r.e.q+' шт.','link','arrow')}
 ${v?`<div class="quoteAlert"><span class="finTag ${finStatus(v)[1]}">${finStatus(v)[0]}</span> После закупки на комплект: <b class="${colorsign(v.stressCash)}">${finSignedRange(v.stressCash/v.e.q,v.cash/v.e.q)}</b> · ${caseFromZero?'с нуля':'со склада'}</div>`:''}</div>`
}
function samplePanel(d,ed){
 let i=d.items[slot].id/3|0,choice=series[i],t=d.items[slot];
 if(view&&d.pack>=3)return `<aside class="sample noPrint"><div class="samplePic figure">${lidFile(d)}</div><div class="sourceNote"><div class="kicker">Макет для печати</div><b>Белая коробка 200 × 100 × 30 мм</b><p class="small">${d.pack===3?'Печать не включена. Знак можно нанести отдельно.':packs[d.pack][1]}</p></div><div class="sourceTools">${nav('pack','Упаковка','pill','arrow')}</div></aside>`;
 let text=view?'Обечайка на коробку':choice.title;
 return `<aside class="sample noPrint"><button class="samplePic" ${act('reference',view?-1:i)} aria-label="Увеличить исходный референс">${photo(view?'wrap':choice.img,text)}${icon('closeup')}</button><div class="sourceNote"><div class="kicker">Референс</div><b>${text}</b><p class="small">${view?packs[d.pack][1]:ed?techNote(t):choice.note}</p></div><div class="sourceTools">${view?nav('pack','Упаковка','pill','arrow'):btn('fast3d','3D · '+roles[t.id%3],slot,'pill','cube')}</div></aside>`
}
function stylePage(ed){
 let d=state.d;
 return intro(ed?'Соберите свою тройку':'Палитра коллекции',ed?'Выберите позицию в коробке и замените игрушку или измените её отделку.':'Выберите серию и примерьте к ней готовые сочетания или свои оттенки.',ed?btn('models','Скачать модели','','btn primary','download')+btn('library','Библиотека','','btn','grid'):btn('models','Модели','','btn','download')+nav('studio','Конструктор','btn primary','edit'))+
 collection()+`<section class="quick ${ed?'editor':''}"><div class="stick"><div class="bench">${stage(d,ed)}${samplePanel(d,ed)}</div><div id="quickPrice">${miniPrice()}</div></div>${ed?editorPanel():quickPanel()}</section>

 ${paletteSection()}<section class="card band space"><div>${isMix(d)?'<h3>Индивидуальный комплект</h3>':`<h3>${titleOf(d)}</h3>`}<p>${isMix(d)?d.items.map(t=>roles[t.id%3]+' · '+series[t.id/3|0].title).join(' / '):series[d.series].note}</p></div><div>${info('Макет показывает форму и сочетание цветов. Прозрачность, оттенок древесины и высоту рельефа проверяйте на физическом образце. SVG служит эскизом.')}</div></section>
 ${pins.length?sub('Недавние варианты',nav('saved','К сравнению','link','arrow'))+pinList(2):''}`
}


function qtybar(sq){
 let k=sq?'qs':'q',c=state.cfg;
 return `<div class="qty">${[10,20,30,40,50,60,80,100,150,200].map(v=>tab(sq?'qs':'q',v,v,c[k]===v)).join('')}${dataField(k,'','cfg',null,`aria-label="Свой тираж"`)}<small>шт.</small></div>`
}
const colorsign=v=>v>=0?'positive':'negative';
function money(f,sq){
 let {e,p,max,start}=f;
 return `<div class="card priceCalc space"><div>${dataField(sq?'ps':'price','Ваша цена, ₽')}</div><div>${dataField(sq?'targetSq':'target','Целевая маржа, %')}</div><div class="reco"><small>Рекомендуемая цена</small><b>${p.ok?rub(e.recommended):'Не успевает'}</b></div>${p.ok?btn('acceptPrice','Применить',+sq,'btn soft','check'):''}</div>
 <details class="priceInfo"><summary>Как посчитана цена</summary><p>Цена не ниже заданной цены продажи. Учтены целые фасовки и целевая маржа при росте цен на материалы на 10 %, на труд и оборудование на 15 %. ${sq?"Для сквиша округляем расчёт вверх до 10 ₽.":"Для набора округляем расчёт вверх до 50 ₽, минимум 1 000 ₽. Для трёх серий с общей закупкой откройте «План выпуска»."} Это расчёт до налогов. Доставку, комиссии и другие расходы добавьте в «Прочие на тираж». Нажмите «Применить», чтобы изменить свою цену.</p></details>
 <div class="grid4 space">${metric('Себестоимость',rub(e.unit),'Весь тираж '+rub(e.cost),'main')}${metric('Остаток с тиража',rub(e.profit),e.price?num(e.margin,1)+'% до налогов':'Цена не задана',colorsign(e.profit))}
 ${metric('Закупка сейчас',rub(e.buy),'Целыми фасовками')}${metric('За рабочий период',num(max)+' шт.',p.ok?'Готовность '+dateStr(p.by):'Не хватает смен · '+p.missing,p.ok?'positive':'negative')}</div>
 <div class="mt">${info(`${start?'Первый тираж, покрывающий затраты по расходу, — <b>'+start+' шт.</b>':'При этих параметрах за доступное время окупаемой партии нет.'} Если купить всё с учётом запасов, после расходов останется <b>${rub(e.cash)}</b>. Остатки материалов сохраняются для следующей партии.`,e.cash<0||!start?'warn':'info')}</div>`
}
function breakdown(e){
 return `<div class="card pad"><h3>Расходы на тираж</h3><div class="mt">${line('Выручка по вашей цене',rub(e.revenue))}${line('Сырьё с упаковкой',rub(e.raw))}${line('Подготовка · '+num(e.design/60,1)+' ч',rub(e.one))}${line('Работа · '+num(e.hand,1)+' мин/шт.',rub(e.labor))}${line('Оборудование',rub(e.machine))}${line('Резерв затрат',rub(e.buffer))}${line('Прочие расходы',rub(e.addCost))}${line('Всего',rub(e.cost))}${line('Выручка',rub(e.revenue))}</div><p class="tiny mt">В работу идут ${e.qty} заготовок на ${e.q} продаж. Брак заложен в запуске, отдельный резерв покрывает прочие расходы. Остатки считаются до налогов, доставки, комиссий и постоянных расходов. Их можно внести в поле «Прочие».</p></div>`
}
function params(sq){
 let c=state.cfg;
 const map=(list)=>list.map(([k,t])=>dataField(k,t)).join('');
 let mat=sq?[['sqD','SQUISH, г/мл'],['sqmold','Пластик формы, г/гнездо'],['hands','Труд, мин/шт. · 0 = авто']]:
 [['laserm','Лазер, мин/тройку¹'],['platetime','LCD, мин/платформу'],['hand','Все работы, мин/набор · 0 = авто'],['ribbon','Лента, см/игрушку'],['copies','Молды на каждый мотив'],['epoxyCycle','Цикл эпоксидки, ч'],['tinMl','Силикон на молд, мл'],['frame','Опалубка, г/молд'],['resinD','Фотополимер, г/мл'],['epoxyD','Эпоксидка, г/мл'],['tinD','Силикон форм, г/мл']];
 return `<details class="card space noPrint" data-fold="settings"><summary>Параметры расчёта и график работы</summary><div class="pad stack">
 <div class="fields x4">${map([['wage','Труд, ₽/ч'],['loss','Брак, %'],['reserve','Резерв, %'],[sq?'extras':'extra','Прочие на тираж, ₽'],['people','Мастера, чел.'],['hours','Часов в смене'],['util','Загрузка смены, %'],['lasers','Лазерные станки'],['printers','LCD-принтеры'],['fdms','FDM-принтеры']])}
 ${['ready','deadline'].map((k,i)=>`<label class="field">${i?'Последняя смена':'Материал готов к работе'}<input type="date" data-field="${k}" data-scope="cfg" value="${c[k]}" min="2026-01-01" max="2029-12-31"></label>`).join('')}</div>
 ${chk('weekends','Считать субботу и воскресенье рабочими',c.weekends)}<p class="small">Общие ставки, оборудование и даты действуют для обеих страниц. К 25 декабря 2026 года оставляем 25-е на выдачу. Если расходник ещё в пути, перенесите начало на день готовности после акклиматизации.</p>
 <div class="fields x4">${map(mat)}</div>
 ${sq?'':`<h4>Чистый объём одной детали, мл</h4><div class="fields x3">${state.d.items.map((t,i)=>dataField('ml',(i+1)+' · '+roles[t.id%3]+' · авто '+vol({...t,ml:0}),'piece'+i,t.ml)).join('')}</div><p class="tiny">Для литья и LCD-печати. Укажите объём из слайсера. При значении 0 используется оценка. ¹ Время для трёх сложных деталей. Для плоского контура и гравировки применяются коэффициенты сложности. Точный хронометраж внесите после пробы.</p>`}
 <div class="between"><p class="tiny">Плотности, время и расход — исходные допущения. Объём любой новой подвески можно взять из 3D-просмотра в разделе «Модели».</p>${btn('resetRates','Сбросить параметры','','link','reload')}</div></div></details>`
}
function schedule(f,sq){
 let {e,p,max}=f,c=state.cfg,dates=shifts(c);
 return `<section class="card pad stack"><div class="between"><h3>План выпуска</h3>${max?btn(sq?'qs':'q','Взять максимум',max,'link','arrow'):''}</div>
 ${info((p.ok?'Тираж укладывается.':'Тираж не помещается в график.')+` Нужно ${p.total} смен, в плане ${p.days}. Ограничение — ${p.limit.toLowerCase()}.`,p.ok?'ok':'warn')}
 <div class="dateGrid">${dates.slice(0,14).map((a,i)=>`<div class="day ${i<p.first?'pre':i<p.total?'run':'rest'}">${dateStr(a)}<small>${i<p.first?'проба':i<p.total?'тираж':'запас'}</small></div>`).join('')}${dates.length>14?'<small>+ '+(dates.length-14)+' дн.</small>':''}</div>
 <p class="small">${dateStr(c.ready)} — ${dateStr(c.deadline)} · ${c.people} чел. × ${c.hours} ч, загрузка ${c.util}%. Подготовка и проба занимают ${p.first} смен. Ручное время на партию — ${num(e.work/60,1)} ч.</p>
 <div>${p.limits.filter(l=>l[1]).map(l=>line(l[0],l[1]+' см.')).join('')}</div>
 ${e.shots?info(`${e.perShot} ${sq?'гнёзд':'копий каждого молда'} × ${e.shots} циклов. ${sq?('Цикл '+e.wait+' мин с выемкой. '+(p.daily?p.daily+' полных циклов за смену.':'Длинный цикл с выемкой на следующей смене.')):('Цикл '+e.wait/60+' ч. Ещё одна смена на проверку и финиш.')}`):''}
 <p class="tiny">Сценарий для одной позиции заказа. Операции идут параллельно после подготовки. Верхняя граница зависит от готовности макетов и сырья, ручного времени и исправности оборудования. Время подрядчика не включено.</p></section>`
}
function economy(sq){
 let rows=[10,20,30,40,50,60,80,100,150,200],q=sq?state.cfg.qs:state.cfg.q;
 if(!rows.includes(q))rows.push(q);rows.sort((a,b)=>a-b);
 return `<details data-fold="batches" class="card space" open><summary>Сравнить тиражи</summary><div class="pad"><div class="tableBox"><table><thead><tr><th>Тираж</th><th>Себестоимость</th><th>Рекомендация</th><th>Ваша цена</th><th>Закупка</th><th>Остаток</th><th>С учётом закупки</th><th>Готовность</th></tr></thead><tbody>${rows.map(n=>{
 let e=estimate(state,sq,n,true),p=plan(state,sq,n,e);
 return `<tr class="${q===n?'active':''}"><td>${btn(sq?'qs':'q',n+' шт.',n,'link')}</td><td>${rub(e.unit)}</td><td>${p.ok?rub(e.recommended):'—'}</td><td>${rub(e.price)}</td><td>${rub(e.buy)}</td><td class="${colorsign(e.profit)}">${rub(e.profit)}</td><td class="${colorsign(e.cash)}">${rub(e.cash)}</td><td class="${p.ok?'positive':'negative'}">${p.ok?dateStr(p.by):'ещё '+p.missing+' см.'}</td></tr>`
 }).join('')}</tbody></table></div><p class="tiny mt">Нажмите на тираж для пересчёта. Сравнение и точка окупаемости используют автоматический расход, даже если вы вручную ввели литры для текущей закупки.</p></div></details>`
}
function ratesTable(rows,sq){
 const rate=(r,k,v,unit)=>`<input type="number" step="any" min="0" max="10000000" value="${+v.toFixed(4)}" data-rate="${k}" data-key="${r.key}" data-sq="${+sq}" aria-label="${esc(r.name+' · '+unit)}">`;
 return `<div class="tableBox"><table><thead><tr><th>Материал</th><th>Нужно<small>в единицах</small></th><th>Объём<small>л смеси</small></th><th>В наличии<small>в единицах</small></th><th>Цена за уп.<small>₽</small></th><th>Купить</th><th>Заказ</th><th>В работу</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${esc(r.name)}</b><small>Уп. ${num(r.pack)} ${r.unit}${Math.abs(r.amount-r.base)>.0001?' · вручную':''}</small></td>
 <td>${rate(r,'amount',r.amount,r.unit)} <small>${r.unit}</small></td><td>${r.density?rate(r,'volume',r.liters,'литры'):'—'}</td><td>${rate(r,'stock',r.stock,'склад')}</td><td>${rate(r,'prices',r.price,'цена')}</td><td>${num(r.count)} уп.<small>остаток ${num(r.left,2)} ${r.unit}</small></td><td>${rub(r.buy)}</td><td>${rub(r.used)}</td></tr>`).join('')}</tbody></table></div>`
}
function ingredients(e,sq){
 return sub('Расход и закупка',`<div class="buttons noPrint">${btn('norms','Авторасход',+sq,'btn','reload')}${btn('csv','Скачать CSV',+sq,'btn','download')}</div>`)+
 `<p class="small" style="margin-bottom:14px">Впишите фактическую цену фасовки и остаток на складе. Граммы и литры смесей связаны через плотность. Ручной расход меняет затраты на текущий тираж. Изменение тиража или технологии возвращает авторасход.</p>
 ${ratesTable(e.rows,sq)}
 <div class="card band mt"><div><b>К закупке &nbsp; ${rub(e.buy)}</b><p class="tiny">В расход &nbsp; ${rub(e.raw)} · материалы на складе тоже входят в себестоимость.</p></div>${btn('supply',sq?'Где купить для сквиша':'Открыть список покупок',sq?1:0,'btn primary','arrow')}</div>`
}
function joint(sq){
 let j=combine(state),c=state.cfg,cap=maxJoint(state,sq);
 return `<details class="card space" data-fold="joint" id="joint"><summary>Общий заказ · ${c.q} наборов и ${c.qs} сердец</summary>
 <div class="pad stack"><div class="fields">${dataField('q','Наборы')}${dataField('qs','Сквиши')}</div>
 ${info(`Для обоих тиражей нужно ${j.total} смен из ${j.days}. ${j.ok?'Общий заказ помещается в план.':'Не хватает смен · '+(j.total-j.days)+'.'}`,j.ok?'ok':'warn')}
 ${line('Закупка с общим складом',rub(j.buy))}${line('Остаток после затрат',rub(j.profit))}
 <p class="small">Считаем подготовку по очереди, затем общий фонд ручного труда и параллельную работу машин. На оснастку и пробы заложено ${j.first} смен. Максимумы по отдельности складывать нельзя.</p><div class="hint"><p>При сохранении ${sq?c.q+' наборов':c.qs+' сквишей'} по сроку можно изготовить до <b>${cap} ${sq?'сквишей':'наборов'}</b>.</p>${cap?btn(sq?'qs':'q','Применить этот тираж',cap,'link mt','arrow'):''}</div><div class="row">${btn('supply','Общая корзина',3,'btn','entry')}${nav(sq?'cost':'heart',sq?'Открыть наборы':'Открыть сквиш','link','arrow')}</div></div></details>`
}
function ranked(){
 const data=best(state);
 return `<section class="space"><div class="between"><h2>Что успеем выпустить</h2></div><p class="small mt">Базовые версии серий, ваш календарь, ставки и оборудование. Сначала показаны прибыльные партии с наибольшим выпуском. При выборе серии загрузится её исходная палитра.</p>
 <div class="tableBox mt"><table><thead><tr><th>Серия</th><th>Себестоимость · ${state.cfg.q} шт.</th><th>Рекомендация</th><th>Ваша цена</th><th>Предел выпуска</th><th>Остаток на пределе</th></tr></thead><tbody>${data.map(v=>`<tr><td>${btn('benchmark',pad(v.i+1)+' · '+v.title,v.i,'link')}</td><td>${rub(v.u)}</td><td>${rub(guidePrice(v.u,state.cfg.target))}</td><td>${rub(state.cfg.price)}</td><td>${num(v.max)} шт.</td><td class="${colorsign(v.y)}">${v.max?rub(v.y):'—'}</td></tr>`).join('')}</tbody></table></div></section>`
}
function howCalc(sq){
 return `<details class="card space" data-fold="basis"><summary>Как посчитаны сроки и деньги</summary><div class="pad stack">
 <p>Себестоимость включает расход по долям фасовок, подготовку, станки, ручную работу, резерв и прочие затраты. Суммы округляются только на экране. После изменения условий вручную проверьте стоимость тиража и срок получения материалов. «Остаток» равен выручке за вычетом себестоимости. «С учётом закупки» заменяет расход фактически оплачиваемыми целыми упаковками после списания запаса.</p>
 <p>Запуск равен тиражу, делённому на долю годных, с округлением вверх. Резерв сверх брака — доля расходов без строки «Прочие». Станочные ставки за минуту составляют 6 ₽ для лазера, 0,82 ₽ для LCD и 0,58 ₽ для FDM. Время включает активные операции. В автоматическом расчёте всё время лазерной обработки включено в оплачиваемое время мастера. При ручном вводе труда укажите полное время, включая наблюдение и сборку.</p>
 <p>${sq?'Добавлены одна проба, 5 г на тест совместимости и 7,5% потерь смеси. Две половины формы печатаем на каждое гнездо. Для FDM оценка 1,48 мин/г, для LCD по два гнезда за 170 минут.':'При LCD-печати заложено четыре плоских изделия на платформе и 18% на поддержки. Для каждой эпоксидной позиции готовим мастер на каждый параллельный молд. На смесь заложены проба и 10% потерь, на силикон 9%. При замене лент или цветного акрила фасовки разных оттенков округляются раздельно.'}</p>
 <p>Календарь отводит полные смены на подготовку, затем считает максимум по людям, станкам и формам. Цикл длиннее смены переносится на следующую рабочую дату. Для эпоксидки предусмотрен один цикл за 1–5 рабочих дней и дополнительная смена на финиш. Используйте замер своей партии. При выключенных выходных расчёт ожидания консервативный.</p>
 <p>Базовые цены — ориентиры для планирования на 16.12.2026. Ссылки и примеры фасовок доступны в материалах. Срок доставки до Москвы, скидки аккаунта и наличие перед заказом требуют проверки.</p></div></details>`
}
function cost(){
 let d=state.d,f=findings(state),e=f.e;
 return intro('Смета тиража',titleOf(d)+' · три подвески с упаковкой',nav('case','Обоснование цены','btn soft','arrow')+btn('csv','Смета CSV',0,'btn','download')+btn('print','Печать',0,'btn primary','print'))+
 `<div class="card band"><div style="width:174px;max-width:190px" class="figure">${board(d,{lite:true})}</div><div class="stack"><div class="between"><h3>Сколько наборов</h3>${nav('studio','Изменить состав','link','edit')}</div>${qtybar(false)}</div></div>${issues(d)?'<div class="mt">'+info(issues(d),'warn')+'</div>':''}${money(f,false)}${params(false)}
 <div class="grid2 space">${schedule(f,false)}${breakdown(e)}</div>${joint(false)}<div class="card band mt noPrint"><div><h3>Проверить совместный выпуск</h3><p>80 наборов «Иней» и 40 сквишей высотой 51 мм. Подставить эту серию и эти тиражи в ваш календарь.</p></div>${btn('scenario','Пример партии','','btn soft','arrow')}</div>${ingredients(e,false)}${economy(false)}${ranked()}${howCalc(false)}`
}


const ext=(url,label,cls='link')=>`<a href="${esc(url)}" class="${cls}" rel="noopener noreferrer" target="_blank">${label} ↗</a>`;
function shops(key){
 return `<div class="shop">${['Ozon','WB','Яндекс Маркет'].map((m,v)=>{
  let [href,direct]=linkShop(key,v);
  return ext(href,m+(direct?'':' · поиск'),direct?'direct':'')
 }).join('')}</div>`
}
function shopping(rows,checks=true){
 return `<div class="grid3">${rows.map(r=>{
  let [t,unit,pack,price,query,descr,src,doc]=spec(r.key),done=!!state.cfg.marked[r.key];
  return `<article class="card shopping ${checks&&done?'done':''}"><div class="between"><h3>${r.name}</h3>${checks?chk(r.key,'',done,'marked',`aria-label="Куплено · ${esc(r.name)}"`):''}</div><p>${descr}</p>
  <div class="money"><span class="small">${num(r.amount,2)} ${unit} ${r.density?' · '+num(r.liters,3)+' л':''}</span><b>${rub(r.buy)}</b></div>
  <div class="tiny">${r.count?'Купить '+r.count+' уп. × '+num(pack)+' '+unit+' по '+rub(r.price):'Есть на складе'}${r.stock?' · запас '+num(r.stock,2)+' '+unit:''}</div>${shops(r.key)}<div class="row">${src&&!/ozon|wildberries|market.yandex/.test(sources[src])?ext(sources[src],r.k==='box'?'Поставщик':'Пример'):''}${doc?ext(sources[doc],'Свойства'):''}</div></article>`
 }).join('')}</div>`
}
const steps=arr=>arr.map(([t,p],i)=>`<div class="step"><span class="num">${i+1}</span><div><b>${t}</b><p>${p}</p></div></div>`).join('');
const routes={
 ply:[
 ['Проверьте лист','Берёзовая фанера 3 мм. Разложите три мотива, оставьте технологические поля, замерьте рез и минимальную перемычку.'],
 ['Гравировка, затем резка','Проверьте контраст на обрезке. Выполните надпись на ненужной полосе, затем нанесите рисунок. Сначала внутренние контуры, внешний в конце.'],
 ['Зачистите и примерьте','Уберите налёт, пройдите кромки, проверьте рога козы и ушки. Для тонировки покройте пробный образец, сравните после высыхания, затем обработайте всю партию.']
 ],
 pmma:[
 ['Подберите ПММА','Для эффекта инея возьмите литой прозрачный акрил 3 мм с подтверждённым составом. Молочный и цветной лист подбирайте по физическому образцу.'],
 ['Проверьте гравировку','Для прозрачной заготовки протестируйте зеркальную гравировку с оборота. Убедитесь, что с лица читается «КОЛЛЕДЖ МЕДСИ». На цветном листе сделайте пробу белой печати.'],
 ['Соберите пробный набор','Снимите защиту, проверьте кромку и отпечатки, закрепите ленты. Для арок подберите паз по фактической толщине листа.']
 ],
 resin:[
 ['Подготовьте рельеф','Закруглите кромки, наметьте отверстие. Проверьте толщину около букв, нагрузку на ушко и ровность спинки.'],
 ['Проверьте в слайсере','Начните с одной тройки на Mono M7. При необходимости перенесите поддержки на тыл. Внесите фактическую вместимость через время эквивалентной платформы из четырёх деталей.'],
 ['Обработайте','Промойте, высушите и досветите по инструкции к смоле. Удалите следы поддержек. Для прозрачного варианта проверьте полировку и совместимый финиш на пробе.']
 ],
 epoxy:[
 ['Распечатайте позитив','На LCD-принтере напечатайте мастер-модель с ушком и неглубоким рельефом. Для трёх параллельных молдов одного мотива нужны три одинаковых позитива или дополнительные циклы формовки.'],
 ['Доведите поверхность','Вымойте и досветите по паспорту смолы. Уберите следы опор, отшлифуйте, нанесите проверенное покрытие. Молд воспроизведёт каждую царапину.'],
 ['Напечатайте опалубку','FDM, PETG. Сделайте съёмную стенку и дно. Закрепите позитив, проверьте герметичность, оцените объём как полость минус мастер.'],
 ['Отлейте отрицательную форму','Проверьте застывание на контрольном участке. Отмерьте оловянный силикон по инструкции именно к выбранной системе. Для Силифлекс 20 указан интервал 4–6 ч при 23 °C. Не смешивайте этот инвентарь со сквишами.'],
 ['Отлейте и выдержите пробу','Один замес одного оттенка. Сравните пробы толщиной 3 и 4 мм при дневном свете. Без подтверждённой пробы планируем минимум 36 ч на оборот формы; для тонких отливок возможен более долгий цикл. Проверьте выемку и срок до упаковки по паспорту.'],
 ['Запустите партию','Проверьте пузырьки на буквах, цвет торца и проходимость ушка. Измерьте расход, цикл и ручное время. Дождитесь полной прочности перед сборкой.']
 ]
};
function route(m){
 return `<details class="card space" data-fold="route${m}" open><summary>${materials[m][0]} · ${materials[m][1]}</summary><div class="pad">${steps(routes[m])}${m==='epoxy'?`<div class="row mt">${ext(sources.tininfo,'Силифлекс 20')}${ext(sources.epoxyinfo,'Artline')}${ext(sources.test,'Проверка совместимости')}</div>`:''}</div></details>`
}
function materialsPage(){
 let sq=matsMode===1,jointMode=matsMode===3,d=state.d,c=state.cfg,e=sq?estimate(state,true):finMaterials(),both=combine(state);
 let rows=jointMode?both.combined:matsMode===2?e.rows.filter(r=>packKeys.includes(r.k)):e.rows;
 let left=rows.filter(r=>r.count&&!c.marked[r.key]),done=rows.filter(r=>c.marked[r.key]).length;
 let table=stockFilter?left:rows;
 return intro('Материалы и закупка',sq?'Отдельный заказ на анатомические сквиши.':jointMode?'Две партии с общим запасом сырья.':'Список меняется вместе с выбранными игрушками и упаковкой.',btn('csv','Выгрузить список',matsMode,'btn','download')+btn('print','Печать','','btn primary','print'))+
 `<div class="pills noPrint">${['Наборы','Сквиши','Упаковка наборов','Общая закупка'].map((s,i)=>tab('supply',s,i,matsMode===i)).join('')}</div>
 <div class="card pad stack space">${sq?`<div class="between"><h3>Сердце</h3>${nav('heart','Параметры','link','arrow')}</div>`:`
 <details class="supplySeries">
 <summary title="Выбрать серию">${jointMode?'Общий заказ · ':''}${titleOf(d)}</summary>
 <div class="noPrint">${series.map(({title,img,i})=>tab('series',photo(img,'')+esc(title),i,!isMix(d)&&d.series===i,'thumb')).join('')}</div>
 </details>`}
 ${jointMode?`<div class="fields">${dataField('q','Наборы')}${dataField('qs','Сквиши')}</div>`:qtybar(sq)}
 ${!sq&&matsMode!==2?`<div class="grid3">${d.items.map((t,i)=>`<div class="hint"><div class="tiny">${i+1} · ${series[t.id/3|0].title}</div><b>${roles[t.id%3]} · ${materials[t.mat][0]}</b><p>${typeOf(t)} · ${['resin','epoxy'].includes(t.mat)?num(vol(t),2)+' мл/шт.':dims(t).join(' × ')+' мм'}</p></div>`).join('')}</div>`:''}</div>
 <div class="grid3 space">${metric('Полная закупка',rub(sum(rows,'buy')),'Склад уже вычтен','main')}${metric('Осталось купить',rub(sum(left,'buy')),left.length+' поз.')}${metric('Отмечено',done+' / '+rows.length,'Отметки сохраняются')}</div>
 ${sub('Список покупок',`<div class="row noPrint">${chk('only','Только недостающее',stockFilter,'ui')}${btn('uncheck','Снять отметки','','link')}</div>`)}
 <div class="stack">${info('Цветные ссылки ведут на карточки, остальные — на поиск по параметрам. Цена в смете относится к указанной фасовке. В карточках встречаются другие объёмы. Сверьте размер, массу, наличие и дату доставки в Москву. Отметка покупки скрывает строку из оставшихся, но не изменяет склад.')}
 ${table.length?shopping(table):info('Список недостающего пуст.','ok')}
 <div class="row">${nav(sq?'heart':'cost','Изменить цены и запасы','btn','edit')}${nav('pack','Подобрать упаковку','btn')}</div></div>
 ${matsMode===2?'':sub('Порядок работы')+(sq||jointMode?`<div class="card pad">${steps(sqSteps())}</div>`:'')+(sq?'':[...new Set(d.items.map(t=>t.mat))].map(route).join(''))}
 <div class="space">${info('Перед началом проверьте паспорта безопасности и инструкции к выбранным составам. Нужны подходящие средства защиты, вентиляция, весы, чистые инструменты и отдельная зона для силикона сквишей. Новые сочетания всегда проверяйте на малой пробе.')}</div>`
}
function classicPackage(){
 let d=state.d,e=finMaterials(),rows=e.rows.filter(r=>packKeys.includes(r.k)),t=d.items[2],sample=setPositions(d);
 return intro('Упаковка','Готовый белый короб 200 × 100 × 30 мм. Нанесение по желанию.',btn('temp','Вкладыш',1,'btn','download')+btn('lid','Печать 1:1',0,'btn primary','download'))+
 `<div class="quick wrapPack"><div><div class="stage"><div class="top"><strong>${packs[d.pack][0]}</strong><div class="seg">${tab('view','Крышка',0,view===0,'')}${tab('view','Внутри',1,view===1,'')}</div></div>
 <div id="board" class="art">${board(d,{closed:view===0})}</div><div class="btm">200 × 100 × 30 мм ${ib('zoom','Увеличить эскиз')}</div></div></div>
 <div class="card panel"><h2>Белая коробка</h2><div class="pills">${[3,4,5].map(i=>tab('pack',packs[i][0],i,d.pack===i)).join('')}</div><p class="small">${packs[d.pack][1]}</p>
 ${d.pack>=4?`<div class="pills">${tab('lidmode','Градиент',0,d.colorBox!=='mono')}${tab('lidmode','Один цвет',1,d.colorBox==='mono')}</div>${d.colorBox==='mono'?shade('Краска','sleeve',d.sleeve,'d'):''}`:''}
 <div>${shade('Вкладыш','tray',d.tray,'d')}</div>
 <div class="end">${line('На один набор',rub(sum(rows,'used')/e.q))}${line('Закупка на '+e.q+' шт.',rub(sum(rows,'buy')))}${d.pack===3?'<p class="tiny mt">Стоимость печати и обечайки исключена.</p>':''}</div>
 <details data-fold="sleeve"><summary>Другие варианты</summary><div class="pills mt">${[0,1,2].map(i=>tab('pack',packs[i][0],i,d.pack===i)).join('')}</div>
 ${d.pack<3?`${shade('Обечайка','sleeve',d.sleeve,'d')}<div class="buttons mt">${btn('blue','Синий МЕДСИ','','link','reload')}${btn('temp','Обечайка',0,'btn','download')}</div>`:''}</details></div></div>
 <div class="card band space"><div><h3>Тираж</h3><small>Отражается в общей смете</small></div>${qtybar(false)}</div>
 <div class="grid2 space"><div class="card pad stack"><h3>Съёмный вкладыш</h3><div class="figure">${packFile(d,true)}</div>
 <p>192 × 92 мм. Прорези по 7 мм. Центры от верхнего левого угла, мм</p>${sample.map((p,i)=>line(roles[d.items[i].id%3],num(p.sx-4,1)+' × '+num(p.slit-4,1))).join('')}</div>
 <div class="card pad stack"><h3>Для своей печати</h3><div class="figure lidSample">${lidFile(d)}</div><div class="pills">${btn('lid','На крышку 1:1',0,'pill on','download')}${btn('lid','Зеркальное клише',1,'pill','download')}${btn('lid','Сам знак',2,'pill','download')}</div><p class="small">Макеты SVG. Для обычной коробки предложен отдельный знак по центру. Размер поля 200 × 100 мм. Проверьте внешний размер крышки, внутреннее дно и прилегание вкладыша. Сначала распечатайте на бумаге при 100%.</p><p class="small">На плоской заготовке печатайте прямо. Для штампа используйте чёрное зеркальное клише один раз, без повторного отражения. Градиент передаёт только цветная печать.</p></div></div>

 ${sub('Где купить',nav('cost','Изменить цены','link','edit'))}
 ${info('Для КС-047 заложено 570 ₽ за 10 шт. Найденные альтернативы того же номинального размера — WB 703 ₽ за 10 шт., Яндекс Маркет 1 105 ₽ за 10 шт. У Ozon в карточке 30 шт. Проверяйте текущие цены, внутренние габариты и дату доставки.')}<div class="card pad space"><h3>Поставщик коробки</h3><p class="small mt">Применить цену за 10 коробок в расчёте. Доставка в ставку не входит.</p><div class="pills mt">${[['КС-047',570],['КС-047 · от 100 шт.',400],['WB',703],['Яндекс Маркет',1105]].map(([n,p])=>tab('boxprice',n+' · '+rub(p),p,(state.cfg.prices.box??570)===p)).join('')}</div>${(state.cfg.prices.box===400&&(rows.find(r=>r.k==='box')?.count||0)<10)?'<div class="warn mt">Заказ меньше 100 коробок. Оптовая цена может быть недоступна.</div>':''}</div><div class="mt">${shopping(rows,false)}</div>
 ${sub('Упаковка для сердца',btn('cardSq','Вкладыш 50 × 70 мм','','btn','download'))}${shopping(estimate(state,true).rows.filter(r=>['bag','tag'].includes(r.k)),false)}`
}


function sqSteps(){
 const s=state.s;
 return [
 ['Подготовьте форму',`Напечатайте обе половины выемкой вверх. Совместите по четырём отверстиям Ø3,4 мм. Тыльная половина содержит вход Ø4,4 мм и семь тонких каналов. Проверьте их проходимость и прилегание плоскостей. Для пробной заливки положите форму лицевой частью вниз, зафиксируйте половины без перекоса. Проверьте выход воздуха у концов сосудов.`],
 ['Проверьте поверхность',s.mold==='fdm'?'Для FDM возьмите обычный PETG. Проверьте герметичность и следы слоёв. Полностью высушите поверхность. На пробе нанесите небольшую каплю смеси и дождитесь отверждения.':'Фотополимер может мешать отверждению силикона. Полностью промойте, досветите, изолируйте совместимым покрытием и проверьте пробой с этой же партией смеси.'],
 ['Сделайте выкраску','Один колер на весь объём. Все сосуды формируются рельефом. Подберите совместимый пигмент на пробе. На карточке укажите реальный замес. Используйте отдельные инструменты и не допускайте контакта с оловянным силиконом.'],
 ['Залейте и выдержите',s.mix==='sq'?'EpoxyMaster SQUISH. Отмерьте A и B поровну по массе. При 25 °C рабочее время 10–15 мин, отверждение 40–60 мин. Не допускайте контакта жидкой смеси с латексом, нитрилами и оловянным силиконом. Уточните требования защиты по паспорту.':'Ecoflex 00-30. Отмерьте A и B поровну по массе. При 23 °C рабочее время около 45 минут, отверждение около 4 часов. Проверьте совместимость на фактическом материале формы.'],
 ['Проверьте партию',`Аккуратно снимите форму, удалите облой. Проверьте разрыв у сосудов, восстановление после сжатия, следы и перенос цвета. ${s.mix==='sq'?'Для липкого SQUISH протестируйте разрешённый производителем финиш. ':''}Упакуйте один образец на сутки до запуска партии. Знак колледжа печатается на вкладыше.`]
 ]
}
function heartFiles(){
 return `<section class="card pad stack space" id="heartfiles"><div class="between"><h2>Сердце и форма</h2><span class="tag">${sizes[state.s.size][0]} мм</span></div>
 <div class="grid3">${['Сквиш','Форма · лицевая','Форма · тыльная'].map((t,i)=>`<div class="hint"><b>${t}</b><div class="pills mt">${btn('heartFile','STL',i+':stl','pill on','download')}${btn('heartFile','STEP',i+':step','pill','download')}${btn('heartView','3D',i,'pill','zoom')}</div></div>`).join('')}</div><p class="small">Геометрия соответствует выбранному размеру. В комплект входят цельное сердце и две половины формы с четырьмя отверстиями под М3. В тыльной половине предусмотрены вход Ø4,4 мм и семь каналов для воздуха. Сначала испытайте заполнение одной формы.</p><div class="buttons">${btn('allHeart','Все 6 файлов · ZIP','','btn primary','download')}</div></section>`
}
let heartBuffer=null;
function paintHeart(){
 let s=state.s;
 if(!$('heartCanvas'))return;
 if(!heartBuffer||heartBuffer.size!==s.size)heartBuffer={size:s.size,tris:heartTriangles(s.size,0)};
 turntable($('heartCanvas'),heartBuffer.tris,s.color,true)
}
function squishPage(){
 let s=state.s,sz=sizes[s.size],f=findings(state,true),e=f.e,mixture=e.rows.find(r=>r.k===s.mix),tone=hearts.find(v=>v[1]===s.color)?.[0]||'Свой оттенок';
 const count=mixture.amount/2;
 return intro('Анатомическое сердце','Мягкое литьё в одном цвете. Фирменный знак остаётся на карточке.',btn('pin','Закрепить','heart','btn','save')+btn('scroll','Скачать модели','heartfiles','btn primary','download'))+
 `<div class="squish"><div class="heartArt"><div class="chipTop"><span class="kicker">Сквиш &nbsp; / &nbsp; 3D</span><h2 id="toneName">${tone}</h2></div>
 <canvas width="690" height="660" id="heartCanvas" style="width:100%;max-height:488px;object-fit:contain;touch-action:none;cursor:grab;filter:drop-shadow(13px 15px 13px #24193938)"></canvas><button class="pill" data-do="reference" data-i="-2">${photo('ref10','Образец сквиша')}${icon('closeup')}</button><span class="chipBottom small">${sz.slice(0,3).join(' × ')} мм</span></div>
 <section class="card panel"><div class="between"><h2>Оттенок и размер</h2><span class="tag b">${rub(e.price)}</span></div><div class="swatches sq">${hearts.map(([n,c],i)=>btn('hue','',i,c===s.color?'on':'','',`style="--c:${c}" title="${n}" aria-label="${n}"`)).join('')}</div>${shade('Цвет смеси','color',s.color,'s')}
 <div class="pills">${sizes.map(([h],i)=>tab('hsize',h+' мм',i,s.size===i)).join('')}</div>
 <p class="small">Чистый объём модели ${num(sz[3],2)} мл. ${s.ml?'В смете вручную задано '+num(s.ml,2)+' мл.':''} Вращайте сердце, чтобы посмотреть рельеф сосудов.</p>
 <label class="field">Силикон<select data-field="mix" data-scope="s"><option value="sq" ${s.mix==='sq'?'selected':''}>EpoxyMaster SQUISH · супермягкий</option><option value="eco" ${s.mix==='eco'?'selected':''}>Ecoflex 00-30 · упругий</option></select></label>
 <label class="field">Печать разъёмной формы<select data-field="mold" data-scope="s"><option value="fdm" ${s.mold==='fdm'?'selected':''}>FDM · PETG</option><option value="lcd" ${s.mold==='lcd'?'selected':''}>LCD · с изолирующим покрытием</option></select></label>
 <div class="fields">${dataField('cav','Число гнёзд','s')}${dataField('cycle','Один цикл, мин','s')}${dataField('ml','Объём, мл · 0 = авто','s')}</div></section></div>
 ${heartFiles()}<div class='mt noPrint'>${btn('cardSq','Вкладыш для сквиша · 50 × 70 мм','','btn','download')}</div>${sub('Отдельная смета сквиша',btn('csv','Выгрузить CSV',1,'btn','download'))}${qtybar(true)}${money(f,true)}
 <div class="card band mt"><div><h3>${num(mixture.amount,1)} г смеси на заказ</h3><p>Компонент A — ${num(count,1)} г &nbsp; · &nbsp; B — ${num(count,1)} г. Включены потери и проба. Делите объём на замесы по числу гнёзд.</p></div>${btn('supply','Купить материалы',1,'btn primary','arrow')}</div>
 ${params(true)}<div class="grid2 space">${schedule(f,true)}${breakdown(e)}</div>${joint(true)}${economy(true)}${ingredients(e,true)}
 ${sub('Пробная отливка')}<div class="card pad">${steps(sqSteps())}<div class="row mt">${ext(sources.sqinfo,'EpoxyMaster SQUISH')}${ext(sources.ecoinfo,'Ecoflex 00-30')}${ext(sources.test,'Совместимость с фотополимером')}${ext(sources.scolor,'Колер')}</div></div>
 <div class="space">${info('Оттенок 3D-модели — ориентир для выкраски. Цвет, липкость и упругость оценивайте после полного отверждения. Модель предназначена для проверки прототипа. Пригодность изделия для раздачи и требования к маркировке нужно подтвердить отдельно.')}</div>
 ${sub('Материалы сквиша',nav('pack','Упаковка','link','arrow'))}${shopping(e.rows,false)}${howCalc(true)}`
}
function pinList(max=24){
 return `<div class="grid2">${pins.slice(0,max).map(({value,heart,name},i)=>{
 let d=value.d,s=value.s,e=estimate(value,heart),quote=heart?null:finCard(finRunDefs(value)[0],value,false);
 return `<article class="pinCard"><div class="figure" style="border-radius:0">${heart?`<canvas width="550" height="340" data-show="${i}" style="width:100%;touch-action:none"></canvas>`:board(d)}</div><div class="stack"><div class="between"><h3>${esc(name)}</h3>${ib('remove','Убрать',i,'trash')}</div>
 <p class="small">${heart?goods[s.mix][0]+' · '+sizes[s.size][0]+' мм · '+s.color:d.items.map(t=>materials[t.mat][0]).join(' / ')}</p>
 <div class="between">${heart?`<b>${rub(e.unit)} <small>при ${e.q} шт. · рекомендация ${rub(Math.max(e.price,e.recommended))}</small></b>`:finQuoteHTML(quote)}<div class="buttons">${btn('restore','Открыть',i,'btn primary')}${btn('rename','Имя',i,'btn','edit')}</div></div></div></article>`
 }).join('')}</div>`
}
function favoritePage(){
 return intro('Сравнение','Здесь сохранены и оформление, и смета на момент закрепления.',btn('pin','Добавить набор','','btn','plus')+btn('print','Печать','','btn primary','print'))+
 (pins.length?pinList():`<div class="card pad stack"><h2>Сохраните первый вариант</h2><p>Нажмите «Закрепить» в палитрах, конструкторе или на странице сердца.</p>${nav('palette','К палитрам','btn primary')}</div>`)
}
// Keep focused inputs, current table scroll and the target of a pointer click alive on blur.
function patchFields(current,next){
 if(current.isEqualNode(next))return;
 if(current.nodeName!==next.nodeName||current.nodeType!==1||current.localName==='svg'){
  current.replaceWith(next.cloneNode(true));return
 }
 for(const a of Array.from(current.attributes))if(!next.hasAttribute(a.name)&&a.name!=='open')current.removeAttribute(a.name);
 for(const a of next.attributes)if(current.getAttribute(a.name)!==a.value&&a.name!=='open')current.setAttribute(a.name,a.value);
 if(current.localName==='input'){
  if(current.type==='checkbox')current.checked=next.checked;
  else if(current.value!==next.value)current.value=next.value;
  return
 }
 let u=Array.from(current.childNodes),v=Array.from(next.childNodes);
 for(let i=0;i<Math.max(u.length,v.length);i++){
  if(!u[i])current.append(v[i].cloneNode(true));else if(!v[i])u[i].remove();else patchFields(u[i],v[i])
 }
 if(current.localName==='select')current.value=next.value
}
function draw(keep=false){
 const folds=new Map([...document.querySelectorAll('#app details[data-fold]')].map(t=>[t.dataset.fold,t.open]));
 const scrolls=[...document.querySelectorAll('#app .tableBox')].map(t=>t.scrollLeft);
 if(!keep)header();else{
  document.querySelector('button[data-do=undo]').disabled=!(pxInPlan()?batchUndo:undo).length;
  document.querySelector('button[data-do=redo]').disabled=!(pxInPlan()?batchRedo:redo).length;
 }
 let html=({palette:()=>stylePage(false),studio:()=>stylePage(true),plan:batchPage,cost:()=>financePage(false),case:()=>financePage(true),supplies:materialsPage,pack:packagePage,heart:squishPage,saved:favoritePage})[page]();
 if(keep){
  let target=document.createElement('main');target.id='app';target.innerHTML=html;patchFields($('app'),target)
 }else $('app').innerHTML=html;
 document.querySelectorAll('#app details[data-fold]').forEach(t=>{if(folds.has(t.dataset.fold))t.open=folds.get(t.dataset.fold)});
 document.querySelectorAll('#app .tableBox').forEach((t,i)=>{if(scrolls[i])t.scrollLeft=scrolls[i]});
 if(page==='heart')paintHeart();
 document.querySelectorAll('canvas[data-show]').forEach(el=>{let s=pins[+el.dataset.show].value.s;turntable(el,heartTriangles(s.size,0),s.color,true)});
 document.title=pages[page]+' · Колледж МЕДСИ';
}
function showReference(i){
 let info=i===-1?['Упаковка',['wrap','coveropen'] ]:i===-2?['Сквиш',['ref10']]:[series[i].title,[series[i].img,...({2:['desk'],3:['tree','blue','berry','champ'],8:['ref1'],10:['ref3']}[i]||[])]];
 dialog(info[0],`<div class="stack"><img src="img/${info[1][0]}.webp" data-refkey="${info[1][0]}" class="referenceFull" alt="Исходный референс" id="photoMain"><div class="pills">${info[1].length>1?info[1].map((v,j)=>btn('ref',j+1,v,'pill')).join(''):''}</div>
 <p class="small">Исходная визуализация. В конструкторе используются обновлённая надпись и текущие параметры. Для производства ориентируйтесь на предпросмотр модели.</p></div>`)
}
function exportCSV(which){
 let sq=which===1,e=sq?estimate(state,true):finMaterials(),rows=which===3?combine(state).combined:which===2?e.rows.filter(r=>packKeys.includes(r.k)):e.rows;
 const decimal=v=>typeof v==='number'?String(+v.toFixed(4)).replace('.',','):String(v);
 let cells=[['МЕДСИ',which===3?'Оба тиража':sq?'Сквиш':which===2?'Упаковка':titleOf(state.d)],['Тираж',which===3?state.cfg.q+' + '+state.cfg.qs:e.q],['Статья','Ед.','Расход','Л смеси','Склад','Фасовка','Цена','Упаковки','Закупка','В расход','Отмечено','Ozon','WB','Яндекс Маркет'],...rows.map(r=>[r.name,r.unit,r.amount,r.liters||'',r.stock,r.pack,r.price,r.count,r.buy,r.used,state.cfg.marked[r.key]?'Да':'',[0,1,2].map(i=>linkShop(r.key,i)[0])].flat()),['Сумма закупки',sum(rows,'buy')],['Стоимость материалов',sum(rows,'used')]];
 if(which<2)cells.push(['Труд',e.labor],['Подготовка',e.one],['Оборудование',e.machine],['Резерв',e.buffer],['Прочие',e.addCost],['Себестоимость за единицу',e.unit],['Целевая маржа, %',e.target],['Рекомендуемая цена',e.recommended],['Цена продажи',e.price],['Себестоимость тиража',e.cost],['Выручка',e.revenue],['Остаток до налогов',e.profit],['После оплаты фасовок',e.cash],['Оценка предела выпуска',maxBatch(state,sq)]);
 saveFile('MEDSI_'+['Sets','Heart','Box','All'][which]+'.csv','\uFEFF'+cells.map(a=>a.map(x=>'"'+decimal(x).replaceAll('"','""')+'"').join(';')).join('\r\n'),'text/csv;charset=utf-8');
}


function handle(action,param,el){
 const d=state.d,t=d.items[slot],s=state.s,c=state.cfg,i=Number(param);
 let set=fn=>change(fn,'set'),heart=fn=>change(fn,'sq');
 switch(action){
 case 'close':close();break;
 case 'nav':close();navigate(param);break;
 case 'scroll':$(param)?.scrollIntoView({behavior:'smooth'});break;
 case 'undo':case 'redo':{
  if(pxInPlan()){batchHistory(action);break}
  let a=action==='undo'?undo:redo,b=action==='undo'?redo:undo;
  if(a.length){b.push(state);state=a.pop();persist();draw()}break
 }
 case 'caseLot':case 'casePick':case 'caseSave':case 'caseAdopt':case 'caseStock':case 'caseSort':case 'caseRate':case 'caseList':case 'caseUse':if(['caseAdopt','caseUse'].includes(action)){modelThickness=0;relief=-1}return caseAction(action,param);
 case 'acceptPrice':change(()=>c[i?'ps':'price']=estimate(state,!!i).recommended);break;
 case 'scenario':change(()=>{state.d=makeSet(4);state.s=defaults().s;c.q=80;c.qs=40;c.sqmold=48;c.over={};c.overs={}});$('joint').open=true;$('joint').scrollIntoView();break;
 case 'project':
  dialog('Мои проекты',`<div class="stack"><p>Сайт доступен по публичному адресу. Текущая сборка, изменённые цены и закреплённые варианты сохраняются только в этом браузере. Для переноса на другой компьютер скачайте проект, затем загрузите его здесь.</p><div class="buttons">${btn('json','Скачать JSON','','btn primary','download')}${btn('import','Открыть JSON','','btn','entry')}</div><div class="divider"></div>${nav('saved','Сравнить сохранённые · '+pins.length,'btn','compare')} ${btn('models','Модели набора','','btn','download')}<p class="tiny">Файл проекта содержит цены, параметры сметы и библиотеку ваших вариантов. Для согласования эскиза используйте SVG.</p>${ext('OFL.txt','Лицензия Inter')}</div>`,true);break;
 case 'import':$('import').click();break;
 case 'json':saveFile('MEDSI_project.json',JSON.stringify({version:3,state,pins,batch:batchRead(),section:page},null,2),'application/json');close();break;
 case 'collection':gallery();break;
 case 'series':case 'benchmark':close();modelThickness=0;relief=-1;slot=0;view=0;set(()=>{state.d=makeSet(i);if(action==='series')for(let key of ['pack','sleeve','colorBox'])state.d[key]=d[key]});window.scrollTo(0,0);break;
 case 'pin':{
  let heart=param==='heart',name=heart?'Сквиш · '+sizes[s.size][0]+' мм':titleOf(d)+' · '+(d.pal<0?'Свой цвет':palettes[d.pal].name);
  if(pins.find(p=>p.heart===heart&&JSON.stringify(p.value)===JSON.stringify(state))){toast('Этот вариант уже закреплён');return}
  if(pins.length>=24){toast('В сравнении уже 24 варианта. Сохраните проект и освободите место.');return}
  pins.unshift({name,heart,value:copy(state)});persist();draw();toast('Закреплено в сравнении · '+pins.length);break
 }
 case 'remove':pins.splice(i,1);persist();draw();break;
 case 'restore':remember();modelThickness=0;relief=-1;state=copy(pins[i].value);persist();slot=0;navigate(pins[i].heart?'heart':'studio');break;
 case 'rename':dialog('Название',`<label class="field">Как назвать вариант<input id="pinName" value="${esc(pins[i].name)}" maxlength="60"></label>${btn('renamed','Сохранить',i,'btn primary mt')}`,true);break;
 case 'renamed':pins[i].name=$('pinName').value.trim()||pins[i].name;close();persist();draw();break;
 case 'slot':
  slot=i;view=0;if(page!=='studio')navigate('studio');else draw();break;
 case 'swap':if(slot+i>=0&&slot+i<3)change(()=>{[d.items[slot],d.items[slot+i]]=[d.items[slot+i],d.items[slot]];slot+=i});break;
 case 'library':libraryType=-1;library();break;
 case 'libraryType':libraryType=i;library();break;
 case 'piece':close();set(()=>{
   let u=makeSet(i/3|0).items[i%3];if(window.keepColors)for(let k of ['base','ink','ribbon'])u[k]=t[k];
   d.items[slot]=u;d.pal=-1;
   if(!isBrand(d)){let k=d.items.findIndex(x=>x.id%3===2);d.items[k<0?slot:k].logo=true;toast('Сохранил один знак в наборе')}
   if(!d.items.every(isArch))d.stand=false;
  });break;
 case 'view':view=i;draw();break;
 case 'zoom':dialog(titleOf(d),`<div class="figure">${board(d,{closed:page==='pack'?!view:!!view})}</div><div class="buttons mt">${d.items.map((u,j)=>btn('largeToy',roles[u.id%3],j,'btn','zoom')).join('')}</div>`);break;
 case 'largeToy':dialog(roles[d.items[i].id%3],`<div style="background:${d.tray}" class="figure">${mini(d.items[i],false)}</div>${btn('zoom','Весь набор','','btn mt','left')}`,true);break;
 case 'camera':{let canvas=$('view3d');if(canvas?.camera){
   let visible=canvas.camera(param);if(param==='coat'){let ctrl=$('pop').querySelector('[data-i=coat]');ctrl.textContent=visible?'Скрыть нанесение':'Показать нанесение';ctrl.setAttribute('aria-pressed',visible)}
 }break}
 case 'markMode':set(()=>t.logoMode=['brand','blue','white','mono'][i]);break;
 case 'fast3d':modelsDialog();exportToy(i+':3d');break;
 case 'reference':showReference(i);break;
 case 'ref':$('photoMain').dataset.refkey=param;$('photoMain').src='img/'+param+'.webp';break;
 case 'palView':palView=i;$('palettes').outerHTML=paletteSection();break;
 case 'palette':set(()=>{d.tray=palettes[i].p[0];d.pal=i;for(let u of d.items)Object.assign(u,tones(u,i))});
  if(window.innerWidth<790)document.querySelector('.stage').scrollIntoView({block:'start'});break;
 case 'brand':dialog('Цвет колледжа',`<div class="stack"><div style="padding:30px;background:#4C4BFF;border-radius:12px">${svg(logo('white',110,100,25,true),'0 0 200 50','Колледж МЕДСИ')}</div><p>Цвета знака и акцентов</p><div class="pills">${['00ABA9','8FEFEA','08A6A6','7A80FB','00C3FF','91F2ED','DCF9F7','4C4BFF'].map(k=>btn('copyhex','<i class="sw" style="--c:#'+k+'"></i>#'+k,k,'pill')).join('')}</div><p>Цвет МЕДСИ тиффани — RGB 0 171 169, #00ABA9. Экранный синий колледжа — RGB 76 75 255, #4C4BFF. На бумаге используйте отдельный печатный рецепт C84 M70 Y0 K0. Сделайте цветопробу на выбранном картоне.</p><p>Белый и синий взяты из фирменного стиля. Остальные сочетания подобраны для зимней коллекции. В круговых надписях использованы контуры Inter Bold с кириллической «Д».</p>${btn('brandPals','Показать сочетания МЕДСИ','','btn primary')}</div>`,true);break;
 case 'brandPals':close();palView=1;draw();$('palettes').scrollIntoView();break;
 case 'copyhex':if(!navigator.clipboard){toast('#'+param);break}navigator.clipboard.writeText('#'+param).then(()=>toast('Скопировано #'+param)).catch(()=>toast('#'+param));break;
 case 'spreadMat':set(()=>d.items.forEach(u=>{u.mat=t.mat;u.glass=t.glass;u.ml=0}));break;
 case 'spread':
  dialog('Применить ко всем',`<div class="stack"><p>Скопировать с позиции ${slot+1}</p><div class="buttons">${['Основа','Рисунок','Лента','Все три цвета'].map((s,i)=>btn('spreadOne',s,i,'btn')).join('')}</div></div>`,true);break;
 case 'spreadOne':close();set(()=>{d.pal=-1;for(let v of d.items)for(let k of (i===3?['base','ink','ribbon']:[['base','ink','ribbon'][i]]))v[k]=t[k]});break;
 case 'tones':set(()=>{t.base=materials[t.mat][2];t.ink=materials[t.mat][3];d.pal=-1});break;
 case 'textreset':set(()=>Object.assign(t,{ml:0,top:'КОЛЛЕДЖ',bottom:'МЕДСИ',size:100,typeScale:100}));break;
 case 'reset':set(()=>{let preset=makeSet(d.series);d.tray=preset.tray;d.pal=preset.pal;d.items.forEach(u=>Object.assign(u,tones(u,preset.pal)))});break;
 case 'resetone':set(()=>{d.items[slot]=makeSet(t.id/3|0).items[t.id%3];d.pal=-1});break;
 case 'svg':if(!isBrand(d)){toast('Добавьте знак в конструкторе');break}
  saveFile('MEDSI_sketch.svg',board(d,{closed:page==='pack'?!view:!!view}).replace('viewBox=', 'width="1760" height="944" viewBox='),'image/svg+xml');break;
 case 'lidmode':set(()=>d.colorBox=i?'mono':'brand');break;
 case 'lid':saveFile(['Lid_200x100.svg','Stamp_mirrored.svg','College_MEDSI.svg'][i],i===2?mmPage(logo('brand',74,37.5,10,true),75,20):i===1?lidMaster(d):lidFile(d),'image/svg+xml');break;
 case 'boxprice':change(()=>c.prices.box=i);break;
 case 'pack':set(()=>d.pack=i);view=0;draw();break;
 case 'cardSq':{
  let a=svg(rect(0,0,50,70,'#4C4BFF')+star(10,14,3,'#FFFFFF')+star(37,57,2,'#FFFFFF')+logo('#FFFFFF',37,25,35,true),'0 0 50 70','Вкладыш, мм','width="50mm" height="70mm"');
  saveFile('MEDSI_Card_50x70.svg',a,'image/svg+xml');break
 }
 case 'temp':saveFile(i?'Insert_MEDSI.svg':'Sleeve_MEDSI.svg',packFile(d,!!i),'image/svg+xml');break;
 case 'blue':change(()=>d.sleeve='#4C4BFF');break;
 case 'hue':change(()=>s.color=hearts[i][1]);break;
 case 'hsize':heart(()=>{s.size=i;s.ml=0;c.sqmold=[32,48,82][i]});break;
 case 'qs':case 'q':change(()=>c[action]=i,action==='q'?'set':'sq');break;
 case 'supply':matsMode=i;stockFilter=false;navigate('supplies',page!=='supplies');break;
 case 'uncheck':change(()=>c.marked={});break;
 case 'resetRates':change(()=>{let tmp=defaults().cfg;for(let k of ['prices','stock','marked','qs','q'])tmp[k]=c[k];state.cfg=tmp});break;
 case 'norms':change(()=>forget(i));break;
 case 'csv':if(i===0&&page==='cost')return finExportCurrent();exportCSV(i);break;
 case 'print':window.print();break;
 case 'models':modelsDialog();break;
 case 'model':exportToy(param);break;
 case 'setVol':{let [idx,v]=param.split(':');close();set(()=>d.items[+idx].ml=+v);toast('Объём обновлён в смете');break}
 case 'heartFile':case 'heartView':case 'allHeart':loadHeartAct(action,param);break;
 }
}
document.addEventListener('click',e=>{let t=e.target.closest('[data-do]');if(t)handle(t.dataset.do,t.dataset.i,t)});
document.addEventListener('click',e=>{
 const menu=document.querySelector('.supplySeries[open]');
 if(menu&&!menu.contains(e.target))menu.open=false;
});
document.addEventListener('keydown',e=>{
 const menu=document.querySelector('.supplySeries[open]');
 if(menu&&e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus();return}
 if(e.target.matches('input,textarea,select')||$('pop').open)return;
 if(e.target.classList.contains('hit')&&['Enter',' '].includes(e.key)){e.preventDefault();handle('slot',e.target.dataset.i)}
 if((e.ctrlKey||e.metaKey)&&(e.code==='KeyZ'||e.code==='KeyY')){e.preventDefault();handle(e.shiftKey||e.code==='KeyY'?'redo':'undo')}
});
$('pop').addEventListener('click',e=>{if(e.target===$('pop')){let r=e.target.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)close()}});
function applyInput(inp,v){
 const k=inp.dataset.field,scope=inp.dataset.scope,d=state.d,t=d.items[slot],c=state.cfg,s=state.s;
 if(scope==='all'){d.pal=-1;d.items.forEach(u=>u[k]=v)}
 else if(scope==='toy'){
  t[k]=v;
  if(k==='mat'){modelThickness=0;relief=-1;t.glass=v==='epoxy'||v==='pmma';t.ml=0}
  if(k==='logo'&&v)t.logoMode='brand';
  if(k==='cut'&&v){t.top='КОЛЛЕДЖ';t.bottom='МЕДСИ'}
  if(['top','bottom'].includes(k))t.cut=false;
  if(['top','bottom','cut','logo','size','typeScale','decor'].includes(k))t.ml=0;
  if(k==='decor'&&v==='laser'){t.logoMode='mono';if(contrast(t.base,t.ink)<1.8)t.ink=lum(t.base)>.5?'#3C4970':'#FFFFFF'}
  if(['base','ink','ribbon'].includes(k))d.pal=-1;
 }else if(scope==='d'){d[k]=v;if(k==='tray')d.pal=-1}
 else if(scope.startsWith('piece'))d.items[Number(scope.at(-1))].ml=v;
 else if(scope==='s'){
  s[k]=v;if(k==='mix')s.cycle=v==='sq'?90:270;if(k==='cycle')s.cycle=Math.max(v,s.mix==='sq'?60:240);
 }else if(scope==='marked')c.marked[k]=v;
 else if(scope==='cfg')c[k]=v
}
function refreshPreview(){
 if($('board'))$('board').innerHTML=board(state.d,{touch:page!=='pack'&&!view,closed:page==='pack'?!view:!!view,selected:page==='studio'&&!view?slot:-1});
 if($('quickPrice'))$('quickPrice').innerHTML=miniPrice();
 if($('issue'))$('issue').textContent=issues(state.d);
 if($('caption')&&!view)$('caption').textContent=state.d.pal<0?'Своя палитра':palettes[state.d.pal].name;
 if($('heartCanvas')){paintHeart();$('toneName').textContent='Свой оттенок'}
}
let changing=null,raf;
document.addEventListener('input',e=>{
 let inp=e.target;if(!inp.dataset.field)return;
 if(inp.type==='color'||inp.type==='range'||['top','bottom'].includes(inp.dataset.field)){
  if(changing!==inp){remember();changing=inp}
  let val=inp.type==='color'?inp.value.toUpperCase():inp.type==='range'?+inp.value:safeLetters(inp.value);
  applyInput(inp,val);
  if(inp.type==='color'){let sh=inp.closest('.shade');sh.querySelector('.sw').style.setProperty('--c',val);sh.querySelector('.hex').value=val}
  if(inp.type==='range')$('read_'+inp.dataset.field).textContent=val+'%';
  cancelAnimationFrame(raf);raf=requestAnimationFrame(refreshPreview)
 }
});
document.addEventListener('change',e=>{
 let a=e.target, {field:k,scope,rate,key,sq}=a.dataset;
 if(rate){
  let v=clamp(+a.value||0,0,1e7);
  change(()=>{
   if(rate==='stock'||rate==='prices'){if(a.value==='')delete state.cfg[rate][key];else state.cfg[rate][key]=v;if(rate==='stock'&&v>0){caseFromZero=false;saveFinSettings()}}
   else{
    let r=estimate(state,!!+sq).rows.find(x=>x.key===key),o=+sq?state.cfg.overs:state.cfg.over;
    if(a.value==='')delete o[key];else o[key]=rate==='volume'?v*r.density*1000:v;
   }
  },'',true);return
 }
 if(!k)return;
 if(scope==='ui'){if(k==='keep')window.keepColors=a.checked;if(k==='only'){stockFilter=a.checked;draw()}return}
 let v=a.type==='checkbox'?a.checked:a.type==='number'?cleanNum(a.value,fields[k]):a.type==='range'?+a.value:a.value;
 if(a.type==='date'&&(!a.value||!a.checkValidity())){draw();return}
 if(['top','bottom'].includes(k))v=safeLetters(v);
 if(a.classList.contains('hex')||a.type==='color'){
  v=safeColor(v.startsWith('#')?v:'#'+v,null);
  if(!v){draw();toast('Введите цвет в формате #4C4BFF');return}
 }
 if(changing!==a)remember();changing=null;
 applyInput(a,v);
 if(scope==='d'&&k==='stand')forget();
 if((scope==='s'&&k!=='color')||['qs','sqmold','sqD'].includes(k))forget(true);
 else if(['resinD','loss'].includes(k)){forget();forget(true)}
 else if(['all','toy'].includes(scope)||scope?.startsWith('piece')||['q','copies','tinMl','frame','ribbon','epoxyD','tinD','stand'].includes(k))forget();
 persist();draw(true)
});
$('import').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;
 try{if(f.size>3e6)throw Error();let o=JSON.parse(await f.text());let p=cleanProject(o.state);let list=(o.pins||[]).slice(0,24).map(v=>({name:String(v.name).slice(0,60),heart:!!v.heart,value:cleanProject(v.value)}));remember();state=p;
 pins=[...list,...pins.filter(v=>!list.some(q=>JSON.stringify(q)===JSON.stringify(v)))].slice(0,24);
 if(o.batch){batchUndo.push(batchRead());batchRedo.length=0;batchStore(o.batch)}close();slot=0;persist();navigate(o.batch&&['plan','pack'].includes(o.section)?o.section:'studio');toast('Проект открыт')
 }catch(error){close();toast('Не удалось открыть проект. Выберите JSON из мастерской.')}e.target.value=''
};
draw();persist();



document.addEventListener('error',e=>{
 const el=e.target,k=el?.dataset?.refkey;
 if(k&&refThumbs[k]&&el.src!==refThumbs[k])el.src=refThumbs[k];
},true);
