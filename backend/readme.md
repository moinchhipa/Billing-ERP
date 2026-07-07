# Billing Software Backend

Backend API for the Billing Software application. This system provides authentication, customer management, product/service management, invoice generation, quotation management, challan management, organization management, tax settings, and billing configurations.

---

## Tech Stack

- Node.js
- Express.js
- PostgreSQL
- Drizzle ORM
- JWT Authentication
- bcrypt
- Postman

---

## Features

### Authentication

- User Registration
- User Login
- JWT Authentication
- Change Password
- Profile Management

### Organization Management

- Create Organization
- Update Organization Details
- Get Organization Profile

### Customer Management

- Create Customer
- Update Customer
- Delete Customer
- Get Customer Details
- List All Customers

### Product & Service Management

- Create Product/Service
- Update Product/Service
- Delete Product/Service
- Get Product/Service Details
- List All Products/Services

### Invoice Management

- Generate Invoice
- Auto Invoice Number Generation
- Invoice Items Management
- Invoice Listing
- Invoice Details
- Invoice Status Tracking

### Quotation Management

- Create Quotation
- Update Quotation
- Convert Quotation to Invoice
- Quotation Listing

### Delivery Challan Management

- Create Challan
- Update Challan
- Challan Listing
- Challan Details

### Billing Settings

- Invoice Prefix Management
- Quotation Prefix Management
- Challan Prefix Management
- Currency Settings
- Tax Type Configuration

### Tax Management

- GST Information
- PAN Information
- MSME Information
- Udyam Registration Information

---

## Project Structure

```bash
src/
│
├── config/
│   ├── db.js
│   └── env.js
│
├── middlewares/
│   ├── auth.middleware.js
│   └── validation.middleware.js
│
├── modules/
│   ├── auth/
│   ├── users/
│   ├── organizations/
│   ├── customers/
│   ├── products/
│   ├── invoices/
│   ├── quotations/
│   ├── challans/
│   └── settings/
│
├── routes/
│
├── utils/
│
├── db/
│   ├── schema/
│   └── migrations/
│
└── app.js
```

---

## Installation

### Clone Repository

```bash
git clone <repository-url>
```

### Install Dependencies

```bash
npm install
```

### Configure Environment Variables

Create a `.env` file in the root directory.

```env
PORT=5000

DATABASE_URL=postgresql://username:password@localhost:5432/billing_db

JWT_SECRET=your_jwt_secret

NODE_ENV=development
```

### Run Database Migrations

```bash
npm run db:migrate
```

### Start Development Server

```bash
npm run dev
```

### Start Production Server

```bash
npm start
```

---

## Authentication

Protected APIs require JWT Token.

### Header Format

```http
Authorization: Bearer <access_token>
```

---

## API Base URL

```http
http://localhost:5000/api/v1
```

---

## API Modules

| Module | Description |
|----------|------------|
| Auth | Authentication & Authorization |
| Users | User Management |
| Organizations | Organization Management |
| Customers | Customer Management |
| Products | Product & Service Management |
| Invoices | Invoice Management |
| Quotations | Quotation Management |
| Challans | Delivery Challan Management |
| Billing Settings | Billing Configuration |
| Tax Details | GST/PAN/MSME Information |

---

## Invoice Number Format

### Software Organization

```text
CIT-SD-0000001
CIT-SD-0000002
CIT-SD-0000003
```

### Hardware Organization

```text
CIT-HD-0000001
CIT-HD-0000002
CIT-HD-0000003
```

Where:

- CIT = Company Prefix
- SD = Software Division
- HD = Hardware Division
- Last 7 Digits = Running Sequence Number

---

## Standard API Response

### Success Response

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

### Error Response

```json
{
  "success": false,
  "message": "Something went wrong"
}
```

---

## HTTP Status Codes

| Status | Description |
|----------|------------|
| 200 | Success |
| 201 | Resource Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 500 | Internal Server Error |

---

## Database

### Main Entities

- Users
- Organizations
- Organization Tax Details
- Customers
- Products & Services
- Invoices
- Invoice Items
- Quotations
- Challans
- Billing Settings

---

## Development Guidelines

- Use async/await.
- Validate all request payloads.
- Follow RESTful API conventions.
- Use centralized error handling.
- Keep controllers thin and move business logic to services where possible.
- Use consistent API response structures.

---

## Author

**Moin Chhipa**
Backend Engineer Intern
Cryonix IT

---

## License

Private Project - Cryonix IT