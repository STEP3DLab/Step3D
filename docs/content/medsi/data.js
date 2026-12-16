const sources={
  "ply": "https://www.wildberries.ru/catalog/195670803/detail.aspx",
  "pmma": "https://market.yandex.ru/card/orgsteklo-prozrachnoye-tolshchina-3-mm-listovoy-akril-format-a3210kh148mm-1-list/103173211999",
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
 ['Зимний лес','coveropen','Ажурные медальоны из берёзы. Деревья продолжают линию сугроба. На медальоне можно выбрать гравировку или прорезные буквы.','ply',0],
 ['Созвездия','sky','Две тонкие орбиты, матовый индиго и тёплый рисунок. Для золотого блеска нужен металлик.','ply',1],
 ['Зимние окна','arch','Три арки из акрила на лентах. После праздника их можно поставить на общую подставку.','pmma',2],
 ['Первый снег','cameo','Мягкая тень показывает рельеф без подкраски. Три плоские спинки удобно печатать одной партией.','resin',3],
 ['Иней','frost','Листовой акрил с матовыми насечками. Рисунок проступает на фоне тёмной хвои.','pmma',10],
 ['Перевал','panorama','Три фрагмента одной горной панорамы. Для цветных склонов подойдёт печать по плоскости.','ply',11],
 ['На орбите','halo','Свободные миниатюры на колечках. Каждую вставку вырезаем отдельно, оставляем воздух между ней и ободом.','pmma',12],
 ['Кобальт','porcelain','Коза на шаре, сердце и печать. Три белых силуэта объединяет синий пейзаж.','pmma',13],
 ['Сиреневый лёд','quartz','Один прозрачный замес для всей тройки. Цвет на кромке станет насыщеннее.','epoxy',14],
 ['Зимняя почта','mail','Три марки с фигурным краем. Знак колледжа становится почтовым штемпелем.','ply',15],
 ['Золотая пыль','ref1','Коза с золотой крошкой, синее сердце и деревянное кольцо с подвеской. Знак переходит на сердце.','epoxy',16],
 ['Пульс','ref3','Две деревянные рамки и синее сердце с линией пульса. Печать колледжа завершает композицию.','ply',17]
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
].map(([name,p],i)=>({name,p:p.split(' ').map(t=>'#'+t),i}));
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
 ['Панорама','Сплошная обечайка с зимним пейзажем и знаком колледжа.', 'box']
];
const hearts=[['Ультрамарин','#4C4BFF'],['Барвинок','#8996F5'],['Черника','#464182'],['Ледяная лаванда','#B4A3DB'],['Фарфор','#F0EAE1'],['Клюква','#B04360'],['Голубой','#7AACE7'],['Туман','#9EAFC3']];
function item(n,r){
 let mat=series[n].mat;
 if(n===10)mat=['epoxy','resin','ply'][r];
 if(n===11&&r===1)mat='pmma';
 return {id:n*3+r,mat,base:'',ink:'',ribbon:'',logo:r===2&&n!==10||n===10&&r===1,size:100,top:r===2?'КОЛЛЕДЖ':'',bottom:r===2?'МЕДСИ':'',typeScale:100,cut:false,glass:mat==='epoxy'&&n===8||mat==='pmma'&&[2,4].includes(n),ml:0}
}
function tones(t,k){
 const n=Math.floor(t.id/3),r=t.id%3;
 let [,base,ink,ribbon]=palettes[k].p;
 if((k===3||k===4)&&n!==3)ink=k===3?'#415981':'#7D1E3D';
 if(k===1&&n===0)base='#273453';
 if(k===16&&n===10){if(r===1){base='#3D36CE';ink='#FFFFFF'}if(r===2){base='#EBCFA8';ink='#80532E'}}
 if(k===17&&r===1){base='#4C4BFF';ink='#FFFFFF'}
 return {base,ink,ribbon}
}
function makeSet(n=0,k=series[n].pal){
 let items=[0,1,2].map(r=>item(n,r));items.forEach(t=>Object.assign(t,tones(t,k)));
 return {series:n,pal:k,tray:palettes[k].p[0],sleeve:'#4C4BFF',pack:n===0||n===1?1:0,stand:n===2,items}
}
const isArch=t=>Math.floor(t.id/3)===2, isStand=d=>d.stand&&d.items.every(t=>isArch(t)&&['ply','pmma'].includes(t.mat));
const isMix=d=>d.items.some((t,i)=>t.id!==d.series*3+i),titleOf=d=>isMix(d)?'Своя подборка':series[d.series].title;
const isBrand=d=>d.items.some(t=>t.logo);
function vol(t){
 let n=t.id/3|0,r=t.id%3;
 let base=[ [4,3.6,t.cut?6.11:8.33],[8.1,8.1,8.1],[11,11,11],[8.51,8.67,8.42],[8.2,8.2,8.2],[8.1,8.1,8.1],[3.01,4.33,5.97],[3.6,6.5,8.1],[3.6,6.5,8.1],[9.8,9.8,9.8],[3.78,6.2,7.22],[4,6.5,8.1]][n][r];
 return t.ml||+(base*(t.mat==='epoxy'?1.33:1)).toFixed(2)
}
function dims(t){let n=t.id/3|0,r=t.id%3;return n===2?[52,81]:n===9?[54,66]:n>=7&&r===0&&n!==11?[41,69]:n>=7&&r===1?[56,53]:[58,63.5]}
function typeOf(t){
 if(t.mat==='ply')return isNatural(t)?'Резка и гравировка':'Резка и тонировка';
 if(t.mat==='pmma')return t.glass?'Прозрачный лист':'Цветной лист';
 if(t.mat==='resin')return t.glass?'Прозрачная LCD-печать':'Печать рельефа';
 return t.glass?'Прозрачное литьё':'Окраска в массе'
}
const isNatural=t=>['#F0D8B5','#EBD1A7','#EBCFA8','#F3E1C1','#F9EFDB'].includes(t.base.toUpperCase());
function defaults(){return {d:makeSet(),s:{color:hearts[0][1],size:1,ml:0,mix:'sq',mold:'fdm',cav:4,cycle:90},cfg:{q:10,qs:10,price:1000,ps:300,wage:900,people:1,hours:7,lasers:1,printers:1,fdms:1,util:80,loss:8,reserve:6,extra:0,extras:0,copies:3,ready:'2026-12-17',deadline:'2026-12-24',weekends:true,laserm:8,platetime:95,epoxyCycle:24,hand:0,hands:0,resinD:1.12,epoxyD:1.12,tinD:1.15,sqD:1.04,tinMl:42,frame:12,sqmold:48,ribbon:26,roll:0,prices:{},stock:{},over:{},overs:{},marked:{}}}}

Object.assign(sources,{
  "ring": "https://market.yandex.ru/card/nabor-soyedinitelnykh-kolechek-dlya-bizhuterii-100-shtuk/5014376989",
  "sbag": "https://www.wildberries.ru/catalog/75602946/detail.aspx",
  "petg": "https://www.ozon.ru/product/plastik-dlya-3d-printera-filament-petg-basic-white-belyy-bez-katushki-1kg-bambu-lab-g00-w00-1-75-4799171552/",
  "epcolor": "https://www.ozon.ru/product/krasitel-dlya-epoksidnyh-smol-siniy-ollitex-10-ml-575884387/",
  "scolor": "https://epoxymaster.ru/krasiteli/krasiteli-dlya-silikona/siniy-koler-dlya-silikona-10ml/",
  "white": "https://www.ozon.ru/product/fotopolimernaya-smola-basic-plus-belaya-1-kg-405-nm-6394461515/",
  "clear": "https://www.ozon.ru/product/fotopolimernaya-smola-jamghe-analog-abs-prozrachnaya-rashodnyy-material-dlya-3d-printerov-5951716905/"
});
