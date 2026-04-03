# Finance Data Processing and Access Control Dashboard

This project is a finance dashboard application with both a backend API and a premium single-page frontend. It covers user and role management, financial record CRUD, dashboard summary APIs, backend access control, validation, and persistent local storage.

The implementation intentionally uses only Node.js built-in modules so it can run in a constrained environment without external package installation. Data persistence is handled through a JSON file at `data/db.json`.

## Tech Choices

- Runtime: Node.js
- API style: REST + browser dashboard
- Persistence: JSON file storage
- Authentication model: mock header-based identity using seeded users
- Authorization model: role-based access control enforced in backend logic

## Features

- User management with roles and active/inactive status
- Financial record create, read, update, delete
- Premium dashboard UI at `/` with persona switching and live API data
- Filtering by `type`, `category`, `from`, and `to`
- Pagination for record listing using `page` and `limit`
- Dashboard summary API with:
  - total income
  - total expenses
  - net balance
  - category-wise totals
  - monthly trends
  - recent activity
- Input validation with clear error responses
- Role-based access control:
  - `viewer`: can read records only
  - `analyst`: can read records and dashboard summaries
  - `admin`: full access to users and records

## Project Structure

```text
public/
  app.js
  index.html
  styles.css
src/
  auth.js
  constants.js
  router.js
  seed.js
  server.js
  store.js
  utils.js
  validation.js
  services/
    dashboard.js
    records.js
    users.js
data/
  db.json
```

## Getting Started

1. Seed sample data:

```bash
npm run seed
```

2. Start the server:

```bash
npm start
```

3. Open the dashboard in the browser:

```text
http://localhost:3000
```

## Mock Authentication

Pass a seeded user id in the `x-user-id` request header.

The browser dashboard handles this automatically through a persona switcher, so you can test admin, analyst, viewer, and inactive access without manually setting headers.

Sample seeded users:

- `usr_admin_demo`
- `usr_analyst_demo`
- `usr_viewer_demo`
- `usr_inactive_demo`

## API Endpoints

### Health

- `GET /health`

### Current User

- `GET /me`

### Users

- `GET /users`
- `POST /users`
- `PATCH /users/:id`

Example create user payload:

```json
{
  "name": "Mia Admin",
  "email": "mia@example.com",
  "role": "admin",
  "status": "active"
}
```

### Records

- `GET /records`
- `GET /records/:id`
- `POST /records`
- `PATCH /records/:id`
- `DELETE /records/:id`

Supported query params for `GET /records`:

- `type`
- `category`
- `from`
- `to`
- `page`
- `limit`

Example create record payload:

```json
{
  "amount": 499.99,
  "type": "expense",
  "category": "Software",
  "date": "2026-03-20",
  "notes": "Annual subscription"
}
```

### Dashboard Summary

- `GET /dashboard/summary`

## Example cURL Requests

Get records as viewer:

```bash
curl -H "x-user-id: usr_viewer_demo" http://localhost:3000/records
```

Get dashboard summary as analyst:

```bash
curl -H "x-user-id: usr_analyst_demo" http://localhost:3000/dashboard/summary
```

Create a record as admin:

```bash
curl -X POST http://localhost:3000/records \
  -H "Content-Type: application/json" \
  -H "x-user-id: usr_admin_demo" \
  -d "{\"amount\":2500,\"type\":\"income\",\"category\":\"Bonus\",\"date\":\"2026-03-25\",\"notes\":\"Quarterly bonus\"}"
```

## Validation and Error Handling

- Invalid JSON returns `400`
- Invalid payload fields return `400`
- Missing identity header returns `401`
- Unknown user returns `401`
- Inactive users return `403`
- Forbidden actions return `403`
- Missing resources return `404`

## Assumptions and Tradeoffs

- Authentication is mocked with a header for simplicity.
- JSON file persistence is used instead of a relational database to keep setup friction low.
- Passwords, sessions, and token issuance are intentionally out of scope.
- The system assumes a single-process local development environment, so file-based writes are sufficient for this assignment.

## Suggested Enhancements

- Replace file storage with PostgreSQL or SQLite
- Add JWT authentication
- Add automated tests
- Add OpenAPI documentation
- Add soft delete and audit logs
