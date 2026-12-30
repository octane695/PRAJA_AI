# PRAJA AI

PRAJA AI is a voice-enabled citizen guidance portal with a React frontend and
a FastAPI backend. The backend keeps the Groq and Sarvam credentials off the
browser and connects to Supabase for authentication and records.

## Deploy on Render

1. In the Render dashboard, choose **New > Blueprint** and connect this GitHub
   repository.
2. Render reads `render.yaml` and builds one web service. The service builds the
   React portal and serves it from FastAPI on the same origin.
3. Enter these values in Render's environment setup. Keep them in Render and
   out of GitHub:
   - `GROQ_API_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SARVAM_API_KEY` (needed for Sarvam Telugu voice replies)
4. Render deploys the service and checks `/api/health`.

`GROQ_MODEL` is optional and defaults to `openai/gpt-oss-20b`.

## Local development

Put the required values in `.streamlit/secrets.toml` or export them as
environment variables. Then start the API from the project root:

```powershell
python -m uvicorn api:app --reload --host 127.0.0.1 --port 8000
```

In a second terminal, run the React portal:

```powershell
cd citizen-portal
npm install
npm run dev
```

Vite proxies `/api` requests to the local FastAPI server.
