# User Routes API Documentation

The following endpoints are provided for user management in the ACC API. All routes are prefixed with `/users` and require authentication via JWT unless otherwise noted.

## Endpoints

### 1. Create User
- **POST /users**
- Registers a new user with email, password, and optional profile information.
- Request body: `{ email, password, first_name, last_name, phone, date_of_birth }`
- Returns: The created user (without password).
- Notes: Fails if the email already exists.

### 2. Get User by ID
- **GET /users/:id**
- Retrieves a user by their unique user ID.
- Requires a valid JWT token.
- Returns: User object (without password).

### 3. Get All Users
- **GET /users**
- Retrieves all users in the system.
- Requires a valid JWT token.
- Returns: Array of user objects (without passwords).

### 4. Update User by ID
- **PUT /users**
- Updates user information by user ID.
- Request body must include `user_id` and fields to update.
- Requires a valid JWT token.
- Returns: Success message.

### 5. Activate User by Email
- **PUT /users/activateUser**
- Activates a user account by email (sets status to active).
- Request body: `{ email }`
- Requires a valid JWT token.
- Returns: Success message.

## Security & Middleware
- All routes (except user creation) require a valid JWT token in the `Authorization` header.
- Passwords are hashed before storage and never returned in responses.
- Audit logs are created for user creation and activation events.
- Internationalization (i18n) is supported via the `accept-language` header.

---

# Auth Routes API Documentation

The following endpoints handle authentication in the ACC API. These routes support login via email/password, Google ID, and Apple ID, and return JWT tokens for session management.

## Endpoints

### 1. User Authentication (Email & Password)
- **POST /userAuthentication**
- Authenticates a user using email and password.
- Request body: `{ email, password }`
- Returns: `{ user, token }` (user object without sensitive fields and a JWT token)
- On failure: Returns an error message.

### 2. Google Authentication
- **POST /api/auth/google**
- Authenticates a user using a Google ID token.
- Request body: `{ token }` (Google ID token)
- Returns: `{ user }` (Google user payload)
- On failure: Returns an error message.

### 3. Apple Authentication
- **POST /api/auth/apple**
- Authenticates a user using an Apple ID authorization code.
- Request body: `{ code }` (Apple authorization code)
- Returns: `{ user, tokens }` (Apple user info and tokens)
- On failure: Returns an error message.

## Security & Middleware
- Passwords are hashed and never returned in responses.
- JWT tokens are issued on successful authentication and must be used for protected endpoints.
- Audit logs are created for authentication attempts.
- Internationalization (i18n) is supported via the `accept-language` header.

---

# Two-Factor Authentication (2FA) Routes API Documentation

The following endpoints provide SMS-based two-factor authentication (2FA) functionality in the ACC API. All routes are prefixed with `/twofa`.

## Endpoints

### 1. Enable SMS 2FA
- **PUT /twofa/enableSNS**
- Enables SMS-based 2FA for a user and sends a verification code to their phone.
- Request body: `{ userId, phone }`
- Requires a valid JWT token.
- Returns: Success message or error.

### 2. Generate SMS Code
- **POST /twofa/generateSNS**
- Sends an SMS code to the user's phone for 2FA verification.
- Request body: `{ userId }`
- Returns: Success message or error.

### 3. Validate SMS Code
- **POST /twofa/validateSNS**
- Validates the SMS code entered by the user.
- Request body: `{ userId, code }`
- Requires a valid JWT token.
- Returns: Success message if the code is valid, error otherwise.

### 4. Generate QR Code
- **GET /twofa/generateQR/:eventId/:userId**
- Generates a QR code associated with a specific user and event.
- URL params: `eventId` (string), `userId` (string)
- Requires a valid JWT token.
- Returns: `{ qr: string }` — a base64-encoded QR code image containing the eventId and userId.

### 5. Validate QR Code
- **POST /twofa/validateQR**
- Validates a QR code for a specific user and event.
- Request body: `{ qrString, eventId, userId }`
- Requires a valid JWT token.
- Returns: `{ valid: true }` if the QR code is valid for the given user and event, `{ valid: false }` otherwise.

## Security & Middleware
- All endpoints require the `accept-language` header for internationalization (i18n) support.
- Most endpoints require a valid JWT token in the `Authorization` header.
- Codes are sent and validated using AWS SNS.
- Audit logs and error handling are implemented for traceability.

---

# Notification Routes API Documentation

The following endpoints provide notification-related functionality in the ACC API. All routes are prefixed with `/notification`.

## Endpoints

### 1. Send Password Reset Link
- **GET /notification/forgotPassword/:email**
- Sends a password reset link to the specified email address.
- URL param: `email` (string)
- Returns: Success message or error.
- Audit log and token manager entry created.

### 2. Validate Password Reset Token
- **GET /notification/validateResetPassword/:language**
- Validates the password reset token.
- URL param: `language` (string)
- Requires a valid JWT token in the `Authorization` header.
- Returns: Success message if token is valid, error otherwise.
- Audit log created.

### 3. Reset Password
- **POST /notification/resetPassword**
- Resets the user's password using a valid token.
- Request body: `{ email, password }`
- Requires a valid JWT token in the `Authorization` header.
- Returns: Success message, userId, and email or error.
- Password is hashed, confirmation email sent, audit log created.

### 4. Send Email Confirmation Link
- **GET /notification/confirmEmailAddress/:email**
- Sends a confirmation email to verify the user's email address.
- URL param: `email` (string)
- Returns: Success message and email or error.
- Audit log and token manager entry created.

## Security & Middleware
- All endpoints require the `accept-language` header for internationalization (i18n) support.
- Password reset and confirmation actions require a valid JWT token in the `Authorization` header.
- Audit logs are created for all notification events.
- Tokens are tracked and invalidated via the token manager.

# Picture Routes API Documentation

The following endpoints provide picture upload and access functionality in the ACC API. All routes are prefixed with `/pictures`. These endpoints generate pre-signed URLs for secure upload and retrieval of images (e.g., profile, event, or document pictures).

## Endpoints

### 1. Generate Upload URL
- **GET /pictures/:type**
- Generates a pre-signed URL for uploading a new picture of the specified type.
- URL param: `type` (string) — The type/category of the picture (e.g., `profile`, `event`, `document`).
- Returns: `{ photoURL: string, id: string }` — The pre-signed upload URL and a generated picture ID.
- No authentication required.
- Returns 401 if the type is missing or invalid, 500 on server or storage error.

### 2. Generate Access URL
- **GET /pictures/:type/:id**
- Retrieves a pre-signed URL to access a picture by its type and ID.
- URL params:
  - `type` (string) — The type/category of the picture.
  - `id` (string) — The unique picture ID.
- Returns: `{ photoURL: string }` — The pre-signed URL to access the picture.
- No authentication required.
- Returns 401 if the type or id is missing or invalid, 500 on server or storage error.

## Security & Middleware
- No authentication is required for generating or retrieving pre-signed URLs (public access).
- Input validation is performed for type and ID parameters.
- Internationalization (i18n) is supported via the `accept-language` header.
- Error handling is implemented for invalid input and storage errors.

# Event Routes API Documentation

The following endpoints provide event management functionality in the ACC API. All routes are prefixed with `/events`. These endpoints allow for creating, retrieving, and updating event information, as well as retrieving events for a specific user.

## Endpoints

### 1. Get Event by ID
- **GET /events/:id**
- Retrieves event details by its unique ID.
- URL param: `id` (string) — The unique event ID.
- Returns: `{ event: object }` — The event details.
- No authentication required.
- Returns 401 if the ID is missing or invalid, 500 on server or storage error.

### 2. Get All Future Events
- **GET /events**
- Retrieves all future events.
- Returns: `{ events: object[] }` — List of future events.
- No authentication required.
- Returns 500 on server or storage error.

### 3. Get User Events by User ID
- **GET /events/userEvents/:userId**
- Retrieves all events for a specific user.
- URL param: `userId` (string) — The unique user ID.
- Returns: `{ userEvents: object[] }` — List of the user's events.
- No authentication required.
- Returns 401 if the userId is missing or invalid, 500 on server or storage error.

### 4. Create Event
- **POST /events**
- Creates a new event.
- Body params:
  - `event_name` (string, required) — Name of the event.
  - `date` (string, required) — Date of the event.
  - `location` (string, required) — Location of the event.
  - Additional optional fields: `description`, `start_time`, `end_time`, `maximum_capacity`, `id_distrito`, `event_type_id`, `price`, `currency`, `whats_included`, `whats_bring`, `cancel_policy`, `created_by`, `updated_by`.
- Returns: `{ event: object, message: string }` — The created event and a success message.
- No authentication required.
- Returns 400 if required fields are missing or invalid, 500 on server or storage error.

### 5. Update Event
- **PUT /events**
- Updates an existing event.
- Body params:
  - `event_id` (string, required) — The unique event ID.
  - Any fields to update (e.g., `event_name`, `date`, `location`, etc.).
- Returns: `{ message: string }` — Success message.
- No authentication required.
- Returns 401 if `event_id` is missing or invalid, 500 on server or storage error.

## Security & Middleware
- No authentication is required for any event endpoints (public access).
- Input validation is performed for required parameters.
- Internationalization (i18n) is supported via the `accept-language` header.
- Error handling is implemented for invalid input and storage errors.
