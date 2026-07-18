# Re:Thread — Clothing Exchange & Swap Marketplace

A full-stack MERN application that lets people swap clothing they no longer
wear for pieces they'll love — no money changes hands. Built as a working
scaffold: authentication, listings, barter-style swap requests, real-time
chat, a user dashboard, and an admin panel.

> **Scope note:** this is a functional full-stack build (auth, CRUD, swap
> logic, real-time chat, image uploads, location search, moderation,
> dashboards, automated tests) meant to be extended further. It does not
> include production deployment manifests or ER/architecture diagrams —
> see "Not included yet" at the bottom.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router, Tailwind CSS, Axios, Framer Motion, Recharts, Socket.io-client |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Realtime | Socket.io |
| Image storage | Local `/uploads` by default (Cloudinary-ready, see below) |

---

## Project structure

```
clothing-exchange/
├── backend/
│   ├── config/db.js               # MongoDB connection
│   ├── controllers/               # Route handler logic
│   ├── middleware/                # auth, error handling, async wrapper
│   ├── models/                    # User, Listing, SwapRequest, Message, Notification, Report
│   ├── routes/                    # Express routers per resource
│   ├── utils/
│   │   ├── generateToken.js
│   │   ├── swapCalculator.js      # swap value / fairness scoring
│   │   └── seed.js                # realistic sample data
│   ├── server.js                  # app entry + Socket.io
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/                   # axios instance + endpoint helpers
    │   ├── components/            # Navbar, Footer, ItemCard, ProtectedRoute, UI primitives
    │   ├── context/AuthContext.jsx
    │   ├── hooks/useSocket.js
    │   ├── pages/                 # Home, Login, Register, Marketplace, ItemDetails,
    │   │                          # UploadClothing, SwapRequests, Chat, UserDashboard,
    │   │                          # Profile, NotFound, admin/*
    │   ├── App.jsx
    │   └── main.jsx
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## Getting started

### 1. Database
Create a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (or run MongoDB locally) and grab your connection string.

### 2. Backend

```bash
cd backend
cp .env.example .env
# edit .env: set MONGO_URI and JWT_SECRET at minimum
npm install
npm run seed   # optional: loads sample users + listings
npm run dev    # starts on http://localhost:5000
```

Sample accounts created by the seed script:
- Admin: `admin@clothingexchange.com` / `Admin@12345`
- User: `priya.sharma@example.com` / `Password@123` (and 3 more sample users)

### 3. Frontend

```bash
cd frontend
npm install
npm run dev    # starts on http://localhost:5173, proxies /api and /socket.io to :5000
```

Open `http://localhost:5173`.

---

## Environment variables (backend `.env`)

```
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/clothing-exchange
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLIENT_URL=http://localhost:5173
```

Cloudinary is optional — leave the keys blank and the app serves images
from `backend/uploads` and/or the image URL field on the upload form.

---

## Swap value & fairness scoring

`backend/utils/swapCalculator.js` estimates a "swap score" for each item
from category base value × condition weight × brand tier × age decay ×
a small popularity boost from views. When a swap request is created, both
items' scores are compared to produce a **fairness percentage** (100% =
perfectly balanced trade), shown on the item page and in swap requests.

---

## REST API reference

All protected routes require `Authorization: Bearer <token>`.

**Auth** — `/api/auth`
| Method | Route | Description |
|---|---|---|
| POST | `/register` | Create account |
| POST | `/login` | Log in |
| POST | `/forgot-password` | Request reset token |
| PUT | `/reset-password/:token` | Reset password |
| GET | `/profile` | Get current user (protected) |
| PUT | `/profile` | Update current user (protected) |
| DELETE | `/profile` | Deactivate account (protected) |

**Listings** — `/api/listings`
| Method | Route | Description |
|---|---|---|
| GET | `/` | Browse/search/filter/sort (query: search, brand, category, size, condition, gender, city, state, sort, page, limit) |
| GET | `/mine` | Current user's listings (protected) |
| GET | `/:id` | Item details + similar listings |
| POST | `/` | Create listing (protected) |
| PUT | `/:id` | Update own listing (protected) |
| DELETE | `/:id` | Delete own listing (protected) |
| POST | `/:id/save` | Toggle save/wishlist (protected) |

**Swap requests** — `/api/swap` (all protected)
| Method | Route | Description |
|---|---|---|
| GET | `/` | List swaps (query: type=sent|received, status) |
| POST | `/` | Create swap request `{ offeredItem, requestedItem, message }` |
| PUT | `/:id` | Update status: Accepted / Rejected / Cancelled / Completed |

**Messages** — `/api/messages` (all protected; Socket.io handles realtime)
| Method | Route | Description |
|---|---|---|
| GET | `/?with=<userId>` | Conversation history |
| POST | `/` | Send message (REST fallback) |

**Admin** — `/api/admin` (protected + admin role)
| Method | Route | Description |
|---|---|---|
| GET | `/dashboard` | Summary cards |
| GET | `/users` | List/search users |
| PUT | `/users/:id/status` | Activate/deactivate user |
| GET | `/listings` | All listings (incl. removed) |
| DELETE | `/listings/:id` | Remove inappropriate listing |
| GET | `/reports` | List disputes |
| PUT | `/reports/:id` | Resolve a dispute |

**Uploads** — `POST /api/uploads` (protected, `multipart/form-data`, field name `images`, up to 6 files/5MB each). Returns Cloudinary URLs if `CLOUDINARY_*` env vars are set, otherwise saves to local `/uploads` and returns relative paths.

**Reports** — `/api/reports` (protected)
| Method | Route | Description |
|---|---|---|
| POST | `/` | File a report `{ targetType: listing\|user\|swap, targetId, reason }` |
| GET | `/mine` | Reports the current user has filed |

**Analytics** — `GET /api/analytics` (admin only): popular categories, active cities, top brands, monthly completed swaps.

### Location-based search
`GET /api/listings?lat=<lat>&lng=<lng>&radiusKm=<25>` restricts results to
listings within the given radius (default 25km) using MongoDB's `2dsphere`
geo index, sorted nearest-first. Listings get coordinates either from the
`lat`/`lng` fields sent on creation (the frontend's "Use my current
location" button on the upload form) or default to `[0, 0]` if omitted.

---

## Socket.io events

| Event | Direction | Payload |
|---|---|---|
| `identify` | client → server | `userId` |
| `send_message` | client → server | `{ sender, recipient, text, image?, swapRequest? }` |
| `receive_message` | server → client | message document |
| `message_sent` | server → client | echo of sent message |
| `typing` | both | `{ recipient/from, isTyping }` |

---

## Security measures implemented

- JWT authentication with bcrypt password hashing (12 salt rounds)
- Role-based access control (`user` / `admin`) via middleware
- `helmet` for secure HTTP headers
- `express-rate-limit` (general API + stricter auth endpoint limiting)
- `express-mongo-sanitize` against NoSQL injection
- `xss-clean` against script injection
- CORS restricted to the configured client origin
- Centralized error handler that never leaks stack traces in production

---

## Testing

The backend has a Jest + Supertest suite covering auth, listings, and the
swap value calculator, running against an in-memory MongoDB
(`mongodb-memory-server`) so no real database is needed:

```bash
cd backend
npm install
npm test
```

`app.js` (the Express app) is exported separately from `server.js` (which
adds Socket.io and starts listening) specifically so tests can import and
exercise the API without opening real ports or sockets.

---

## Not included yet (next steps for a production build)

- ER diagram / system architecture diagram / HLD & LLD documents
- Deployment manifests for Vercel/Render and a CI pipeline (e.g. GitHub Actions running `npm test` on push)
- Frontend component/e2e tests (backend has Jest/Supertest coverage; frontend has none yet)
- Community groups, reward-point redemption, wishlist page, AI swap recommendations, AR try-on — the "Future enhancements" from the original spec

Happy to build out any of these next — just say which one.
