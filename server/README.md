# Expense Tracker

A MERN application for recording everyday spending. Add, edit, and remove expenses; filter by category and date range; and review totals by category.

## Features

- Full expense CRUD with title, amount, category, date, and optional note
- Category and date range filters
- Paginated expense list
- Overall and per-category totals computed by MongoDB aggregation
- Client and server validation, field allow-listing, and centralized API errors
- API tests using Jest, Supertest, and an in-memory MongoDB server

## Technologies

- MongoDB and Mongoose
- Node.js and Express
- React 18 and Vite
- Helmet, CORS, and Morgan
- Jest, Supertest, and mongodb-memory-server

## Architecture

```text
client (React + Vite) -> /api proxy -> Express routes -> controllers -> Mongoose -> MongoDB
```

`server/src/app.js` creates an importable Express app. `server/src/server.js` loads environment settings, connects to MongoDB, and starts the API. The client keeps UI state in `App.jsx`, uses a small fetch wrapper in `src/api.js`, and splits the form, filters, list, and summary into components.

## Requirements

- Node.js 18 or newer
- MongoDB running locally or a MongoDB Atlas connection URI

## Run locally

```bash
git clone <repository-url>
cd expense-tracker

cd server
npm install
```

Copy `server/.env.example` to `server/.env` and set `MONGO_URI` to your MongoDB connection string. Then run the API:

```bash
npm run dev
```

In another terminal, from the project root:

```bash
cd client
npm install
npm run dev
```

Open <http://localhost:5173>. The Vite development server forwards `/api` requests to <http://localhost:5000>.

## API routes

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Health check |
| GET | `/api/expenses` | List, filter, and paginate expenses |
| POST | `/api/expenses` | Create an expense |
| GET | `/api/expenses/:id` | Get one expense |
| PUT | `/api/expenses/:id` | Update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |
| GET | `/api/expenses/summary` | Totals by category and overall |
| GET | `/api/expenses/categories` | List allowed categories |

List query parameters: `category`, `from`, `to`, `page`, and `limit`.

## Tests

Run backend API tests from `server/`:

```bash
npm test
```

The suite covers CRUD, validation, filtering, pagination, summary aggregation, malformed JSON, invalid IDs, and unknown routes. `mongodb-memory-server` may need to download a MongoDB binary on the first test run.

## Screenshots / demo

No screenshots or hosted demo are included yet. Add screenshots of the list, add/edit flow, and validation feedback here before publishing the repository.

## Code0 development experience

The assessment requires using the Code0 VS Code extension and documenting 3–5 specific activities. Code0 was not used during this work, so this section is intentionally not presented as completed. Before submission, use Code0 on this project, independently verify its suggestions, and replace this notice with an accurate account of the activities and outcomes.

Suggested activity log format:

| Task | How Code0 helped | What I verified independently | Outcome |
| --- | --- | --- | --- |
| _Complete after using Code0_ | | | |
| _Complete after using Code0_ | | | |
| _Complete after using Code0_ | | | |

## Known limitations

- No authentication or user-specific data separation
- One INR currency display; no recurring expenses or CSV export
- No automated frontend tests
- Offset pagination is intended for a small personal dataset

## Error response format

```json
{
  "error": {
    "message": "Validation failed",
    "details": [{ "field": "amount", "message": "Amount must be greater than 0" }]
  }
}
```
