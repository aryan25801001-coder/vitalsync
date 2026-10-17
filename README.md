<<<<<<< HEAD
# VitalSync

**A prototype exploring faster coordination for emergency patient transfers.**

VitalSync demonstrates a potential workflow for comparing receiving hospitals and sharing a transfer referral between sender and receiver views. The repository includes a Next.js web demo, a client-side hospital-ranking heuristic, an in-memory referral API, and separate early-stage Python ML experiments.

> [!IMPORTANT]
> **Prototype only — not for clinical use.** VitalSync is not a medical device or production healthcare service. It does not provide medical advice or replace qualified clinical judgment. Patient, hospital, capacity, outcome, and location values in this repository are sample data and are not verified or live. Do not enter real patient or health information, and do not use this project to make treatment, hospital-selection, or transport decisions.

## Project at a glance

| | |
| --- | --- |
| **Web app** | Next.js 14, React 18, TypeScript, Tailwind CSS |
| **Referral demo** | Next.js API route with process-local in-memory state |
| **Hospital discovery** | Client-side heuristic using specialty, distance, resource, and configured sample-score factors |
| **ML experiments** | Python and scikit-learn scripts using synthetic training data; separate from the web workflow |
| **Project status** | Educational/demo prototype; integrations and clinical validation are incomplete |

## Demo architecture

```mermaid
flowchart LR
    Browser[Browser] --> UI[Next.js demo UI]
    UI --> Samples[Sample patient and hospital data]
    UI --> Rank[Client-side hospital ranking]
    UI --> API[Next.js referral API]
    API --> Store[In-memory referral store]
    ML[Python ML experiments] -. separate; not wired into demo .- Browser
```

## What is implemented

- **Sender and receiver views:** role selection routes to a sender dashboard or receiver page. The role selector is a mock login, not authentication.
- **Sample emergency workflow:** view sample patient and hospital records, run hospital discovery, and create a referral.
- **Hospital ranking:** produces a ranked list with a score breakdown in [`src/lib/algorithms/findOptimalHospital.ts`](./src/lib/algorithms/findOptimalHospital.ts).
- **Referral API:** `GET` and `POST` at `/api/sync/referrals`, backed by an in-memory array initialized with sample referrals.
- **Receiver updates:** the demo polls the referral API. It does not use a Socket.IO connection.
- **Python experiments:** standalone ML-related scripts and model artifacts are present, but are not connected to the Next.js workflow.

## Important limitations

This section describes the current checkout, not a production roadmap or a promise of deployed functionality:

- Patient and hospital data are defined in `src/data/mockData.ts`; capacity and outcomes are not live or verified.
- The ranking algorithm uses straight-line Haversine distance and a fixed travel-time factor. It does not use road routes, traffic, or a live dispatch feed.
- Referral data is held in process memory, is capped at 20 entries, and resets when the server restarts. It is not durable or suitable for multiple server instances.
- The receiver update hook polls periodically; ambulance movement in the UI is simulated.
- The role selector does not authenticate users or enforce permissions.
- MongoDB schemas in `src/models/PatientRecord.ts` are not connected to the current referral route.
- The Python model experiments use synthetic data and have no documented clinical validation.
- `main.py` imports a `routers` package that is absent from this checkout. Consequently, the FastAPI service cannot currently be started from these files with the documented Uvicorn command.
- The project configuration permits Next.js builds to ignore ESLint and TypeScript errors. A successful build is not, by itself, evidence of type safety or production readiness.

## Run the web demo

### Requirements

- Node.js 18 or newer
- npm

### Install and start

From the repository root:

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To create and start a production build:

```bash
npm run build
npm start
```

The web demo does not require MongoDB or a Hugging Face token. The referral API uses in-memory sample data.

### Explore the workflow

1. Open the landing page and select **Get Started**.
2. Choose the sender role to open `/dashboard`, or the receiver role to open `/receiver`.
3. In the dashboard, select a sample patient and run hospital discovery.
4. Create a sample referral and view it in the receiver experience while the same Next.js server process is running.

The data and interactions are simulations. They do not represent a real patient, hospital, ambulance, or dispatch operation.

### Windows launcher

`run_vitalsync.bat` starts the Next.js development server and opens the local site. `start_all.bat` references `vitalsync` and `ml-service` directories that are not present in this checkout; use the manual web-demo commands above instead.

## Hospital-ranking method

The client-side `findOptimalHospital` function scores each hospital using:

1. Specialty matches against the case's requested or condition-based specialties.
2. Straight-line distance from the supplied coordinates.
3. Listed bed availability and ICU-bed availability when ICU care is requested.
4. A trauma-center bonus for trauma cases and a helipad bonus when requested.
5. The configured success-rate value in the sample data.

The implementation exposes individual score components with each result. Its input values, weights, travel-time estimate, and output have not been validated for clinical use.

## Referral API

The Next.js route at `/api/sync/referrals` currently supports:

| Method | Behavior |
| --- | --- |
| `GET` | Returns up to 10 referrals from the in-memory store. |
| `POST` | Adds a referral from a JSON request body; the store retains at most 20 entries. |

The store starts with the sample referrals in `src/data/mockData.ts`. It has no persistence, authentication, or authorization and must not receive sensitive information.

## Python experiments

The repository includes `recommend.py`, `classify.py`, `predict_load.py`, and `analyze_text.py`, plus dependencies in `requirements.txt`. Some scripts build models from synthetic data; text analysis has an optional Hugging Face API path and a keyword fallback.

These experiments are not called by the web app. The FastAPI entry point in `main.py` expects router modules under a `routers/` package, which is missing from this checkout. Python dependencies can be installed with:

```bash
python -m venv .venv
```

Activate the environment for your platform, then run:

```bash
python -m pip install -r requirements.txt
```

Restoring the missing router package or updating the imports is required before a Python API server can be run. Do not treat experimental model outputs as medical predictions.

## Repository layout

```text
src/
  app/
    api/sync/referrals/route.ts  In-memory referral API
    dashboard/page.tsx          Sender demo
    login/page.tsx              Mock role selection
    receiver/page.tsx           Receiver demo
  components/                   Dashboard and visualization components
  data/mockData.ts              Sample patient, hospital, and referral data
  hooks/useSocket.ts            Polling-based demo notifications
  lib/algorithms/
    findOptimalHospital.ts      Client-side hospital-ranking heuristic
  models/PatientRecord.ts       MongoDB schema definitions; not wired to API

main.py                         FastAPI entry point; routers package missing
recommend.py                    Experimental hospital-score model
classify.py                     Experimental patient-priority model
predict_load.py                 Experimental hospital-load model
analyze_text.py                 Experimental emergency-text analysis
models/                         Serialized model and scaler artifacts
requirements.txt                Python experiment dependencies
package.json                    Web app scripts and dependencies
```

## Development

- `npm run dev` — start the Next.js development server.
- `npm run build` — build the Next.js app.
- `npm run lint` — run the configured Next.js lint command.
- `package.json` does not currently define a test script.

## Next steps

Potential areas for future contributors:

- Add focused tests for hospital ranking, API validation, and referral lifecycle behavior.
- Define explicit API and data contracts, and replace demo fixtures with clearly labeled test fixtures.
- Add durable storage and real authentication/authorization before considering any real data.
- Restore the missing Python API routers and document a reproducible backend workflow.
- Evaluate model behavior on appropriate, consented, representative datasets before making performance claims.
- Review privacy, security, accessibility, reliability, and clinical safety with qualified domain experts.

## Contributing

Contributions that improve correctness, tests, accessibility, or documentation are welcome. Keep example data synthetic, never commit credentials or personal/health information, and include the behavior changed and validation performed in your pull request.
=======
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
>>>>>>> 04d88b8efaaeaef1e854a226e277518a630a9f1a
