# Expense Tracker (MERN)

[![CI](https://github.com/dhanush-cell/expense-tracker/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/dhanush-cell/expense-tracker/actions/workflows/ci.yml)

A full-stack expense tracker built with MongoDB, Express.js, React.js, and Node.js. Add expenses, filter them by category and date, and review spending totals by category.

Built for the Frigga Cloud Software Developer Intern assessment.

## Features

- Create, read, update, and delete expenses (title, amount, category, date, and note)
- Filter by category and date range; paginate results (10 per page)
- View total spending and spend by category, calculated with a MongoDB aggregation
- Validate input in the client and server, with server-side field whitelisting
- Handle validation errors, malformed IDs and JSON, missing routes, and unexpected errors
- Run API tests with Jest, Supertest, and an in-memory MongoDB server; use Playwright to render the dashboard in Chromium

## Technologies

| Layer | Technologies |
|---|---|
| Database | MongoDB, Mongoose |
| Backend | Node.js, Express, Helmet, CORS, Morgan |
| Frontend | React 18, Vite |
| Testing | Jest, Supertest, mongodb-memory-server, Playwright |
| CI | GitHub Actions |

## Architecture

```text
expense-tracker/
├── server/
│   ├── src/
│   │   ├── config/db.js              # MongoDB connection
│   │   ├── models/Expense.js         # Schema and validation rules
│   │   ├── controllers/              # Request handling and business logic
│   │   ├── routes/                   # URL to controller mapping
│   │   ├── middleware/errorHandler.js
│   │   ├── utils/                    # AppError and asyncHandler
│   │   ├── app.js                    # Importable Express app for tests
│   │   └── server.js                 # Database connection and listener
│   └── tests/expenses.test.js
└── client/
    └── src/
        ├── api.js                    # Fetch wrapper and error normalization
        ├── components/               # Form, list, filters, and summary
        └── App.jsx                   # UI state and data loading
```

Request flow: `React -> /api (Vite proxy) -> routes -> controller -> Mongoose -> MongoDB`.

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/expenses?category=&from=&to=&page=&limit=` | List expenses with pagination metadata |
| POST | `/api/expenses` | Create an expense |
| GET | `/api/expenses/:id` | Get one expense |
| PUT | `/api/expenses/:id` | Update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense (204) |
| GET | `/api/expenses/summary?category=&from=&to=` | Overall and per-category totals |
| GET | `/api/expenses/categories` | List allowed categories |

Errors use a consistent shape, for example `{ "error": { "message": "Validation failed", "details": [{ "field": "amount", "message": "..." }] } }`.

## Setup and run

Prerequisites: Node.js 20.19+ (or 22.12+) and either a local MongoDB instance or a MongoDB Atlas connection URI.

```bash
git clone https://github.com/dhanush-cell/expense-tracker.git
cd expense-tracker

# Backend (terminal 1)
cd server
npm ci
cp .env.example .env      # On Windows PowerShell: Copy-Item .env.example .env
# Edit MONGO_URI in .env if needed
npm run dev               # http://localhost:5000

# Frontend (terminal 2, from the project root)
cd client
npm ci
npm run dev               # http://localhost:5173
```

## Tests and build

```bash
cd server
npm test
```

The API suite passed locally: 1 Jest suite, 13 tests. GitHub Actions runs that suite, builds the React client, then renders the dashboard in Chromium and captures a screenshot using representative fixture data. The first test run may download a MongoDB binary for the in-memory test database.

To run the browser smoke test locally after installing the client dependencies:

```bash
cd client
npx playwright install chromium
npm run test:e2e
```

The React production build passed on GitHub Actions (Ubuntu). It could not be run on this Windows machine because Windows Application Control blocked loading Rollup's native module. No Windows security setting was changed to bypass that restriction.

## Screenshots and demo

The dashboard screenshot was captured by the passing Playwright smoke test in GitHub Actions. It uses mocked API responses with representative expense data; it does not connect to MongoDB.

![Expense Tracker dashboard showing the expense form, filters, summary, and sample expenses](screenshots/expense-tracker-dashboard.png)

## Known limitations

- No user authentication; all expenses are stored in one shared collection.
- Single currency (INR); no recurring expenses or CSV export.
- The browser smoke test uses mocked API responses; the UI has not been tested end-to-end against a live MongoDB-backed server.
- Pagination is offset-based, which suits this project's scale but not very large collections.

## AI development experience (Code0)

I used the Code0 VS Code extension for three development reviews. Code0 initially could not inspect the folder while VS Code was in Restricted Mode. After I trusted this project folder in VS Code, Code0 could read files in this workspace. I limited its review to this project and did not approve unrelated requests to search other folders or run broad shell commands.

| # | Task | How Code0 helped | What I verified independently | Outcome |
|---|---|---|---|---|
| 1 | Read-only review of expense creation | Traced `ExpenseForm.jsx` through `api.js`, Express routes and controller, the Mongoose model, and API tests. It pointed out missing validation test cases and a potential safeguard to review for Mongoose update validation. | Checked the referenced files and ran the API suite: all 13 tests passed after I corrected invalid test fixture titles. This does not claim to resolve Code0's review notes. | No production code changes were made from this review. The findings identify follow-up work; they do not establish that the noted risks are bugs. |
| 2 | Setup documentation cross-check | Compared the README instructions with package scripts and the server environment template; it found no concrete mismatch. | Checked the scripts and `.env.example`; optional `PORT` and `CLIENT_ORIGIN` values use the documented defaults. | No changes were needed from this review. |
| 3 | CI workflow review | Reviewed the initial workflow against both package manifests and lockfiles. It suggested making each command's working directory explicit and raised a concern about the API test target. | Made working directories explicit and ran the server suite from `server/` (13/13 passed). The local client build remains blocked by Windows Application Control; the GitHub Actions build passed. | The initial CI ran server tests and a client build. I later added a Playwright browser smoke test that renders the dashboard and captures the screenshot using mocked API data. |

Code0 suggestions were treated as review input and checked against the files and commands before use.
