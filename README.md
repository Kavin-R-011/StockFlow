<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=059669&height=220&section=header&text=StockFlow&fontSize=65&fontColor=ffffff&animation=fadeIn&desc=Smart%20Inventory%20Management%20System&descAlignY=72" width="100%" alt="StockFlow — Smart Inventory Management System" />

**Manage inventory. Track stock. Simplify operations.**

![MERN](https://img.shields.io/badge/Stack-MERN-059669?style=for-the-badge)
![API](https://img.shields.io/badge/REST_API-16_Endpoints-2563EB?style=for-the-badge)
![Roles](https://img.shields.io/badge/Access-Admin_%26_Staff-475569?style=for-the-badge)
![Code0](https://img.shields.io/badge/AI_Assisted-Code0-059669?style=for-the-badge)

<!-- Replace YOUR_FRONTEND_URL and YOUR_BACKEND_URL with actual deployed URLs. -->
[![Live Demo](https://img.shields.io/badge/Live_Demo-Open_Application-059669?style=for-the-badge&logo=vercel)](YOUR_FRONTEND_URL)
[![Backend](https://img.shields.io/badge/Backend-API_Health-334155?style=for-the-badge)](YOUR_BACKEND_URL/api/health)

[Features](#-features) · [Preview](#-application-preview) · [Architecture](#-architecture) · [Setup](#-getting-started) · [Code0](#-ai-assisted-development)

</div>

## 📦 About

StockFlow is a MERN inventory management application for small businesses, combining product management, stock movements, inventory alerts and staff access in a single interface.

| Application pages | REST endpoints | Database collections | User roles |
| :---: | :---: | :---: | :---: |
| **7** | **16** | **3** | **2** |

## ✨ Features

| Module | Functionality |
|---|---|
| 📊 Dashboard | Inventory value, stock counts, seven-day chart and recent activity |
| 📦 Products | Create, edit, search, filter and archive products |
| 🔄 Stock management | Stock IN/OUT, quantity validation and automatic transaction records |
| 📜 Transactions | Searchable history, date filters and pagination |
| 🔔 Stock alerts | Low-stock and out-of-stock monitoring |
| 👥 User management | Staff creation, editing and account activation |
| 🔐 Authentication | JWT, bcrypt and role-based access control |

## 🖥️ Application Preview

<!-- Capture actual application screenshots and save them in screenshots/ before publishing. -->

| Dashboard | Products |
| :---: | :---: |
| ![Dashboard](screenshots/dashboard.png) | ![Products](screenshots/products.png) |
| **Stock Management** | **Transactions** |
| ![Stock Management](screenshots/stock-management.png) | ![Transactions](screenshots/transactions.png) |
| **Stock Alerts** | **User Management** |
| ![Stock Alerts](screenshots/stock-alerts.png) | ![User Management](screenshots/user-management.png) |

<details>
<summary>View login screen</summary>

![Login](screenshots/login.png)

</details>

## 🛠️ Tech Stack

<div align="center">

**Frontend**

<img src="https://skillicons.dev/icons?i=react,vite,tailwind,js" alt="React, Vite, Tailwind CSS, JavaScript" />

Axios · React Router · Lucide React · Recharts · Context API

**Backend & Database**

<img src="https://skillicons.dev/icons?i=nodejs,express,mongodb" alt="Node.js, Express, MongoDB" />

Mongoose · JWT · bcryptjs · Helmet · CORS · Rate limiting · dotenv

**Development Tools**

<img src="https://skillicons.dev/icons?i=vscode,git,github,postman,figma" alt="VS Code, Git, GitHub, Postman, Figma" />

Google Stitch · Claude · Code0 · MongoDB Shell

</div>

## 🏗️ Architecture

```mermaid
flowchart LR
    U[Admin / Staff] --> F[React + Vite]
    F <-->|Axios / REST / JWT| R[Express Routes]
    R --> M[Auth & Validation]
    M --> C[Controllers]
    C --> S[Services / Mongoose]
    S <--> D[(MongoDB Atlas)]
    style F fill:#059669,color:#fff,stroke:#047857
    style D fill:#047857,color:#fff,stroke:#065f46
```

### Database collections

```mermaid
erDiagram
    USERS ||--o{ TRANSACTIONS : performs
    PRODUCTS ||--o{ TRANSACTIONS : records
    USERS {
        ObjectId id PK
        string email UK
        string role
        boolean isActive
    }
    PRODUCTS {
        ObjectId id PK
        string sku UK
        string name
        number quantity
        number minStockLevel
    }
    TRANSACTIONS {
        ObjectId productId FK
        ObjectId userId FK
        string type
        number quantity
        number previousStock
        number newStock
    }
```

### Stock movement workflow

```mermaid
flowchart TD
    A[Stock IN / OUT request] --> B{Valid request and sufficient stock?}
    B -->|No| C[Reject request]
    B -->|Yes| D[Atomic MongoDB transaction]
    D --> E[Update product quantity]
    E --> F[Record stock movement]
    F --> G[Commit and refresh UI]
    style G fill:#059669,color:#fff,stroke:#047857
```

## 🔑 Role-Based Access

| Permission | Admin | Staff |
|---|:---:|:---:|
| Dashboard, products, transactions, alerts | ✅ | ✅ |
| Stock IN / OUT | ✅ | ✅ |
| Create, edit and archive products | ✅ | — |
| Manage staff accounts | ✅ | — |

## 🚀 Getting Started

**Prerequisites:** Node.js, npm, Git and a MongoDB replica-set deployment (such as Atlas).

### 1. Clone

```bash
git clone https://github.com/YOUR_USERNAME/StockFlow.git
cd StockFlow
```

### 2. Backend

```bash
cd backend
npm install
```

Create `backend/.env` using `.env.example`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
SEED_ADMIN_PASSWORD=your_admin_password
SEED_STAFF_PASSWORD=your_staff_password
```

Generate a secret with `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`.

Configure the required database indexes before use (the backend does not automatically build them). See [API documentation](backend/API.md).

```bash
npm run seed
npm run dev
```

Run seeding only against a development database. Log in as `admin@stockflow.com` using the configured seed password.

### 3. Frontend

In a separate terminal from the project root:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

```bash
npm run dev
```

| Service | Local URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend health | http://localhost:5000/api/health |

Build the frontend with `npm run build` from the frontend directory.

## 🔌 API Reference

<details>
<summary><b>View all 16 REST endpoints</b></summary>

| Method | Endpoint |
|---|---|
| GET | `/api/health` |
| POST | `/api/auth/login` |
| GET | `/api/auth/me` |
| GET | `/api/dashboard` |
| GET | `/api/products` |
| POST | `/api/products` |
| PATCH | `/api/products/:id` |
| DELETE | `/api/products/:id` |
| POST | `/api/stock/in` |
| POST | `/api/stock/out` |
| GET | `/api/transactions` |
| GET | `/api/alerts` |
| GET | `/api/users` |
| POST | `/api/users` |
| PATCH | `/api/users/:id` |
| PATCH | `/api/users/:id/status` |

</details>

[Full API documentation](backend/API.md)

## 🤖 AI-Assisted Development

```mermaid
flowchart LR
    A[Stitch: UI design] --> B[Figma: Design reference]
    B --> C[Claude: Implementation assistance]
    C --> D[Code0: Backend review]
    D --> E[Developer: Manual verification]
```

Code0 was used for backend review and testing assistance. I independently tested the API workflows using Postman.

<!-- Confirm each Code0 contribution against the actual Code0 report before submission. Add concrete findings and fixes where supported. -->

| Activity | Code0 assistance / review scope | Independent verification and outcome |
|---|---|---|
| Architecture | Review modular backend structure | Server startup and database connection verified |
| API validation | Review endpoint validation and error handling | All 16 endpoints manually tested |
| Security | Review JWT and role-based access | Login and restricted access tested |
| Database integrity | Review stock updates and transaction logic | Stock IN/OUT and insufficient-stock rejection tested |
| Edge cases | Review invalid inputs and failure scenarios | Duplicate values, invalid quantities and inactive accounts tested |

<!-- Add links once the actual reports exist in the repository. -->

## 🧪 Testing & Limitations

Manual Postman testing covered authentication, CRUD operations, stock movements, validation and permissions. Code0 execution results should be documented separately using its actual report.

Known limitations: no billing, password reset or refresh tokens; in-memory login rate limiting; MongoDB transactions require a replica set.

## 👨‍💻 Developer

<div align="center">

**Kavin R.** · Aspiring Full Stack Developer

[![GitHub](https://img.shields.io/badge/GitHub-Kavin--R--011-181717?style=for-the-badge&logo=github)](https://github.com/Kavin-R-011)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Kavin_R-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/kavinr011)

Built as a MERN stack technical assessment project.

<img src="https://capsule-render.vercel.app/api?type=waving&color=059669&height=100&section=footer" width="100%" alt="" />

</div>
