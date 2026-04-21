
# Verified Student Portfolio System

A complete beginner-friendly full-stack web app built **without any frontend framework**:

- **Frontend**: HTML5 + CSS3 (Flexbox/Grid) + Vanilla JS (compiled from TypeScript)
- **Backend**: Node.js + Express.js + MongoDB (Mongoose)
- **Auth**: JWT + role-based access (**student**, **faculty**, **employer**)

## Folder structure

```
project/
  public/
    html/
    css/
    ts/        # TypeScript source (browser)
    js/        # compiled JS output (browser)
    uploads/   # created automatically at runtime
  server/
    config/
    controllers/
    middleware/
    models/
    routes/
    types/
  package.json
  tsconfig.server.json
```

## Core API (required)

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/projects`
- `POST /api/projects`
- `PUT /api/projects/verify/:id`

Extra APIs are included for dashboards:

- Student: `GET /api/projects/mine`, `GET /api/certifications/mine`, `GET /api/skills/mine`
- Faculty: `GET /api/projects/pending`, `GET /api/certifications/pending`, `GET /api/skills/pending`
- Employer: `GET /api/employer/students`, `GET /api/employer/students/:id`

## Setup (Windows)

### 1) Install dependencies

From `project/`:

```bash
npm install
```

### 2) Start MongoDB

Use **MongoDB Compass** or the MongoDB service. Default connection used:

- `mongodb://127.0.0.1:27017/verified_portfolio`

### 3) Configure environment

Copy the example file:

- Copy `.env.example` → `.env`
- Change `JWT_SECRET`

### 4) Build TypeScript (server + client)

```bash
npm run build
```

### 5) Run the server

Production (runs compiled JS):

```bash
npm start
```

Development (auto-reloads server TS):

```bash
npm run dev
```

## Open the frontend

The Express server serves the frontend from `public/`.

- Open: `http://localhost:5000/html/index.html`

## Git + GitHub (recommended)

Your global repo root may currently be detected outside this folder. To keep this project clean, run git inside `project/`:

```bash
cd project
git init
git add .
git commit -m "Initial verified portfolio system"
```

## How to test the full flow

Create **three accounts** from the Register page:

- **student**: submits projects/certs/skills
- **faculty**: approves/rejects pending submissions
- **employer**: browses verified student profiles + searches

## Debugging tips (browser dev tools)

- **Network tab**: inspect requests to `/api/*` and see JWT headers
- **Console**: view TypeScript-compiled JS runtime errors
- **Application/Storage**: see `localStorage` key `vsps_auth` storing token + user


