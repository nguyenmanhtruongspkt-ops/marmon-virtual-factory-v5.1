[README.md](https://github.com/user-attachments/files/36301028/README.md)
# Marmon V5.2 Node.js backend deployment kit

This is an ADD-ON to the existing GitHub repository, not a replacement for its frontend.

## 1. Commit code
Copy `backend/` to the root of `nguyenmanhtruongspkt-ops/marmon-virtual-factory-v5.1` on a feature branch. Do not commit a real `.env` or API key. `frontend/hybrid-backend-example.js` is an integration example, not a drop-in replacement for all of `src/hybrid.js`.

## 2. Deploy Render web service
At https://dashboard.render.com select New > Web Service, connect the GitHub repository, branch `main` after merge, Root Directory `backend`, Runtime Node, Build Command `npm install`, Start Command `npm start`, Health Check Path `/health`.
Set environment variables in Render Dashboard:
- OPENAI_API_KEY: real secret, only on Render
- OPENAI_MODEL: model available to your account (example `gpt-5.5`)
- ALLOWED_ORIGIN: exact GitHub Pages ORIGIN, e.g. `https://username.github.io` (NO path, NO trailing slash)
- DAILY_REQUEST_LIMIT: 100 (adjust budget)
- NODE_VERSION: 22

After deployment, visit `https://YOUR-SERVICE.onrender.com/health` and check status ok + llmConfigured true. This does not test actual LLM API access.

## 3. Wire frontend
Your current V5.2 compiled artifact contains a `Backend not configured` stub. In the SOURCE `src/hybrid.js`, replace the stub with the fetch approach in `frontend/hybrid-backend-example.js`, preserving the export name/signature expected by `src/main.js`.
Set `VITE_API_BASE_URL` to your actual Render URL during GitHub Actions Vite BUILD (e.g. via GitHub Actions repository variable and `env: VITE_API_BASE_URL: ${{ vars.VITE_API_BASE_URL }}` on the build step). This URL is public; NEVER put OPENAI_API_KEY into GitHub Pages or any `VITE_` variable.
Commit via PR, merge to main, let GitHub Pages redeploy.

## 4. Verify
Open GitHub Pages. Select COO and ask a question. If mode displays LLM, backend connection succeeded; if fallback, inspect browser DevTools Network /api/ask and Render logs. Test Preview 30 days, then Approve. Approval should change only simulation settings, not automatically spend money.

## Security / limitations
This starter is for personal demo only, not a public multi-user paid service. Origin restriction is NOT authentication; callers can forge Origin. Add server-side authentication, stronger rate limiting (Redis), persistent budget tracking, logging controls, and monitoring before public production use. Never put real Marmon/Bosch information into an external LLM without authorization. Local counters reset on restart. All factory metrics are synthetic.
