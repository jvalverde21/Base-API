# Authentication Overview

The ACC API supports three authentication methods and uses JWT tokens for secure, stateless session management.

## Authentication Methods

### 1. Email and Password
- Users can register and log in using their email address and a password.
- Passwords are securely hashed before being stored in the database.
- On successful login, a JWT token is issued to the user.

### 2. Google ID
- Users can authenticate using their Google account.
- The client obtains a Google ID token and sends it to the API.
- The API verifies the token with Google and, if valid, issues a JWT token.

### 3. Apple ID
- Users can authenticate using their Apple account.
- The client obtains an Apple ID token and sends it to the API.
- The API verifies the token with Apple and, if valid, issues a JWT token.

## JWT Token
- After successful authentication (by any method), the API returns a JWT token.
- The JWT contains user identification and authorization claims.
- The token must be included in the `Authorization` header as `Bearer <token>` for all protected endpoints.
- JWT tokens are signed and have an expiration time for security.

## Security Considerations
- Passwords are never stored in plain text.
- JWT tokens are signed and validated on every request.
- Social login tokens (Google/Apple) are verified with their respective providers.
- Sensitive endpoints require a valid JWT token.

## Endpoints (Examples)
- `POST /api/userAuthentication` — Login with email and password
- `POST /api/auth/google` — Login with Google ID token
- `POST /api/auth/apple` — Login with Apple ID token

---
