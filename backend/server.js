import http from 'node:http';
const PORT = Number(process.env.PORT || 3000);
const ORIGIN = process.env.ALLOWED_ORIGIN || '';
const API_KEY = process.env.OPENAI_API_KEY || '';
const MODEL = process.env.OPENAI_MODEL || 'gpt-5.5';
const LIMIT = Math.max(1, Number(process.env.DAILY_REQUEST_LIMIT || 100));
const MAX_BODY = 20000;
let day = new Date().toISOString().slice(0,10), total = 0;
const clients = new Map();
const roles = ['COO','CFO','Engineering Director','Quality Director','Maintenance Manager','Supply Chain Director','HR Director','Sales Director'];
const ranges = {demand:[50,150],staffing:[60,120],shifts:[1,3],overtime:[0,30],maintenance:[50,150],training:[0,12],scrapTarget:[0.5,5],price:[85,115]};
const send = (res,code,data) => {res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));};
function changesOf(value) { const result = {}; if(!value || typeof value !== 'object') return result; for(const [k,v] of Object.entries(value)){ if(!(k in ranges) || typeof v !== 'number' || !Number.isFinite(v)) continue; const [lo,hi] = ranges[k]; result[k] = k === 'shifts' ? Math.round(Math.max(lo,Math.min(hi,v))) : Math.max(lo,Math.min(hi,v)); } return result; }
function extractJSON(s) {try{return JSON.parse(s);}catch{} const match=s.match(/\{[\s\S]*\}/);if(match) try{return JSON.parse(match[0]);}catch{} return null;}
const server = http.createServer(async(req,res)=>{
  const origin = req.headers.origin;
  if(ORIGIN && origin === ORIGIN){res.setHeader('Access-Control-Allow-Origin',ORIGIN);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS, GET');res.setHeader('Access-Control-Allow-Headers','Content-Type');}
  if(req.method === 'OPTIONS') return send(res, origin === ORIGIN ? 204 : 403,{});
  if(req.url === '/health' && req.method === 'GET') return send(res,200,{status:'ok',llmConfigured:!!API_KEY});
  if(req.url !== '/api/ask' || req.method !== 'POST') return send(res,404,{error:'Not found'});
  if(!ORIGIN || origin !== ORIGIN) return send(res,403,{error:'Origin not allowed'});
  if(!API_KEY) return send(res,503,{error:'LLM not configured'});
  const now = new Date().toISOString().slice(0,10);if(now!==day){day=now;total=0;clients.clear();}
  const ip=(req.socket.remoteAddress||'unknown');const hits=clients.get(ip)||{count:0,reset:Date.now()+60000};if(Date.now()>hits.reset){hits.count=0;hits.reset=Date.now()+60000;}if(++hits.count>5 || total>=LIMIT) return send(res,429,{error:'Usage limit reached'});clients.set(ip,hits);total++;
  let raw='';try{for await(const chunk of req){raw+=chunk;if(raw.length>MAX_BODY) return send(res,413,{error:'Request too large'});}}catch{return send(res,400,{error:'Invalid body'});}
  let body;try{body=JSON.parse(raw);}catch{return send(res,400,{error:'Invalid JSON'});}
  const role=String(body.role||'COO');const question=String(body.question||'').trim();
  if(!roles.includes(role)||!question||question.length>1200) return send(res,400,{error:'Invalid role or question'});
  const state=body.state||{};const safeState={day:Number(state.day)||0,settings:changesOf(state.settings),metrics:state.metrics && typeof state.metrics==='object' ? Object.fromEntries(Object.entries(state.metrics).filter(([k,v])=>['wip','backlog','ebit','margin','otd','scrapRate','throughput'].includes(k)&&typeof v==='number'&&Number.isFinite(v))) : {}};
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),20000);
  try{
    const response=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{'Authorization':`Bearer ${API_KEY}`,'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({model:MODEL,max_output_tokens:600,instructions:`You are the ${role} of a fictional Vietnam fastener factory. Data is synthetic. Never claim real Marmon figures. Do not invent metrics. Analyze only provided snapshot. Return ONLY JSON: {"answer":"concise Vietnamese recommendation with risks and assumptions", "changes": {}}. Changes may use only demand,staffing,shifts,overtime,maintenance,training,scrapTarget,price with numeric values. Do not promise results or execute decisions.`,input:JSON.stringify({question,state:safeState})})});
    if(!response.ok) return send(res,502,{error:'LLM provider unavailable',status:response.status});
    const result=await response.json();const text=(result.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('\n')||result.output_text||'';
    const parsed=extractJSON(text);if(!parsed || typeof parsed.answer!=='string') return send(res,502,{error:'Unexpected model response'});
    return send(res,200,{mode:'llm',role,answer:parsed.answer.slice(0,4000),changes:changesOf(parsed.changes)});
  }catch(e){return send(res,502,{error:e.name==='AbortError'?'LLM request timed out':'LLM service error'});}finally{clearTimeout(timer);}
});
server.listen(PORT,'0.0.0.0',()=>console.log(`Marmon AI backend listening on ${PORT}`));
