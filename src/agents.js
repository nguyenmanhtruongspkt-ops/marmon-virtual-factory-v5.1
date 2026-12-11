import { metrics } from './simulation.js';
export function recommendations(s){const k=metrics(s),v=s.settings;const rec=[];
 const add=(role,title,reason,impact,change)=>rec.push({role,title,reason,impact,change});
 if(k.wip>35)add('COO','Reduce WIP pressure',`WIP is ${k.wip} lots; Cold Heading may constrain flow.`,'Trial: +5% staffing', {staffing:Math.min(120,v.staffing+5)});
 if(k.otd<97)add('Supply Chain','Recover delivery performance',`OTD ${k.otd.toFixed(1)}% vs 98% aspiration.`,'Trial: +10% overtime',{overtime:Math.min(30,v.overtime+10)});
 if(k.scrapRate>2)add('Quality Director','Strengthen quality capability',`Observed scrap ${k.scrapRate.toFixed(2)}%.`,'Trial: +2 training hours',{training:Math.min(12,v.training+2)});
 if(s.machines.some(m=>m.failures>=2))add('Maintenance','Reliability recovery','Repeated machine failures in the simulation.','Trial: +15% maintenance budget',{maintenance:Math.min(150,v.maintenance+15)});
 if(k.margin<10)add('CFO','Protect operating margin',`EBIT proxy margin ${k.margin.toFixed(1)}%.`,'Trial: review price +2%',{price:Math.min(115,v.price+2)});
 if(k.backlog>60)add('Sales','Review customer commitments',`Backlog ${k.backlog} lots. Confirm realistic lead times.`,'Trial: -5% new demand acceptance',{demand:Math.max(50,v.demand-5)});
 if(!rec.length)add('COO','Maintain controlled operation','No trigger thresholds exceeded.','Continue current settings',{});
 return rec;
}
