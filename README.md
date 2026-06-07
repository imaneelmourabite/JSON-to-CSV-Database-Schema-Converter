# JSON Converter — CSV & SQL

> Paste raw JSON → export as CSV or SQL `CREATE TABLE` instantly.

A developer utility with a **Vanilla JS frontend** and a **Node.js / Express backend API**.

![JSON Converter](https://img.shields.io/badge/version-1.0.0-brightgreen?style=flat-square)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-blue?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

---

## Features

- ✅ Paste any JSON array or single object
- 🔍 Auto type-inference — `INTEGER`, `FLOAT`, `BOOLEAN`, `TEXT`
- 📄 RFC-compliant CSV export with proper escaping
- 🗄️ SQL `CREATE TABLE` + `INSERT` statements with inferred types
- ⚡ Works in-browser (zero backend needed) OR via REST API
- 🌐 REST API with rate limiting and CORS support
- 📥 One-click copy & file download

---

## Project structure

```
json-converter/
├── frontend/
│   └── index.html          # Full single-page app (HTML/CSS/JS)
├── backend/
│   ├── src/
│   │   ├── server.js       # Express entry point
│   │   └── utils.js        # CSV / SQL conversion logic
│   ├── routes/
│   │   └── convert.js      # /api/convert/* route handlers
│   ├── package.json
│   └── .env.example
├── .gitignore
└── README.md
```

---

## Quick start

### Frontend only (no backend needed)

Just open `frontend/index.html` in your browser. The converter runs entirely in-browser — no server required. Use **Browser mode** in the toggle.

### Running the backend

```bash
cd backend
npm install
cp .env.example .env      # edit PORT and ALLOWED_ORIGIN if needed
npm run dev               # development (nodemon)
npm start                 # production
```

The API starts on `http://localhost:4000`.

Switch the frontend toggle to **API mode** to route conversions through the backend.

---

## API reference

Base URL: `http://localhost:4000`

### `GET /health`
Returns server status.

```json
{ "status": "ok", "timestamp": "2024-01-01T00:00:00.000Z" }
```

---

### `POST /api/convert/both`
Returns CSV + SQL together as JSON. Best for frontend use.

**Request body:**
```json
{
  "data": [
    { "id": 1, "name": "Alice", "active": true },
    { "id": 2, "name": "Bob",   "active": false }
  ],
  "tableName": "users"
}
```

**Response:**
```json
{
  "csv": "id,name,active\n1,Alice,true\n2,Bob,false",
  "sql": "CREATE TABLE \"users\" (\n  \"id\"  INTEGER,\n  \"name\"  TEXT,\n  \"active\"  BOOLEAN\n);\n\nINSERT INTO ...",
  "meta": {
    "rows": 2,
    "columns": 3,
    "keys": ["id", "name", "active"]
  }
}
```

---

### `POST /api/convert/csv`
Returns a raw `.csv` file (Content-Disposition: attachment).

```bash
curl -X POST http://localhost:4000/api/convert/csv \
  -H "Content-Type: application/json" \
  -d '{"data": [{"id":1,"name":"Alice"},{"id":2,"name":"Bob"}]}' \
  --output output.csv
```

---

### `POST /api/convert/sql`
Returns a raw `.sql` file.

```bash
curl -X POST http://localhost:4000/api/convert/sql \
  -H "Content-Type: application/json" \
  -d '{"data": [{"id":1,"name":"Alice"}], "tableName": "users"}' \
  --output output.sql
```

---

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `4000` | Port the API listens on |
| `ALLOWED_ORIGIN` | `*` | CORS allowed origin (e.g. `http://localhost:3000`) |

---

## Deploying to GitHub Pages (frontend)

The frontend is a single HTML file — deploy it with GitHub Pages:

1. Push your repo to GitHub
2. Go to **Settings → Pages**
3. Set source to `main` branch, `/frontend` folder
4. Your site will be live at `https://<your-username>.github.io/<repo-name>/`

---

## Deploying the backend

The backend is a standard Express app. Deploy to:

- **Railway** — connect your repo, set `backend/` as the root directory
- **Render** — set build command `npm install`, start command `node src/server.js`
- **Fly.io** — `fly launch` from the `backend/` folder

---

## License

MIT
