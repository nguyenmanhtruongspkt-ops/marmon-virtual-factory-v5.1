export const STAGES = ['Wire Preparation','Cold Heading','Thread Rolling','Heat Treatment','Coating','Inspection','Packaging','Warehouse'];
export const FAMILIES = [
  {name:'Automotive Standard', share:.46, price:185, material:88},
  {name:'High Strength', share:.24, price:245, material:118},
  {name:'Precision', share:.18, price:325, material:145},
  {name:'Industrial Custom', share:.12, price:290, material:132}
];
export const DEFAULT = { demand:100, staffing:100, shifts:2, overtime:0, maintenance:100, training:4, scrapTarget:2, price:100, automation:0 };
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function random(s){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296;}
export function createFactory(seed=29183){return {day:0,seed,settings:{...DEFAULT},queues:Array.from({length:8},()=>[]),machines:STAGES.map((name,i)=>({name,capacity:[27,21,23,20,24,26,28,32][i],down:0,run:0,available:0,processed:0,failures:0})),orders:[],nextOrder:1,completed:0,scrapped:0,delivered:0,ontime:0,late:0,inventory:0, revenue:0,cost:0,cash:5_000_000,capex:0,investments:[],history:[],events:[], productOutput:Array(4).fill(0)};}
const weightedFamily=r=>{let sum=0;for(let i=0;i<FAMILIES.length;i++){sum+=FAMILIES[i].share;if(r<sum)return i;}return 3;};
function fulfill(s,lots){for(const lot of lots){const order=s.orders.find(o=>o.id===lot.order);if(order&&order.remaining>0){order.remaining--;s.delivered++;if(s.day<=order.due)s.ontime++;else s.late++;s.revenue+=FAMILIES[lot.family].price*s.settings.price/100;}else s.inventory++;}}
export function advanceDay(s){s.day++;
 const v=s.settings, demand=Math.round(20*v.demand/100*(.85+.3*random(s)));
 for(let j=0;j<demand;j++){const family=weightedFamily(random(s));const due=s.day+5+Math.floor(random(s)*4);const order={id:s.nextOrder++,family,remaining:1,due};s.orders.push(order);s.queues[0].push({family,order:order.id});}
 // Process downstream first so each lot advances at most one stage per day.
 let dayScrap=0, dayGood=0,dayProcessed=0, dayDowntime=0;
 for(let i=7;i>=0;i--){const m=s.machines[i];m.available++;if(m.down>0){m.down--;dayDowntime++;continue;}
 const staff=v.staffing/100,shift=v.shifts/2,ot=1+v.overtime/100;
 const cap=Math.max(0,Math.floor(m.capacity*staff*shift*ot*(1+v.automation*.005)*(1+v.training*.003)));
 const count=Math.min(cap,s.queues[i].length);let good=[];
 for(let j=0;j<count;j++){const lot=s.queues[i].shift();const risk=clamp(v.scrapTarget/100*(1.3-v.training*.02),.001,.15)/8;if(random(s)<risk){s.scrapped++;dayScrap++;}else good.push(lot);}
 m.processed+=count;m.run+=count>0?1:0;dayProcessed+=count;
 if(i===7){dayGood+=good.length;s.completed+=good.length;for(const lot of good)s.productOutput[lot.family]++;fulfill(s,good);}else s.queues[i+1].push(...good);
 const breakdownRisk=clamp(.065*(100/v.maintenance)*(1-v.training*.012),.008,.2);
 if(random(s)<breakdownRisk){m.down=1+Math.floor(random(s)*2);m.failures++;s.events.push(`Day ${s.day}: ${m.name} breakdown, repair ${m.down} day(s).`);}
 }
 // Monthly-scale synthetic cost model expressed in USD, with daily cash accounting.
 const materialCost=dayGood*115 + dayScrap*110; // Synthetic blended unit-cost proxy
 const operatingCost=1800*(v.staffing/100)*(v.shifts/2)+v.overtime*13+v.maintenance*6+v.training*40;
 const dayCost=materialCost+operatingCost;
 s.cost+=dayCost;s.cash-=dayCost;
 const newRevenue=s.revenue-(s.history.at(-1)?.revenue??0);s.cash+=newRevenue;
 for(const project of s.investments){if(!project.active&&s.day>=project.ready){project.active=true;v.automation+=project.gain;s.events.push(`Day ${s.day}: automation commissioned (+${project.gain}% capacity factor).`);}}
 const k=metrics(s);s.history.push({day:s.day,output:dayGood,scrap:dayScrap,processed:dayProcessed,downtime:dayDowntime,wip:k.wip,backlog:k.backlog,ebit:k.ebit,cash:s.cash,revenue:s.revenue,otd:k.otd});
 s.events.push(`Day ${s.day}: ${dayGood} finished lots, WIP ${k.wip}, backlog ${k.backlog}.`);
 if(s.events.length>300)s.events.splice(0,s.events.length-300);
 if(s.orders.length>2000)s.orders=s.orders.filter(o=>o.remaining>0);
 return s;
}
export function advance(s,days){for(let i=0;i<days;i++)advanceDay(s);return s;}
export function invest(s,amount=250000,gain=10,delay=45){if(!Number.isFinite(amount)||amount<=0||s.cash<amount)return false;s.cash-=amount;s.capex+=amount;s.investments.push({amount,gain,ready:s.day+delay,active:false});s.events.push(`Day ${s.day}: approved $${amount.toLocaleString()} CAPEX; commissioning in ${delay} days.`);return true;}
export function metrics(s){const wip=s.queues.reduce((a,q)=>a+q.length,0),backlog=s.orders.reduce((a,o)=>a+o.remaining,0),total=s.ontime+s.late;return {wip,backlog,ebit:s.revenue-s.cost,margin:s.revenue?100*(s.revenue-s.cost)/s.revenue:0,otd:total?100*s.ontime/total:100,availability:s.day?100*s.machines.reduce((a,m)=>a+m.available-m.failures,0)/(8*s.day):100,throughput:s.completed,orders:s.nextOrder-1,scrapRate:s.completed+s.scrapped?100*s.scrapped/(s.completed+s.scrapped):0};}
export const clone=s=>structuredClone(s);
