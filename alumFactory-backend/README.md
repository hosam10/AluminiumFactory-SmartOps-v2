# AlumFactory Backend API

Express.js backend API for the AlumFactory application, supporting both web and mobile clients.

## Features

- **Authentication**: JWT-based authentication with signup and login
- **Products Management**: CRUD operations for products with custom formulas
- **Customers Management**: CRUD operations for customers with availability status
- **Orders Management**: CRUD operations for orders linked to customers
- **Measurements Management**: CRUD operations with automatic price calculation
- **Data Isolation**: Each user can only access their own data

## Prerequisites

- Node.js (v14 or higher)
- MySQL (phpMyAdmin or MySQL server)
- npm or yarn

## Installation

1. Navigate to the backend directory:
```bash
cd alumFactory-backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Update the `.env` file with your MySQL configuration:
```env
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=alum_Factory
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
CORS_ORIGINS=http://localhost:8081,http://localhost:19006,http://localhost:3000
```

## Running the Server

### Development Mode (with auto-reload):
```bash
npm run dev
```

### Production Mode:
```bash
npm start
```

The server will start on `http://localhost:3000` (or the port specified in `.env`).

## API Endpoints

### Authentication

- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires authentication)

### Products

- `GET /api/products` - Get all products (requires authentication)
- `GET /api/products/:id` - Get single product (requires authentication)
- `POST /api/products` - Create product (requires authentication)
- `PUT /api/products/:id` - Update product (requires authentication)
- `DELETE /api/products/:id` - Delete product (requires authentication)

### Customers

- `GET /api/customers` - Get all customers (requires authentication)
- `GET /api/customers/:id` - Get single customer (requires authentication)
- `POST /api/customers` - Create customer (requires authentication)
- `PUT /api/customers/:id` - Update customer (requires authentication)
- `DELETE /api/customers/:id` - Delete customer (requires authentication)

### Orders

- `GET /api/orders` - Get all orders (requires authentication)
- `GET /api/orders/:id` - Get single order (requires authentication)
- `POST /api/orders` - Create order (requires authentication)
- `PUT /api/orders/:id` - Update order (requires authentication)
- `DELETE /api/orders/:id` - Delete order (requires authentication)

### Measurements

- `GET /api/measurements` - Get all measurements (requires authentication)
- `GET /api/measurements?orderId=:orderId` - Get measurements by order (requires authentication)
- `GET /api/measurements/:id` - Get single measurement (requires authentication)
- `POST /api/measurements` - Create measurement (requires authentication)
- `PUT /api/measurements/:id` - Update measurement (requires authentication)
- `DELETE /api/measurements/:id` - Delete measurement (requires authentication)

## Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Example API Calls

### Signup
```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Get Products (with authentication)
```bash
curl -X GET http://localhost:3000/api/products \
  -H "Authorization: Bearer <your-jwt-token>"
```

## Database Schema

The backend uses MySQL with the following tables:

- **users**: Authentication and user information (auto-created)
- **customers**: Customer information with availability
- **products**: Products with base price
- **categories**: Optional product categories
- **orders**: Orders linked to customers
- **measurement_types**: Measurement type definitions
- **product_formulas**: Custom formulas per product and type
- **measurements**: Measurements with automatic price calculation

Make sure your MySQL database `alum_Factory` is set up with the provided schema.

## Error Handling

All API responses follow this format:

**Success:**
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error message",
  "errors": [ ... ] // Optional validation errors
}
```

## Security

- Passwords are hashed using bcryptjs
- JWT tokens for authentication
- User data isolation (users can only access their own data)
- CORS configured for specific origins
- Input validation using express-validator

## License

Private project

