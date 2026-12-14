<div align="center">
<img src="https://capsule-render.vercel.app/api?type=waving&color=059669&height=180&section=header&text=StockFlow&fontSize=65&fontColor=ffffff&desc=Smart%20Inventory%20Management%20System&descAlignY=75" width="100%" alt="StockFlow"/>

**Manage inventory. Track stock. Simplify operations.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-059669?style=for-the-badge&logo=vercel)](https://stock-flow-rouge.vercel.app)
[![Backend](https://img.shields.io/badge/Backend-20232A?style=for-the-badge&logo=render)](https://stockflow-backend-6ppo.onrender.com/api/health)
[![GitHub](https://img.shields.io/badge/Source_Code-181717?style=for-the-badge&logo=github)](https://github.com/Kavin-R-011/StockFlow)

![MERN](https://img.shields.io/badge/Stack-MERN-059669) ![Pages](https://img.shields.io/badge/Pages-7-blue) ![API](https://img.shields.io/badge/REST_APIs-16-blue) ![Code0](https://img.shields.io/badge/AI_Assistant-Code0-purple)

[Features](#features) · [Architecture](#architecture) · [Setup](#local-setup) · [Demo](#demonstration) · [Code0](#code0-development-experience)
</div>

## Overview

StockFlow is a full-stack MERN inventory management application for small businesses. It replaces manual stock tracking with a centralized dashboard, controlled stock movements, transaction history and low-stock alerts.

## Features

| Module | Functionality |
|---|---|
| 📊 Dashboard | Inventory value, product counts, seven-day movement chart |
| 📦 Products | Search, filter, create, edit and archive products |
| 🔄 Stock management | Stock IN/OUT with quantity validation |
| 📋 Transactions | Searchable and filterable movement history |
| 🔔 Stock alerts | Low-stock and out-of-stock identification |
| 👥 User management | Create, edit and deactivate staff |
| 🔐 Authentication | JWT login and role-based access |

| Permission | Admin | Staff |
|---|:---:|:---:|
| View inventory, dashboard, history and alerts | ✓ | ✓ |
| Record stock movements | ✓ | ✓ |
| Create, edit and archive products | ✓ | — |
| Manage staff | ✓ | — |

## 🔑 Demo Login Credentials

Explore StockFlow without creating an account.

🌐 **Live Application:** [Launch StockFlow](https://stock-flow-rouge.vercel.app)

| Credential | Staff Demo |
|:---|:---|
| 📧 Email | `admin@stockflow.com` |
| 🔒 Password | `StockAdmin@2026` |
| 👤 Role | Admin |

| 📧 Email | `arun@stockflow.com` |
| 🔒 Password | `StockStaff@2026` |
| 👤 Role | Staff |

[![Login to StockFlow](https://img.shields.io/badge/Login_to_StockFlow-059669?style=for-the-badge&logo=vercel&logoColor=white)](https://stock-flow-rouge.vercel.app)

> **Note:** This account is intended for demonstration and evaluation purposes only. Please avoid modifying unnecessary records.

<!-- Replace the placeholder with an actual demo password.
Use an isolated demo database because staff can modify stock.
Never publish production admin credentials. -->

## Technology stack

<div align="center">
<img src="https://skillicons.dev/icons?i=mongodb,express,react,nodejs,vite,tailwind,js,git,github,postman,vercel&perline=6" alt="Technology stack"/>
</div>

| Layer | Tools |
|---|---|
| Frontend | React, Vite, Tailwind CSS, Axios, React Router, Recharts, Lucide |
| Backend | Node.js, Express, Mongoose, JWT, bcryptjs |
| Database | MongoDB Atlas |
| Design and development | Stitch, Figma, VS Code, Claude, Code0 |
| Deployment | Vercel, Render |

## Architecture

```mermaid
flowchart TD
 U[Admin / Staff] --> F[React frontend - Vercel]
 F <-->|HTTPS REST API / JWT| B[Express backend - Render]
 B --> M[Authentication and validation]
 M --> C[Controllers and stock service]
 C <--> D[(MongoDB Atlas)]
 style F fill:#059669,color:#fff
 style B fill:#047857,color:#fff
 style D fill:#166534,color:#fff
```

### Database design

```mermaid
erDiagram
 USERS ||--o{ TRANSACTIONS : performs
 PRODUCTS ||--o{ TRANSACTIONS : records
 USERS {
 ObjectId _id
 string email
 string passwordHash
 string role
 boolean isActive
 }
 PRODUCTS {
 ObjectId _id
 string sku
 string name
 number quantity
 number costPrice
 number sellingPrice
 number minStockLevel
 }
 TRANSACTIONS {
 ObjectId productId
 ObjectId userId
 string type
 number quantity
 number previousStock
 number newStock
 date createdAt
 }
```

### Stock movement workflow

```mermaid
flowchart LR
 A[Select product] --> B[Validate movement]
 B --> C{Valid?}
 C -->|No| D[Return error]
 C -->|Yes| E[Update stock and record transaction]
 E --> F[Commit transaction]
 F --> G[Refresh inventory]
```

## Demonstration

[![Open StockFlow](https://img.shields.io/badge/Open_StockFlow-059669?style=for-the-badge&logo=vercel)](https://stock-flow-rouge.vercel.app)

The deployed application serves as the interactive demonstration. Demo credentials can be provided privately to evaluators. Render free-tier cold starts may delay the first request.

<!-- Add actual screenshots to screenshots/ and uncomment this gallery if available.
| Dashboard | Products |
|---|---|
| ![Dashboard](screenshots/dashboard.png) | ![Products](screenshots/products.png) |
| Stock management | Transactions |
| ![Stock](screenshots/stock-management.png) | ![Transactions](screenshots/transactions.png) |
| Stock alerts | User management |
| ![Alerts](screenshots/stock-alerts.png) | ![Users](screenshots/user-management.png) |
![Login](screenshots/login.png)
-->

## Local setup

Prerequisites: Git, Node.js 24 LTS (recommended), npm and a MongoDB replica-set database.

```bash
git clone https://github.com/Kavin-R-011/StockFlow.git
cd StockFlow
cd backend
npm ci
```

Create `backend/.env` using `.env.example` as a reference:

```dotenv
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
SEED_ADMIN_PASSWORD=your_local_admin_password
SEED_STAFF_PASSWORD=your_local_staff_password
```

Generate a JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

For a fresh development database, create indexes using mongosh:

```javascript
use stockflow
db.users.createIndex({email:1},{unique:true})
db.products.createIndex({sku:1},{unique:true})
db.products.createIndex({category:1})
db.transactions.createIndex({productId:1,createdAt:-1})
db.transactions.createIndex({userId:1})
db.transactions.createIndex({createdAt:-1})
db.transactions.createIndex({type:1,createdAt:-1})
```

Initialize development accounts and run the backend:

```bash
npm run seed
npm run dev
```

Backend: http://localhost:5000/api/health. Never commit `.env` or seed against production.

Open another terminal from the repository root:

```bash
cd frontend
npm ci
```

Create `frontend/.env`:

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
```

```bash
npm run dev
```

Open http://localhost:5173 and log in with `admin@stockflow.com` and your configured development seed password. Production build: `npm run build`.

## API reference

<details>
<summary>View all 16 REST endpoints</summary>

All paths are relative to `/api`. Protected requests require a Bearer JWT.

| Method | Endpoint | Access |
|---|---|---|
| GET | `/health` | Public |
| POST | `/auth/login` | Public |
| GET | `/auth/me` | Authenticated |
| GET | `/dashboard` | Authenticated |
| GET | `/products` | Authenticated |
| POST | `/products` | Admin |
| PATCH | `/products/:id` | Admin |
| DELETE | `/products/:id` | Admin |
| POST | `/stock/in` | Authenticated |
| POST | `/stock/out` | Authenticated |
| GET | `/transactions` | Authenticated |
| GET | `/alerts` | Authenticated |
| GET | `/users` | Admin |
| POST | `/users` | Admin |
| PATCH | `/users/:id` | Admin |
| PATCH | `/users/:id/status` | Admin |

See [API documentation](backend/API.md).
</details>

## Testing and validation

| Verification | Result |
|---|---|
| Local Postman testing | 16 endpoints manually tested |
| Production API smoke tests | 8/8 successful |
| Live application checks | 10/10 completed |
| Frontend production build | Successful |
| Code0 automated cases prepared | 8 |
| Confirmed automated results | Pending — execution interrupted |

Manual results are developer-reported; they do not establish automated test success or comprehensive security and concurrency coverage.

## Code0 development experience

[![Code0 VS Code Extension](https://img.shields.io/badge/VS_Code_Extension-Code0-007ACC?style=for-the-badge&logo=visualstudiocode)](https://marketplace.visualstudio.com/items?itemName=frigga.code0)

I used Code0 to understand existing application code, review backend logic, identify potential defects and prepare automated tests. I separately exercised the application using Postman and the deployed frontend.

| Activity | How Code0 helped | Independent verification | Final outcome |
|---|---|---|---|
| **1. Architecture and models** | Reviewed three Mongoose models, references and constraints | Code0-assisted examples reproduced two schema gaps; separate manual schema verification pending | Identified non-finite price and inconsistent transaction snapshot gaps; fixes not confirmed |
| **2. API review** | Reviewed routes, controllers and validators for 16 documented endpoints | Manually tested 16 local endpoints and eight production smoke endpoints | Verified basic API functionality and documented validation behaviour |
| **3. Authentication and authorization** | Reviewed JWT, bcrypt, role restrictions and inactive-user checks | Manually tested login, invalid credentials, restricted access and inactive accounts | Basic access controls functionally verified; token invalidation and rate-limit improvements remain |
| **4. Stock and database integrity** | Reviewed conditional quantity updates, session transactions and archive restrictions | Manually tested stock IN/OUT, insufficient stock, history and archiving | Normal inventory workflows verified; rollback and concurrency tests pending |
| **5. Automated testing and debugging** | Added eight offline Node.js test cases and an npm test script | Execution interrupted; no confirmed automated results | Established test scaffold and documented pending checks |

**AI development reflection:** Code0 helped me understand why validation, authorization and atomic updates matter. I treated its findings as recommendations to evaluate rather than proof of correctness. Manual functional checks were performed separately from static review.

Supporting documents: [Code0 usage](CODE0_USAGE.md) · [Code0 test report](CODE0_TEST_REPORT.md)

## Known limitations

- Automated test results remain unconfirmed; run `npm test` in the backend.
- Schema-level finite-price and transaction-snapshot validation fixes remain unconfirmed.
- Password changes do not immediately revoke previously issued JWTs in the reviewed implementation.
- Rollback and concurrent stock movement require isolated integration testing.
- Login rate limiting uses an instance-local store.
- MongoDB replica-set support and required indexes are necessary.

## Developer

**Kavin R.** — Full Stack Developer aspirant

[![GitHub](https://img.shields.io/badge/GitHub-Kavin--R--011-181717?logo=github)](https://github.com/Kavin-R-011)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Kavin_R-0077B5?logo=linkedin)](https://www.linkedin.com/in/kavinr011)

<img src="https://capsule-render.vercel.app/api?type=waving&color=059669&height=90&section=footer" width="100%" alt="StockFlow footer"/>
