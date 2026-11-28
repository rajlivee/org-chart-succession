# Org Chart & Succession Planning

An interactive, frontend-only HR decision-support prototype built for GLA University Mini Project 1 (Batch 9, Section 3SD, Semester V). OrgFlow visualizes a fictional reporting hierarchy and helps compare potential successors using an explainable, client-side readiness score.

> This prototype uses fictional sample data. Readiness scores are for human review and are not promotion recommendations.

## Features

- Organization chart rendered from bundled employee JSON
- Drag-and-drop re-parenting with self-parenting and cycle validation
- Zoom, fit and reset controls for chart exploration
- Role selector and ranked potential successor list
- Readiness score breakdown calculated from experience, performance and tenure
- Adjustable criterion weights with live score recalculation
- Responsive dashboard layout

## Tech stack

- React 19 and Vite
- JavaScript and CSS3
- Local bundled JSON dataset
- Client-side hierarchy and readiness services

## Getting started

Requirements: Node.js (current LTS recommended) and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create and check the production build:

```bash
npm run build
npm run preview
```

The GitHub Pages deployment workflow publishes `main` to
https://rajlivee.github.io/org-chart-succession/ after Pages is enabled for the repository
with **Settings → Pages → Build and deployment → GitHub Actions**.

Run the configured linter with `npm run lint`.

## Project layout

```text
src/
  data/employees.json          Fictional employees and succession roles
  services/hierarchyService.js  Move validation and manager/child lookup
  services/readinessEngine.js   Readiness score normalization and bands
  App.jsx                       Dashboard, chart and succession panel
  App.css                       Component styles and responsive layout
  index.css                     Global styles and design tokens
```

## Readiness score

Each available criterion is normalized to a 0–100 score:

- Experience: `min(experienceYears / 15, 1) × 100`
- Performance: `performanceScore / 5 × 100` (sample scale: 1–5)
- Tenure: `min(tenureYears / 8, 1) × 100`

Default weights are experience 40%, performance 40% and tenure 20%. The weighted score is rounded to a whole-number percentage. If a criterion is missing, the score is calculated from available criteria with their weights rebalanced. Readiness bands are `Ready now` (85+), `Ready soon` (70–84) and `Developing` (below 70). These are illustrative prototype settings and should be confirmed with the project mentor before being treated as business policy.

## Sample data

All records in `src/data/employees.json` are fictional. Employees have stable IDs, and `managerId` references the employee's manager. A `null` manager identifies the top-level employee. The current prototype runs entirely in the browser; it has no backend, database, authentication or persistent storage.

## Branch workflow

- `main`: stable, submission-ready version
- `develop`: integration branch for ongoing work
- `feature/<short-description>`: individual feature work branched from `develop`
- `fix/<short-description>`: bug fixes branched from `develop`
- `docs/<short-description>`: documentation-only changes branched from `develop`

Merge completed work into `develop` after review and validation. Promote a tested release from `develop` to `main`. Feature, fix and docs branches are temporary and can be deleted after merge.

## Team

| Member | Project responsibility |
| --- | --- |
| Rahul Lohiya | Frontend development and org-chart UI |
| Raj Aryan | Client-side rules engine and data modeling |
| Raj Gupta | Research, presentation and coordination |
| Rishabh Yadav | Testing and documentation |
| Rohit Sharma | UI/UX design and animation |

## Current scope and future work

The current build uses static bundled data and session-only chart edits. Backend/database integration, authentication, report export, AI-assisted suggestions, localization and expanded accessibility are future-scope items.
