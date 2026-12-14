# StockFlow – Smart Inventory Management System

StockFlow is a full-stack inventory management application built using the MERN stack. It helps small businesses manage products, monitor inventory levels, track stock movements and manage staff through a centralized, user-friendly interface.

The application implements secure authentication, role-based access control, real-time inventory updates through API requests and inventory monitoring.

## Live Demonstration

- **Live Application:** [Add deployed frontend URL]
- **Backend API:** [Add deployed backend URL]
- **GitHub Repository:** [Add public repository URL]

## Features

### Dashboard
- Inventory overview and key performance indicators.
- Total products and inventory valuation.
- Low-stock and out-of-stock counts.
- Seven-day stock movement visualization.
- Recent transactions and quick actions.

### Product Management
- Create, update and archive products.
- Unique SKU management.
- Category-based filtering.
- Product search and pagination.
- Minimum stock level configuration.

### Stock Management
- Stock IN and Stock OUT operations.
- Current inventory tracking.
- Insufficient stock prevention.
- Automatic transaction recording.
- Stock movement validation.

### Transaction History
- Detailed inventory movement history.
- Previous and updated stock quantities.
- Transaction type and date filtering.
- Search and pagination.
- User activity tracking.

### Stock Alerts
- Low-stock identification.
- Out-of-stock identification.
- Restocking actions.
- Inventory availability monitoring.

### User Management
- Administrator and staff accounts.
- Staff creation and modification.
- Account activation and deactivation.
- Role-based access restrictions.

### Authentication and Security
- JWT-based authentication.
- Bcrypt password hashing.
- Protected routes.
- Server-side authorization.
- Input validation and error handling.
- Login rate limiting.

## User Roles

| Functionality | Admin | Staff |
|---|---|---|
| View Dashboard | Yes | Yes |
| View Products | Yes | Yes |
| Add and Edit Products | Yes | No |
| Archive Products | Yes | No |
| Stock IN and OUT | Yes | Yes |
| View Transactions | Yes | Yes |
| View Stock Alerts | Yes | Yes |
| Manage Users | Yes | No |

## Technologies Used

### Frontend
- React.js
- Vite
- Tailwind CSS
- Axios
- React Router DOM
- Lucide React
- Recharts
- Context API

### Backend
- Node.js
- Express.js
- Mongoose
- JSON Web Token (JWT)
- Bcrypt.js
- Helmet
- Express Rate Limit
- CORS
- Dotenv

### Database
- MongoDB Atlas

### Development Tools
- Visual Studio Code
- Git and GitHub
- Postman
- MongoDB Shell
- Figma
- Google Stitch
- Claude AI
- Code0

## Application Architecture

StockFlow follows a modular client-server architecture.

```text
User
  |
  v
React Frontend
  |
  | Axios / REST API / JWT
  v
Express.js Backend
  |
  +-- Routes
  +-- Middleware
  +-- Controllers
  +-- Services
  +-- Mongoose Models
  |
  v
MongoDB Atlas
```

The frontend communicates with the backend through REST APIs. The backend handles authentication, authorization, business logic, validation and database operations.

MongoDB transactions are used for atomic stock updates and transaction recording.

## Project Structure

```text
StockFlow/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── services/
│   ├── utils/
│   ├── .env.example
│   ├── API.md
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── screenshots/
├── CODE0_USAGE.md
├── CODE0_TEST_REPORT.md
└── README.md
```

## Database Design

The application uses three MongoDB collections.

| Collection | Purpose |
|---|---|
| Users | Stores user accounts, roles and account status |
| Products | Stores product information, pricing and inventory quantities |
| Transactions | Records stock movements and associated user activities |

Product SKUs and user emails are protected by unique database indexes.

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Server health check |
| POST | /api/auth/login | User authentication |
| GET | /api/auth/me | Authenticated user details |
| GET | /api/dashboard | Dashboard statistics |
| GET | /api/products | Retrieve products |
| POST | /api/products | Create product |
| PATCH | /api/products/:id | Update product |
| DELETE | /api/products/:id | Archive product |
| POST | /api/stock/in | Increase stock |
| POST | /api/stock/out | Decrease stock |
| GET | /api/transactions | Retrieve transactions |
| GET | /api/alerts | Retrieve stock alerts |
| GET | /api/users | Retrieve users |
| POST | /api/users | Create staff account |
| PATCH | /api/users/:id | Update staff account |
| PATCH | /api/users/:id/status | Update account status |

Detailed API documentation is available in `backend/API.md`.

## Setup and Installation

### Prerequisites

- Node.js
- npm
- Git
- MongoDB Atlas account
- MongoDB replica-set deployment supporting transactions

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/StockFlow.git
cd StockFlow
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
SEED_ADMIN_PASSWORD=your_admin_password
SEED_STAFF_PASSWORD=your_staff_password
```

Configure the MongoDB database and required indexes.

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Initialize the administrator account in the development database:

```bash
npm run seed
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000/api
```

### 3. Frontend Setup

Open a separate terminal from the project root.

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the application at:

```text
http://localhost:5173
```

### 4. Login

Use the administrator account created during database initialization.

- Email: admin@stockflow.com
- Password: The password configured during seeding.

### 5. Production Build

```bash
cd frontend
npm run build
```

The production build is generated inside the `dist` directory.

## Screenshots

### Login

![Login](screenshots/login.png)

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Product Management

![Products](screenshots/products.png)

### Stock Management

![Stock Management](screenshots/stock-management.png)

### Transactions

![Transactions](screenshots/transactions.png)

### Stock Alerts

![Stock Alerts](screenshots/stock-alerts.png)

### User Management

![User Management](screenshots/user-management.png)

## Testing and Validation

The backend was manually tested using Postman across all 16 REST API endpoints.

Testing covered:

- Successful and unsuccessful authentication.
- Administrator and staff access permissions.
- Product creation and modification.
- Duplicate SKU and email validation.
- Stock IN and Stock OUT operations.
- Insufficient stock prevention.
- Invalid input handling.
- Transaction recording.
- Product archiving restrictions.
- Inactive user access restrictions.

Code0 was also used to assist with backend review and testing.

## AI-Assisted Development Experience

AI development tools were used to support different stages of the project while maintaining independent verification of application functionality.

Google Stitch was used for initial UI design, Figma for design refinement, Claude for frontend and backend implementation assistance, and Code0 for backend review and testing.

### Code0 Development Activities

The following activities describe the scope of the Code0-assisted review and the manual verification performed during development.

| Activity | How Code0 Helped | Independent Verification | Outcome |
|---|---|---|---|
| Backend architecture review | Assisted in reviewing the modular backend structure | Reviewed project structure and verified server startup | Functional modular backend |
| API testing | Assisted with endpoint and validation review | Manually tested all 16 APIs using Postman | API functionality verified through manual testing |
| Authentication and security | Assisted with JWT and role-based access review | Tested login, invalid tokens and restricted endpoints | Access restrictions verified |
| Database integrity | Assisted with reviewing stock movement logic and database transactions | Tested Stock IN, Stock OUT and insufficient stock scenarios | Expected stock behaviour verified in manual tests |
| Edge-case testing | Assisted with identifying validation and failure scenarios | Tested invalid inputs, duplicate values and inactive accounts | Expected error handling verified |

Detailed Code0 findings, executed tests and limitations are documented separately in the Code0 usage and testing reports.

AI-generated code and suggestions were not treated as automatically correct. Application behaviour was independently verified using manual API testing.

## Known Limitations

- The application currently focuses on inventory management rather than accounting or billing.
- Password reset and refresh-token functionality are not implemented.
- Login rate limiting uses in-memory storage.
- Atomic stock operations require a MongoDB deployment supporting transactions.
- Deployment performance depends on the selected hosting infrastructure.

## Future Enhancements

- Supplier management.
- Barcode and QR code integration.
- Inventory report export.
- Email-based stock notifications.
- Advanced inventory analytics.
- Password recovery functionality.

## Developer

**Kavin R.**

Aspiring Full Stack Developer

- GitHub: https://github.com/Kavin-R-011
- LinkedIn: https://www.linkedin.com/in/kavinr011

---

Developed as a MERN stack technical assessment project demonstrating full-stack development, REST API integration, database management, application testing and responsible AI-assisted development.
