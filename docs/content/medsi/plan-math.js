'use strict';
const batchNames=['Фотополимер','FDM','Фанера'], batchKeys=['Ice','Cobalt','Birch'];
const bpTitles=[['Ледяная камея','Лунный свет','Зимние окна'],['Кобальт','Перевал','Зимняя почта'],['Зимний лес','Полярная звезда','Северные арки']];
const bpLabel=(a,i)=>bpTitles[i][a['style'+i]];
const batchDefaults={
 revision:2,openSeal:true,single:0,style0:0,style1:0,style2:0,quoteQty:0,sample:18,weekend:false,person:true,fdm:2,lcd:6,lcdHours:4,fdHours:4,kHours:4,
 fill:true,finish:0,spools:true,staff:2,team:4,hours:8,helpHours:3,use:80,loss:10,slack:8,
 fdTime:190,kTime:155,woodWhen:22,sheets:2,slots:20,plyPack:0,cutRate:22,etchRate:4.5,cutMin:600,complex:25,
 iceHand:10,fdHand:9,plyHand:8,master:900,helper:300,mslaRate:.82,fdRate:.58,uvTime:6,
 fee:6,margin:20,delivery:3000,extra:0,priceRef:1000,mode:'safe',request:50,stock:false,more:0,prices:{},stocks:{}
};
const batchBounds={
 single:[0,6],style0:[0,2],style1:[0,2],style2:[0,2],quoteQty:[0,240],sample:[17,23],fdm:[0,5],lcd:[0,36,0.5],lcdHours:[0,12,.5],fdHours:[0,12,.5],kHours:[0,12,.5],
 staff:[1,10],team:[0,50],hours:[3,12,.5],helpHours:[1,10,.5],use:[40,100],loss:[0,40],slack:[0,30],fdTime:[45,600],kTime:[45,600],
 woodWhen:[18,24],sheets:[0,12],slots:[1,20],plyPack:[0,1],cutRate:[0,1000,.5],etchRate:[0,500,.1],cutMin:[0,100000],complex:[0,200],
 iceHand:[3,60],fdHand:[3,60],plyHand:[3,60],master:[0,10000],helper:[0,5000],uvTime:[2,60],finish:[0,2],
 mslaRate:[0,100,.01],fdRate:[0,100,.01],fee:[0,30,.5],margin:[0,55,.5],delivery:[0,100000],extra:[0,1000000],priceRef:[1,100000],request:[1,10000],more:[0,25]
};
function batchClean(x){
 const a=copy(batchDefaults);
 if(!x||x.revision!==2)return a;
 for(const k of Object.keys(a)){
  if(typeof a[k]==='boolean'&&typeof x[k]==='boolean')a[k]=x[k];
  if(batchBounds[k]&&Number.isFinite(x[k]))a[k]=cleanNum(x[k],batchBounds[k]);
 }
 if(['safe','limit','order'].includes(x.mode))a.mode=x.mode;
 for(const k of ['prices','stocks'])for(const [id,v]of Object.entries(x[k]||{}))if(/^[a-zA-Z0-9]+$/.test(id)&&Number.isFinite(v))a[k][id]=clamp(v,0,1e7);
 if(!x.openSeal&&a.style2===0&&a.prices.sub!==undefined)delete a.prices.sub;
 a.openSeal=true;
 return a
}
const batchSum=(array,f=x=>x)=>array.reduce((a,b)=>a+f(b),0);
const batchFloor=x=>Math.floor(x+1e-8),batchCeil=x=>Math.ceil(x-1e-8);
const batchHands=a=>[a.iceHand,a.fdHand,a.plyHand],batchTotal=jobs=>batchSum(jobs,x=>x.count),batchBy=(jobs,i)=>jobs.filter(x=>x.line===i);
const batchWeekday=d=>['чт','пт','сб','вс','пн','вт','ср','чт'][d-17];
const batchMinutes=a=>batchFloor(a.hours*60*a.use/100);
const batchTeam=a=>batchFloor(a.team*Math.min(a.hours,a.helpHours)*60*a.use/100);
const bpLine=(i,a)=>bpLibrary[i][a['style'+i]];
function batchPart(i,j,a){
 const t=bpLine(i,a)[j];
 if(i===0&&j===1&&!a.fill)return {...t,depth:.5,ml:t.ml+t.fill*(1+.5/.6),fill:0};
 if(i===1&&(a.finish===0||a.finish===1&&j===1)){
  const u=t.inlay;
  return {...t,z:2.8,depth:-.6,face:u.well.concat(u.text),well:u.well,dry:u.text,ml:u.ml,fill:u.fill}
 }
 if(i===1&&a.finish===1)return t;
 return t
}
const bpParts=(i,a)=>[0,1,2].map(j=>batchPart(i,j,a));
const bpWork=(a,i)=>i===0?(a.fill?4:0):i===1?(a.finish===2?0:a.finish===1?Math.ceil(a.uvTime*.6):a.uvTime+(a.style1?3:0)):0;
const bpCycles=a=>[a.fdTime,a.kTime].map(x=>batchCeil(x*[1,1.15,1.32][a.style1]));
function bpLaserCalc(a){
 let m=0,cm=0;
 for(const p of bpLine(2,a)){
  for(const loop of p.body)for(let k=0;k<loop.length;k++){
   const x=loop[k],y=loop[(k+1)%loop.length];m+=Math.hypot(x[0]-y[0],x[1]-y[1])/1000
  }
  const xy=p.face.flat();if(!xy.length)continue;
  const span=i=>Math.max(...xy.map(x=>x[i]))-Math.min(...xy.map(x=>x[i]));
  cm+=span(0)*span(1)/100
 }
 return {m,cm,cut:m*a.cutRate*(1+a.complex/100),etch:cm*a.etchRate}
}
// Time windows are already reserved, so spare time is never applied to the machine hours twice.
function batchCapacity(a){
 const working=[];for(let d=a.sample+1;d<=23;d++)if(a.weekend||![19,20].includes(d))working.push(d);
 const [xTime,kTime]=bpCycles(a),m=batchMinutes(a),hand=batchHands(a),days=[],enabled=i=>!a.single||(a.single<=3?a.single===i+1:i!==a.single-4);
 const lcd=enabled(0)?batchFloor(Math.min(a.hours,a.lcdHours)*a.lcd/6):0;
 const s1=enabled(1)&&a.person?batchFloor(Math.min(a.hours,a.kHours)*60/kTime):0;
 const x=enabled(1)?batchFloor(Math.min(a.hours,a.fdHours)*60/xTime):0;
 const wood=enabled(2)?Math.max(0,a.sheets*a.slots-1):0;
 let left=wood;
 for(const [z,day] of working.entries()){
  const queues=[[],[],[]],by=[[],[],[]],pack=working[z+1]||24;
  const add=(i,type,device,count,minutes,work)=>queues[i].push({line:i,type,device,count,minutes,work:work+bpWork(a,i)*count});
  for(let k=0;k<lcd;k++)add(0,0,0,2,360/a.lcd,18);
  for(let k=0;k<Math.max(x,s1);k++){
   if(k<s1)add(1,2,6,4,kTime,a.finish===2?25:16);
   if(k<x)for(let num=1;num<=a.fdm;num++)add(1,1,num,3,xTime,a.finish===2?25:16)
  }
  if(day>=a.woodWhen){
   const w=batchCeil(left/(working.length-z));for(let j=0;j<w;j++)add(2,3,7,1,0,1)
  }
  let handFree=batchTeam(a),workFree=a.staff*m,uvFree=m;
  while(queues.some(l=>l.length)){
   for(const i of [2,0,1]){
    if(!queues[i].length)continue;
    const q=queues[i].shift(),labor=hand[i]*q.count,uv=q.count*bpWork(a,i);
    if(handFree<labor||workFree<q.work||uv>uvFree)continue;
    handFree-=labor;workFree-=q.work;uvFree-=uv;by[i].push(q);if(i===2)left--
   }
  }
  days.push({day,pack,by})
 }
 const raw=[0,1,2].map(i=>batchSum(days,d=>batchTotal(d.by[i]))),good=raw.map(n=>batchFloor(n*(1-a.loss/100)));
 const inspect=Math.max(0,batchFloor((m*a.staff-60)/1.2)),max=Math.min(batchSum(good),inspect);
 const safe=max===0?0:Math.max(1,batchFloor(max*(1-a.slack/100)/(max>=25?5:1))*(max>=25?5:1));
 return {days,raw,good,inspect,max,safe,lcd,s1,x,wood}
}
function batchDistribute(q,limits){
 const total=batchSum(limits);if(!total||!q)return [0,0,0];
 let weights=limits.map(n=>q*n/total),answer=weights.map(batchFloor);
 let ranks=[0,1,2].sort((i,j)=>weights[j]-answer[j]-(weights[i]-answer[i]));
 for(const i of ranks)if(batchSum(answer)<q&&answer[i]<limits[i])answer[i]++;
 return answer
}
function batchSelect(js,need){
 if(need<=0||!js.length)return [];
 if(batchTotal(js)<=need)return js.slice();
 const pick=(a,b)=>{let res=[],n=0;for(const x of a.concat(b)){if(n>=need)break;res.push(x);n+=x.count}return res};
 if(js[0].line===1){
  const a=js.filter(v=>v.type===1),b=js.filter(v=>v.type===2);
  let best=js;
  for(let i=0;i<=b.length;i++){
   let p=pick(b.slice(0,i),a);
   if(batchTotal(p)>=need&&(batchTotal(p)<batchTotal(best)||batchTotal(p)===batchTotal(best)&&batchSum(p,x=>x.minutes)<batchSum(best,x=>x.minutes)))best=p
  }return best
 }
 return pick(js,[])
}
function batchLayout(a,cap){
 const target=a.mode==='order'?a.request:a.mode==='limit'?cap.max:cap.safe,q=Math.min(cap.max,target),units=batchDistribute(q,cap.good);
 let left=units.map(v=>batchCeil(v/(1-a.loss/100))),made=[0,0,0],done=[0,0,0];
 const days=cap.days.map(day=>{
  const by=day.by.map((js,i)=>{
   let take=batchSelect(js,left[i]);left[i]-=batchTotal(take);return take
  });
  const jobs=by.flat(),raw=by.map(batchTotal),arrive=raw.map((n,i)=>{
   made[i]+=n;let delta=Math.min(units[i],batchFloor(made[i]*(1-a.loss/100)))-done[i];
   done[i]+=delta;return delta
  });
  return {...day,jobs,by,raw,arrive,hand:batchSum(jobs,v=>v.count*batchHands(a)[v.line])}
 });
 return {days,units,q,target,made,done,unfilled:Math.max(0,target-q),jobs:days.flatMap(d=>d.jobs)}
}

const bpPackIds=['box','card','band','print','tape','adhesive','fix'];
function batchCalc(a){
 const cap=batchCapacity(a),p=batchLayout(a,cap),{q,made,days,jobs,units}=p;
 const rows=[],mixes=units.map(n=>q?n/q:0),active=units.map(n=>n>0),design=[0,1,2].map(i=>bpParts(i,a)),vols=design.map(line=>batchSum(line,t=>t.ml));
 const devices=[0,1,2].map(i=>new Set(batchBy(jobs,i).map(v=>v.device)).size),sample=[active[0]?2:0,devices[1],active[2]?1:0],attempt=made.map((x,i)=>x+sample[i]);
 const cycles=[0,1,2,3].map(k=>jobs.filter(j=>j.type===k).length);
 const spec=units.map((q,i)=>({q,i,material:0,buy:0,fromStock:0,machine:0,labor:0,helper:0,setup:0,shared:0}));
 const row=(id,name,unit,pack,base,need,i=-1,source='',minimum=0,extra=true,split=null)=>{
  if(need<=0)return;
  let price=id==='sub'&&a.quoteQty!==attempt[2]?base:(a.prices[id]??base),stock=a.stock&&extra?(a.stocks[id]||0):0,want=extra?need*(1+a.more/100):need;
  const packs=Math.max(0,batchCeil((Math.max(minimum,want)-stock)/pack)),buy=packs*price,used=price*need/pack;
  rows.push({id,name,unit,pack,price,need,want,stock,packs,buy,used,remain:stock+packs*pack-need,i,source,minimum,extra});
  for(let j=0;j<3;j++){let frac=split?split[j]/batchSum(split):i===-1?mixes[j]:Number(i===j);
   spec[j].material+=used*frac;spec[j].buy+=buy*frac;spec[j].fromStock+=Math.min(stock,need)*price/pack*frac}
 };
 const boxCount=q?batchCeil(q*1.03)+1:0,buyBox=Math.max(0,batchCeil((boxCount*(1+a.more/100)-(a.stock?a.stocks.box||0:0))/10))*10,boxOrder=a.prices.box!==undefined?buyBox:buyBox<100&&buyBox*57>4000?100:buyBox<500&&buyBox*40>16000?500:buyBox,batchBox=boxOrder>=500?32:boxOrder>=100?40:57;
 const inserts=units.map(n=>n?batchCeil((batchCeil(n*1.03)+1)/3):0);
 if(q){
  row('box','Короб КС-047 · белый 200 × 100 × 30 мм','шт.',10,batchBox*10,boxCount,-1,'https://petrokorob.ru/kartonnaya-korobka-047/',boxOrder+(a.stock?a.stocks.box||0:0));
  row('card','Вкладыш · матовая А4, 220 г/м²','лист.',50,1659,batchSum(inserts),-1,'https://market.yandex.ru/card/fotobumaga-lomond-dlya-struynoy-pechati-a4-50-listov-220-gm2-dvustoronnyaya-matovaya/5857798441');
  row('band','Пояс · матовая А4, 160 г/м²','лист.',50,349,batchCeil(boxCount/2),-1,'https://www.ozon.ru/product/fotobumaga-matovaya-bumaga-dlya-pechati-foto-na-struynyh-printerah-a4-160-g-m2-odnostoronnyaya-50-5932295916/');
  row('print','Цветная печать на своей бумаге','лист.',1,24,batchSum(inserts)+batchCeil(boxCount/2),-1,'',0,false);
  row('tape','Синяя атласная лента 6 мм','м',23,35,(q+batchSum(sample))*.26*3*1.06,-1,'https://belfort-rm.ru/store/product/podarki_i_suveniri/upakovka_podarochnaya/269734.html');
  row('adhesive','Двусторонняя лента 6 мм · пояс','м',25,200,boxCount*.085);
  row('fix','Бумажный скотч 15 мм · петли','м',25,190,boxCount*.15)
 }
 let uv=[active[0]&&a.fill?attempt[0]*design[0][1].fill:0,active[1]?attempt[1]*batchSum(design[1],p=>p.well?p.fill:0):0,0];
 if(active[0]){
  row('resin','Anycubic Standard · белая, 405 нм','г',1000,1800,attempt[0]*vols[0]*1.12*1.15,0,'https://cvetmir3d.ru/fotopolimernaya-smola-dlya-3d-printerov/anycubic/fotopolimernaya_smola_anycubic_standard_belaya_1_kg/',600);
  row('wash','Жидкость для мойки LCD','л',1,480,2+(cycles[0]+1)*.08,0);
 }
 if(batchSum(uv)){
  row('uv','Прозрачная УФ-смола · 100 г','г',100,590,batchSum(uv)*1.12*1.25+4,-1,'https://www.ozon.ru/product/uf-epoksidnaya-smola-dlya-tvorchestva-100gr-epoview-uv-4840632157/',0,true,uv);
  row('tint','Прозрачный синий колер для УФ-смолы · 10 мл','фл.',1,370,1,-1,'',0,false,uv);
  row('dose','Одноразовые пипетки для дозировки','шт.',50,220,batchCeil((attempt[0]*Number(a.fill)+attempt[1]*Number(a.finish!==2))/3)+4,-1,'',0,true,uv)
 }
 if(active[1]){
  const blue=a.finish===2?batchSum(design[1],t=>-t.fill):0,base=(vols[1]-blue)*1.24*1.12,swap=cycles[1]+cycles[2]+sample[1];
  row('white','PLA белый 1,75 мм · катушка','г',1000,1966,attempt[1]*base+swap*1.8,1,'https://bestfilament.ru/pla-1-1.75-white/',a.spools?0:devices[1]*1000);
  if(blue)row('blue','PLA синий 1,75 мм · катушка','г',1000,1966,attempt[1]*blue*1.24*1.25+swap*2.8,1,'https://bestfilament.ru/pla-1-1.75-blue/',a.spools?0:devices[1]*1000);
  if(a.spools&&devices[1]>1)row('rewind','Перемотка на имеющиеся катушки','шт.',1,75,(1+Number(!!blue))*(devices[1]-1),1,'',0,false)
 }
 const laser=bpLaserCalc(a),woodSheets=batchCeil(attempt[2]/a.slots);
 if(active[2]){
  row(a.plyPack?'ply5':'ply','Фанера ФК 600 × 400 × 3 мм, 2/2','лист.',a.plyPack?5:1,a.plyPack?946:250,woodSheets,2,a.plyPack?'https://www.wildberries.ru/catalog/195670803/detail.aspx':'');
  const work=Math.max(a.cutMin,batchCeil(attempt[2]*(laser.cut+laser.etch)));
  row('sub','Заказная резка и гравировка','заказ',1,work,1,2,'https://woodlaserpro.ru/',0,false);
 }
 if(q){
  const wet=attempt[0]+(a.finish!==2?attempt[1]:0);
  if(wet){
   row('gloves','Нитриловые перчатки · 50 пар','шт.',100,690,batchCeil((cycles[0]+1)*2+wet/4+4)*2,-1,'https://www.officemag.ru/catalog/goods/631619/');
   row('wipes','Безворсовые салфетки','шт.',100,280,wet*2+10);
  }
  row('sand','Абразив для кромок · листы','шт.',10,430,batchCeil(batchSum(attempt)/8));
 }
 const u=a.use/100,lead=[0,1,2].map(i=>batchSum(batchBy(jobs,i),j=>j.work)/u);
 const workers=made.map((n,i)=>n*batchHands(a)[i]/u);
 const open=[90+sample[0]*15,90+sample[1]*18,75];
 const [ft,kt]=bpCycles(a);
 const machine=[active[0]?(cycles[0]+1)*360/a.lcd*a.mslaRate:0,
 (cycles[1]*ft+cycles[2]*kt+batchSum([...new Map(batchBy(jobs,1).map(j=>[j.device,j])).values()],j=>j.minutes/j.count))*a.fdRate,0];
 for(let i=0;i<3;i++){
  const t=spec[i];if(!t.q)continue;
  t.machine=machine[i];t.labor=lead[i]*a.master/60;t.helper=workers[i]*a.helper/60;t.setup=open[i]*a.master/60;
  t.shared=mixes[i]*(a.delivery+a.extra+(90+(60+q*1.2)/u)*a.master/60);
  t.non=t.labor+t.helper+t.machine+t.setup+t.shared;
  t.cost=t.material+t.non;t.full=t.buy+t.fromStock+t.non;
  t.high=t.material*1.10+(t.non-t.shared)*1.15+t.shared;
  t.stress=(t.buy+t.fromStock)*1.10+(t.non-t.shared)*1.15+t.shared
 }
 const total=k=>batchSum(spec,t=>t[k]||0),raw=total('material'),buy=total('buy'),cost=total('cost'),full=total('full'),high=total('high'),stress=total('stress');
 const basis=Math.max(cost,full),hard=Math.max(stress,high);
 const min=q?batchCeil(hard/q/(1-a.fee/100)):0;
 const planned=q?basis/q/(1-(a.fee+a.margin)/100):0;
 const lineFloor=Math.max(0,...spec.filter(t=>t.q).map(t=>t.high/t.q/(1-a.fee/100)));
 const price=q?Math.max(1000,batchCeil(Math.max(min,planned,lineFloor)/50)*50):0;
 const income=price*q,net=income*(1-a.fee/100),base=net-basis,worst=net-hard;
 const benchmark=q*a.priceRef*(1-a.fee/100)-hard;
 const recover=price?batchCeil(hard/(price*(1-a.fee/100))):0;
 const packBuy=batchSum(rows.filter(r=>bpPackIds.includes(r.id)),x=>x.buy),packUse=batchSum(rows.filter(r=>bpPackIds.includes(r.id)),x=>x.used);
 return {...p,cap,a,sample,attempt,cycles,spec,rows,raw,buy,cost,full,high,stress,basis,hard,price,min,planned,lineFloor,income,net,base,worst,benchmark,recover,lead,workers,vols,total,devices,uv,packBuy,packUse,laser,woodSheets,boxCount,inserts,design,boxOrder,buyBox}
}
