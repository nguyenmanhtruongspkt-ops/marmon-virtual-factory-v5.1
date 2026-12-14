import {recommendations} from './agents.js';
import {clone,advance,metrics} from './simulation.js';
export const LIMITS={demand:[50,150],staffing:[60,120],shifts:[1,3],overtime:[0,30],maintenance:[50,150],training:[0,12],scrapTarget:[.5,5],price:[85,115]};
export function sanitizeChanges(changes){const out={};if(!changes||typeof changes!=='object')return out;for(const [k,v] of Object.entries(changes)){if(!(k in LIMITS)||typeof v!=='number'||!Number.isFinite(v))continue;const [lo,hi]=LIMITS[k];out[k]=Math.max(lo,Math.min(hi,k==='shifts'?Math.round(v):v));}return out;}
export function fallback(state,role,question){const options=recommendations(state);const item=options.find(x=>x.role.toLowerCase().includes(role.toLowerCase().split(' ')[0]))||options[0];const change=sanitizeChanges(item.change);return {mode:'rule-based',role,answer:`${item.title}. ${item.reason} ${item.impact}. This is a rule-triggered suggestion, not an LLM analysis.`,changes:change};}
export function preview(state,changes,days=30){const baseline=clone(state),trial=clone(state);Object.assign(trial.settings,sanitizeChanges(changes));advance(baseline,days);advance(trial,days);return {baseline:metrics(baseline),trial:metrics(trial),days};}
export function context(state){const m=metrics(state);return {day:state.day,metrics:{wip:m.wip,backlog:m.backlog,otd:m.otd,scrapRate:m.scrapRate,ebit:m.ebit,margin:m.margin,throughput:m.throughput},settings:{...state.settings},machines:state.machines.map((x,i)=>({name:x.name,down:x.down,failures:x.failures,queue:state.queues[i].length})),synthetic:true};}
export async function askBackend(
  state,
  role,
  question,
  apiUrl
) {
  const baseUrl =
    apiUrl ||
    import.meta.env.VITE_API_BASE_URL;

  if (!baseUrl) {
    throw new Error("Backend not configured");
  }

  const controller = new AbortController();

  const timer = setTimeout(
    () => controller.abort(),
    18000
  );

  try {
    const response = await fetch(
      baseUrl.replace(/\/$/, "") + "/api/ask",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          role,
          question,
          state: context(state)
        }),

        signal: controller.signal
      }
    );

    if (!response.ok) {
      throw new Error(
        `Backend returned ${response.status}`
      );
    }

    const data = await response.json();

    if (typeof data.answer !== "string") {
      throw new Error(
        "Invalid backend response"
      );
    }

    return {
      mode: "llm",
      role,
      answer: data.answer.slice(0, 4000),
      changes: sanitizeChanges(data.changes)
    };

  } finally {
    clearTimeout(timer);
  }
}
