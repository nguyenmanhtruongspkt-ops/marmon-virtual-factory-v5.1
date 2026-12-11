[README.md](https://github.com/user-attachments/files/36202728/README.md)
# Marmon Vietnam Virtual Factory V5.1

Independent **synthetic** plant-director simulator. It is **not** an official Marmon application. No actual Marmon production, staffing, machine layout, orders, or financial data is included.

## What's new in 5.1

- Three.js interactive factory with equipment selection, orbit camera, visual WIP and breakdown states.
- Modular, seeded simulation with lot queues through eight stages, stochastic failures, scrap, order due dates, and synthetic financial/cash proxy.
- KPI-driven strategy controls, investment commissioning delay, checkpoints, and A/B comparisons.
- Rule-based management council with explicit director approval. **Not LLM agents.**
- Unit tests and GitHub Pages workflow (`npm ci` → `npm test` → `npm run build` → deploy).

## Install and test

Requires Node.js 22+.

```bash
npm ci
npm test
npm run dev
```

For production: `npm run build` creates `dist/`. Vite uses `base: './'` so the site works under GitHub Pages project paths.

## Upgrade the existing GitHub repository

1. Download the V5.1 ZIP and unzip it.
2. Copy its **contents** to the root of the existing repository, replacing `index.html`, `package.json`, `vite.config.js`, `.github/workflows/deploy.yml` and `src/` as appropriate.
3. Include `package-lock.json`, `tests/`, `.gitignore`, and this README.
4. **Do not upload** `node_modules/` or `dist/`. Commit to `main`.
5. GitHub **Settings → Pages → Build and deployment → Source: GitHub Actions**.
6. Check **Actions → Test Build Deploy V5.1**. Both build and deploy jobs must pass.

**Important:** Uploading via GitHub's web UI does not automatically delete obsolete files. Remove old root-level `main.js`, `simulation.js`, `style.css` if they remain, and avoid duplicate workflows that deploy simultaneously. A local Git commit is safer for full directory replacement.

## Model boundaries

- Each 'lot' is a conceptual unit, not an actual factory batch size.
- Stages advance at most one step per simulated day, and machines use synthetic capacity and stochastic breakdown probabilities.
- Dashboard EBIT is a **simplified proxy**, not GAAP/IFRS accounting. No working capital, depreciation, tax, receivables, or actual customer data.
- OTD is based on delivered lots against their simulated due dates; it excludes still-open late orders.
- 'Target scrap' influences a probabilistic process but is not a guarantee.
- Checkpoints and Scenario A are in browser memory only; Export JSON downloads the current state, but import is not implemented.
- Animated conveyors are visual only and do not represent exact simulated material position.
- Comparing strategies is meaningful only with the same starting checkpoint, seed and simulated horizon.

## Security

GitHub Pages is public by default for typical personal repositories. Do not commit confidential Marmon or Bosch information, personal data, credentials or API keys. A real LLM multi-agent backend would require a separately secured service, authentication, budget controls and secret management, not client-side API keys.
