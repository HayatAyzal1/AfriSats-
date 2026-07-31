# AfriSats ⚡

**Borderless Pan-African Digital Marketplace Powered by the Bitcoin Lightning Network.**

## The Problem

Cross-border digital trade in Africa is broken:
- Bank transfers take 3-5 days
- Currency conversion fees eat 5-10%
- PayPal and Stripe are unavailable in 30+ countries
- Small digital transactions are priced out by banking fees

## The Solution

AfriSats removes barriers using Bitcoin Lightning as a pure settlement rail:

- **Instant settlement** — sub-second payment confirmation
- **Zero FX fees** — one global unit: satoshis
- **Any wallet works** — Phoenix, Wallet of Satoshi, Alby, Zeus, Blink
- **No bank required** — self-custodial Lightning wallets

Bitcoin is not the product. **Bitcoin is the infrastructure** powering African digital trade.

## Architecture

```
├── backend/          # NestJS + Prisma + PostgreSQL API
├── frontend/         # React + Vite + TailwindCSS app
└── docker-compose.yml
```

## Quick Start

### 1. Infrastructure
```bash
docker compose up -d postgres
```

### 2. Backend
```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 4. LNbits (regtest)
Set up LNbits connected to your regtest LND node. Configure in `backend/.env`:
```
LNBITS_URL=http://localhost:5000
LNBITS_INVOICE_KEY=your-key
```

## Built With

- **NestJS** — backend framework
- **Prisma** — database ORM
- **PostgreSQL** — database
- **React + Vite + TailwindCSS** — frontend
- **LNbits** — Lightning Network API
- **Bitcoin Lightning** — instant settlement

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Sign in |
| GET | /api/users/profile | Get profile |
| GET | /api/products | Browse products |
| GET | /api/products/:id | Product detail |
| POST | /api/products | Create product |
| POST | /api/orders | Create order |
| GET | /api/orders/history | Order history |
| GET | /api/orders/:id/payment-status | Check payment |
| GET | /api/health | Health check |
