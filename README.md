# Hono Starter

A professional Hono starter project with authentication, validation, database ORM, and observability.

## Features

- **Hono Framework** - Ultrafast web framework built on Web Standards
- **TypeScript** - Full TypeScript support with strict mode
- **Drizzle ORM** - Type-safe PostgreSQL database access
- **Authentication** - JWT-based authentication with bcrypt password hashing
- **Validation** - Zod schema validation with @hono/zod-validator
- **Middleware** - CORS, CSRF, Bearer Auth, Logger, Rate Limiter
- **OpenTelemetry** - Distributed tracing, metrics, and logging
- **API Documentation** - Interactive API documentation with Scalar
- **ESLint** - Official Hono ESLint configuration

## Prerequisites

- Bun runtime
- PostgreSQL database

## Setup

1. Install dependencies:

```sh
bun install
```

2. Copy environment variables:

```sh
cp .env.example .env
```

3. Update `.env` with your configuration:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
JWT_SECRET=your-secret-key
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
```

4. Generate and push database schema:

```sh
bun run db:generate
bun run db:push
```

## Development

Run the development server:

```sh
bun run dev
```

The server will start at `http://localhost:3000`

## API Endpoints

### Public Routes

- `GET /` - API information
- `GET /reference` - Interactive API documentation
- `GET /api/health` - Health check endpoint

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Protected Routes

- `GET /api/users/me` - Get current user profile (requires JWT)

## Database Commands

- `bun run db:generate` - Generate migrations from schema
- `bun run db:push` - Push schema to database
- `bun run db:studio` - Open Drizzle Studio

## Linting

- `bun run lint` - Run ESLint
- `bun run lint:fix` - Fix ESLint issues

## Project Structure

```
src/
├── configs/       - Configuration files
│   ├── database.ts
│   ├── env.ts
│   ├── middleware.ts
│   ├── openapi.ts
│   └── telemetry.ts
├── enums/         - Enum definitions
├── models/        - Database models
│   └── schema.ts
├── routes/        - API routes
│   ├── auth.routes.ts
│   ├── health.routes.ts
│   ├── user.routes.ts
│   └── index.ts
├── services/      - Business logic
│   └── user.service.ts
├── types/         - TypeScript types
│   ├── context.ts
│   ├── env.ts
│   └── schemas.ts
├── utils/         - Utility functions
│   ├── auth.ts
│   ├── jwt.ts
│   ├── password.ts
│   └── telemetry.ts
└── index.ts       - Application entry point
```

## OpenTelemetry

The application exports telemetry data to an OTLP endpoint:

- **Traces** - Distributed request tracing
- **Metrics** - Request counters and duration histograms
- **Logs** - Application logs

Configure the OTLP endpoint in `.env`:

```env
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
SERVICE_NAME=hono-starter
SERVICE_NAMESPACE=development
DEPLOYMENT_ENVIRONMENT=local
```

## License

MIT
