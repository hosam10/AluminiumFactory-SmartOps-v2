# AlumFactory Copy

A React Native application built with Expo Router for managing aluminum factory operations, including products, customers, orders, and measurements.

## Features

- **Authentication**: Login and signup functionality
- **Products Management**: Create, edit, and manage products with custom formulas
- **Customers Management**: Manage customer information with availability status
- **Orders Management**: Create and track orders with automatic price calculation
- **Measurements Management**: Calculate measurements based on product formulas
- **Dashboard**: Overview of all data with real-time statistics
- **Search & Print**: Search functionality and print reports for all tables

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI

### Installation

1. Navigate to the project directory:
```bash
cd alumFactory-copy
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

### Running on Different Platforms

- **Web**: `npm run web`
- **iOS**: `npm run ios`
- **Android**: `npm run android`

## Project Structure

```
alumFactory-copy/
├── app/                    # App screens and routing
│   ├── (tabs)/            # Tab navigation screens
│   ├── login.tsx          # Login screen
│   └── signup.tsx         # Signup screen
├── components/            # Reusable components
├── contexts/              # React contexts (Auth, Data)
├── constants/             # Constants and theme
├── hooks/                 # Custom hooks
├── utils/                 # Utility functions
└── assets/                # Images and static assets
```

## Technologies Used

- React Native
- Expo Router
- TypeScript
- React Context API
- Expo Haptics
- Expo Symbols

## License

Private project

