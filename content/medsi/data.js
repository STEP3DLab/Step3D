const sources={
  "ply": "https://www.wildberries.ru/catalog/195670803/detail.aspx",
  "pmma": "https://market.yandex.ru/card/orgsteklo-a3-3-mm-1-sht-420kh297/4640874384",
  "resin": "https://www.ozon.ru/product/fotopolimernaya-smola-anycubic-standartnaya-zhestkaya-seryy-tsvet-1-kg-405-nm-universalnaya-dlya-lcd-6432542420/",
  "epoxy": "https://www.ozon.ru/product/epoksidnaya-smola-yuvelirnaya-dlya-tvorchestva-zalivki-ukrasheniy-v-silikonovye-moldy-1819199013/",
  "tin": "https://www.ozon.ru/product/silikon-dlya-form-zalivochnyy-na-osnove-olova-litevoy-silikon-20a-po-shor-1000-gramm-3573657657/",
  "sq": "https://www.ozon.ru/product/zhidkiy-silikon-supermyagkiy-squish-dlya-skvishey-lapok-epoxymaster-1000-gramm-2438625104/",
  "eco": "https://mylco.ru/kupit-silikon-v-moskve/poluprozrachnye-na-platine/ecoflex",
  "ribbon": "https://www.ozon.ru/product/lenta-atlasnaya-0-6sm-h-23m-sinyaya-upakovochnaya-dlya-rukodeliya-dlya-dekora-i-tvorchestva-2383817329/",
  "wire": "https://www.wildberries.ru/catalog/37982194/detail.aspx",
  "bag": "https://www.ozon.ru/product/upakovochnye-pakety-bopp-s-kleevym-klapanom-bez-perforirovannogo-shva-tip-i-13-8h12-3-sm-25-mkm-1850789382/",
  "wbbox": "https://www.wildberries.ru/catalog/224009199/detail.aspx",
  "ybox": "https://market.yandex.ru/card/boxstore-korobki-20kh10kh3-sm-10-sht-tsvet-belyy--belyy/4723943543",
  "obox": "https://www.ozon.ru/product/boxstore-20x10x3-sm-30-sht-korobki-samosbornye-kartonnye-tsvet-belyy-buryy-20h10h3-849500612/",
  "box": "https://petrokorob.ru/kartonnaya-korobka-047/",
  "resinfo": "https://store.anycubic.com/products/standard-resin-v2",
  "tininfo": "https://www.lenkapenka.ru/product/silifleks-20-zhidkiy-silikon-dlja-form/",
  "epoxyinfo": "https://mylco.ru/epoksidnaya-smola/epoksidnaya-smola-artline-crystal-epoxy-1-kg",
  "sqinfo": "https://epoxymaster.ru/silikon-dlya-form/silikon-dlya-skvishey-epoxymaster/",
  "ecoinfo": "https://www.smooth-on.com/products/ecoflex-00-30/",
  "test": "https://www.smooth-on.com/support/faq/210/"
};

const $=id=>document.getElementById(id), copy=o=>JSON.parse(JSON.stringify(o));
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), num=(x,d=0)=>Number(x).toLocaleString('ru-RU',{maximumFractionDigits:d}), rub=x=>num(x)+' ₽', pad=n=>String(n).padStart(2,'0');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const series=[
 ['Зимний лес','coveropen','Ажурные медальоны из берёзы. Деревья продолжают линию сугроба. На медальоне можно выбрать буквы из фанеры со сквозным фоном или гравировку.','ply',0],
 ['Созвездия','sky','Две тонкие орбиты, матовый индиго и тёплый рисунок. Для золотого блеска нужен металлик.','ply',1],
 ['Зимние окна','arch','Три арки из акрила на лентах. После праздника их можно поставить на общую подставку.','pmma',2],
 ['Первый снег','cameo','Мягкая тень показывает рельеф без подкраски. Три плоские спинки удобно печатать одной партией.','resin',3],
 ['Иней','frost','Листовой акрил с матовыми насечками. Рисунок проступает на фоне тёмной хвои.','pmma',10],
 ['Перевал','panorama','Три фрагмента одной горной панорамы. Для цветных склонов подойдёт печать по плоскости.','ply',11],
 ['На орбите','hang','Три обода с подвижными вставками. Для каждого подвеса предусмотрена проушина.','pmma',12],
 ['Кобальт','porcelain','Белые основы со скруглением. Для переноса на плоскость есть готовый пейзаж из двух контуров гор, елей и звезды. Для лазера выберите одноцветную версию.','resin',13],
 ['Сиреневый лёд','quartz','Один прозрачный замес для всей тройки. Цвет на кромке станет насыщеннее.','epoxy',14],
 ['Зимняя почта','mail','Три марки с фигурным краем. Знак колледжа становится почтовым штемпелем.','ply',15],
 ['Золотая пыль','dust','Коза с золотой крошкой, синее сердце и деревянное кольцо с подвеской. Знак переходит на сердце.','epoxy',16],
 ['Пульс','pulsewood','Две деревянные рамки и синее сердце с линией пульса. Печать колледжа завершает композицию.','ply',17]
,
 ['Северная ветвь','branch','Белая основа с одной ветвью. Одинаковый шаг хвоинок удобно передать лазером. В кольце отдельная звезда.','pmma',20],
 ['Призма','prism','Кристаллы на шаре и сердце. Грани образуют рельеф. В кольце подвешен маленький жетон.','resin',21],
 ['Белая звезда','pure','Контур козы, молочное сердце со знаком и сквозная звезда, соединённая с ободом в четырёх точках.','pmma',22],
 ['Полярная ночь','north','У белого шара и звезды лучи сходятся к вершине. Сапфировое сердце отливается отдельно.','resin',23],
 ['Равновесие','balance','Золотая силуэтная коза, прозрачное сердце с поталью и золотая вставка в светлой оправе.','pmma',24],
 ['Линия жизни','line','Три белые пластинки. Одна непрерывная линия проходит через козу, стетоскоп и медальон.','pmma',25],
 ['Лунный свет','moon','Серебристые линии на синем акриле. В центре композиции остаётся прозрачный участок.','pmma',26],
 ['Сапфир','sapphire','Белая коза с золотистым крапом, синее сердце и сквозная надпись на деревянной печати.','resin',27],
 ['Световой круг','halo','Три прозрачных медальона с одинаковым ободом и белым рисунком. Центральный мотив — кардиограмма.','epoxy',28],
 ['Синяя камея','delft','Выпуклые мотивы на синем поле. Для двухцветного варианта предусмотрена окраска верхних площадок.','resin',29]
].map(([title,img,note,mat,pal],i)=>({title,img,note,mat,pal,i}));
const palettes=[
 ['Берёза и индиго','293961 F0D8B5 784A30 E8D2AE'],
 ['Полярная ночь','EFE6D9 182449 E5BD80 C49764'],
 ['Лёд и снег','D8DFEC 8197B8 FFFBF4 F5F4EC'],
 ['Сизый шёлк','8899B9 F5EDE2 F5EDE2 53688C'],
 ['Тёплая вишня','6C1731 F9F2E8 F9F2E8 8B2940'],
 ['Синий колледжа','F3F2F6 4C4BFF FFFFFF 4644EC'],
 ['МЕДСИ · фарфор','4C4BFF F8F7F1 4343CB D5D8FF'],
 ['МЕДСИ · сирень','E5E5FA 4342B3 F9F8FF 4C4BFF'],
 ['МЕДСИ · зима','273266 E6EEFF 4C4BFF A7B9FA'],
 ['МЕДСИ · шампань','4C4BFF FFF9EB 977036 E2C79C'],
 ['Морозный воздух','334741 ABC3DA F5FCFF BDC8D2'],
 ['Над горами','EAE4D7 233660 F4EEDF CCAA6B'],
 ['Опал и золото','63729A F3D5A2 384E87 E9DBBD'],
 ['Кобальт на белом','C7CDDB FFFAF4 234A88 18365B'],
 ['Лавандовый кварц','EDE5DC B2A8E1 FFFFFF B2ADC8'],
 ['Брусника и лён','E5D1B5 F9EFDB 802739 82293C'],
 ['Вечерний свет','EAE1D5 F6F2E9 B28944 CFAD72'],
 ['Холодный синий','1A2847 F3E1C1 423320 F0D6AC'],
 ['МЕДСИ · сумерки','151742 4C4BFF FDFDFD BBC0FF'],
 ['МЕДСИ · барвинок','B7C3FF FFFFFF 3636A9 4C4BFF']
,
 ['Синяя хвоя','E5E6FA FFFCF8 4C4BFF C7AC7E'],
 ['Аметист','2A423A F3E2C7 9D752A D7B783'],
 ['Молочный','DAD2C9 FFFAF3 B18045 E5C18F'],
 ['Полярная звезда','EBDCCA FFFFF6 A48558 B88948'],
 ['Латунь и лёд','252B73 CBA360 F8E2AA D9BC72'],
 ['Тонкая линия','8FA3BB F9F6EE 172D6C 232961'],
 ['Лунная дорожка','1C2C64 303C98 FFFEFB ABB1D4'],
 ['Ультрамарин и бук','152459 FFFFF9 DCA657 D8AC56'],
 ['Цветное стекло','E3E1EF 4C4BFF FFFFFF B6B2CC'],
 ['Королевский синий','EBE0D8 425C97 F6F1E5 4E6C95'],
 ['МЕДСИ · мята','DCF9F7 FFFFFF 08A6A6 7A80FB'],
 ['МЕДСИ · лагуна','08A6A6 F5FFFE 414ABE 8FEFEA'],
 ['МЕДСИ · лёд','8FEFEA 4C4BFF FFFFFF DCF9F7'],
 ['МЕДСИ · небо','29316F 00C3FF FFFFFF 91F2ED'],
 ['МЕДСИ · туман','7A80FB DCF9F7 293660 08A6A6'],
 ['МЕДСИ · полюс','4C4BFF 91F2ED 283776 FFFFFF']
].map(([name,p],i)=>({name,p:p.split(' ').map(t=>'#'+t),i}));
palettes.push({name:'МЕДСИ · тиффани и белый',p:['#00ABA9','#FFFFFF','#4C4BFF','#DCF9F7'],i:palettes.length});
palettes.push({name:'МЕДСИ · градиент и фарфор',p:['#E8F7F6','#FFFFFF','#00ABA9','#4C4BFF'],i:palettes.length});
const materials={
 ply:['Берёзовая фанера','Лазер · 3 мм','#EBD1A7','#72482E'],
 pmma:['Акрил','Лист · 3 мм','#98B0CE','#FFFFFF'],
 resin:['Фотополимер','LCD · рельеф','#F6F1E7','#F6F1E7'],
 epoxy:['Эпоксидная смола','Литьё · 4 мм','#AB9CDE','#FFFFFF']
};
const roles=['Коза','Сердце','Медальон'];
const packs=[
 ['Пояс','Белая коробка и узкая синяя полоса с фирменным блоком.', 'box'],
 ['Окно','Обечайка с круглым окном напротив третьей подвески.', 'box'],
 ['Панорама','Сплошная обечайка с зимним пейзажем и знаком колледжа.', 'box'],
 ['Без печати','Готовый белый короб. Внутри съёмный вкладыш с тремя прорезями.','box'],
 ['Логотип','Печать на белой крышке по центру. Исходный размер знака с надписью 74 мм.','box'],
 ['Пульс','Цветной знак и линия пульса на белой крышке. Печать по плоской верхней панели.','box']
];
const hearts=[['Ультрамарин','#4C4BFF'],['Барвинок','#8996F5'],['Черника','#464182'],['Ледяная лаванда','#B4A3DB'],['Фарфор','#F0EAE1'],['Клюква','#B04360'],['Голубой','#7AACE7'],['Туман','#9EAFC3'],['Мята','#8FEFEA'],['Лагуна','#08A6A6'],['Лазурь','#00C3FF']];
function item(n,r){
 let mat=series[n].mat;
 if(n===10)mat=['epoxy','resin','ply'][r];
 if(n===11&&r===1)mat='pmma';
 if(n===13) mat=['resin','epoxy','ply'][r];
 if(n===15||n===19) mat=['resin','epoxy',n===15?'resin':'ply'][r];
 if(n===16) mat=['pmma','epoxy','pmma'][r];
 if(n===18&&r===1)mat='epoxy';
 let mark=[10,12,14,16].includes(n)?r===1:r===2;
 if(n===15)mark=r===1;
 let mode=(n===0||n===3||n===21)?'mono':'brand';
 return {id:n*3+r,mat,base:'',ink:'',ribbon:'',logo:mark,logoMode:mode,decor:'print',size:100,top:r===2?'КОЛЛЕДЖ':'',bottom:r===2?'МЕДСИ':'',typeScale:100,cut:[0,13,19].includes(n)&&r===2,glass:mat==='epoxy'&&n!==10||mat==='pmma'&&[2,4,18].includes(n),ml:0}
}
function tones(t,k){
 const n=Math.floor(t.id/3),r=t.id%3;
 let [,base,ink,ribbon]=palettes[k].p;
 if((k===3||k===4)&&n!==3)ink=k===3?'#415981':'#7D1E3D';
 if(k===1&&n===0)base='#273453';
 if(k===16&&n===10){if(r===1){base='#3D36CE';ink='#FFFFFF'}if(r===2){base='#EBCFA8';ink='#80532E'}}
 if(k===17&&r===1){base='#4C4BFF';ink='#FFFFFF'}
 if(n===6&&k===12){base=r===1?'#C5CDF1':'#E7C58F';ink='#956322'}
 if(n===7&&k===13){base='#FFF9F2';ink='#234579'}
 if(n===10&&k===16&&r===0)ink='#CDA05B';
 if(n===8&&k===14)ink='#F4F1FF';
 if(k===series[n].pal){
  if(n===12&&r===2)ink='#3B48B9';
  if([13,15,19].includes(n)&&r===1){base='#3922BE';ink='#FDFDFD'}
  if(n===19&&r===2){base='#ECC18E';ink='#874B22'}
  if(n===16&&r===1){base='#CAD5F8';ink='#DBA343'}
  if(n===16&&r===2){base='#FFF9EA';ink='#A97B40'}
 }
 return {base,ink,ribbon}
}
function makeSet(n=0,k=series[n].pal){
 let items=[0,1,2].map(r=>item(n,r));items.forEach(t=>Object.assign(t,tones(t,k)));
 return {series:n,pal:k,tray:palettes[k].p[0],sleeve:'#4C4BFF',pack:3,colorBox:'brand',stand:n===2,items}
}
const isArch=t=>Math.floor(t.id/3)===2, isStand=d=>d.stand&&d.items.every(t=>isArch(t)&&['ply','pmma'].includes(t.mat));
const isMix=d=>d.items.some((t,i)=>t.id!==d.series*3+i),titleOf=d=>isMix(d)?'Своя подборка':series[d.series].title;
const isBrand=d=>d.items.some(t=>t.logo);
const printedVolumes=[3.9375, 3.5708, 8.3333, 8.1676, 8.16, 8.357, 11.8104, 11.627, 11.581, 8.5057, 8.6706, 8.4248, 8.3292, 8.2012, 8.3333, 8.4038, 8.3576, 8.3333, 3.0121, 4.3214, 5.965, 5.22, 6.5307, 7.9316, 6.9704, 8.7694, 11.0023, 10.5929, 10.4184, 10.4581, 6.9758, 6.5307, 6.6828, 3.9375, 6.5307, 5.6666, 5.22, 6.5307, 6.4419, 6.4631, 11.3786, 4.8583, 5.22, 6.5307, 6.1624, 5.7832, 11.3786, 6.7741, 5.22, 8.8423, 6.6828, 8.1029, 8.0984, 8.343, 8.1895, 8.8018, 8.3662, 5.22, 8.7694, 6.112, 11.0795, 10.9402, 11.0023, 8.5695, 8.7357, 8.3333];
function vol(t){
 if(t.ml)return t.ml;
 let n=t.id/3|0,r=t.id%3,original=item(n,r);
 let base=t.id===2&&t.cut?5.56:printedVolumes[t.id];
 if((original.mat==='epoxy')!==(t.mat==='epoxy')){
   const z=original.mat==='epoxy'?4:3;
   const footprint=hasPortrait(n,r)?[1.742,2.192,2.65][r]:base/z;
   base+=footprint*(z===3?1:-1)
 }
 return +base.toFixed(4)
}
function dims(t){let n=t.id/3|0,r=t.id%3;
 if(n===2)return [52,80.7];if(n===9)return [54,66];
 if(hasPortrait(n,r))return [[43,81.4],[57.3,55.9],[58,62.8]][r];return [58,63.5]
}
function typeOf(t){
 if(t.mat==='ply')return isNatural(t)?'Резка и гравировка':'Резка и тонировка';
 if(t.mat==='pmma')return t.glass?'Прозрачный лист':'Цветной лист';
 if(t.mat==='resin')return t.glass?'Прозрачная LCD-печать':'Печать рельефа';
 return t.glass?'Прозрачное литьё':'Окраска в массе'
}
const isNatural=t=>['#F0D8B5','#EBD1A7','#EBCFA8','#F3E1C1','#F9EFDB'].includes(t.base.toUpperCase());
function defaults(){return {d:makeSet(7),s:{color:hearts[0][1],size:1,ml:0,mix:'sq',mold:'fdm',cav:4,cycle:90},cfg:{target:35,targetSq:35,q:10,qs:10,price:1000,ps:300,wage:900,people:1,hours:7,lasers:1,printers:1,fdms:1,util:80,loss:8,reserve:6,extra:0,extras:0,copies:3,ready:'2026-12-17',deadline:'2026-12-24',weekends:true,laserm:8,platetime:95,epoxyCycle:24,hand:0,hands:0,resinD:1.12,epoxyD:1.12,tinD:1.15,sqD:1.04,tinMl:42,frame:12,sqmold:48,ribbon:26,roll:0,prices:{},stock:{},over:{},overs:{},marked:{}}}}

Object.assign(sources,{
  "ring": "https://market.yandex.ru/card/nabor-soyedinitelnykh-kolechek-dlya-bizhuterii-100-shtuk/5014376989",
  "sbag": "https://www.wildberries.ru/catalog/75602946/detail.aspx",
  "petg": "https://www.ozon.ru/product/plastik-dlya-3d-printera-filament-petg-basic-white-belyy-bez-katushki-1kg-bambu-lab-g00-w00-1-75-4799171552/",
  "epcolor": "https://www.ozon.ru/product/krasitel-dlya-epoksidnyh-smol-siniy-ollitex-10-ml-575884387/",
  "scolor": "https://epoxymaster.ru/krasiteli/krasiteli-dlya-silikona/siniy-koler-dlya-silikona-10ml/",
  "white": "https://www.ozon.ru/product/fotopolimernaya-smola-basic-plus-belaya-1-kg-405-nm-6394461515/",
  "clear": "https://www.ozon.ru/product/fotopolimernaya-smola-jamghe-analog-abs-prozrachnaya-rashodnyy-material-dlya-3d-printerov-5951716905/"
});

