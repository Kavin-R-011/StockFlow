# StockFlow API

## Setup
1. `npm install`
2. Add the variables from `.env.example` to `.env` (keep your existing `PORT` and `MONGO_URI`).
3. `npm run seed` replaces `MOCK_HASH` passwords (development only; on an empty database it creates only the admin).
4. `npm run dev` or `npm start`

Base URL `/api`. Send `Authorization: Bearer <token>` on all routes except login and health.

## Endpoints
| Method and path | Access | Query or body |
|---|---|---|
| GET /health | Public | |
| POST /auth/login | Public | email, password |
| GET /auth/me | Any role | |
| GET /dashboard | Any role | |
| GET /products | Any role | search, category, status, page, limit |
| POST /products | Admin | name, sku, category, costPrice, sellingPrice, minStockLevel, openingStock? |
| PATCH /products/:id | Admin | any of the above except openingStock; quantity is rejected |
| DELETE /products/:id | Admin | archives; stock must be 0 |
| POST /stock/in, /stock/out | Any role | productId, quantity, reason |
| GET /transactions | Any role | search (product, SKU, user, reason), type, productId, from, to (YYYY-MM-DD, IST), page, limit |
| GET /alerts | Any role | search, category, status, page, limit |
| GET /users | Admin | search, role, isActive, page, limit |
| POST /users | Admin | name, email, password (creates STAFF) |
| PATCH /users/:id | Admin | name, email, password (STAFF only) |
| PATCH /users/:id/status | Admin | isActive (STAFF only) |

`status` is `LOW_STOCK`, `OUT_OF_STOCK` or (products only) `IN_STOCK`. `limit` defaults to 10, maximum 100.

## Examples
`POST /api/auth/login`
```json
{ "email": "admin@stockflow.com", "password": "<seed password>" }
```
```json
{ "success": true, "data": { "token": "<jwt>", "user": { "_id": "...", "name": "...", "email": "admin@stockflow.com", "role": "ADMIN", "isActive": true } }, "message": "Login successful" }
```
`POST /api/products`
```json
{ "name": "USB Cable", "sku": "USB-001", "category": "Accessories", "costPrice": 80, "sellingPrice": 150, "minStockLevel": 5, "openingStock": 20 }
```
`POST /api/stock/out`
```json
{ "productId": "<id>", "quantity": 2, "reason": "Customer order" }
```
Lists return `{ success, data: [], pagination: { page, limit, total, totalPages } }` (alerts also return `counts`). Errors return `{ success: false, message }`.

## Postman checklist
1. Admin login returns 200 and a token; wrong password returns 401.
2. Inactive user (priya) login returns 403.
3. Staff: POST /products and GET /users return 403.
4. Admin creates a product with openingStock; an IN transaction appears.
5. Repeating that SKU returns 409.
6. Stock IN then OUT changes quantity and records previous/new stock.
7. OUT above available stock returns 409 and quantity is unchanged.
8. Archiving a product with stock returns 409.
9. Dashboard shows 7 chart days and up to 5 recent transactions.
10. Deactivate a logged-in staff user; their next request returns 403.

Use a test product for write checks; they create permanent records.

## Known limitations
- Stock movements need a replica set (Atlas provides one).
- Indexes are not auto-built; the existing unique indexes on email and SKU are relied on.
- No password reset, token revocation or refresh tokens.
- Login rate limiting is in memory, per server instance.
