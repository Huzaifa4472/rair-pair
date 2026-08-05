# Rare Pair — Backend

Express + MongoDB API for the Rare Pair storefront and admin panel in `../frontend`.

## Setup

```bash
cd backend
npm install
cp .env.example .env   # then fill in MONGODB_URI and JWT_SECRET
npm run dev
```

Requires a running MongoDB instance — either local (`mongod`) or a connection
string from MongoDB Atlas, set as `MONGODB_URI` in `.env`.

## Structure

```
src/
  config/db.js          Mongoose connection
  models/                User, Product, Order, Voucher schemas
  controllers/            Route handlers
  routes/                 Route definitions, mounted in app.js
  middleware/             JWT auth (protect/adminOnly) + centralized error handler
  utils/                  asyncHandler, JWT signing
  app.js                  Express app (middleware + route mounting)
  server.js               Entry point — connects to Mongo, then starts listening
```

## API overview

| Resource | Routes |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Products | `GET/POST /api/products`, `GET/PUT/DELETE /api/products/:slug\|:id` |
| Orders | `GET/POST /api/orders`, `GET /api/orders/:id`, `PATCH /api/orders/:id/status` |
| Vouchers | `GET/POST /api/vouchers`, `PUT/DELETE /api/vouchers/:id`, `POST /api/vouchers/validate` |
| Customers | `GET /api/customers`, `GET /api/customers/:email` — aggregated from Orders |
| Uploads | `POST /api/uploads` (multipart `file` field) |

Admin-only routes require `Authorization: Bearer <token>` from `/api/auth/login`
for a user with `role: "admin"` (set directly in MongoDB — there's no
role-elevation endpoint by design).

## Uploads

`POST /api/uploads` currently saves to local disk under `backend/uploads/`
(gitignored) and serves it back at `/uploads/<filename>`. Swap the multer
storage engine in `src/routes/upload.routes.js` for an S3 driver
(e.g. `multer-s3`) when that's ready — `handleUpload`'s response shape
(`{ url, originalName, size, mimeType }`) won't need to change.

## Connecting the frontend

The Next.js app in `../frontend` doesn't call this API yet — its admin pages
(Products, Orders, Customers, Vouchers) currently run on local component
state seeded with sample data. Point them at these endpoints (e.g. via a
`NEXT_PUBLIC_API_URL` env var and `fetch`/a small API client) to make them
persist for real.
