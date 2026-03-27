# microservices-system

A distributed microservices architecture featuring an API gateway, JWT authentication, inter-service communication, and Docker Compose orchestration.

## Architecture

```
┌─────────────┐
│   Client     │
└──────┬───────┘
       │
┌──────▼───────┐
│  API Gateway  │  :3000  (auth, routing, proxy)
└──┬───┬───┬───┘
   │   │   │
┌──▼┐ ┌▼──┐ ┌▼──────────┐
│User│ │Order│ │Payment    │
│Svc │ │Svc  │ │Svc (mock) │
│:3001│ │:3002│ │:3003      │
└────┘ └─────┘ └───────────┘
```

```
services/
├── gateway/            # API Gateway — auth + proxy routing
│   └── src/
│       ├── index.ts
│       ├── middleware/auth.ts
│       └── routes/{proxy,auth}.ts
├── user-service/       # User CRUD
│   └── src/
│       ├── index.ts
│       ├── routes/users.ts
│       └── services/user-service.ts
├── order-service/      # Order management + payment integration
│   └── src/
│       ├── index.ts
│       ├── routes/orders.ts
│       └── services/order-service.ts
└── payment-service/    # Mock payment processing
    └── src/
        ├── index.ts
        ├── routes/payments.ts
        └── services/payment-service.ts
```

## Tech Stack

- **Runtime:** Node.js with TypeScript
- **Framework:** Express.js
- **Auth:** JWT (jsonwebtoken)
- **Orchestration:** Docker Compose
- **Communication:** HTTP REST (inter-service)

## How to Run Locally

### With Docker Compose
```bash
docker-compose up --build
```

### Without Docker (run each in a separate terminal)
```bash
# Terminal 1 — Gateway
cd services/gateway && npm install && npm run dev

# Terminal 2 — User Service
cd services/user-service && npm install && npm run dev

# Terminal 3 — Order Service
cd services/order-service && npm install && npm run dev

# Terminal 4 — Payment Service
cd services/payment-service && npm install && npm run dev
```

## API Endpoints (via Gateway :3000)

### Auth (no token required)
- `POST /auth/login` — Login and get JWT token
- `POST /auth/register` — Register and get JWT token

### Users (token required)
- `GET /api/users` — List all users
- `GET /api/users/:id` — Get user by ID
- `POST /api/users` — Create user
- `PUT /api/users/:id` — Update user
- `DELETE /api/users/:id` — Delete user

### Orders (token required)
- `GET /api/orders` — List all orders
- `GET /api/orders/:id` — Get order by ID
- `POST /api/orders` — Create order (triggers payment)
- `PATCH /api/orders/:id/status` — Update order status

### Payments (token required)
- `POST /api/payments/process` — Process payment
- `GET /api/payments/:id` — Get payment details
- `POST /api/payments/:id/refund` — Refund payment

## Example Usage

```bash
# 1. Login to get a token
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}' | jq -r '.token')

# 2. Create a user
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email":"bob@example.com","name":"Bob Smith"}'

# 3. Create an order (auto-triggers payment)
curl -X POST http://localhost:3000/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"userId":"usr_1","items":[{"productId":"p1","name":"Widget","quantity":2,"price":29.99}]}'
```

## Real-World Use Case

This project demonstrates core microservices patterns used in production systems:

- **API Gateway pattern** — single entry point with auth and routing
- **Service-to-service communication** — order-service calls payment-service over HTTP
- **JWT-based authentication** — stateless auth propagated via headers
- **Docker Compose orchestration** — one command to spin up the entire stack
- **Service isolation** — each service has its own codebase and can be deployed independently
