# bildyapp-api

REST API for BildyApp: users (JWT auth, company, invites), clients, projects, and delivery notes with PDF output. Socket.IO is wired for in-app notifications; Swagger UI lives at `/api-docs`. Tests use an in-memory MongoDB via `mongodb-memory-server`.

## What you need

- Node 20+ (anything recent should work)
- A MongoDB URI (`mongodb://` local or Atlas)

## Setup

Copy env template and fill in real values:

```bash
cp .env.example .env
```

At minimum set `MONGO_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET`. Gmail fields are only needed if you want outbound mail (verification, test email). `SLACK_WEBHOOK_URL` is optional; leave it empty locally if you do not want 5xx alerts.

Install deps:

```bash
npm install
```

## Run locally

Development (reload on save):

```bash
npm run dev
```

Production-style: compile then run the emitted JS:

```bash
npm run build
npm start
```

Default port is `3000` unless you override `PORT` in `.env`.

## Tests

```bash
npm test
npm run test:coverage
```

## API docs

With the server running, open `http://localhost:3000/api-docs` (or whatever host/port you use). There is also `BildyApp.postman_collection.json` in this folder if you prefer Postman.

## Project layout

Source is TypeScript under `src/`; `npm run build` writes to `dist/`. Uploads and generated PDFs go under `uploads/` (created at runtime as needed).
