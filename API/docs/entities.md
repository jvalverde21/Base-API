# Entity: Users

The `Users` entity represents a user account in the system. Below are the fields, types, and descriptions for the `users` table/model.

| Field           | Type      | Required | Description                                                                 |
|-----------------|-----------|----------|-----------------------------------------------------------------------------|
| user_id         | UUID      | Yes      | Unique identifier for the user (primary key).                               |
| email           | String    | Yes      | User's email address.                                                       |
| password        | String    | No       | User's hashed password (nullable for social signups).                       |
| first_name      | String    | No       | User's first name.                                                          |
| last_name       | String    | No       | User's last name.                                                           |
| status          | Integer   | Yes      | User status: 0 = inactive, 1 = pending activation, 2 = active.              |
| phone           | String    | No       | User's phone number.                                                        |
| date_of_birth   | Date      | No       | User's date of birth.                                                       |
| created_at      | Date      | Yes      | Timestamp when the user was created.                                        |
| updated_at      | Date      | Yes      | Timestamp when the user was last updated.                                   |
| role_id         | UUID      | No       | Role identifier (foreign key to roles table).                               |
| signup_method   | Integer   | No       | Signup method: 0 = Email, 1 = Google, 2 = Apple.                            |
| twofa_enabled   | Boolean   | No       | Whether two-factor authentication is enabled for the user.                   |

## Notes
- The `users` table uses UUIDs for primary keys.
- The `status` and `signup_method` fields are enums represented as integers.
- Timestamps are managed by the application.
- Nullable fields are optional and may be empty depending on the signup method.

---

# Entity: AuditLogs

The `AuditLogs` entity records audit events and actions performed in the system. Below are the fields, types, and descriptions for the `audit_logs` table/model.

| Field        | Type   | Required | Description                                                      |
|--------------|--------|----------|------------------------------------------------------------------|
| id           | UUID   | Yes      | Unique identifier for the audit log entry (primary key).         |
| user_id      | UUID   | No       | Identifier of the user who performed the action (nullable).      |
| event_type   | String | Yes      | Type of event (e.g., login, update, delete).                     |
| event_status | String | Yes      | Status of the event (e.g., success, failure).                    |
| ip_address   | String | No       | IP address from which the event was performed (nullable).        |
| user_agent   | String | No       | User agent string of the client (nullable).                      |
| metadata     | String | No       | Additional metadata or context for the event (nullable).         |
| created_at   | Date   | Yes      | Timestamp when the audit log entry was created.                  |

## Notes
- The `audit_logs` table uses UUIDs for primary keys.
- Nullable fields may be empty depending on the event context.
- The `metadata` field can store extra information as a string (e.g., JSON).

---

# Entity: Roles

The `Roles` entity defines user roles within the system, controlling access and permissions. Below are the fields, types, and descriptions for the `roles` table/model.

| Field       | Type   | Required | Description                                                    |
|-------------|--------|----------|----------------------------------------------------------------|
| role_id     | UUID   | Yes      | Unique identifier for the role (primary key).                  |
| role_name   | String | Yes      | Name of the role (e.g., Admin, User, Manager).                 |
| description | String | No       | Description of the role and its purpose (nullable).            |
| status      | Int    | Yes      | Status: 0 = inactive, 1 = active.                              |
| created_at  | Date   | Yes      | Timestamp when the role was created.                           |
| updated_at  | Date   | No       | Timestamp when the role was last updated (nullable).           |

## Notes
- The `roles` table uses UUIDs for primary keys.
- The `status` field is an enum represented as an integer.
- Nullable fields may be empty depending on the context.

---

# Entity: Events

The `Events` entity represents an event scheduled at a center. Below are the fields, types, and descriptions for the `events` table/model.

| Field              | Type    | Required | Description                                                      |
|--------------------|---------|----------|------------------------------------------------------------------|
| event_id           | UUID    | Yes      | Unique identifier for the event (primary key).                   |
| event_name         | String  | Yes      | Name of the event.                                               |
| description        | String  | No       | Optional description of the event.                               |
| status             | Integer | Yes      | Event status: 0 = inactive, 1 = active.                          |
| date               | Date    | Yes      | Date of the event.                                               |
| start_time         | String  | Yes      | Start time of the event (format: 'HH:mm:ss').                    |
| end_time           | String  | Yes      | End time of the event (format: 'HH:mm:ss').                      |
| location           | String  | Yes      | Location where the event will take place.                        |
| maximum_capacity   | Number  | Yes      | Maximum number of participants allowed.                          |
| created_at         | Date    | Yes      | Timestamp when the event was created.                            |
| created_by         | String  | Yes      | User ID of the creator of the event.                             |
| updated_at         | Date    | Yes      | Timestamp when the event was last updated.                       |
| updated_by         | String  | Yes      | User ID of the last updater of the event.                        |
| id_distrito        | Number  | Yes      | District identifier (foreign key to districts table).            |
| event_type_id      | String  | Yes      | Event type identifier (foreign key to event_types).              |
| price              | Number  | Yes      | Price for attending the event.                                   |
| currency           | String  | Yes      | Currency code for the price (e.g., USD, CRC).                    |
| whats_included     | String  | No       | Optional description of what is included in the event.           |
| whats_bring        | String  | No       | Optional description of what participants should bring.          |
| cancel_policy      | String  | No       | Optional description of the event's cancellation policy.         |

## Notes
- The `events` table uses UUIDs for primary keys.
- `status` is an enum represented as an integer: 0 for inactive, 1 for active.
- `start_time` and `end_time` are stored as strings in 'HH:mm:ss' format.
- `description`, `whats_included`, `whats_bring`, and `cancel_policy` are optional fields.

---

# Entity: UserInvitations

The `UserInvitations` entity tracks invitations sent to users for joining the system. Below are the fields, types, and descriptions for the `user_invitations` table/model.

| Field           | Type   | Required | Description                                                      |
|-----------------|--------|----------|------------------------------------------------------------------|
| invitation_id   | UUID   | Yes      | Unique identifier for the invitation (primary key).              |
| user_id         | UUID   | Yes      | Identifier of the user who sent the invitation (primary key).    |
| invitation_date | Date   | Yes      | Date when the invitation was sent.                               |
| email_invited   | String | No       | Email address of the invited user (nullable).                    |

## Notes
- The `user_invitations` table uses a composite primary key: `invitation_id` and `user_id`.
- Nullable fields may be empty depending on the context.

---

# Entity: UserEvents

The `UserEvents` entity represents the association between users and events, tracking registration, status, and verification for event participation.

| Field         | Type    | Required |Description                                                            |
|---------------|---------|----------|-----------------------------------------------------------------------|
| user_id       | UUID    | Yes      | Unique identifier for the user (composite primary key, foreign key to users).|
| event_id      | UUID    | Yes      | Unique identifier for the event (composite primary key, foreign key to events).|
| registered_at | Date    | Yes      | Timestamp when the user registered for the event.                     |
| status        | Integer | Yes      | Registration status: 0 = inactive, 1 = active.                        |
| updated_at    | Date    | No       | Timestamp when the registration was last updated.                     |
| verified      | Boolean | No       | Whether the user's participation in the event has been verified.      |
| verified_at   | Date    | No       | Timestamp when the user's participation was verified.                 |

## Notes
- The `user_events` table uses a composite primary key (`user_id`, `event_id`).
- `status` is an enum represented as an integer: 0 for inactive, 1 for active.
- `verified` and `verified_at` are used to track event attendance or validation.
- Nullable fields (`updated_at`, `verified`, `verified_at`) may be empty if not applicable.
---

# Entity: TokenManager

The `TokenManager` entity tracks JWT tokens used for authentication and notification flows, such as password resets and email confirmations. Below are the fields, types, and descriptions for the `token_manager` table/model.

| Field       | Type   | Required | Description                                                      |
|-------------|--------|----------|------------------------------------------------------------------|
| token       | String | Yes      | JWT token string (primary key).                                  |
| user_id     | UUID   | Yes      | Identifier of the user associated with the token.                |
| used        | Bool   | Yes      | Indicates if the token has been used (true/false).               |
| created_at  | Date   | Yes      | Timestamp when the token was created.                            |
| expires_in  | String | Yes      | Token expiration duration (e.g., '1h', '24h').                   |

## Notes
- The `token_manager` table uses the `token` field as the primary key.
- Tokens are tracked for security, auditing, and invalidation purposes.
- The `used` field helps prevent token reuse.
- Expiration is managed via the `expires_in` field.
---

# Entity: CenterHours

The `CenterHours` entity represents the operating schedule for a center. Below are the fields, types, and descriptions for the `center_hours` table/model.

| Field        | Type      | Required | Description                                                      |
|--------------|-----------|----------|------------------------------------------------------------------|
| id           | UUID      | Yes      | Unique identifier for the center hours record (primary key).     |
| center_id    | String    | Yes      | Foreign key referencing the center.                              |
| day_of_week  | String    | Yes      | Day of the week (e.g., 'Monday', 'Tuesday', or numeric 0-6).    |
| open_time    | Integer   | Yes      | Opening time (should be TIME or String, e.g., '08:00').         |
| close_time   | Time      | Yes      | Closing time (should be TIME or String, e.g., '17:00').         |
| is_closed    | Boolean   | Yes      | Indicates if the center is closed on this day.                   |
| notes        | String    | No       | Optional notes (e.g., 'Holiday hours').                          |
| created_at   | Date      | Yes      | Timestamp when the record was created.                           |
| updated_at   | Date      | No       | Timestamp when the record was last updated.                      |

## Notes
- `day_of_week` can be a string (e.g., 'Monday') or integer (0=Sunday, 6=Saturday).
- `open_time` and `close_time` should ideally be stored as TIME or string in 'HH:mm' format.
- `is_closed` is a boolean indicating if the center is closed on that day.
- `notes` is optional and can be used for special remarks or exceptions.
---

# Entity: Centers

The `Centers` entity represents a physical or organizational center within the system. Below are the fields, types, and descriptions for the `centers` table/model.

| Field        | Type    | Required | Description                                              |
|--------------|---------|----------|----------------------------------------------------------|
| center_id    | UUID    | Yes      | Unique identifier for the center (primary key).          |
| center_name  | String  | Yes      | Name of the center.                                      |
| description  | String  | No       | Optional description of the center.                      |
| address      | String  | Yes      | Physical address of the center.                          |
| id_distrito  | Integer | Yes      | District identifier (foreign key to districts table).    |
| status       | Integer | Yes      | Center status: 0 = inactive, 1 = active.                 |
| created_at   | Date    | Yes      | Timestamp when the center was created.                   |
| updated_at   | Date    | No       | Timestamp when the center was last updated.              |

## Notes
- The `centers` table uses UUIDs for primary keys.
- `status` is an enum represented as an integer: 0 for inactive, 1 for active.
- `description` and `updated_at` are optional fields.
---

# Entity: Classes

The `Classes` entity represents a scheduled class at a center. Below are the fields, types, and descriptions for the `classes` table/model.

| Field         | Type    | Required | Description                                              |
|---------------|---------|----------|----------------------------------------------------------|
| class_id      | UUID    | Yes      | Unique identifier for the class (primary key).           |
| center_id     | UUID    | Yes      | Foreign key referencing the center.                      |
| class_name    | String  | Yes      | Name of the class.                                       |
| description   | String  | No       | Optional description of the class.                       |
| status        | Integer | Yes      | Class status: 0 = inactive, 1 = active.                  |
| start_time    | Time    | Yes      | Start time of the class.                                 |
| end_time      | Time    | Yes      | End time of the class.                                   |
| capacity      | Integer | Yes      | Maximum number of participants allowed.                  |
| notes         | String  | No       | Optional notes about the class.                          |
| instructor_id | UUID    | Yes      | Foreign key referencing the instructor.                  |
| created_at    | Date    | Yes      | Timestamp when the class was created.                    |
| updated_at    | Date    | No       | Timestamp when the class was last updated.               |

## Notes
- The `classes` table uses UUIDs for primary keys.
- `status` is an enum represented as an integer: 0 for inactive, 1 for active.
- `description`, `notes`, and `updated_at` are optional fields.
---

# Entity: EventTypes

The `EventTypes` entity represents the classification or category of events in the system. Below are the fields, types, and descriptions for the `event_types` table/model.

| Field        | Type    | Required | Description                                         |
|--------------|---------|----------|-----------------------------------------------------|
| id           | UUID    | Yes      | Unique identifier for the event type (primary key). |
| event_type   | String  | Yes      | Name of the event type/category.                    |
| description  | String  | No       | Optional description of the event type.             |
| status       | Integer | Yes      | Status: 0 = inactive, 1 = active.                   |
| created_at   | Date    | Yes      | Timestamp when the event type was created.          |
| updated_at   | Date    | No       | Timestamp when the event type was last updated.     |

## Notes
- The `event_types` table uses UUIDs for primary keys.
- `status` is an enum represented as an integer: 0 for inactive, 1 for active.
- `description` and `updated_at` are optional fields.
---

# Entity: Instructors

The `Instructors` entity represents an instructor associated with a center. Below are the fields, types, and descriptions for the `instructors` table/model.

| Field         | Type    | Required | Description                                              |
|---------------|---------|----------|----------------------------------------------------------|
| instructor_id | UUID    | Yes      | Unique identifier for the instructor (primary key).      |
| center_id     | String  | Yes      | Foreign key referencing the center.                      |
| first_name    | String  | Yes      | Instructor's first name.                                 |
| last_name     | String  | Yes      | Instructor's last name.                                  |
| email         | String  | No       | Instructor's email address.                              |
| phone         | String  | No       | Instructor's phone number.                               |
| notes         | String  | No       | Optional notes about the instructor.                     |
| status        | Integer | Yes      | Status: 0 = inactive, 1 = active.                        |
| created_at    | Date    | Yes      | Timestamp when the instructor was created.               |
| updated_at    | Date    | No       | Timestamp when the instructor was last updated.          |

## Notes
- The `instructors` table uses UUIDs for primary keys.
- `status` is an enum represented as an integer: 0 for inactive, 1 for active.
- `email`, `phone`, `notes`, and `updated_at` are optional fields.
---

# Entity: Plans

The `Plans` entity represents a membership, subscription, or service package offered by the system. Below are the fields, types, and descriptions for the `plans` table/model.

| Field         | Type    | Required | Description                                                      |
|---------------|---------|----------|------------------------------------------------------------------|
| plan_id       | UUID    | Yes      | Unique identifier for the plan (primary key).                    |
| plan_name     | String  | Yes      | Name of the plan.                                                |
| description   | String  | No       | Optional description of the plan.                                |
| duration      | Integer | Yes      | Duration of the plan (e.g., 12, 24).                             |
| duration_unit | String  | Yes      | Unit for duration (e.g., hours, months, years).                  |
| benefits      | String  | No       | Optional description of benefits included in the plan.           |
| price         | Number  | Yes      | Price of the plan.                                               |
| currency      | String  | Yes      | Currency code (e.g., USD, EUR).                                  |
| status        | Integer | Yes      | Status: 0 = inactive, 1 = active.                                |
| created_at    | Date    | Yes      | Timestamp when the plan was created.                             |
| updated_at    | Date    | No       | Timestamp when the plan was last updated.                        |

## Notes
- The `plans` table uses UUIDs for primary keys.
- `status` is an enum represented as an integer: 0 for inactive, 1 for active.
- `description`, `benefits`, and `updated_at` are optional fields.
- `duration_unit` allows flexibility for different types of plans.
---

# Entity: UserPlans

The `UserPlans` entity represents the association between a user and a plan, tracking the user's subscription or enrollment status.

| Field       | Type    | Required | Description                                              |
|-------------|---------|----------|----------------------------------------------------------|
| user_id     | UUID    | Yes      | Unique identifier for the user (foreign key).            |
| plan_id     | UUID    | Yes      | Unique identifier for the plan (foreign key).            |
| status      | Integer | Yes      | Status: 0 = inactive, 1 = active.                        |
| created_at  | Date    | Yes      | Timestamp when the user-plan association was created.     |
| updated_at  | Date    | No       | Timestamp when the association was last updated.          |

## Notes
- The `user_plans` table uses a composite key (`user_id`, `plan_id`).
- `status` is an enum represented as an integer: 0 for inactive, 1 for active.
- `updated_at` is optional and may be null.