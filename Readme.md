# Smart Cycle Market - Server

Backend API for Smart Cycle Market, a marketplace application built with Node.js, Express, TypeScript, and MongoDB.

## Features

### Authentication

- User registration with email verification
- Secure login/logout with JWT tokens
- Password reset functionality via email
- Profile management (update profile info and avatar)
- Token refresh mechanism
- Protected routes with authentication middleware

### Product Management

- Create, update, and delete product listings
- Upload and manage product images (Cloudinary integration)
- Browse products by category
- Get latest products
- View detailed product information
- User-specific product listings

### Supported Categories

- Automotive
- Beauty & Personal Care
- Books
- Electronics
- Fashion
- Fitness
- Home & Kitchen
- Sports & Outdoors
- Tools & Home Improvement
- Toys & Games

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js v5
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (jsonwebtoken) + bcrypt
- **File Upload**: Formidable + Cloudinary
- **Email**: Nodemailer
- **Validation**: Yup
- **Development**: ts-node-dev with hot reload

## Prerequisites

- Node.js (v14 or higher)
- MongoDB instance
- Cloudinary account (for image uploads)
- SMTP server or email service (for email verification and password reset)

## Installation

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the root directory with the following variables:

```env
PORT=8000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret

# Cloudinary
CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret

# Email (Nodemailer)
MAIL_HOST=your_smtp_host
MAIL_PORT=your_smtp_port
MAIL_USER=your_email
MAIL_PASS=your_email_password

# Frontend URL (for email links)
FRONTEND_URL=your_frontend_url
```

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Run production build
- `npm test` - Run tests (not configured yet)

## API Endpoints

### Authentication (`/api/auth`)

| Method | Endpoint                   | Description                    | Auth Required |
| ------ | -------------------------- | ------------------------------ | ------------- |
| POST   | `/sign-up`                 | Register new user              | No            |
| POST   | `/verify`                  | Verify email with token        | No            |
| POST   | `/sign-in`                 | Login user                     | No            |
| POST   | `/sign-out`                | Logout user                    | Yes           |
| GET    | `/profile`                 | Get current user profile       | Yes           |
| GET    | `/profile/:id`             | Get public user profile        | Yes           |
| PATCH  | `/update-profile`          | Update user profile            | Yes           |
| PATCH  | `/update-avatar`           | Update user avatar             | Yes           |
| GET    | `/verify-token`            | Generate new verification link | Yes           |
| POST   | `/refresh-token`           | Refresh access token           | No            |
| POST   | `/forget-pass`             | Request password reset         | No            |
| POST   | `/verify-pass-reset-token` | Verify password reset token    | No            |
| POST   | `/reset-pass`              | Reset password                 | No            |

### Products (`/api/product`)

| Method | Endpoint                     | Description                 | Auth Required |
| ------ | ---------------------------- | --------------------------- | ------------- |
| POST   | `/list`                      | Create new product listing  | Yes           |
| PATCH  | `/:id`                       | Update product              | Yes           |
| DELETE | `/:id`                       | Delete product              | Yes           |
| DELETE | `/image/:productId/:imageId` | Delete product image        | Yes           |
| GET    | `/detail/:id`                | Get product details         | Yes           |
| GET    | `/by-category/:category`     | Get products by category    | No            |
| GET    | `/latest`                    | Get latest products         | No            |
| GET    | `/listings`                  | Get user's product listings | Yes           |

## Project Structure

```
server/
├── src/
│   ├── cloud/              # Cloudinary configuration
│   ├── constants/          # App constants
│   ├── controllers/        # Route controllers
│   │   ├── auth.controller.ts
│   │   └── product.controller.ts
│   ├── db/                 # Database connection
│   ├── middlewares/        # Express middlewares
│   │   ├── file-parser.middleware.ts
│   │   ├── isAuth.middleware.ts
│   │   └── validator.ts
│   ├── models/             # Mongoose models
│   │   ├── auth-verification-token.model.ts
│   │   ├── password-reset-token.model.ts
│   │   ├── product.model.ts
│   │   └── user.model.ts
│   ├── public/             # Static files (email templates)
│   │   ├── reset-password.html
│   │   ├── verify.html
│   │   ├── js/
│   │   └── style/
│   ├── routes/             # API routes
│   │   ├── auth.route.ts
│   │   └── product.route.ts
│   ├── utils/              # Utility functions
│   │   ├── categories.ts
│   │   ├── helper.ts
│   │   ├── mail.ts
│   │   └── validationSchema.ts
│   └── index.ts            # App entry point
├── dist/                   # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
└── README.md
```

## Development

The server uses TypeScript with path aliases configured. The `tsconfig-paths` package resolves imports prefixed with `src/*` during development.

For production builds, `tsc-alias` transforms these paths to relative imports after TypeScript compilation.

## Error Handling

The application uses `express-async-error` to automatically catch async errors. A global error handler middleware catches all errors and returns a JSON response with the error message.

## Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Token refresh mechanism for long-lived sessions
- Email verification for new accounts
- Secure password reset flow
- Protected routes with authentication middleware

## Author

Shubham Kumar Prajapati
