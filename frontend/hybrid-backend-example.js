// Integrate into src/hybrid.js, replacing the current backend stub.
// Configure VITE_API_BASE_URL at GitHub Actions build time; never store an API key in Vite variables.
export async function askBackend(state, role, question) {
  const base = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
  if (!base) throw new Error('Backend URL not configured');
  const metrics = state.metrics || {}; // Adapt if simulation state exposes metrics through getMetrics(state).
  const response = await fetch(`${base}/api/ask`, {
    method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({role, question, state:{day:state.day,settings:state.settings,metrics}})
  });
  if (!response.ok) throw new Error(`Backend HTTP ${response.status}`);
  return await response.json(); // {mode:'llm',role,answer,changes}
}
