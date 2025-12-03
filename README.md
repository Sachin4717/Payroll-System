# Payroll System (Salary & Expense MVP)

## Tech Stack
- **FastAPI**: High-performance Python API framework with automatic docs.
- **Redis**: Key-value store used as a simple JSON-backed DB for the MVP.
- **React + Vite + Tailwind**: Fast frontend dev experience and responsive UI.
- **Docker Compose**: Convenience to run Redis + backend + frontend together.

## Project Structure
```
payroll system/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── package.json
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       └── pages/
│           ├── Login.jsx
│           └── Dashboard.jsx
├── docker-compose.yml
└── README.md
```

## How to run (local, non-Docker)

### Backend
Open PowerShell in `d:/Projects/Payroll System/backend`:

```powershell
python -m venv .venv; .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Make sure Redis is running on `localhost:6379`. For quick testing you can run Redis with Docker:

```powershell
docker run -p 6379:6379 redis:alpine
```

### Frontend
Open PowerShell in `d:/Projects/Payroll System/frontend`:

```powershell
npm install
npm run dev
```

The frontend will run (Vite) typically on `http://localhost:5173`.

### Demo credentials
- Email: `hire-me@anshumat.org`
- Password: `HireMe@2025!`

## How to run everything with Docker Compose
From `d:/Projects/Payroll System` run:

```powershell
docker-compose up --build
```

This will start Redis, the backend on port `8000`, and the frontend dev server on `5173`.

## Notes & MVP tradeoffs
- Redis is used as a simple JSON store using keys like `user:email`, `salary:id`, `expense:id` and lists `user_salaries:email`, `user_expenses:email` for indexing.
- Scanning keys (`r.keys`) is used in admin endpoints — acceptable for small demos but not production scale.
- Secrets are hardcoded for MVP; move them to environment variables or a secrets manager in production.

## Next steps (optional)
- Add tests, input validation, and pagination for listings.
- Add file persistence or migrate to a document DB for production.
- Harden auth (refresh tokens, scopes) and CORS restrictions.

