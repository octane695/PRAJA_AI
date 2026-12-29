# PRAJA AI citizen portal

The React site sends AI requests to the FastAPI backend. The Groq key stays in
the backend configuration and is never included in browser code.

## Local setup

From the project root, put these values in `.streamlit/secrets.toml`:

```toml
GROQ_API_KEY = "your Groq API key"
SUPABASE_URL = "your Supabase project URL"
SUPABASE_ANON_KEY = "your Supabase anon key"
```

Install Python packages once from the project root:

```powershell
.\venv\Scripts\python.exe -m pip install -r requirements.txt
```

Run the backend in one terminal from the project root:

```powershell
.\venv\Scripts\python.exe -m uvicorn api:app --reload --host 127.0.0.1 --port 8000
```

Run the website in another terminal:

```powershell
cd citizen-portal
npm run dev
```

Open the local address Vite prints (usually `http://localhost:5173`). Vite
proxies `/api` requests to FastAPI on port 8000.

## Deployment

Set `GROQ_API_KEY`, `SUPABASE_URL`, and `SUPABASE_ANON_KEY` as backend
environment variables. Set `VITE_API_BASE_URL` at frontend build time if the
API is hosted on another origin. For direct cross-origin backend requests, set
`FRONTEND_ORIGINS` to a comma-separated list of exact frontend origins.
`GROQ_MODEL` can optionally select a different Groq model.
