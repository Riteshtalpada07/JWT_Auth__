# JWT Authentication API

A Node.js and Express authentication API built with MongoDB, Mongoose, JWT, cookie-based refresh tokens, OTP email verification, and session revocation.

## Project Overview

This project provides a complete authentication system for registering users, verifying email with OTP, logging in, refreshing access tokens, retrieving the current user, and logging out from one or all devices.

The API stores users in MongoDB and uses JSON Web Tokens for authentication. Access tokens are short-lived and sent in the response body, while refresh tokens are stored in an HTTP-only cookie and tracked as hashed session records in the database.

## Features

- User registration with username, email, and password
- Email verification using generated OTP
- OTP sent through Gmail using Nodemailer OAuth2
- Password hashing with SHA-256
- Login with email and password
- JWT access token generation
- HTTP-only refresh token cookie
- Refresh token rotation
- Session tracking with IP address and user agent
- Get current authenticated user
- Logout from current device
- Logout from all devices
- MongoDB connection using Mongoose
- Express route structure under `/api/auth`
- Development server with Nodemon

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB
- **ODM:** Mongoose
- **Authentication:** JSON Web Token
- **Email:** Nodemailer with Gmail OAuth2
- **Environment Variables:** dotenv
- **Request Logging:** Morgan
- **Cookie Parsing:** cookie-parser
- **Module System:** ES Modules

## Project Structure

```txt
jwt-authentication/
├── server.js
├── src/
│   ├── app.js
│   ├── config/
│   │   ├── config.js
│   │   └── database.js
│   ├── controlers/
│   │   └── auth.controler.js
│   ├── models/
│   │   ├── otp.model.js
│   │   ├── session.model.js
│   │   └── user.model.js
│   ├── routes/
│   │   └── auth.routes.js
│   ├── servecies/
│   │   └── email.service.js
│   └── utils/
│       └── utils.js
├── package.json
├── package-lock.json
└── .env
```

## Environment Variables

Create a `.env` file in the project root.

```env
MONGO_URI=
JWT_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REFRESH_TOKEN=
GOOGLE_USER=
```

### Variable Description

| Variable | Description |
| --- | --- |
| `MONGO_URI` | MongoDB connection URI |
| `JWT_SECRET` | Secret key used to sign and verify JWTs |
| `GOOGLE_CLIENT_ID` | Gmail OAuth2 client ID |
| `GOOGLE_CLIENT_SECRET` | Gmail OAuth2 client secret |
| `GOOGLE_REFRESH_TOKEN` | Gmail OAuth2 refresh token |
| `GOOGLE_USER` | Gmail account used to send OTP emails |

## Installation

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Start without Nodemon:

```bash
node server.js
```

The server listens on port `3000`.

Default API base URL:

```txt
http://localhost:3000/api/auth
```

## API Routes

### Register User

```http
POST /api/auth/register
```

Request body:

```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```

Description: Creates a new user, stores a hashed password, generates an OTP, stores the OTP hash, and sends the OTP to the user's email.

---

### Verify Email

```http
GET /api/auth/verify-email
```

Request body:

```json
{
  "email": "john@example.com",
  "otp": "123456"
}
```

Description: Verifies the user's email using the OTP and marks the user as verified.

---

### Login

```http
POST /api/auth/login
```

Request body:

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Response includes:

```json
{
  "message": "logged in successfully",
  "user": {
    "username": "johndoe",
    "email": "john@example.com"
  },
  "accessToken": "ACCESS_TOKEN_HERE"
}
```

Description: Authenticates the user, creates an access token and refresh token, stores the refresh token hash in the sessions collection, and sets the refresh token as an HTTP-only cookie.

---

### Get Current User

```http
GET /api/auth/getme
Authorization: Bearer ACCESS_TOKEN_HERE
```

Description: Returns the authenticated user's profile using the access token.

---

### Refresh Access Token

```http
GET /api/auth/refresh-token
```

Description: Uses the refresh token cookie to create a new access token and rotate the refresh token.

---

### Logout Current Device

```http
GET /api/auth/logout
```

Description: Revokes the current session and clears the refresh token cookie.

---

### Logout All Devices

```http
GET /api/auth/logout-all
```

Description: Revokes all active sessions for the authenticated user and clears the refresh token cookie.

## Authentication Flow

1. User registers with username, email, and password.
2. Backend creates the user and sends an OTP email.
3. User verifies email by submitting the OTP.
4. User logs in with email and password.
5. Backend returns an access token and stores a refresh token in an HTTP-only cookie.
6. Client sends the access token in the `Authorization` header for protected requests.
7. When the access token expires, the client calls the refresh token route.
8. User can logout from the current device or all devices.

## Database Models

### User Model

Collection: `users`

Fields:

- `username`: required, unique
- `email`: required, unique
- `password`: required, stored as a SHA-256 hash
- `verified`: boolean, default `false`

### OTP Model

Collection: `otps`

Fields:

- `email`: required
- `user`: reference to `users`
- `otpHash`: required SHA-256 hash of the generated OTP
- `timestamps`: enabled

### Session Model

Collection: `sessions`

Fields:

- `user`: reference to `users`
- `refreshTokenHash`: required SHA-256 hash of the refresh token
- `ip`: IP address of the login request
- `userAgent`: browser/device user agent
- `revoked`: boolean, default `false`
- `timestamps`: enabled

## Important Notes

- The application uses SHA-256 hashing for passwords and OTPs. For production, use a password hashing library such as bcrypt or Argon2.
- The refresh token cookie is configured as `httpOnly`, `secure`, and `strict`. In production, use HTTPS so secure cookies work correctly.
- The email service uses Gmail OAuth2, so Google OAuth credentials are required before email sending works.
- The project currently has no test script configured.
- The current entry file is `server.js`.

## License

ISC
