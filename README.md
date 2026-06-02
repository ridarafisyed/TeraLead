# TeraLead

TeraLead is a local-first MVP for dental patient operations. It combines patient intake, follow-up coordination, conversation history, and AI-assisted draft replies in a single workflow that is easy to run locally and credible enough for demos.

## Overview

TeraLead is built for a small clinic-style workflow:

- staff can register or log in
- patients are stored in a searchable board with follow-up context
- each patient has a dedicated workspace with message history
- the backend can ask an AI service to draft a reply
- seeded demo data makes the product usable immediately after setup

The system is designed to stay useful even when the optional AI layer is unavailable. If the AI service is down or not configured, the backend falls back to mock responses instead of breaking the chat flow.

## Demo Access

- App: `http://localhost:3000`
- API docs: `http://localhost:4000/docs`
- Demo email: `demo@teralead.app`
- Demo password: `DemoPass123!`

## Key Capabilities

- JWT-based registration and login
- patient CRUD with medical notes and date-of-birth tracking
- prioritized patient board with search and follow-up signals
- per-patient conversation history
- AI-assisted response drafting for patient communication
- seeded demo data for realistic first-run exploration
- optional FastAPI AI microservice with `mock`, `gemini`, `openai`, and `huggingface` providers

## Architecture

```mermaid
flowchart LR
  User[Clinic user in browser]

  subgraph Frontend[Frontend • Next.js]
    UI[Auth screens<br/>Patient board<br/>Patient workspace]
    Query[TanStack Query<br/>Client state]
  end

  subgraph Backend[Backend • Express + TypeScript]
    Auth[Auth + JWT]
    Api[Patients API<br/>Chat API<br/>OpenAPI docs]
    Orchestrator[AI orchestration]
  end

  subgraph Data[Data Layer]
    Prisma[Prisma Client]
    Postgres[(PostgreSQL)]
  end

  subgraph AI[AI Layer]
    AiService[FastAPI AI service]
    Providers[Gemini, OpenAI, or HuggingFace]
    Mock[Mock reply fallback]
  end

  User --> UI
  UI --> Query
  Query -->|REST + JWT| Auth
  Query -->|REST + JWT| Api
  Auth --> Prisma
  Api --> Prisma
  Prisma --> Postgres
  Api --> Orchestrator
  Orchestrator -->|HTTP| AiService
  Orchestrator -. fallback .-> Mock
  AiService --> Providers
  AiService -. fallback .-> Mock
```

## Repository Layout

```text
.
├── frontend/                 # Next.js application
│   └── src/
├── backend/                  # Express API, Prisma schema, seed data
│   ├── prisma/
│   └── src/
├── ai-service/               # Optional FastAPI AI service
│   └── app/
│       ├── api/              # HTTP routes
│       ├── core/             # config and app wiring
│       ├── providers/        # Gemini, OpenAI, HuggingFace, mock providers
│       ├── schemas/          # Pydantic models
│       └── services/         # prompt building and generation orchestration
├── scripts/                  # local setup and dev helpers
├── docker-compose.yml        # local multi-service runtime
├── render.yaml               # backend and AI service deployment config
└── README.md
```

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js App Router, TypeScript, Tailwind CSS, TanStack Query |
| Backend | Express, TypeScript, Prisma, Zod, JWT |
| Database | PostgreSQL |
| AI service | FastAPI, httpx, Transformers |
| Local orchestration | Docker Compose |

## Recommended Local Workflow

This is the fastest way to get a working demo with seeded data.

### Prerequisites

- Node.js `20+`
- npm
- Docker Desktop or another Docker runtime
- Python `3.12+` if you want to run `ai-service` locally

### 1. Install JavaScript dependencies

```bash
npm --prefix backend install
npm --prefix frontend install
```

### 2. Bootstrap local config and demo data

```bash
npm run setup
```

`npm run setup` does the following:

- creates `backend/.env` and `frontend/.env.local` if missing
- normalizes local URLs and ports for the default development setup
- starts PostgreSQL on `localhost:5433`
- generates the Prisma client
- applies the idempotent bootstrap SQL
- seeds one demo user and six demo patients with message history

### 3. Start the frontend and backend

```bash
npm run dev
```

This starts:

- frontend at `http://localhost:3000`
- backend at `http://localhost:4000`

### 4. Optionally start the AI service

`npm run dev` does not start `ai-service`. If you want live AI-service behavior, run it separately:

```bash
cd ai-service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

If you do not start `ai-service`, the backend still works and falls back to mock replies.

## Local URLs

| Service | URL | Purpose |
|---|---|---|
| Frontend | `http://localhost:3000` | main user interface |
| Backend | `http://localhost:4000` | REST API |
| Backend docs | `http://localhost:4000/docs` | Swagger UI |
| Backend OpenAPI | `http://localhost:4000/openapi.json` | raw OpenAPI document |
| PostgreSQL | `localhost:5433` | local Docker-exposed database port |
| AI service | `http://localhost:8000` | optional FastAPI provider |

## Alternative Workflows

### Run the full stack with Docker Compose

```bash
docker compose up --build
```

This starts:

- `postgres`
- `backend`
- `frontend`
- `ai-service`

Important notes:

- the backend container applies bootstrap SQL on startup
- `docker compose up --build` does not seed demo data by itself
- if you want seeded data, run `npm run setup` once before using the app or run `npm run seed` after PostgreSQL is available

### Manual service-by-service setup

If you prefer to run each service directly:

#### Backend

```bash
cp backend/.env.example backend/.env
npm --prefix backend install
npm --prefix backend run prisma:generate
docker compose up -d postgres
docker compose exec -T postgres psql -U postgres -d teralead < backend/prisma/bootstrap.sql
npm --prefix backend run prisma:seed
npm --prefix backend run dev
```

#### Frontend

```bash
cp frontend/.env.example frontend/.env.local
npm --prefix frontend install
npm --prefix frontend run dev
```

#### AI service

```bash
cd ai-service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## Scripts

### Root scripts

| Command | Purpose |
|---|---|
| `npm run setup` | prepare env files, start PostgreSQL, bootstrap schema, seed demo data |
| `npm run dev` | start backend and frontend together |
| `npm run db:up` | start PostgreSQL only |
| `npm run db:down` | stop PostgreSQL |
| `npm run seed` | reseed demo data through the backend package |

### Backend scripts

| Command | Purpose |
|---|---|
| `npm --prefix backend run dev` | run backend in watch mode |
| `npm --prefix backend run build` | compile backend TypeScript |
| `npm --prefix backend run lint` | type-check backend |
| `npm --prefix backend run prisma:generate` | generate Prisma client |
| `npm --prefix backend run prisma:deploy` | run Prisma deploy migrations |
| `npm --prefix backend run prisma:seed` | seed demo data |

### Frontend scripts

| Command | Purpose |
|---|---|
| `npm --prefix frontend run dev` | start Next.js dev server |
| `npm --prefix frontend run build` | production build |
| `npm --prefix frontend run start` | start built frontend |

## API Surface

### Auth

- `POST /auth/register`
- `POST /auth/login`

### Patients

- `GET /patients?page=1&limit=10&q=sarah`
- `POST /patients`
- `GET /patients/:id`
- `PUT /patients/:id`
- `DELETE /patients/:id`

### Chat

- `GET /patients/:id/messages?limit=50`
- `POST /chat`

### Health and docs

- `GET /health`
- `GET /docs`
- `GET /openapi.json`

All patient and chat routes require a bearer token.

## AI Service Modes

The FastAPI AI service supports four provider modes:

- `mock`: deterministic local stub for demos and fallback behavior
- `gemini`: sends REST requests to the Google Gemini API
- `openai`: sends chat-completion requests to an OpenAI-compatible endpoint
- `huggingface`: runs a local Transformers text-generation pipeline

Example configurations:

```env
# mock
AI_PROVIDER=mock
REQUEST_TIMEOUT=8
```

```env
# gemini
AI_PROVIDER=gemini
GEMINI_API_KEY=your-key
GEMINI_BASE_URL=https://generativelanguage.googleapis.com/v1beta
GEMINI_MODEL=gemini-2.5-flash
REQUEST_TIMEOUT=8
```

```env
# openai
AI_PROVIDER=openai
OPENAI_API_KEY=your-key
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4o-mini
REQUEST_TIMEOUT=8
```

```env
# huggingface
AI_PROVIDER=huggingface
HUGGINGFACE_MODEL=Wildstash/dental-ai-clinical-decision-support
REQUEST_TIMEOUT=8
```

The fallback chain works at two layers:

- the backend falls back to mock replies if `AI_SERVICE_URL` is missing or the HTTP call fails
- the AI service can also fall back to its internal mock provider if the selected upstream provider fails

## Environment Variables

### Backend

| Variable | Purpose |
|---|---|
| `NODE_ENV` | runtime mode |
| `PORT` | backend HTTP port |
| `DATABASE_URL` | Prisma database connection |
| `DIRECT_URL` | direct database access for Prisma tooling |
| `JWT_SECRET` | token signing secret |
| `JWT_EXPIRES_IN` | token lifetime |
| `FRONTEND_URL` | allowed browser origin for CORS |
| `AI_SERVICE_URL` | optional FastAPI AI service URL |
| `AI_TIMEOUT_MS` | timeout for AI HTTP calls |

### Frontend

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | backend base URL used by the web app |

### AI service

| Variable | Purpose |
|---|---|
| `AI_PROVIDER` | `mock`, `gemini`, `openai`, or `huggingface` |
| `GEMINI_API_KEY` | Google Gemini API key when using `gemini` |
| `GEMINI_BASE_URL` | Gemini API base URL |
| `GEMINI_MODEL` | model name for `gemini` mode |
| `OPENAI_API_KEY` | OpenAI credential when using `openai` |
| `OPENAI_BASE_URL` | OpenAI-compatible base URL |
| `OPENAI_MODEL` | model name for `openai` mode |
| `HUGGINGFACE_MODEL` | model identifier for `huggingface` mode |
| `REQUEST_TIMEOUT` | outbound provider timeout in seconds |

## Seed Data

The seed script creates a realistic demo dataset:

- one demo user
- six patients with varied notes and follow-up scenarios
- message history for each patient so the board and workspace are useful immediately

Demo credentials:

- Email: `demo@teralead.app`
- Password: `DemoPass123!`

## Deployment Notes

- `frontend/` is suitable for Vercel deployment
- `backend/` and `ai-service/` are configured for Docker-based deployment
- [render.yaml](render.yaml) contains Render service definitions for the backend and AI service
- set `NEXT_PUBLIC_API_BASE_URL` to the deployed backend URL
- set `FRONTEND_URL` on the backend to the deployed frontend origin

## Troubleshooting

- If `npm run setup` hangs, confirm Docker is running and PostgreSQL can bind to `localhost:5433`.
- If chat works but the AI reply looks fake, the system is likely using mock fallback because `ai-service` is unreachable or the selected upstream provider failed.
- If you use Docker Compose alone and the app looks empty, seed data has not been loaded yet. Run `npm run seed` or `npm run setup`.

## Limitations

- This is an MVP, not a production-ready HIPAA-compliant system.
- AI output is advisory only and must not be treated as diagnosis.
- Audit logging, secrets management, PHI controls, compliance workflows, and production observability would need significant hardening before real-world deployment.
