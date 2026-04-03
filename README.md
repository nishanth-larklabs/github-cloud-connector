# GitHub Cloud Connector

A RESTful cloud connector that authenticates with GitHub and exposes meaningful API actions for repositories and issues.

Built with **Node.js**, **Express**, and **TypeScript**.

---

## Features

- **Secure Authentication** — GitHub Personal Access Token (PAT) loaded from environment variables, validated at startup
- **Repository Listing** — Fetch public repositories for any GitHub user
- **Issue Management** — List existing issues and create new ones in any accessible repository
- **Input Validation** — Request payloads validated with Zod schemas
- **Error Handling** — Centralized middleware maps GitHub API errors (401, 403, 404, 422) to structured responses
- **Rate Limiting** — API rate limiter (100 req / 15 min per IP) protects against abuse
- **Structured Logging** — Pino-based request and error logging with pretty-print in development
- **Security Headers** — Helmet middleware sets secure HTTP headers

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js |
| Language | TypeScript (strict mode) |
| Framework | Express 5 |
| Validation | Zod |
| HTTP Client | Axios |
| Logging | Pino + pino-http |
| Security | Helmet, CORS, express-rate-limit |

---

## Prerequisites

- **Node.js** ≥ 18
- A **GitHub Personal Access Token** with `repo` scope ([create one here](https://github.com/settings/tokens))

---

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/github-connector.git
cd github-connector
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory:

```env
PORT=3000
GITHUB_PAT=ghp_your_personal_access_token_here
```

> **Note:** The `.env` file is git-ignored and will not be committed.

### 4. Run the project

```bash
# Development (hot-reload)
npm run dev

# Production
npm run build
npm start
```

---

## API Endpoints

Base URL: `http://localhost:3000`

### Health Check

```
GET /health
```

**Response:**
```json
{
  "status": "success",
  "message": "GitHub Connector API is operational",
  "data": {
    "timestamp": "2026-04-03T12:00:00.000Z"
  }
}
```

---

### Fetch User Repositories

```
GET /api/github/users/:username/repos
```

**Example:**
```bash
curl http://localhost:3000/api/github/users/octocat/repos
```

**Response:**
```json
{
  "status": "success",
  "message": "Repositories fetched successfully",
  "data": [
    {
      "id": 1296269,
      "name": "Hello-World",
      "full_name": "octocat/Hello-World",
      "private": false,
      "html_url": "https://github.com/octocat/Hello-World",
      "description": "My first repository on GitHub!",
      "stargazers_count": 80,
      "language": "JavaScript"
    }
  ]
}
```

---

### List Repository Issues

```
GET /api/github/repos/:owner/:repo/issues
```

**Example:**
```bash
curl http://localhost:3000/api/github/repos/octocat/Hello-World/issues
```

**Response:**
```json
{
  "status": "success",
  "message": "Issues fetched successfully",
  "data": [
    {
      "id": 1,
      "number": 1347,
      "title": "Found a bug",
      "state": "open",
      "html_url": "https://github.com/octocat/Hello-World/issues/1347",
      "body": "Something is broken",
      "user": {
        "login": "octocat",
        "id": 1
      }
    }
  ]
}
```

---

### Create an Issue

```
POST /api/github/repos/:owner/:repo/issues
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Bug: Login page is broken",
  "body": "The login form does not submit on Safari.",
  "labels": ["bug", "frontend"]
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | ✅ | Issue title (1–256 characters) |
| `body` | string | ❌ | Issue description |
| `labels` | string[] | ❌ | Labels to apply |

**Example:**
```bash
curl -X POST http://localhost:3000/api/github/repos/octocat/Hello-World/issues \
  -H "Content-Type: application/json" \
  -d '{"title": "Bug: Login page is broken", "body": "Details here"}'
```

**Response** (`201 Created`):
```json
{
  "status": "success",
  "message": "Issue created successfully",
  "data": {
    "id": 1,
    "number": 1348,
    "title": "Bug: Login page is broken",
    "state": "open",
    "html_url": "https://github.com/octocat/Hello-World/issues/1348"
  }
}
```

---

## Response Format

All responses follow a consistent `{ status, message, data }` shape:

**Success:**
```json
{
  "status": "success",
  "message": "Repositories fetched successfully",
  "data": [ ... ]
}
```

**Error:**
```json
{
  "status": "error",
  "message": "Requested GitHub resource not found.",
  "data": null
}
```

**Validation Error** (field details in `data`):
```json
{
  "status": "error",
  "message": "Invalid request payload",
  "data": [
    { "field": "body.title", "message": "Required" }
  ]
}
```

### Error Status Codes

| HTTP Status | Message | Description |
|-------------|---------|-------------|
| 400 | Invalid request payload | Zod validation failed |
| 401 | Invalid or expired GitHub PAT | Authentication failure |
| 403 | Rate limit exceeded or access forbidden | GitHub API 403 |
| 404 | Requested GitHub resource not found | User/repo/issue doesn't exist |
| 422 | _(from GitHub)_ | GitHub could not process the request |
| 429 | Too many requests | API rate limit exceeded (100 req / 15 min) |
| 500 | An unexpected error occurred | Unhandled server error |

---

## Project Structure

```
src/
├── config/
│   ├── axios.ts          # Pre-configured GitHub API client
│   ├── env.ts            # Zod-validated environment variables
│   └── logger.ts         # Pino logger configuration
├── controllers/
│   └── github.controller.ts  # Request handlers
├── middlewares/
│   ├── error.middleware.ts       # Centralized error handler
│   ├── rate-limit.middleware.ts  # API rate limiting
│   └── validation.middleware.ts  # Zod schema validation
├── routes/
│   └── github.routes.ts  # Route definitions
├── schemas/
│   └── github.schema.ts  # Zod validation schemas
├── services/
│   └── github.service.ts  # GitHub API integration
├── types/
│   └── github.types.ts   # TypeScript interfaces
├── utils/
│   └── api-response.ts   # Standardized response helpers
└── server.ts             # Application entry point
```

---

## Testing with Postman

A ready-to-use Postman collection is included at `postman/GitHub_Connector.postman_collection.json` with **10 test requests** covering all endpoints.

### Import the Collection

1. Open Postman
2. Click **Import** → select `postman/GitHub_Connector.postman_collection.json`
3. The collection will appear as **"GitHub Cloud Connector"**

### Collection Variables

| Variable | Default | Description |
|---|---|---|
| `baseUrl` | `http://localhost:3000` | API base URL |
| `validUsername` | `octocat` | GitHub username for repo listing |
| `validOwner` | `octocat` | Repository owner |
| `validRepo` | `Hello-World` | Repository name |

> **Note:** To test **Create Issue**, update `validOwner` and `validRepo` to a repository you own — you cannot create issues in `octocat/Hello-World`.

### Test Suite

| # | Category | Test Cases |
|---|---|---|
| 1 | **Health Check** | `GET /health` → 200 |
| 2 | **Fetch Repositories** | Valid user → 200, Non-existent user → 404 |
| 3 | **List Issues** | Valid repo → 200, Non-existent repo → 404 |
| 4 | **Create Issue** | Valid payload → 201, Missing title → 400, Empty title → 400, Empty body → 400, Non-existent repo → 404 |
| 5 | **Edge Cases** | Unknown route → 404, Wrong HTTP method → 404/405 |

Each request includes **automated test scripts** that validate status codes, response shapes, and field presence.

