# Sumsub Intelligence

A data-backed growth workspace built for the **Sumsub — Marketing Automation Specialist** role.

- Live demo: https://sumsub-intelligence.vercel.app
- Job posting: https://careers.sumsub.com/jobs/8269151-marketing-automation-specialist-middle

> Unofficial portfolio by Leo Park. Not affiliated with Sumsub. Built from public data only; all figures are estimates collected on 2026-12-21.

## What's inside

| Section | Contents |
| --- | --- |
| Overview | Traffic and funnel snapshot, competitor benchmark, review themes, growth opportunities |
| Creator Scout | 48 YouTube creators scored for outreach fit (subscribers, average views, fit score) |
| Growth Research | 5 research tabs covering keyword demand, community mentions, competitor reviews and channels — 533 keywords, 150 community mentions, 25 partner/channel profiles |
| Plan | 90-day roadmap with phased tasks, owners and KPI checkpoints |

The live demo is read-only: every visitor gets a viewer session, with no sign-in and no access code. English is the default language; Korean is a toggle.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · SQLite (node:sqlite)

## Run locally

```bash
npm install
npm run dev     # http://127.0.0.1:6103
```
The database snapshot used by the demo lives in `seed/workspace.sqlite`.

## Notes on data and credentials

- No API keys or credentials live in this repository. Deployment-only settings are documented in `.env.example` and are set through the deployment platform's environment variables.
- Personal contact fields are stripped from viewer responses; the public demo shows aggregate/company data and public channel statistics only.
- Every metric is a public estimate (Vaneform traffic estimates, public review platforms, YouTube public stats) and is labelled as such in the UI.