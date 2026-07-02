# SWP Calculator

A **Systematic Withdrawal Plan (SWP)** calculator, built with React + Vite and
deployable to **GitHub Pages**. Functionality is modeled on
[Groww's SWP calculator](https://groww.in/calculators/swp-calculator).

## Features

- Inputs (sliders + editable fields): total investment, monthly withdrawal,
  expected return rate (p.a.), and time period.
- Outputs: total investment, total withdrawal, and final corpus value.
- Donut chart of invested amount vs. final value.
- Year-by-year balance breakdown.
- Warns when the corpus depletes before the period ends.
- Responsive light/dark UI.

## How the calculation works

The corpus is compounded monthly and a fixed amount is withdrawn at the end of
each month:

```
balanceₙ = balanceₙ₋₁ × (1 + r) − withdrawal      where r = annualReturn / 12
```

The simulation stops if the balance reaches zero.

## Local development

```bash
npm install
npm run dev      # start dev server
npm run build    # production build into dist/
npm run preview  # preview the production build
```

## Deploying to GitHub Pages

This repo ships a workflow at `.github/workflows/deploy.yml` that builds the
site and publishes it to GitHub Pages on every push to `main`.

1. Create a GitHub repo and push this project:

   ```bash
   git init
   git add .
   git commit -m "SWP calculator"
   git branch -M main
   git remote add origin https://github.com/<user>/<repo>.git
   git push -u origin main
   ```

2. In the repo, go to **Settings → Pages** and set **Source** to
   **GitHub Actions**.

3. The workflow deploys automatically. Your site will be available at
   `https://<user>.github.io/<repo>/`.

> `vite.config.js` uses `base: './'` (relative paths), so the build works from
> any project subpath without extra configuration.
