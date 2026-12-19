'use strict';
// All sizes in millimetres. Shop sizes are nominal until the first folded sample.
const pxOz=(slug,n)=>'https://www.ozon.ru/product/'+slug+'-'+n+'/';
const pxWB=n=>'https://www.wildberries.ru/catalog/'+n+'/detail.aspx';
const pxBoxes=[
 {sku:'4248511622',shop:'Ozon',name:'Белое окно',vendor:'ДВ товары для кондитеров',size:[200,120,40],pack:5,price:285,link:pxOz('universalnaya-korobka-s-prozrachnym-oknom-dlya-pryanikov-desertov-i-konfet-1000-ml',4248511622),kind:'frame',note:'19 декабря. Цена без банковской скидки. Нет подтверждения количества и получения к 21 декабря. Перед заказом проверьте размер окна.'},
 {sku:'254356324',shop:'Wildberries',name:'Двойной борт',vendor:'Мила-Коробочка',size:[200,100,30],pack:20,price:1749,link:pxWB(254356324),kind:'frame',note:'Карточка 19 декабря показывала 24 декабря. Для тиража поздно. Мелованный картон, двойные стенки. Оценка 4,9 из 5 по 237 оценкам. Ближе всего к пропорциям эскиза. Проверьте ширину дна между двойными стенками.'},
 {sku:'1013506053',shop:'Ozon',name:'Крафт и ПЭТ',vendor:'Реджой',size:[195,120,40],pack:10,price:862,link:pxOz('korobka-dlya-desertov-kraft-konditerskaya-korobka-s-prozrachnoy-kryshkoy-pet-19-5x12x4-sm-10sht',1013506053),kind:'clear',kraft:true,note:'Прозрачная крышка без рамки. Лучше всего сочетается с деревом и тёмно-синим фоном. Проверьте жёсткость и царапины на ПЭТ. Цена без банковской скидки. Проверьте сумму в корзине.'},
 {sku:'1013502408',shop:'Ozon',name:'Белая витрина',vendor:'Реджой',size:[195,120,40],pack:10,price:906,link:pxOz('korobka-dlya-desertov-belaya-konditerskaya-korobka-s-prozrachnoy-kryshkoy-pet-19-5x12x4-sm-10sht',1013502408),kind:'clear',note:'Полная прозрачная крышка оставляет видимыми рога и ажурный обод. 5 из 5 по 151 отзыву. Только если нужна именно такая крышка. Заложена цена без банковской скидки.'},
 {sku:'КС-047',shop:'Петрокороб',name:'Белый футляр',vendor:'Петрокороб',size:[200,100,30],pack:10,price:570,link:'https://petrokorob.ru/kartonnaya-korobka-047/',kind:'blind',note:'Микрогофрокартон 1,5 мм. На крышке крупная этикетка, открытка внутри. Группируем по десять. От 100 шт. по 40 ₽, от 500 по 32 ₽. Сначала подтвердить доставку из Петербурга в Москву.'},
 {sku:'4723943543',shop:'Яндекс Маркет',name:'Белый с двух сторон',vendor:'BOXSTORE',size:[200,100,30],pack:10,price:1105,link:'https://market.yandex.ru/card/boxstore-korobki-20kh10kh3-sm-10-sht-tsvet-belyy--belyy/4723943543',kind:'blind',note:'Внутренний размер подтверждён в описании, снаружи 216 × 103 × 32 мм. Белый Т24Е. Давняя цена с Яндекс Пэй, обновить её перед заказом. Вариант на замену.'}
];
pxBoxes.push({sku:'19-092',shop:'VIPUPACK',name:'Белая TABOX',vendor:'VIPUPACK',size:[200,120,40],pack:25,price:550,link:'https://vipupack.ru/tabox-1000-belyj-200h120h40',kind:'frame',note:'Москва, «Фуд Сити». Корзина приняла 4 пачки по 25 штук. Остаток и время выдачи нужно уточнить. У производителя длина 195 мм, у продавца 200 мм. Размер окна не указан.'});
const pxBox=a=>pxBoxes[a.parcel]||pxBoxes[0];
const pxGoods={
 pxCard:['Вкладыш и открытка · А4, 230 г/м²','лист.',50,478,pxOz('fotobumaga-matovaya-bumaga-dlya-pechati-foto-na-struynyh-printerah-a4-230-g-m2-odnostoronnyaya-50',5665525780)],
 pxSeal:['Самоклейка А4 матовая · цельный лист','лист.',10,302,pxWB(136992027)],
 pxPrint:['Цветная печать на своей бумаге','лист.',1,24,''],
 pxLoop:['Атлас 3 мм · тёмно-синий','м',100,143,pxWB(25692398)],
 pxFilm:['Прозрачная бордюрная плёнка 100 мм','м',5,248,pxOz('atsetatnaya-plenka-dlya-torta-10-sm-h-5-m-bordyurnaya-lenta-dlya-shokolada-salatov',3011263135)],
 pxTape:['Скотч 19 мм · четыре рулона по 33 м','м',132,99,pxWB(19104322)],
 pxCorner:['Прозрачные фотоуголки · 10 × 102 шт.','шт.',1020,155,pxOz('prozrachnye-ugolki-dlya-fotografiy-samokleyashchiesya-nabor-dlya-skrapbukinga-1020-shtuk',1703041198)],
 pxOuter:['Транспортный короб 500 × 300 × 200 мм','шт.',5,1140,pxWB(71985669)],
 pxPad:['Резерв на прокладки, заполнение и скотч','парт.',1,300,''],
 pxBag:['Белый пакет с ручками 26 × 15 × 35 см','шт.',50,1575,pxOz('kraft-pakety-bumazhnye-s-ruchkami-26h15h35-sm-50-sht-belye',2974353509)]
};
const pxLocal={
 pxCard:['А4 матовая 260 г/м² · струйный принтер','лист.',50,420,pxWB(94416302)],
 pxSeal:['Самоклейка А4 матовая · цельный лист','лист.',50,430,pxWB(74266652)],
 pxLoop:['Атлас 3 мм · белый','м',82.2,178,pxWB(1345055629)],
 pxFilm:['Плёнка 100 мм · 180 мкм','м',1,371,pxWB(49922524)],
 pxTape:['Скотч 19 мм · 1 рулон','м',33,118,pxWB(166767057)],
 pxCorner:['Прозрачные уголки · 5 листов','шт.',510,193,pxWB(224402955)],
 pxOuter:['Транспортный короб 500 × 300 × 200 мм','шт.',5,1086,pxWB(71985669)]
};
const pxId=a=>'pxBox'+a.parcel;
const pxMinutes=a=>a.mountMin+(a.ribs?2:0)+(a.bags ? .5 : 0);
const pxWidth=a=>a.pxW||(pxBox(a).kind==='blind'?192:186);
const pxHeight=a=>a.pxH||((pxBox(a).size[1]===120&&!a.ribs)?110:92);
const pxSize=a=>pxWidth(a)+' × '+pxHeight(a);
const pxSheets=(n)=>n?batchCeil((batchCeil(n*1.03)+1)/2):0;
const pxSealCount=a=>pxBox(a).kind==='blind'?12:30;
function pxProcure(a,row,q,count,units,sample){
 const b=pxBox(a),id=pxId(a),left=a.stock?a.stocks[id]||0:0,deficit=Math.max(0,count*(1+a.more/100)-left);
 const buyBox=batchCeil(deficit/b.pack)*b.pack,bulk=a.parcel===4&&a.prices[id]===undefined;
 let boxOrder=buyBox,rate=b.price;
 if(bulk){
  const rates=m=>m>=500?320:m>=100?400:570;
  for(let stage of [100,500])if(boxOrder<stage&&stage*rates(stage)<=boxOrder*rates(boxOrder))boxOrder=stage;
  rate=rates(boxOrder)
 }
 const inserts=units.map(pxSheets),tags=batchCeil(count/pxSealCount(a)),paper=batchSum(inserts);
 if(q){
  row(id,b.vendor+' · '+b.size.join(' × ')+' мм · '+b.sku,'шт.',b.pack,rate,count,-1,b.link,boxOrder+left);
  const add=(code,need,stock=true)=>{const local=a.parcel===6&&pxLocal[code];
   let [name,unit,pack,price,link]=local||pxGoods[code];row(local?'pxEarly'+code:code,name,unit,pack,price,need,-1,link,0,stock)};
  const work=Math.max(2*paper,q+batchSum(sample));
  add('pxCard',paper);add('pxSeal',tags);add('pxPrint',paper+tags,false);
  add('pxLoop',work*(3*.26+.07)*1.06);
  add('pxFilm',work*3*.006*1.1);
  add('pxTape',work*(a.ribs?.52:.4)*(a.parcel===6?1.06:1));
  add('pxCorner',work*8);
  if(a.outer){add('pxOuter',batchCeil(q/a.inCarton));add('pxPad',batchCeil(q/(5*a.inCarton)),false)}
  if(a.bags)add('pxBag',q)
 }
 return {boxOrder,buyBox,inserts,tags}
}
const pxPackTotal=(t,ids)=>batchSum(t.rows.filter(r=>ids.includes(r.id)),r=>r.buy);
function pxCosts(t){
 const shipping=pxPackTotal(t,['pxOuter','pxEarlypxOuter','pxPad']),bag=pxPackTotal(t,['pxBag']),kit=t.packBuy-shipping-bag;
 const box=t.rows.find(r=>r.id===pxId(t.a));
 return {kit,bag,shipping,box,quantity:box?box.packs*box.pack:0,extra:batchSum(t.made)*pxMinutes(t.a)*t.a.helper/60*100/t.a.use}
}
