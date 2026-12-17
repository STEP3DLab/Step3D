'use strict';
// One order, three workshops. All inventories are in base units, times in minutes.
const batchNames=['Ледяная камея','Кобальт','Пульс берёзы'];
const batchKeys=['Ice','Cobalt','Birch'];
const batchDevices=['Mono M5','Mono M7','Saturn 4 Ultra','Designer X','Kobra S1','Фрезер','Лазер'];
const batchDefaults={
 single:0,sample:17,laser:0,weekend:false,person:true,fdm:5,cnc:2,m5:true,m7:true,s4:true,fill:true,spools:true,
 staff:4,team:8,hours:8,helpHours:4,use:80,loss:10,slack:5,
 m5time:42,m7time:34,s4time:34,post:18,fdTime:175,kTime:120,cncTime:56,laserTime:32,repair:180,
 iceHand:11,fdHand:9,plyHand:13,master:900,helper:300,cncRate:6,laserRate:6,mslaRate:.82,fdRate:.58,
 fee:6,margin:20,delivery:3000,extra:0,priceRef:1000,mode:'safe',request:300,stock:false,more:0,
 prices:{},stocks:{}
};
const batchBounds={
 single:[0,3],sample:[17,23],laser:[0,23],fdm:[0,5],cnc:[0,2],staff:[1,15],team:[0,50],hours:[3,12,.5],helpHours:[1,10,.5],
 use:[40,100],loss:[0,40],slack:[0,30],m5time:[12,300],m7time:[12,300],s4time:[12,300],post:[8,100],fdTime:[40,600],kTime:[35,600],
 cncTime:[15,360],laserTime:[10,200],repair:[0,480],iceHand:[3,60],fdHand:[3,60],plyHand:[3,60],master:[0,10000],helper:[0,5000],
 cncRate:[0,100,.01],laserRate:[0,100,.01],mslaRate:[0,100,.01],fdRate:[0,100,.01],fee:[0,30,.5],margin:[0,55,.5],delivery:[0,100000],
 extra:[0,1000000],priceRef:[1,10000],request:[1,10000],more:[0,25]
};
function batchClean(x){
 const a=copy(batchDefaults);
 for(const k of Object.keys(a)){
  if(typeof a[k]==='boolean'&&typeof x?.[k]==='boolean')a[k]=x[k];
  if(batchBounds[k]&&Number.isFinite(x?.[k]))a[k]=cleanNum(x[k],batchBounds[k]);
 }
 if(![0,22,23].includes(a.laser))a.laser=0;
 if(['safe','limit','order'].includes(x?.mode))a.mode=x.mode;
 for(const k of ['prices','stocks'])for(const [id,v]of Object.entries(x?.[k]||{}))if(/^[a-zA-Z0-9]+$/.test(id)&&Number.isFinite(v))a[k][id]=clamp(v,0,1e7);
 return a
}
const batchSum=(array,f=x=>x)=>array.reduce((a,b)=>a+f(b),0);
const batchFloor=x=>Math.floor(x+1e-8),batchCeil=x=>Math.ceil(x-1e-8);
const batchHands=a=>[a.iceHand,a.fdHand,a.plyHand];
const batchTotal=(jobs)=>batchSum(jobs,x=>x.count);
const batchBy=(jobs,i)=>jobs.filter(x=>x.line===i);
const batchWeekday=d=>['чт','пт','сб','вс','пн','вт','ср','чт'][d-17];
const batchMinutes=a=>batchFloor(a.hours*60*a.use/100);
const batchTeam=a=>batchFloor(a.team*Math.min(a.hours,a.helpHours)*60*a.use/100);
function batchTracks(a,day){
 const m=batchMinutes(a),out=[],photo=[],fd=[],resin=[],post=a.post+(a.fill?5:0);
 // One release station in series after the three parallel printers. No overlapping wash slots.
 for(const [i,k] of ['m5','m7','s4'].entries())if(a[k]){
  let cycle=a[k+'time'];
  for(let end=cycle+i*5;end+post<=m;end+=cycle)resin.push({line:0,type:i,device:i,minutes:cycle,count:2,end})
 }
 let available=0;
 for(const x of resin.sort((x,y)=>x.end-y.end||x.type-y.type)){
  const start=Math.max(available,x.end);available=start+post;
  if(available<=m)photo.push({...x,release:available,postStart:start})
 }
 // Whole plates. Stagger starts, allowing a filament change and removal in the cycle.
 for(let j=0;j<a.fdm+Number(a.person);j++){
  let own=a.person&&j===0,cycle=own?a.kTime:a.fdTime;
  for(let end=j*6+cycle;end<=m;end+=cycle)fd.push({line:1,type:own?4:3,device:10+j,count:own?4:3,minutes:cycle,end,release:end})
 }
 if(photo.length)out.push(photo);
 if(fd.length)out.push(fd.sort((x,y)=>x.end-y.end));
 for(let j=0;j<=a.cnc;j++){
  let laser=j===a.cnc;
  if(laser&&(!a.laser||day<a.laser))continue;
  const cycle=laser?a.laserTime:a.cncTime,down=laser&&day===Math.max(a.laser,a.sample+1)?a.repair:0;
  const line=[];
  for(let end=down+cycle;end<=m;end+=cycle)line.push({line:2,type:laser?6:5,device:20+j,count:4,minutes:cycle,end,release:end,down});
  if(line.length)out.push(line)
 }
 return out
}
// Treat operator assignments and next-shift finishing as finite shared resources.
// One trained operator per active track. One LCD and one filament track cover their respective banks.
function batchDay(a,day){
 const tracks=batchTracks(a,day).filter(t=>!a.single||t[0].line===a.single-1),hand=batchHands(a),room=batchTeam(a),available=batchSum(tracks,batchTotal);
 let all=tracks.flat(),raw=available;
 if(tracks.length>a.staff||batchSum(all,j=>hand[j.line]*j.count)>room){
  // Select the best combination of complete jobs across staffed tracks for one shift.
  if(room===0)return {day,all:[],raw:0,available,by:[[],[],[]],demand:0};
  let answers=new Map([[0,{list:[],cost:0,units:0,mask:0,staff:0}]]);
  for(const t of tracks){
   const options=[];
   if(t[0].line===1){
    const x=t.filter(j=>j.type===3),k=t.filter(j=>j.type===4),seen=new Map();
    for(let u=0;u<=x.length;u++)for(let f=0;f<=k.length;f++){
     const js=x.slice(0,u).concat(k.slice(0,f));if(!js.length)continue;
     const n=batchTotal(js),was=seen.get(n);
     if(!was||batchSum(js,j=>j.minutes)<batchSum(was,j=>j.minutes))seen.set(n,js)
    }
    options.push(...seen.values())
   }else for(let i=1;i<=t.length;i++)options.push(t.slice(0,i));
   const next=new Map(answers);
   for(const cur of answers.values()){
    if(cur.staff>=a.staff)continue;
    for(const list of options){
     let count=batchTotal(list),units=cur.units+count,s=cur.staff+1,cost=cur.cost+count*hand[list[0].line],mask=cur.mask|1<<list[0].line;
     if(cost>room)continue;
     let key=s*1000000+mask*100000+units,old=next.get(key);
     if(!old||old.cost>cost)next.set(key,{staff:s,units,cost,mask,list:cur.list.concat(list)})
    }
   }answers=next
  }
  const bitcount=x=>(x&1)+((x>>1)&1)+((x>>2)&1);
  const best=[...answers.values()].sort((x,y)=>y.units-x.units||bitcount(y.mask)-bitcount(x.mask)||x.cost-y.cost)[0];
  all=best.list;raw=best.units
 }
 return {day,all,raw,available,by:[0,1,2].map(i=>batchBy(all,i)),demand:batchSum(all,j=>j.count*hand[j.line])}
}
function batchCapacity(a){
 let working=[];for(let d=a.sample+1;d<=23;d++)if(a.weekend||![19,20].includes(d))working.push(d);
 const cache=new Map();
 const days=working.map((d,i)=>{
  const key=!a.laser||d<a.laser?0:d===Math.max(a.laser,a.sample+1)?1:2;
  if(!cache.has(key))cache.set(key,batchDay(a,d));
  return {...cache.get(key),day:d,pack:working[i+1]||24}
 });
 const raw=[0,1,2].map(i=>batchSum(days,d=>batchTotal(d.by[i]))),good=raw.map(n=>batchFloor(n*(1-a.loss/100)));
 const inspect=Math.max(0,batchFloor((batchMinutes(a)*a.staff-60)/1.2));
 const max=Math.min(batchSum(good),inspect);
 const safe=max===0?0:Math.max(0,max<20?Math.max(1,batchFloor(max*(1-a.slack/100))):batchFloor(max*(1-a.slack/100)/10)*10);
 return {days,raw,good,inspect,max,safe}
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
  const a=js.filter(v=>v.type===3),b=js.filter(v=>v.type===4);
  let best=js;
  for(let i=0;i<=b.length;i++){
   let p=pick(b.slice(0,i),a);
   if(batchTotal(p)>=need&&(batchTotal(p)<batchTotal(best)||batchTotal(p)===batchTotal(best)&&batchSum(p,x=>x.minutes)<batchSum(best,x=>x.minutes)))best=p
  }return best
 }
 if(js[0].line===2)js=js.slice().sort((x,y)=>x.end-y.end||y.type-x.type);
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
function batchCalc(a){
 const cap=batchCapacity(a),p=batchLayout(a,cap),{q,made,days,jobs,units}=p;
 const rows=[],mixes=units.map(n=>q?n/q:0),active=units.map(n=>n>0),vols=batchShapes.map(line=>batchSum(line,t=>t.ml));
 // A full test trio on every machine actually used, separate from yield and spare stock.
 if(!a.fill)vols[0]+=batchShapes[0][1].fill*(1+.5/.6);
 const devices=[0,1,2].map(i=>new Set(batchBy(jobs,i).map(v=>v.device+':'+v.type)).size);
 const sample=devices,attempt=made.map((x,i)=>x+sample[i]),testLaser=jobs.some(j=>j.type===6);
 const sum0=k=>batchSum(jobs.filter(j=>j.type===k),j=>j.minutes);
 const cycles=[0,1,2,3,4,5,6].map(k=>jobs.filter(j=>j.type===k).length);
 const spec=units.map((q,i)=>({q,i,material:0,buy:0,fromStock:0,machine:0,labor:0,helper:0,setup:0,shared:0}));
 const row=(id,name,unit,pack,base,need,i=-1,source='',minimum=0,extra=true)=>{
  if(need<=0)return;
  let price=a.prices[id]??base,stock=a.stock?(a.stocks[id]||0):0,want=extra?need*(1+a.more/100):need;
  const packs=Math.max(0,batchCeil((Math.max(minimum,want)-stock)/pack)),buy=packs*price,used=price*need/pack;
  rows.push({id,name,unit,pack,price,need,want,stock,packs,buy,used,remain:stock+packs*pack-need,i,source,minimum});
  for(let j=0;j<3;j++){let frac=i===-1?mixes[j]:Number(i===j);spec[j].material+=used*frac;spec[j].buy+=buy*frac;spec[j].fromStock+=Math.min(stock,need)*price/pack*frac}
 };
 const boxCount=batchCeil(q*1.03),buyBox=Math.max(0,batchCeil((boxCount*(1+a.more/100)-(a.stock?a.stocks.box||0:0))/10))*10,batchBox=buyBox>=500?32:buyBox>=100?40:57;
 if(q){
  row('box','Белый короб КС-047','шт.',10,batchBox*10,boxCount,-1,'https://petrokorob.ru/kartonnaya-korobka-047/');
  row('card','Вкладыш А4 · два на лист','л.',50,700,batchCeil(boxCount/2));
  row('band','Обечайка А4 · две на лист','л.',50,540,batchCeil(boxCount/2));
  row('print','Печать, биговка и склейка','шт.',1,19,boxCount,-1,'',0,false);
  row('tape','Лента индиго 6 мм','м',23,130,(q+batchSum(sample))*.26*3*1.06,-1,sources.ribbon);
  row('supply','Защита, абразивы, расходники','компл.',1,12,batchSum(attempt),-1,'',0,false)
 }
 if(active[0]){
  row('resin','Белая LCD-смола','г',1000,2600,attempt[0]*vols[0]*1.12*1.15,0,'https://cvetmir3d.ru/fotopolimernaya-smola-dlya-3d-printerov/anycubic/fotopolimernaya_smola_anycubic_standard_belaya_1_kg/',sample[0]*270);
  row('wash','Промывка и досветка','цикл',1,42,batchBy(jobs,0).length+sample[0],0,'',0,false);
  if(a.fill){
   row('uv','УФ-смола для вставки','г',100,590,attempt[0]*batchShapes[0][1].fill*1.12*1.25+4,0,'https://www.wildberries.ru/catalog/2300677041/detail.aspx');
   row('tint','Совместимый голубой колер','фл.',1,370,1,0,'',0,false)
  }
 }
 if(active[1]){
  const blue=batchSum(batchShapes[1],t=>-t.fill),base=(vols[1]-blue)*1.24*1.12,swap=cycles[3]+cycles[4]+sample[1];
  row('white','PLA белый','г',1000,1966,attempt[1]*base+swap*1.8,1,'https://bestfilament.ru/pla-1-1.75-white/',a.spools?0:devices[1]*1000);
  row('blue','PLA синий','г',1000,1966,attempt[1]*blue*1.24*1.25+swap*2.8,1,'https://bestfilament.ru/pla-1-1.75-blue/',a.spools?0:devices[1]*1000);
  if(a.spools)row('rewind','Намотка на свои катушки','шт.',1,75,2*devices[1],1,'',0,false)
 }
 if(active[2]){
  row('ply','Берёзовая фанера 600 × 400 × 3','л.',5,968,(cycles[5]+cycles[6]+sample[2])/4,2,'https://www.wildberries.ru/catalog/195670803/detail.aspx');
  if(cycles[5])row('mill','Фрезы и граверы с запасом','компл.',1,1600,1,2,'',0,false);
  if(cycles[6])row('laserprep','Приёмка лазера и проба','раз',1,600,1,2,'',0,false)
 }
 const u=a.use/100;
 let lead=[0,0,0],workers=[0,0,0];
 for(const d of days){
  for(let i=0;i<3;i++){
   let clocks={};
   for(let job of d.by[i]){
    const bank=i===2?job.device:0;
    clocks[bank]=Math.max(clocks[bank]||0,job.release-(job.down||0))
   }
   lead[i]+=batchSum(Object.values(clocks))/u;
   workers[i]+=d.raw[i]*batchHands(a)[i]/u
  }
 }
 const open=[85+25*sample[0],90+18*sample[1],90+24*sample[2]];
 const machine=[
  (sum0(0)+sum0(1)+sum0(2)+batchSum([0,1,2],i=>cycles[i]?[a.m5time,a.m7time,a.s4time][i]:0))*a.mslaRate,
  (sum0(3)+sum0(4)+batchSum([...new Map(batchBy(jobs,1).map(j=>[j.device,j])).values()],j=>j.minutes/j.count))*a.fdRate,
  (sum0(5)+(sample[2]-Number(testLaser))*a.cncTime/4)*a.cncRate+(sum0(6)+Number(testLaser)*a.laserTime/4)*a.laserRate
 ];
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
 const price=q?batchCeil(Math.max(min,planned,lineFloor)/10)*10:0;
 const income=price*q,net=income*(1-a.fee/100),base=net-basis,worst=net-hard;
 const benchmark=q*a.priceRef*(1-a.fee/100)-hard;
 const recover=price?batchCeil(hard/(price*(1-a.fee/100))):0;
 return {...p,cap,a,sample,attempt,cycles,spec,rows,raw,buy,cost,full,high,stress,basis,hard,price,min,planned,lineFloor,income,net,base,worst,benchmark,recover,lead,workers,vols,total,devices}
}
