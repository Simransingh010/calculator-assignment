# Calculator

A full-stack calculator application. React/TypeScript frontend consuming a
FastAPI backend. All arithmetic is performed server-side; the frontend is a
thin client that talks to the API. Nothing clever on the browser side math-wise
— the server does the work and the client displays the result.

---

## Design Decisions

**Why a single /api/calculate endpoint?**

Seven separate endpoints for add, subtract, multiply, and so on is unnecessary
ceremony. One endpoint with an `operation` field in the request body is simpler
to test, simpler to extend, and simpler to document. The operation field is a
validated enum, so invalid operations are rejected at the schema level before
they ever touch the service layer.

**Why separate the service layer from the router?**

The service layer is pure Python — no FastAPI, no HTTP, no Pydantic. This means
it can be unit tested directly without spinning up an HTTP server. The router
tests verify the HTTP plumbing; the service tests verify the math. Two distinct
concerns, two distinct test files. This is not rocket science, but people still
manage to get it wrong by stuffing everything into the route handler.

**Why FastAPI with Pydantic v2?**

FastAPI handles serialization, validation, and OpenAPI docs for free. Pydantic
v2 is faster and stricter than v1. There is no reason to use anything else for
a Python REST API in 2024.

**Why Vite instead of Create React App?**

CRA is dead. Vite is faster, maintained, and does not bundle webpack baggage
from 2017. The dev server starts in milliseconds and the build output is clean.

**Why localStorage for history?**

The history panel should survive a page refresh. A database backend for a
calculator history would be over-engineering. localStorage is the correct
tool for client-side persistence of lightweight data.

**Why no Redux or Zustand?**

The calculator state fits in a single custom hook (`useCalculator`). Introducing
a state management library for a problem this size is a sign that someone has
been reading too many Medium articles.

---

## Project Structure

```
calculator/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app, CORS, router registration
│   │   ├── models/
│   │   │   └── schemas.py       # Pydantic request/response models
│   │   ├── services/
│   │   │   └── calculator.py    # Pure arithmetic logic (no HTTP dependencies)
│   │   └── routers/
│   │       └── calculator.py    # HTTP endpoints
│   ├── tests/
│   │   ├── test_calculator_service.py   # Unit tests for service layer
│   │   └── test_calculator_router.py   # Integration tests for HTTP endpoints
│   ├── requirements.txt
│   ├── pytest.ini
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── types/calculator.ts        # Shared TypeScript types
│   │   ├── services/api.ts            # Backend HTTP client
│   │   ├── hooks/useCalculator.ts     # All calculator state and logic
│   │   ├── components/
│   │   │   ├── Calculator.tsx         # Root layout component
│   │   │   ├── Display.tsx            # Expression and result display
│   │   │   ├── Keypad.tsx             # Button grid
│   │   │   └── HistoryPanel.tsx       # localStorage-backed history
│   │   └── __tests__/
│   │       ├── useCalculator.test.ts
│   │       └── api.test.ts
│   ├── vite.config.ts                 # Proxy /api to backend
│   ├── package.json
│   └── Dockerfile                     # Multi-stage: node build + nginx serve
├── docker-compose.yml
└── README.md
```

---

## Prerequisites

- **Docker and Docker Compose** — for the containerized path (recommended)
- **Python 3.12+** — for running the backend locally
- **Node.js 20+** — for running the frontend locally

---

## Running with Docker (recommended)

This is the simplest path. One command builds and starts everything.

```bash
docker-compose up --build
```

The frontend is available at http://localhost:3000.
The backend API is available at http://localhost:8000.
API docs (Swagger UI) are at http://localhost:8000/docs.

To tear it down:

```bash
docker-compose down
```

---

## Running Locally (without Docker)

### Backend

```bash
cd backend

# Create and activate a virtual environment
python -m venv .venv

# On Windows:
.venv\Scripts\activate

# On Linux/macOS:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn app.main:app --reload --port 8000
```

The API is now running at http://localhost:8000.
Interactive docs: http://localhost:8000/docs.

### Frontend

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend is at http://localhost:5173. The Vite dev server proxies /api
requests to the backend at http://localhost:8000 automatically.

---

## Running Tests

### Backend Tests

```bash
cd backend
pip install -r requirements.txt
pytest
```

This runs all tests with coverage reporting. The coverage report is printed
to the terminal. There is no XML report because you are a human reading a
terminal, not a CI pipeline parsing a file.

### Frontend Tests

```bash
cd frontend
npm install
npm test
```

---

## API Reference

### Health Check

```
GET /api/health
```

**Response:**
```json
{"status": "ok"}
```

---

### Calculate

```
POST /api/calculate
Content-Type: application/json
```

**Request body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| operation | string (enum) | yes | One of: add, subtract, multiply, divide, power, sqrt, percent |
| a | number | yes | First operand |
| b | number | no | Second operand (not required for sqrt) |

**Response (200 OK):**
```json
{
  "result": 15.0,
  "operation": "add",
  "expression": "10.0 + 5.0 = 15.0"
}
```

**Error response (400):**
```json
{"detail": "Division by zero is undefined"}
```

**Validation error (422):**
```json
{
  "detail": [
    {"loc": ["body", "a"], "msg": "field required", "type": "value_error.missing"}
  ]
}
```

---

### API Examples

**Addition:**
```bash
curl -X POST http://localhost:8000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation": "add", "a": 10, "b": 5}'
```
```json
{"result": 15.0, "operation": "add", "expression": "10.0 + 5.0 = 15.0"}
```

**Division:**
```bash
curl -X POST http://localhost:8000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation": "divide", "a": 22, "b": 7}'
```
```json
{"result": 3.142857142857143, "operation": "divide", "expression": "22.0 / 7.0 = 3.142857142857143"}
```

**Division by zero:**
```bash
curl -X POST http://localhost:8000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation": "divide", "a": 5, "b": 0}'
```
```json
{"detail": "Division by zero is undefined"}
```

**Square root:**
```bash
curl -X POST http://localhost:8000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation": "sqrt", "a": 144}'
```
```json
{"result": 12.0, "operation": "sqrt", "expression": "sqrt(144.0) = 12.0"}
```

**Exponentiation:**
```bash
curl -X POST http://localhost:8000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation": "power", "a": 2, "b": 10}'
```
```json
{"result": 1024.0, "operation": "power", "expression": "2.0 ^ 10.0 = 1024.0"}
```

**Percentage:**
```bash
curl -X POST http://localhost:8000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation": "percent", "a": 15, "b": 200}'
```
```json
{"result": 30.0, "operation": "percent", "expression": "15.0% of 200.0 = 30.0"}
```

---

## Assumptions

1. Floating-point arithmetic is used throughout. Do not use this calculator
   for financial computations. Use Python's `decimal` module for that.

2. The `percent` operation computes `a% of b`. If `b` is omitted, it
   returns `a / 100`.

3. The history panel stores the last 50 calculations in localStorage. This
   is cleared only when the user explicitly clicks the clear button.

4. The frontend assumes the backend is reachable at the same origin under
   the `/api` prefix. In development, Vite proxies this. In production,
   nginx proxies this.

5. CORS is set to allow all origins in the backend. In a real deployment
   behind nginx, CORS on the backend can be locked down or disabled
   entirely since the frontend and backend share the same origin.
