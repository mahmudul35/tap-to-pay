# TapDonate Terminal - A to Z Guide

## Project Overview

TapDonate is a contactless payment platform for Europe. Organizations (churches, charities, events) use Stripe M2 card readers to collect donations via tap-to-pay.

---

## Architecture

```
┌──────────────┐     ┌──────────────────┐     ┌─────────────┐
│  Terminal App │────▶│  Backend (Node)  │────▶│   Stripe    │
│  (Expo RN)   │     │  Express + Mongo │     │  Connect +  │
│  + M2 Reader │     │  + Socket.io     │     │  Terminal   │
└──────────────┘     └──────────────────┘     └─────────────┘
                            ▲
                     ┌──────┴──────┐
                     │  Dashboard  │
                     │  (React)    │
                     └─────────────┘
```

| Component | Tech | Port |
|-----------|------|------|
| Backend | Node.js + Express + MongoDB + Stripe | :3000 |
| Dashboard | React + Vite | :5173 |
| Terminal App | Expo (React Native) + Stripe Terminal SDK | Mobile app |

---

## Complete Flow - A to Z

### Phase 1: Platform Setup (One Time)

1. **Backend deploy koro** (Node.js server + MongoDB)
2. **Stripe account e Connect enable koro** (dashboard.stripe.com/connect)
3. **Dashboard deploy koro** (React app)

### Phase 2: Organization Onboarding

```
Platform Admin Dashboard e login kore
  → "Add Organization" click kore
  → Organization details dey (name, country, email)
  → Backend Stripe Connected Account create kore
  → Stripe onboarding link generate hoy
  → Organization oi link e giye bank details + ID verify kore
  → Organization ACTIVE hoy - ekhon payment nite parbe
```

### Phase 3: Campaign + Terminal Setup

```
Org Admin Dashboard e login kore
  → Campaign create kore (name, goal, amount options: €5/€10/€20/€50)
  → Terminal register kore (Stripe M2 reader er registration code dey)
  → Terminal ke Campaign assign kore
```

### Phase 4: Daily Operations (Payment Collection)

```
Operator phone e Terminal App open kore
  → Login kore (email/password)
  → Terminal select kore (list theke)
  → M2 Reader connect kore (Bluetooth scan)
  → App ready for payments!

Donor ashe:
  → Screen e amount select kore (€5/€10/€20/€50)
  → "Tap card or mobile wallet" dekhe
  → M2 Reader e card/phone tap kore
  → 3-5 second e payment complete
  → "Thank You!" screen
  → Auto-reset - next donor er jonno ready
```

---

## Stripe M2 Reader Connection - Step by Step

### Hardware Required
- **Stripe Reader M2** (~€59, order from Stripe Dashboard)
- Android phone (Bluetooth enabled)

### How M2 Connects

```
1. Phone: Terminal App open → Login → Select Terminal
2. Phone: "Scan for Readers" button tap
3. M2: Reader power ON koro (side button 3 sec press)
4. Phone: Bluetooth scan start hoy
5. Phone: Reader list e M2 dekhabe (serial number saho)
6. Phone: Reader e tap korle connect hoy

Technical flow:
  App → discoverReaders({discoveryMethod: 'bluetoothScan'})
  App → connectReader({reader, locationId})
  Stripe SDK ↔ M2 Reader (Bluetooth pairing)
  Connected! Ready for payments.
```

### How Payment Works with M2

```
1. App: User selects €10
2. App → Backend: POST /payments/create (amount: 1000 cents)
3. Backend → Stripe API: Create PaymentIntent on connected account
4. Backend → App: Returns clientSecret
5. App → Stripe SDK: retrievePaymentIntent(clientSecret)
6. App → Stripe SDK: collectPaymentMethod(paymentIntent)
   ──── M2 Reader screen shows "Tap Card" ────
   ──── WAITS for real card tap ────
   ──── Card tapped! Card data read via NFC ────
7. App → Stripe SDK: confirmPaymentIntent(paymentIntent)
   ──── Stripe charges the card ────
8. App: Shows "Thank You!" screen
9. Stripe → Backend (webhook): payment_intent.succeeded
10. Backend: Updates transaction record + emits Socket event
11. Dashboard: Real-time update shows new payment
```

### Money Flow

```
Donor taps €10
  → Stripe receives €10
  → Platform fee deducted (e.g. 2% = €0.20 → TapDonate account)
  → Stripe processing fee deducted (1.4% + €0.25 = €0.39)
  → Remaining €9.41 → Organization's bank account
  → Payout: automatic, T+2 business days
```

---

## Project Structure

```
online/
├── tapdonate-backend/          # Node.js API server
│   ├── src/
│   │   ├── controllers/        # Auth, Org, Campaign, Terminal, Payment, Webhook
│   │   ├── models/             # User, Organization, Campaign, Terminal, Transaction
│   │   ├── routes/             # API route definitions
│   │   ├── middleware/         # JWT auth + RBAC
│   │   ├── services/           # Stripe API wrapper
│   │   ├── socket/             # Socket.io real-time events
│   │   ├── seed.ts             # Test data seeder
│   │   ├── app.ts              # Express app setup
│   │   └── server.ts           # HTTP server entry
│   └── .env                    # Config (Stripe keys, MongoDB, JWT)
│
├── tapdonate-dashboard/        # React admin dashboard
│   └── src/
│       ├── pages/              # Login, Dashboard, Orgs, Campaigns, Terminals, Transactions
│       ├── components/         # Layout, ProtectedRoute
│       ├── contexts/           # AuthContext
│       └── services/           # API client + Socket.io
│
└── tapdonate-terminal/         # Expo React Native terminal app
    ├── App.tsx                 # StripeTerminalProvider + navigation state machine
    ├── app.json                # Expo config + Stripe plugin + Bluetooth permissions
    ├── eas.json                # EAS Build profiles (dev/preview/production)
    └── src/
        ├── screens/
        │   ├── LoginScreen.tsx          # Operator login
        │   ├── SelectTerminalScreen.tsx # Pick terminal from backend
        │   ├── DiscoverReaderScreen.tsx # Bluetooth scan + connect M2
        │   ├── AmountScreen.tsx         # €5/€10/€20/€50 + custom
        │   └── PaymentFlowScreen.tsx    # Real Stripe Terminal payment flow
        ├── services/
        │   ├── api.ts                   # Backend API calls
        │   └── stripeTerminalWrapper.ts # Platform wrapper (native vs web mock)
        └── types.ts                     # TypeScript types
```

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Create new user |
| POST | /api/auth/login | Login, returns JWT |
| GET | /api/auth/profile | Get current user |

### Organizations
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/organizations | Create org + Stripe Connect account |
| GET | /api/organizations | List all orgs |
| PUT | /api/organizations/:id | Update org |
| PATCH | /api/organizations/:id/disable | Disable org |
| GET | /api/organizations/:id/onboarding-link | Stripe onboarding URL |

### Campaigns
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/campaigns | Create campaign |
| GET | /api/campaigns | List campaigns |
| PUT | /api/campaigns/:id | Update campaign |
| DELETE | /api/campaigns/:id | Delete campaign |

### Terminals
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/terminals/register | Register terminal + Stripe reader |
| GET | /api/terminals | List terminals |
| PUT | /api/terminals/:id | Update terminal |
| GET | /api/terminals/:id/connection-token | Stripe SDK connection token |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/payments/create | Create PaymentIntent + process on reader |
| POST | /api/payments/cancel | Cancel active payment |
| GET | /api/payments/transactions | List transactions (paginated + filtered) |
| GET | /api/payments/metrics | Today's total, count, success rate |

### Webhooks
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/webhooks/stripe | Stripe webhook handler |

---

## Test Credentials (from seed)

| Role | Email | Password |
|------|-------|----------|
| Platform Admin | admin@tapdonate.eu | Admin123! |
| Org Admin (IT) | admin@caritas-test.it | OrgAdmin123! |
| Org Admin (DE) | admin@berlinfund-test.de | OrgAdmin123! |
| Operator (IT) | operator@caritas-test.it | Operator123! |

---

## Build & Run Commands

### Backend
```bash
cd tapdonate-backend
npm install
npm run dev              # Development (nodemon + ts-node)
npm run build && npm start  # Production
npx ts-node src/seed.ts  # Seed test data
```

### Dashboard
```bash
cd tapdonate-dashboard
npm install
npm run dev              # Development (Vite, localhost:5173)
npm run build            # Production build
```

### Terminal App
```bash
cd tapdonate-terminal
npm install

# Web (simulated reader, for UI testing)
npx expo start --web

# Android (real M2 reader)
eas build --platform android --profile development  # Build APK
npx expo start --dev-client                          # Start dev server

# Production
eas build --platform android --profile production    # AAB for Play Store
eas build --platform ios --profile production         # IPA for App Store
```

---

## Environment Variables (.env)

```
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your-secret-here
JWT_EXPIRES_IN=7d
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_CONNECT_CLIENT_ID=ca_...
CORS_ORIGIN=http://localhost:5173
```
