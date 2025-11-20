# 🌿 Handmade Soap Shop

A modern Next.js + TailwindCSS app with a simple backend API.

### 🚀 Run locally
```bash
npm install
npm run dev
```

## API (Next.js App Router)

The backend API lives under `app/api` and uses route handlers.

### GET /api/products

Returns the list from `data/products.js`.

Optional query params:
- `category`
- `subCategory`
- `skinType`
- `minPrice`
- `maxPrice`
- `q` (full-text search)

Response shape:
```json
{ "count": 6, "products": [ { "id": 1, "name": "..." } ] }
```

Examples:
- `/api/products`
- `/api/products?category=Pack`
- `/api/products?minPrice=50000&maxPrice=150000`
- `/api/products?q=lavender`

### GET /api/products/[id]

Returns a single product by numeric id.

Status codes:
- `200` product JSON
- `404` not found
- `400` invalid id

Example: `/api/products/3`

### POST /api/contact

Accepts a contact message and echoes it back for now.

Body (JSON):
```json
{ "name": "Jane Doe", "email": "jane@example.com", "message": "Hello!" }
```

Responses:
- `200` `{ ok: true, receivedAt, data }`
- `400` invalid JSON or missing fields

Example:
```bash
curl -s -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane","email":"jane@example.com","message":"Hi"}'
```

## Authentication and Database

This project uses Prisma with SQLite for user accounts and JWT for auth.

1) Copy env file and install deps

```bash
cp env.local.example .env.local
npm install
```

2) Generate Prisma client and create DB

```bash
npx prisma generate
npx prisma migrate dev --name init
```

3) Endpoints

- `POST /api/auth/register` { name, email, password }
- `POST /api/auth/login` { email, password } → returns JWT, also sets `token` cookie
- `GET /api/auth/me` with `Authorization: Bearer <token>` or cookie

## Chatbot (Python FastAPI)

The chatbot service runs separately in `python-backend`.

### Setup

```bash
cd python-backend
python -m venv .venv
./.venv/Scripts/pip install -r requirements.txt   # Windows
./.venv/Scripts/uvicorn main:app --reload --port 8000
```

Ensure `.env.local` has `PYTHON_API_URL` pointing to the chatbot service (default http://127.0.0.1:8000). The Next.js route `/api/chat` proxies requests to Python.

### Orders and Buyer Logs (File Storage)

Orders and buyer logs are stored as JSON files under `storage/` (`orders.json`, `buyer_logs.json`).

- `GET /api/orders` → list orders
- `POST /api/orders` → create an order

Request body example:
```json
{
  "buyer": { "name": "Jane", "email": "jane@example.com", "phone": "0123456789", "address": "123 Street" },
  "items": [ { "productId": 1, "quantity": 2 }, { "productId": 5, "quantity": 1 } ],
  "note": "Leave at the door"
}
```"# handmade_soap_shop" 
