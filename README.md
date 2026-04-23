# Hotel Offer Orchestrator

Aggregates hotel offers from two suppliers, deduplicates by name, and selects the best price per hotel.

**Stack:** Node.js, TypeScript, Express, Temporal.io, Redis, Docker

## Setup & Deployment

### Run with Docker (recommended)

```bash
docker compose up --build
```

API available at `http://localhost:3000`

### Run locally

**Prerequisites:** Node.js 20, Redis, Temporal CLI

```bash
# 1. Install dependencies
npm install

# 2. Install and start Redis
brew install redis # (if not installed)
brew services start redis

# 3. Install and start Temporal dev server (keep running)
brew install temporal # (if not installed)
temporal server start-dev

# 4. Start Express API (keep running)
npm run dev

# 5. Start Temporal worker (keep running)
npm run worker
```

## API

| Endpoint | Description |
|---|---|
| `GET /api/hotels?city=delhi` | All best-priced hotels for a city |
| `GET /api/hotels?city=delhi&minPrice=5000&maxPrice=9000` | Filtered by price range |
| `GET /health` | Health check |
| `GET /supplierA/hotels` | Mock Supplier A data |
| `GET /supplierB/hotels` | Mock Supplier B data |
