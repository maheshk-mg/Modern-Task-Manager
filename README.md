# Task Manager API

Multi-user Task Manager REST API with JWT authentication, validation, pagination, soft delete, and Swagger documentation.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT (jsonwebtoken), bcryptjs
- **Validation:** Zod
- **Docs:** Swagger (swagger-jsdoc, swagger-ui-express)
- **Security:** Helmet, CORS, express-rate-limit

## Features

- User registration and login (JWT)
- Protected task CRUD (create, read, update, delete)
- Soft delete for tasks (restore possible)
- Pagination, sorting, and filtering (e.g. by `completed`)
- Request validation (body, params, query)
- Rate limiting and health check
- OpenAPI docs at `/api-docs`

## Prerequisites

- Node.js (v18+)
- MongoDB (local or Atlas)

## Setup

1. Clone and install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root:

   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/task-manager
   JWT_SECRET=your-secret-key
   JWT_EXPIRE=7d
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX=100
   ```

3. Start the server:

   ```bash
   npm run dev
   ```

   Or for production:

   ```bash
   npm start
   ```

4. Open Swagger UI: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)

## API Overview

| Method | Endpoint              | Description        |
|--------|------------------------|--------------------|
| POST   | `/api/v1/auth/register` | Register user      |
| POST   | `/api/v1/auth/login`    | Login (get token)  |
| GET    | `/api/v1/auth/me`       | Current user       |
| GET    | `/api/v1/tasks`         | List tasks (paginated, filtered) |
| POST   | `/api/v1/tasks`         | Create task        |
| GET    | `/api/v1/tasks/:id`     | Get one task       |
| PATCH  | `/api/v1/tasks/:id`     | Update task        |
| DELETE | `/api/v1/tasks/:id`     | Soft delete task   |
| GET    | `/health`               | Health check       |

All task routes require `Authorization: Bearer <token>`.

## Query params for GET /tasks

- `page` (default 1), `limit` (default 10, max 100)
- `sort`: `createdAt` | `updatedAt` | `dueDate` | `title`
- `order`: `asc` | `desc`
- `completed`: `true` | `false` (filter by completion)

## Scripts

| Command        | Description              |
|----------------|--------------------------|
| `npm start`    | Run production server    |
| `npm run dev`  | Run with nodemon         |
| `npm test`     | Run Jest tests           |
| `npm run test:watch` | Run tests in watch mode |

## Tests

Uses a separate DB (e.g. `MONGODB_URI=mongodb://localhost:27017/task-manager-test`). If not set, defaults to `task-manager-test`.

```bash
npm test
```

## Project Structure

```
src/
  config/       # DB, Swagger
  controllers/  # auth, task
  middleware/   # auth, validate, errorHandler
  models/       # User, Task
  routes/       # authRoutes, taskRoutes
  validators/   # Zod schemas
tests/          # Jest tests
```

## Feature Guide (Industry Standard vs Optional)

### Widely considered industry standard

| Feature | Why it's standard |
|---------|-------------------|
| **Priority** | Universal (low/medium/high). Expected in task systems. |
| **Due date** | Core for any task manager. |
| **Search** | Expected in any list-heavy product. |
| **Categories / tags** | Standard way to organize tasks (Asana, Todoist, Jira). |
| **Soft delete + restore** | Common for "undo" and compliance. |
| **Pagination** | Standard for list APIs. |
| **Filtering** (e.g. by completed) | Standard. |
| **Auth (JWT)** | Industry standard for API auth. |

### Common but not universal

| Feature | Note |
|---------|------|
| **Bulk operations** | Common in enterprise/productivity apps. |
| **Task stats / counts** | Common for dashboards. |
| **Refresh tokens** | Security best practice for production. |
| **Profile / update account** | Expected in full products. |

### Not industry standard (product-specific)

| Feature | Why it's optional |
|---------|-------------------|
| **Subtasks / checklist** | Product choice. |
| **Sharing / assignee** | For collaborative tools; not single-user todo. |
| **Attachments** | Common in heavier products. |
| **Recurring tasks** | Common in calendar/todo; not required. |
| **Export (CSV/JSON)** | Nice for power users. |
| **Audit / activity log** | Enterprise/compliance. |
| **Scheduled cleanup of soft-deleted** | Implementation detail. |

**Summary:** Auth, CRUD, due date, priority, search, categories/tags, soft delete + restore, pagination, and filtering are industry standard. Bulk ops, stats, refresh token, and profile are common. Subtasks, sharing, attachments, recurring, export, and audit are optional/product-specific.

## License

MIT
