# Boolean Backend Server

A minimal Express + SQLite backend that stores a single boolean and exposes two APIs:

- POST `/api/flag` – body `{ "value": true|false }` to set the boolean
- GET `/api/flag` – returns `khales laabed` if true, otherwise an empty string

## Run locally

### Prerequisites

- Node.js 18+ and npm

### Install and start (dev)

```bash
npm install
npm run dev
```

Server runs on http://localhost:3000.

### Build and start (prod)

```bash
npm run build
npm start
```

## Docker

Build and run with Docker:

```bash
docker build -t boolean-backend .
docker run -p 3000:3000 --name boolean-backend boolean-backend
```

## API Examples

- Set to true:

```bash
curl -X POST http://localhost:3000/api/flag -H "Content-Type: application/json" -d '{"value": true}'
```

- Read:

```bash
curl http://localhost:3000/api/flag
```

## Deploy on Render

You can deploy using the included `render.yaml` which provisions a Node Web Service. The app uses MongoDB Atlas via `DATABASE_URL` for persistent data storage.

### Steps

- Push this project to GitHub.
- In Render, click New → Blueprint and point to your repo. Render will read `render.yaml`.
- Alternatively, create a new Web Service manually:
  - Environment: Node
  - Build Command: `npm install && npm run build`
  - Start Command: `npm start`
  - Set env vars:
    - `PORT=3000`
    - `DATABASE_URL` (your MongoDB Atlas connection string)
- Deploy. The service will be available at your Render URL.

Note: Use your MongoDB Atlas connection string from the cluster's "Connect" menu for `DATABASE_URL`.
