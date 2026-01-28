# AlumFactory - Aluminum Factory Management System

## Overview

**AlumFactory** is a comprehensive business management application designed specifically for aluminum factory operations. It's a full-stack solution consisting of a React Native mobile/web application (built with Expo) and a Node.js/Express backend API with MySQL database. The system helps factory owners and workers manage products, customers, orders, measurements, and materials efficiently.

## What This Project Does

### Core Functionality

The AlumFactory system provides a complete business management solution for aluminum manufacturing operations, with the following key features:

#### 1. **Product Management**
- Create, edit, and delete products with unique product numbers
- Organize products by categories: Windows (חלון), Kips (קייפ), Doors (דלת), and Fixed (קבוע)
- Define custom pricing for each product
- Configure custom calculation formulas for each product type
- Support for complex formulas including:
  - Window types (1700, 7000, 7300, 7500, 2200, 2600, 9000, 9200, 9400, 7600)
  - Options for "בלי ארגז" (without box) variants
  - Custom measurement fields (width, length, angles, etc.)

#### 2. **Customer Management**
- Maintain a complete customer database
- Store customer information: name, phone, address
- Track customer availability status
- Search and filter customers
- Export customer data

#### 3. **Order Management**
- Create and manage orders linked to customers
- Track order details: name, date, price, status
- Associate multiple measurements with each order
- Search and filter orders
- Export order reports

#### 4. **Measurement & Calculation System**
- Record detailed measurements for products (width, length, and custom fields)
- Automatic price calculation based on:
  - Product base price
  - Custom formulas defined per product
  - Measurement values (width, length)
  - Special calculations for shutters (תריס הזזה)
  - Taris (תריס) calculations
- Support for multiple measurement types:
  - Window measurements (ע+ת משקוף, מזוזה, צד+שולב, רשת, הלגשות, זגג, זווית)
  - Kip measurements
  - Door measurements
- Real-time formula evaluation and validation
- Support for complex mathematical expressions in formulas

#### 5. **Materials Management**
- Track materials inventory
- Manage material types and quantities
- Link materials to products and orders

#### 6. **Dashboard & Analytics**
- Overview of business metrics
- Quick access to all modules
- Statistics on customers, orders, products, and measurements
- User-specific factory information display

#### 7. **Multi-Language Support**
- Full bilingual interface (Hebrew and English)
- Right-to-Left (RTL) support for Hebrew
- Language switching functionality
- Localized content throughout the application

#### 8. **User Authentication & Security**
- Secure user registration and login
- JWT-based authentication
- User data isolation (each user can only access their own data)
- Factory name association per user
- Password hashing with bcrypt

#### 9. **Export & Reporting**
- Export customer lists
- Export order reports
- Export measurement data
- Share functionality for reports
- Print-ready formats

## Technical Architecture

### Frontend (React Native/Expo)
- **Framework**: Expo Router with file-based routing
- **Language**: TypeScript
- **State Management**: React Context API
- **UI Components**: Custom themed components with dark/light mode support
- **Platforms**: iOS, Android, and Web
- **Key Features**:
  - Responsive design (mobile and desktop)
  - Dark/Light theme support
  - Haptic feedback
  - Offline-capable data management

### Backend (Node.js/Express)
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcrypt for password hashing, CORS configuration
- **API**: RESTful API with comprehensive CRUD operations

### Database Schema
- **users**: User accounts and authentication
- **customers**: Customer information
- **products**: Product catalog with pricing
- **categories**: Product category definitions
- **orders**: Order records
- **measurement_types**: Measurement type definitions
- **product_formulas**: Custom formulas per product
- **measurements**: Measurement records with calculated prices
- **materials**: Material inventory

## Key Features & Capabilities

### Formula System
The system includes a sophisticated formula evaluation engine that:
- Supports mathematical expressions using width, length, and custom variables
- Validates formulas before saving
- Calculates prices automatically based on measurements
- Handles special cases like shutters and taris
- Supports conditional calculations based on product type

### Measurement Fields
Different product categories have specific measurement fields:
- **Windows (חלון)**: Frame width, doorpost, side+combine, mesh dimensions, glazing dimensions, angles
- **Kips (קייפ)**: Wing width, mesh dimensions, glazing dimensions, frame width
- **Doors (דלת)**: Wing width, mesh dimensions, glazing dimensions, frame width
- **Fixed (קבוע)**: Custom fields based on product configuration

### Business Logic
- Automatic price calculation from measurements
- Order-to-customer relationships
- Measurement-to-order relationships
- Product-to-formula relationships
- User-specific data isolation

## Use Cases

This system is designed for:
1. **Factory Owners**: Manage their entire aluminum manufacturing business
2. **Sales Teams**: Create quotes, manage customers, and track orders
3. **Production Teams**: Record measurements and calculate material requirements
4. **Administrators**: Maintain product catalogs, pricing, and formulas

## Project Structure

```
react-native-project/
├── alumFactory/              # Frontend React Native/Expo app
│   ├── app/                  # Expo Router pages
│   │   ├── (tabs)/           # Tab navigation screens
│   │   │   ├── dashboard.tsx
│   │   │   ├── products.tsx
│   │   │   ├── customers.tsx
│   │   │   ├── orders.tsx
│   │   │   ├── measurements.tsx
│   │   │   └── materials.tsx
│   │   ├── login.tsx
│   │   └── signup.tsx
│   ├── components/           # Reusable UI components
│   ├── contexts/             # React Context providers
│   ├── constants/            # App constants and configurations
│   ├── utils/                # Utility functions
│   └── hooks/                # Custom React hooks
│
└── alumFactory-backend/      # Backend API server
    ├── routes/               # API route handlers
    ├── models/               # Database models
    ├── middleware/           # Express middleware
    ├── config/             # Configuration files
    └── utils/                # Backend utilities
```

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MySQL database
- npm or yarn
- Expo CLI (for mobile development)

### Installation
1. **Backend Setup**:
   ```bash
   cd alumFactory-backend
   npm install
   # Configure .env file with database credentials
   npm start
   ```

2. **Frontend Setup**:
   ```bash
   cd alumFactory
   npm install
   # Configure .env file with API endpoint
   npm start
   ```

## Summary

**AlumFactory** is a specialized business management system for aluminum manufacturing operations. It streamlines the entire workflow from customer management to order processing, measurement recording, and automatic price calculation. The system's strength lies in its custom formula engine that allows businesses to define complex pricing rules based on product measurements, making it ideal for custom aluminum fabrication where pricing depends on dimensions and product specifications.

The application supports both Hebrew and English, making it accessible to Israeli aluminum factories, and provides a modern, responsive interface that works on mobile devices, tablets, and desktop computers.
