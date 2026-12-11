import './style.css';
import {createFactory,advance,metrics,invest,clone,STAGES,FAMILIES} from './simulation.js';
import {recommendations} from './agents.js';
import {createScene} from './scene.js';
const el=id=>document.getElementById(id),money=n=>'$'+Math.round(n).toLocaleString('en-US');
let s=createFactory(),checkpoint=null,scenarioA=null,selected=-1;
const scene=createScene(el('three'),i=>{selected=i;render();});
const settings=[['demand','Market demand %',50,150,5],['staffing','Workforce allocation %',60,120,5],['shifts','Shifts per day',1,3,1],['overtime','Overtime %',0,30,5],['maintenance','Maintenance budget %',50,150,5],['training','Training hours / month',0,12,1],['scrapTarget','Target scrap %',.5,5,.5],['price','Selling price index %',85,115,1]];
function controls(){el('controls').innerHTML=settings.map(([key,label,min,max,step])=>`<div class="control"><label for="c_${key}">${label}<b id="v_${key}">${s.settings[key]}</b></label><input id="c_${key}" type="range" min="${min}" max="${max}" step="${step}" value="${s.settings[key]}"></div>`).join('');settings.forEach(([key])=>el('c_'+key).addEventListener('input',e=>{s.settings[key]=Number(e.target.value);el('v_'+key).textContent=e.target.value;}));}
function row(a,b){return `<div class="row"><span>${a}</span><b>${b}</b></div>`;}
function drawTrend(){const c=el('trend'),ctx=c.getContext('2d'),w=c.width,h=c.height;ctx.clearRect(0,0,w,h);ctx.fillStyle='#0c2032';ctx.fillRect(0,0,w,h);const data=s.history.slice(-60);if(!data.length)return;const max=Math.max(10,...data.map(d=>Math.max(d.output,d.wip)));for(const [key,color] of [['output','#48d2c6'],['wip','#e6ac50']]){ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=3;data.forEach((d,i)=>{const x=30+i/Math.max(1,data.length-1)*(w-60),y=h-22-d[key]/max*(h-48);i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();}ctx.font='14px Segoe UI';ctx.fillStyle='#48d2c6';ctx.fillText('Output',35,22);ctx.fillStyle='#e6ac50';ctx.fillText('WIP',110,22);}
function render(){const k=metrics(s);el('day').textContent=`Day ${s.day}`;
 const cards=[['Completed lots',s.completed],['WIP',k.wip],['Backlog',k.backlog],['OTD',k.otd.toFixed(1)+'%'],['Scrap rate',k.scrapRate.toFixed(2)+'%'],['EBIT proxy',money(k.ebit)],['Cash balance',money(s.cash)],['CAPEX spent',money(s.capex)]];
 el('kpis').innerHTML=cards.map(([a,b])=>`<div class="kpi"><small>${a}</small><strong>${b}</strong></div>`).join('');
 el('flow').innerHTML=STAGES.map((name,i)=>{const q=s.queues[i].length,m=s.machines[i];return row(name,`${q} WIP · ${m.down?'DOWN':'READY'}`)+`<div class="bar"><i style="width:${Math.min(100,q/70*100)}%;background:${m.down?'#e75d66':q>35?'#e6ac50':'#4acac4'}"></i></div>`;}).join('');
 el('products').innerHTML=FAMILIES.map((f,i)=>row(f.name,s.productOutput[i]+' lots')).join('');
 el('selected').innerHTML=selected<0?'Click a production zone in the 3D factory.':`<b>${STAGES[selected]}</b><br>Status: ${s.machines[selected].down?'DOWN':'READY'}<br>WIP: ${s.queues[selected].length}<br>Processed: ${s.machines[selected].processed}<br>Failures: ${s.machines[selected].failures}`;
 el('finance').innerHTML=[['Revenue',money(s.revenue)],['Operating costs',money(s.cost)],['EBIT proxy',money(k.ebit)],['EBIT margin',k.margin.toFixed(1)+'%'],['Cash',money(s.cash)]].map(([a,b])=>row(a,b)).join('');
 el('projects').textContent=s.investments.length?s.investments.map(p=>`CAPEX ${money(p.amount)}: ${p.active?'commissioned':'ready on day '+p.ready}`).join(' · '):'No active investment projects.';
 const rec=recommendations(s);el('agents').innerHTML=rec.map((r,i)=>`<div class="agent"><strong>${r.role}</strong><p><b>${r.title}</b><br>${r.reason}<br><small>${r.impact}</small></p><button type="button" data-agent="${i}">Approve trial</button></div>`).join('');el('agents').querySelectorAll('[data-agent]').forEach(b=>b.addEventListener('click',()=>{const r=rec[Number(b.dataset.agent)];Object.assign(s.settings,r.change);s.events.push(`Day ${s.day}: Director approved ${r.role} proposal: ${r.title}.`);controls();render();}));
 el('events').innerHTML=s.events.slice(-12).reverse().map(e=>`<div>${e}</div>`).join('');scene.update(s);drawTrend();}
function run(n){advance(s,n);render();el('notice').textContent=`Advanced ${n} simulated day(s).`;}function bind(id,fn){el(id).addEventListener('click',fn);}
bind('run1',()=>run(1));bind('run7',()=>run(7));bind('run30',()=>run(30));
bind('checkpoint',()=>{checkpoint=clone(s);el('notice').textContent=`Checkpoint saved at day ${s.day}.`;});
bind('restore',()=>{if(!checkpoint){el('notice').textContent='Save a checkpoint first.';return;}s=clone(checkpoint);controls();render();el('notice').textContent='Checkpoint restored.';});
bind('reset',()=>{s=createFactory();checkpoint=null;scenarioA=null;selected=-1;controls();render();el('notice').textContent='Simulation reset.';});
bind('invest',()=>{el('notice').textContent=invest(s)?'CAPEX approved; capacity gain begins after commissioning.':'Insufficient cash for CAPEX.';render();});
bind('saveA',()=>{scenarioA={day:s.day,metrics:metrics(s),state:clone(s)};el('comparison').textContent=`Scenario A saved at day ${s.day}.`;});
bind('compare',()=>{if(!scenarioA){el('comparison').textContent='Save Scenario A first.';return;}if(s.day!==scenarioA.day){el('comparison').textContent=`Different horizons: A day ${scenarioA.day}, B day ${s.day}. Restore and run to the same day before comparing.`;return;}const a=scenarioA.metrics,b=metrics(s);el('comparison').innerHTML=`<b>Same horizon: day ${s.day}</b><br>EBIT: ${money(a.ebit)} → ${money(b.ebit)}<br>OTD: ${a.otd.toFixed(1)}% → ${b.otd.toFixed(1)}%<br>WIP: ${a.wip} → ${b.wip}<br>Backlog: ${a.backlog} → ${b.backlog}<br><small>For controlled A/B, start from the same checkpoint and seed.</small>`;});
bind('export',()=>{const blob=new Blob([JSON.stringify({version:'5.1',synthetic:true,state:s},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='marmon-v5.1-scenario.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
bind('iso',()=>scene.view('iso'));bind('top',()=>scene.view('top'));bind('front',()=>scene.view('front'));bind('walls',()=>scene.toggleWalls());bind('motion',()=>{const on=scene.toggleMotion();el('motion').textContent=on?'Pause motion':'Resume motion';});
controls();render();
