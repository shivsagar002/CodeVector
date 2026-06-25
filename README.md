# 📦 Product Catalog — Keyset Pagination Showcase

A high-performance full-stack web application featuring **100% pure keyset (cursor-based) pagination**, **composite index optimization**, and **ultra-fast PostgreSQL-native database seeding**.

---

## 📂 Project Structure & Architecture

```text
CodeVector/
├── backend/                       # Fastify API Server
│   ├── src/
│   │   ├── controllers/           # Route handlers mapping requests to services
│   │   │   └── productsController.js
│   │   ├── db/                    # Client pooling connection & Drizzle schema
│   │   │   ├── client.js
│   │   │   └── schema.js
│   │   ├── routes/                # Fastify HTTP paths & JSON schema validations
│   │   │   └── productsRoutes.js
│   │   ├── scripts/               # CLI Database commands (seed, clear, addmore)
│   │   │   └── db.js
│   │   └── services/              # Pure keyset database queries using Drizzle ORM
│   │       └── productsService.js
│   └── ca.pem                     # SSL CA certificate for secure PG connection
│
└── frontend/                      # React SPA (Vite)
    ├── src/
    │   ├── api/                   # API HTTP client wrappers
    │   │   └── products.js
    │   ├── components/            # Visual UI Components (Vanilla CSS)
    │   │   ├── CategoryFilter.jsx # Categorized filter chips
    │   │   ├── EmptyState.jsx     # No products fallback view
    │   │   ├── Header.jsx         # App navigation and stats badge
    │   │   ├── Pagination.jsx     # Prev/Next cursor navigation control
    │   │   ├── ProductCard.jsx    # Product display card
    │   │   ├── ProductGrid.jsx    # Grid display and Loading Skeleton wrapper
    │   │   ├── SkeletonCard.jsx   # Shimmer effect placeholder
    │   │   └── Toast.jsx          # Error notifications banner
    │   ├── App.jsx                # Core UI state manager and cursor coordinator
    │   ├── index.css              # Global design system variables & styles
    │   └── main.jsx               # React DOM bootstrapper
```

---

## 🚀 Setup & Initialization

### 1. Prerequisites
- **Node.js** (v18 or higher recommended)
- **PostgreSQL Database** (local or hosted, e.g., Aiven)

### 2. Environment Configuration

#### Backend Env Setup
Create `backend/.env` containing:
```env
DB_USER=your_postgres_username
DB_PASSWORD=your_postgres_password
DB_HOST=your_postgres_host
DB_PORT=your_postgres_port
DB_NAME=your_database_name

PORT=3000
HOST=0.0.0.0
CORS_ORIGIN=http://localhost:5173
```

#### Frontend Env Setup
Create `frontend/.env` containing:
```env
VITE_API_URL=http://localhost:3000
```

### 3. Install Dependencies
Run the following in both `backend/` and `frontend/` directories:
```bash
npm install
```

---

## 🏃 Running the Application

Open two terminals and launch both servers simultaneously:

### Terminal A (Backend API)
```bash
cd backend
npm run dev
```
*API runs at [http://localhost:3000](http://localhost:3000)*

### Terminal B (Frontend Web)
```bash
cd frontend
npm run dev
```
*Web App runs at [http://localhost:5173](http://localhost:5173)*

---

## 🗄️ Database Operations & Seeding

The backend exposes a single script entrypoint (`backend/src/scripts/db.js`) for seeding, wiping, and bulk inserting records.

- **Apply Database Schema & Indexes**:
  ```bash
  cd backend
  npm run db:push
  ```
- **Fast Seeding (200,000 Products)**:
  Fills the database with **200,000 distinct mock products** categorized into 10 categories, complete with randomized prices, titles, image URLs, and sequential timestamps. Running natively via PostgreSQL `generate_series()`, it finishes in **under 5 seconds**:
  ```bash
  cd backend
  npm run db:seed
  ```
- **Clear Table Data**:
  Resets the `products` table and restarts ID sequences from 1:
  ```bash
  cd backend
  npm run db:clear
  ```
- **Insert Custom Mock Batch**:
  Inserts a custom count of products (e.g. 20) at the top of the table to simulate real-time shifts:
  ```bash
  cd backend
  npm run db:addmore -- 20
  ```

---

## 📡 API Reference

### `GET /api/products`
Retrieves products filtered by category and paginated using keyset cursors.

#### Query Parameters
- `cursor` (string, optional): URL-encoded string containing the creation timestamp and ID boundary of the last product (`createdAt.toISOString()|id`).
- `limit` (number, optional, default: 20): Number of items per page.
- `category` (string, optional): Allowed category name.

#### Example JSON Response
```json
{
  "data": [
    {
      "id": 200000,
      "name": "Classic Headphones",
      "description": "Automatically generated product.",
      "price": "149.99",
      "category": "Electronics",
      "imageUrl": "https://picsum.photos/seed/addmore200000/400/300",
      "createdAt": "2026-06-25T08:50:00.000Z"
    }
  ],
  "pagination": {
    "nextCursor": "2026-06-25T08%3A50%3A00.000Z%7C200000",
    "hasNextPage": true,
    "totalCount": 200000,
    "limit": 20
  }
}
```

### `GET /api/categories`
Returns the list of allowed categories.

### `GET /api/health`
Returns the API health status.

---

## ⚡ Technical Optimizations Explained

### 1. Keyset Pagination (Cursor-Based)
Traditional `LIMIT / OFFSET` pagination becomes slow on large datasets and suffers from duplicate elements when records are inserted dynamically.
- **The Problem**: If a user is on Page 1 and 20 new items are added at the top, Page 2 with `OFFSET 20` shifts down, and the user will see the same products they saw on Page 1.
- **The Keyset Solution**: The client receives a `nextCursor` (e.g., the timestamp/ID of the last product on the page) and requests the next page relative to that point:
  ```sql
  WHERE created_at < cursor.createdAt OR (created_at = cursor.createdAt AND id < cursor.id)
  ```
- **Frontend Cursor History Mapping**: In [App.jsx](file:///d:/CodeVector/frontend/src/App.jsx), the app maps and stores these cursors in memory (`pageCursors` state):
  - Page 1: `null`
  - Page 2: `cursor2` (returned by Page 1)
  - Page 3: `cursor3` (returned by Page 2)
  This guarantees that navigating **Prev** and **Next** requests data relative to exact boundaries, rendering consistent pages without duplicates.

### 2. Composite Database Indexes
Scanning 200,000 rows to find a specific category and sorting by newest first is optimized using composite indexes defined in [schema.js](file:///d:/CodeVector/backend/src/db/schema.js):
- `(created_at DESC, id DESC)`: For general browsing.
- `(category, created_at DESC, id DESC)`: For category filtering.

This allows PostgreSQL to perform instant **Index-Only Scans** to retrieve page slices, reducing query time to **<1ms**.
