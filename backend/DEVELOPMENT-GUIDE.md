# Backend Development Cheat Sheet

This document records the backend architecture, implementation details, important commands, and verification steps for the Web Scraping Dashboard project.

It will be extended incrementally as each backend module is implemented.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express 5 | REST API framework |
| TypeScript | Type-safe backend development |
| PostgreSQL | Relational database |
| Prisma ORM 7 | Database schema, migrations, and data access |
| JWT | Authentication using access tokens |
| bcryptjs | Password hashing and verification |
| Redis | Caching and background-job infrastructure (planned) |
| BullMQ | Background job processing (planned) |
| Cheerio | HTML parsing and content extraction (planned) |
| Playwright | Browser-based scraping (planned) |

---

# 1. Database Foundation — Prisma + PostgreSQL

## 1.1 Objective

Establish the database foundation for the Web Scraping Dashboard using PostgreSQL and Prisma ORM.

The database is responsible for storing:

- User accounts and roles
- Website configurations
- Keywords
- Periodic scraping timer settings
- Scraping executions and their statuses
- Extracted scraping results

## 1.2 Database Configuration

**PostgreSQL connection details (development environment):**

| Setting | Value |
|---|---|
| Database | `web_scraping_db` |
| Database user | `scraping_user` |
| Host | `localhost` |
| Port | `5433` |
| Database provider | PostgreSQL |

The connection string is configured in the repository root `.env` file:

```env
POSTGRES_PASSWORD=your_postgres_password

DATABASE_URL="postgresql://scraping_user:your_postgres_password@localhost:5433/web_scraping_db"
```

**Important:** The actual `.env` file contains local credentials and must not be committed to Git. The `.env.example` file provides a template for other development environments.

## 1.3 Prisma Installation

The following packages are used:

**Runtime dependencies:**

```bash
npm install @prisma/client @prisma/adapter-pg pg dotenv
```

**Development dependencies:**

```bash
npm install -D prisma
```

The project uses Prisma 7.10.1.

## 1.4 Prisma Project Structure

```text
backend/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
│
├── src/
│   ├── config/
│   │   └── prisma.ts
│   │
│   └── generated/
│       └── prisma/
│
├── prisma.config.ts
└── package.json
```

### Important files

| File | Responsibility |
|---|---|
| `prisma/schema.prisma` | Defines database models, fields, relations, and indexes |
| `prisma.config.ts` | Configures Prisma schema, migrations, and database connection |
| `src/config/prisma.ts` | Creates and exports the reusable Prisma Client instance |
| `src/generated/prisma/` | Contains the generated Prisma Client |

## 1.5 Prisma Schema

The database schema contains the following models and enum:

| Model / Enum | Purpose |
|---|---|
| `User` | Stores user accounts, password hashes, roles, and account status |
| `Website` | Stores websites configured for scraping |
| `Keyword` | Stores keywords to be searched |
| `PeriodicTimer` | Stores the global scraping interval |
| `ScrapingExecution` | Tracks individual scraping executions and their statuses |
| `ScrapingResult` | Stores extracted content associated with an execution |
| `ScrapingStatus` | Defines execution states: `QUEUED`, `PROCESSING`, `COMPLETED`, and `FAILED` |

### Database relationships

- A user can initiate multiple scraping executions.
- A website can have multiple scraping executions.
- A keyword can be associated with multiple scraping executions.
- Each scraping execution can contain multiple scraping results.
- Each scraping result belongs to one scraping execution.

### Important database design considerations

- Email addresses are unique.
- Keyword names are unique.
- Website names are indexed.
- Execution status and creation date are indexed for filtering and monitoring.
- Website and keyword relationships use foreign keys.
- Deleting a website or keyword referenced by an execution is restricted.
- Deleting a user does not delete historical executions; the user reference is set to `NULL`.
- Deleting an execution cascades to its associated results.

## 1.6 Prisma Client Configuration

File: `src/config/prisma.ts`

Responsibilities:

1. Load environment variables.
2. Read `DATABASE_URL`.
3. Configure the PostgreSQL driver adapter using `PrismaPg`.
4. Create a reusable Prisma Client instance.

The application imports this shared instance wherever database access is required.

**Why use a shared instance?**

It avoids creating multiple Prisma Client instances unnecessarily and provides a consistent database-access point across backend modules.

## 1.7 Prisma Commands

Run these commands from the `backend` directory.

| Command | Purpose |
|---|---|
| `npx prisma migrate status` | Checks migration status |
| `npx prisma migrate dev --name init` | Creates and applies a development migration |
| `npx prisma migrate dev --name migration_name` | Creates and applies a subsequent migration |
| `npx prisma generate` | Generates Prisma Client |
| `npx prisma studio` | Opens the visual database management interface |
| `npm run build` | Compiles TypeScript |

**Typical development workflow:**

```bash
# Check migration status
npx prisma migrate status

# Create and apply a migration when schema changes
npx prisma migrate dev --name migration_name

# Generate Prisma Client
npx prisma generate

# Verify TypeScript compilation
npm run build

# Open Prisma Studio
npx prisma studio
```

The initial migration should only be created once. For subsequent schema changes, use a descriptive migration name.

## 1.8 Verification

Database implementation can be verified by:

1. Checking that PostgreSQL is running.
2. Confirming that Prisma can connect to the database.
3. Checking migration status.
4. Opening Prisma Studio.
5. Verifying that the expected tables and relationships exist.
6. Running the TypeScript build.

**Recall sequence:**

`Schema → Migration → Generate Client → Configure Connection → Verify Database`

---

# 2. Authentication and Authorization — JWT + bcrypt

## 2.1 Objective

Implement secure authentication for the dashboard using JSON Web Tokens (JWT) and bcrypt password hashing.

The authentication module is responsible for:

- Validating login credentials.
- Verifying passwords against stored password hashes.
- Generating JWT access tokens.
- Verifying tokens on protected endpoints.
- Identifying the authenticated user.
- Returning the authenticated user's profile.
- Providing the foundation for role-based authorization.

## 2.2 Authentication Configuration

Authentication-related environment variables are stored in the repository root `.env` file.

```env
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d

ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_strong_admin_password
ADMIN_FIRST_NAME=System
ADMIN_LAST_NAME=Administrator
```

| Variable | Purpose |
|---|---|
| `JWT_SECRET` | Secret key used to sign and verify JWTs |
| `JWT_EXPIRES_IN` | Token expiration period |
| `ADMIN_EMAIL` | Initial administrator email |
| `ADMIN_PASSWORD` | Initial administrator password |
| `ADMIN_FIRST_NAME` | Administrator's first name |
| `ADMIN_LAST_NAME` | Administrator's last name |

**Security considerations:**

- Use a sufficiently long, randomly generated JWT secret.
- Never commit actual credentials or secrets to Git.
- Use a strong administrator password.
- Store password hashes, never plain-text passwords.
- Keep `.env` excluded from version control.

A JWT secret can be generated in Git Bash using:

```bash
openssl rand -base64 48
```

## 2.3 Required Packages

**Runtime dependencies:**

```bash
npm install bcryptjs jsonwebtoken
```

**Development dependency:**

```bash
npm install -D @types/jsonwebtoken
```

| Package | Purpose |
|---|---|
| `bcryptjs` | Hashes passwords and verifies login passwords |
| `jsonwebtoken` | Creates and verifies JWT access tokens |
| `@types/jsonwebtoken` | Provides TypeScript definitions for `jsonwebtoken` |

`bcryptjs` already includes its own TypeScript definitions.

## 2.4 Authentication Module Structure

```text
backend/
├── prisma/
│   └── seed.ts
│
└── src/
    ├── config/
    │   └── prisma.ts
    │
    ├── middleware/
    │   └── auth.middleware.ts
    │
    ├── modules/
    │   └── auth/
    │       ├── auth.routes.ts
    │       ├── auth.controller.ts
    │       └── auth.service.ts
    │
    ├── app.ts
    └── server.ts
```

### Responsibilities of the files

| File | Responsibility |
|---|---|
| `auth.service.ts` | Finds users, verifies passwords, generates JWTs, and verifies tokens |
| `auth.controller.ts` | Handles login and authenticated-user profile requests |
| `auth.routes.ts` | Defines authentication-related API endpoints |
| `auth.middleware.ts` | Validates Bearer tokens and identifies authenticated users |
| `prisma/seed.ts` | Creates the initial administrator account |
| `app.ts` | Registers middleware, routes, and error handling |
| `server.ts` | Loads environment variables and starts the Express server |

## 2.5 Password Hashing with bcrypt

Passwords are never stored as plain text.

During administrator creation:

1. The initial password is read from environment variables.
2. bcrypt hashes the password.
3. The resulting hash is stored in the `User.passwordHash` database field.

Example:

```ts
const passwordHash = await bcrypt.hash(password, 12);
```

During login, bcrypt compares the submitted password against the stored hash:

```ts
const passwordMatches = await bcrypt.compare(
  password,
  user.passwordHash
);
```

The application does not decrypt or retrieve the original password. bcrypt performs a secure comparison against the stored hash.

## 2.6 JWT Authentication Flow

The authentication process follows this sequence:

```text
User submits email and password
             |
             v
      Login Controller
             |
             v
       Auth Service
             |
             v
    Find user in PostgreSQL
             |
             v
     Verify password using bcrypt
             |
       +-----+-----+
       |           |
    Invalid       Valid
       |           |
       v           v
    HTTP 401    Generate JWT
                   |
                   v
             Return token
                   |
                   v
          Client stores token
                   |
                   v
     Sends Bearer token with request
                   |
                   v
        Authentication Middleware
                   |
                   v
          Verify JWT signature
                   |
                   v
        Extract authenticated user ID
                   |
                   v
         Protected API Controller
```

### JWT payload

The token contains the following claims:

- `sub`: User ID (subject).
- `email`: User email address.
- `roles`: User roles.

The JWT is signed using `JWT_SECRET` and expires according to `JWT_EXPIRES_IN`.

## 2.7 Authentication Middleware

File: `src/middleware/auth.middleware.ts`

The `authenticateToken` middleware:

1. Reads the `Authorization` request header.
2. Checks for the `Bearer` token format.
3. Extracts the JWT.
4. Verifies its signature and expiration.
5. Extracts the user ID from the token subject.
6. Stores the user ID in `res.locals.userId`.
7. Calls `next()` when authentication succeeds.

Example request header:

```http
Authorization: Bearer <JWT_TOKEN>
```

### Understanding `res.locals.userId`

`res.locals` is an Express object used to store request-specific data.

The middleware stores the authenticated user's ID:

```ts
res.locals.userId = Number(decoded.sub);
```

A downstream controller can then access it:

```ts
const userId = res.locals.userId as number;
```

This avoids having to decode the same token again in every controller.

### Authentication error responses

| Scenario | HTTP status |
|---|---:|
| Missing token | 401 Unauthorized |
| Invalid token | 401 Unauthorized |
| Expired token | 401 Unauthorized |
| Invalid login credentials | 401 Unauthorized |
| Missing login fields | 400 Bad Request |

## 2.8 Authentication API Endpoints

| Method | Endpoint | Purpose | Protection |
|---|---|---|---|
| `POST` | `/api/v1/auth/login` | Authenticates a user and returns a JWT | Public |
| `GET` | `/logged-in-user` | Returns the authenticated user's profile | JWT required |

### Login request

```http
POST /api/v1/auth/login
Content-Type: application/json
```

Request body:

```json
{
  "email": "admin@example.com",
  "password": "your_admin_password"
}
```

Successful response:

```json
{
  "token": "<JWT_TOKEN>",
  "jwt": "<JWT_TOKEN>",
  "id": 1,
  "roles": ["SYS_ADMIN"],
  "status": "Active",
  "organizations": []
}
```

**Frontend compatibility:** The existing Vue authentication store reads `data.token`. The response also includes `jwt` to support the existing `Auth` interface and avoid unnecessary frontend changes.

### Authenticated user request

```http
GET /logged-in-user
Authorization: Bearer <JWT_TOKEN>
```

Example response:

```json
{
  "authenticated": true,
  "emailAddress": "admin@example.com",
  "firstName": "System",
  "id": 1,
  "lastName": "Administrator",
  "password": null,
  "roles": ["SYS_ADMIN"],
  "status": "Active"
}
```

The password field is always returned as `null`; the password hash is never exposed through this endpoint.

## 2.9 Initial Administrator Seeding

File: `prisma/seed.ts`

The seed script creates the initial administrator account using the environment variables.

Its responsibilities:

1. Read administrator details from `.env`.
2. Validate the required values.
3. Check whether the administrator already exists.
4. Hash the password using bcrypt.
5. Create the administrator with the `SYS_ADMIN` role.
6. Disconnect Prisma after execution.

The script checks for an existing email address before creating the account, so rerunning it does not overwrite an existing administrator's password.

Add the following script to `backend/package.json`:

```json
{
  "scripts": {
    "db:seed": "tsx prisma/seed.ts"
  }
}
```

Run the seed command from the `backend` directory:

```bash
npm run db:seed
```

Expected output on the first successful run:

```text
Administrator created successfully: admin@example.com
```

If the account already exists:

```text
Administrator already exists: admin@example.com
```

## 2.10 Testing and Verification

Start the backend:

```bash
npm run dev
```

Test the following scenarios using Postman or another API client.

| Test | Expected result |
|---|---|
| Login with correct credentials | HTTP 200 with JWT |
| Login with incorrect password | HTTP 401 |
| Login without email or password | HTTP 400 |
| Access profile without a token | HTTP 401 |
| Access profile with an invalid token | HTTP 401 |
| Access profile with an expired token | HTTP 401 |
| Access profile with a valid token | HTTP 200 with user details |

Also verify that:

- The administrator exists in PostgreSQL.
- The stored password is a bcrypt hash.
- The JWT contains the expected user ID and roles.
- The profile endpoint does not expose the password hash.
- The existing Vue login flow can read the returned `token`.

## 2.11 Authentication vs. Authorization

These two concepts are related but have different responsibilities.

| Concept | Meaning | Current implementation |
|---|---|---|
| Authentication | Confirms who the user is | Implemented using JWT |
| Password verification | Confirms the submitted password | Implemented using bcrypt |
| Token verification | Validates the JWT on protected requests | Implemented |
| User identification | Retrieves the user ID from the verified token | Implemented |
| Role-based authorization | Determines whether a user can access a specific operation | Foundation established; role-based access checks remain to be implemented |

The `roles` field is included in the JWT and returned in the profile response. However, including a role in the token does not itself enforce permissions. Protected management endpoints should use explicit role-based authorization middleware.

**Recall sequence:**

`Credentials → bcrypt Verification → JWT Generation → Bearer Token → JWT Middleware → User Identification → Role-based Authorization`

---

# 3. Development Workflow Reference

## 3.1 Common Commands

Run commands from the `backend` directory unless stated otherwise.

| Task | Command |
|---|---|
| Install dependencies | `npm install` |
| Start development server | `npm run dev` |
| Compile TypeScript | `npm run build` |
| Start compiled server | `npm start` |
| Check Prisma migration status | `npx prisma migrate status` |
| Apply a development migration | `npx prisma migrate dev` |
| Generate Prisma Client | `npx prisma generate` |
| Open Prisma Studio | `npx prisma studio` |
| Create initial administrator | `npm run db:seed` |

## 3.2 Local Development Services

| Service | Local address |
|---|---|
| Backend API | `http://localhost:5000` |
| API health check | `http://localhost:5000/api/health` |
| Prisma Studio | `http://localhost:5555` |
| PostgreSQL | `localhost:5433` |
| Redis | `localhost:6380` |

## 3.3 Recommended Implementation Cycle

For each new backend module, follow this sequence:

1. Inspect the existing Vue frontend and identify its API requirements.
2. Identify the required database models and relationships.
3. Update the Prisma schema if necessary.
4. Create and apply a migration.
5. Generate Prisma Client.
6. Implement the module's service layer.
7. Implement controllers and validation.
8. Define API routes.
9. Register the routes in `app.ts`.
10. Run the TypeScript build.
11. Test API requests and responses.
12. Verify database records using Prisma Studio.
13. Commit the completed implementation to Git.

## 3.4 Completed and Upcoming Sections

| Section | Implementation | Status |
|---|---|---|
| 1. Database foundation — Prisma + PostgreSQL | Database schema, migrations, Prisma Client, PostgreSQL connection | Completed |
| 2. Authentication and authorization — JWT + bcrypt | Login, password hashing, JWT verification, authenticated profile, initial administrator seed | Authentication completed; role-based authorization pending |
| 3. Website management | Website CRUD and upload API | Upcoming |
| 4. Keyword management | Keyword CRUD and pagination | Upcoming |
| 5. Periodic timer management | Fetch and update scraping interval | Upcoming |
| 6. Web scraping engine | Cheerio, Playwright, content extraction | Upcoming |
| 7. Background processing | Redis, BullMQ, workers, scheduling and retries | Upcoming |
| 8. Scraping results API | Pagination, filtering, execution history | Upcoming |
| 9. Dashboard integration | Connect existing Vue dashboard to backend APIs | Upcoming |
| 10. Testing and deployment | API tests, integration tests, production configuration | Upcoming |

---

**Maintenance note:** This document should describe the implementation that has actually been completed and tested. New sections will be added as the corresponding backend modules are developed, rather than documenting planned functionality as if it were already available.