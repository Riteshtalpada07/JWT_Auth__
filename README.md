# JWT Authentication API

A Node.js and Express authentication API built with MongoDB, Mongoose, JWT, cookie-based refresh tokens, OTP email verification, and session revocation.

## Project Overview

This project provides a complete authentication system for registering users, verifying email with OTP, logging in, refreshing access tokens, retrieving the current user, and logging out from one or all devices.

The API stores users in MongoDB and uses JSON Web Tokens for authentication. Access tokens are short-lived and sent in the response body, while refresh tokens are stored in an HTTP-only cookie and tracked as hashed session records in the database.

## Features

- User registration with username, email, and password
- Email verification using generated OTP
- OTP sent through Gmail using Nodemailer and App Password authentication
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
- **Authentication:** JWT (JSON Web Token)
- **Email:** Nodemailer with Gmail SMTP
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
│   ├── controllers/
│   │   └── auth.controller.js
│   ├── models/
│   │   ├── otp.model.js
│   │   ├── session.model.js
│   │   └── user.model.js
│   ├── routes/
│   │   └── auth.routes.js
│   ├── services/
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
PORT=3000

MONGO_URI=

JWT_SECRET=

GOOGLE_USER=
GOOGLE_APP_PASSWORD=
```

### Variable Description

| Variable | Description |
|----------|-------------|
| PORT | Server port number |
| MONGO_URI | MongoDB connection URI |
| JWT_SECRET | Secret key used to sign and verify JWTs |
| GOOGLE_USER | Gmail account used to send OTP emails |
| GOOGLE_APP_PASSWORD | Gmail App Password used by Nodemailer |

## Gmail Setup

To send OTP emails through Gmail:

1. Enable 2-Step Verification on your Google account.
2. Generate a Gmail App Password.
3. Copy the generated 16-character password.
4. Add it to your `.env` file.

Example:

```env
GOOGLE_USER=yourgmail@gmail.com
GOOGLE_APP_PASSWORD=abcdefghijklmnop
```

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

The server runs on:

```txt
http://localhost:3000
```

Base API URL:

```txt
http://localhost:3000/api/auth
```

## API Routes

### Register User

```http
POST /api/auth/register
```

Request Body:

```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```

Description:

- Creates a new user
- Hashes the password
- Generates an OTP
- Stores the OTP hash
- Sends the OTP email

---

### Verify Email

```http
POST /api/auth/verify-email
```

Request Body:

```json
{
  "email": "john@example.com",
  "otp": "123456"
}
```

Description:

- Verifies the OTP
- Marks the user as verified

---

### Login

```http
POST /api/auth/login
```

Request Body:

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Response:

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

Description:

- Authenticates the user
- Generates access and refresh tokens
- Stores a hashed refresh token in the database
- Sets a refresh token HTTP-only cookie

---

### Get Current User

```http
GET /api/auth/getme
```

Headers:

```http
Authorization: Bearer ACCESS_TOKEN_HERE
```

Description:

Returns the authenticated user's profile.

---

### Refresh Access Token

```http
GET /api/auth/refresh-token
```

Description:

Uses the refresh token cookie to create a new access token and rotate the refresh token.

---

### Logout Current Device

```http
GET /api/auth/logout
```

Description:

Revokes the current session and clears the refresh token cookie.

---

### Logout All Devices

```http
GET /api/auth/logout-all
```

Description:

Revokes all active sessions for the authenticated user and clears the refresh token cookie.

## Authentication Flow

1. User registers with username, email, and password.
2. Backend creates the account and sends an OTP email.
3. User verifies the email using the OTP.
4. User logs in with email and password.
5. Backend returns an access token and sets a refresh token cookie.
6. Client sends the access token in the Authorization header.
7. When the access token expires, the client calls the refresh token endpoint.
8. User can logout from one device or all devices.

## Database Models

### User Model

Collection: `users`

| Field | Description |
|---------|-------------|
| username | Unique username |
| email | Unique email |
| password | SHA-256 hashed password |
| verified | Email verification status |

### OTP Model

Collection: `otps`

| Field | Description |
|---------|-------------|
| email | User email |
| user | Reference to user |
| otpHash | SHA-256 hashed OTP |
| timestamps | Enabled |

### Session Model

Collection: `sessions`

| Field | Description |
|---------|-------------|
| user | Reference to user |
| refreshTokenHash | SHA-256 hashed refresh token |
| ip | Login IP address |
| userAgent | Browser/device information |
| revoked | Session revocation status |
| timestamps | Enabled |

## Security Notes

- Passwords are hashed using SHA-256.
- OTPs are stored as SHA-256 hashes.
- Refresh tokens are stored as hashed values in the database.
- Refresh token cookies should use:
  - `httpOnly: true`
  - `secure: true`
  - `sameSite: "strict"`
- For production applications, use bcrypt or Argon2 instead of SHA-256 for passwords.
- Always use HTTPS in production.

## Future Improvements

- Replace SHA-256 password hashing with bcrypt
- Add password reset functionality
- Add email templates
- Add rate limiting
- Add Swagger API documentation
- Add automated tests

## License

ISC