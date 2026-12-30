FROM node:22-alpine AS frontend-builder

WORKDIR /app/citizen-portal
COPY citizen-portal/package*.json ./
RUN npm ci
COPY citizen-portal/ ./
RUN npm run build

FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY api.py ./
COPY --from=frontend-builder /app/citizen-portal/dist ./citizen-portal/dist

CMD ["sh", "-c", "uvicorn api:app --host 0.0.0.0 --port ${PORT:-10000}"]
