[README.md](https://github.com/user-attachments/files/36202102/README.md)
# Marmon Virtual Factory V5.0

A **synthetic** Three.js factory strategy simulator inspired by the publicly announced Marmon Fastener Vietnam site. **Not an official Marmon application.** No actual production, employee or financial data.

## Local development

Requires Node.js 22+.

```bash
npm install
npm run dev
```

## GitHub deployment

1. Create a GitHub repository named `marmon-virtual-factory-v5` (private is recommended for source review; check GitHub Pages plan and visibility before publishing).
2. Upload the contents of this project to the repository's `main` branch, or run:

```bash
git init
git add .
git commit -m "Initial V5 factory simulator"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/marmon-virtual-factory-v5.git
git push -u origin main
```

3. In **Settings > Pages > Build and deployment**, select **GitHub Actions**.
4. The included `.github/workflows/deploy.yml` builds with Vite and deploys `dist/` automatically after pushes to `main`.

### Important

- GitHub Pages hosts a static frontend. There is **no real autonomous AI backend** here; the management brief is rule-based.
- The simulator runs in browser memory. Export JSON to preserve scenarios. For persistent multi-user state or secure AI services, add a backend later.
- Never commit Marmon confidential data, credentials or API keys. GitHub Pages may be publicly accessible depending on account/plan.
- The layout and financial coefficients are synthetic, not a calibrated digital twin.

## Structure

- `src/main.js`: Three.js scene and UI.
- `src/simulation.js`: production planning, staffing, due-date and cost model.
- `src/style.css`: UI.
- `.github/workflows/deploy.yml`: CI/CD.

## Source reference

Savills Vietnam, 2025-10-06: Marmon Fastener leased 6,089.88 m² at BW Nhon Trach 1, Dong Nai, for North American fastening markets. https://industrial.savills.com.vn/american-marmon-fastener-company-opens-a-facility-in-viet-nam-strengthening-u-s-investment-presence/
