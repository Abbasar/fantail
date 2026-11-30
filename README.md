# FANTAIL Atelier — Modern Minimalist Clothing E-Commerce

> **Design Aesthetic:** Modern Minimalist Flat Design with `rounded-sm` borders (2px), Card-based UI with `border-slate-200`, subtle shadows, and editorial Scandinavian/Japanese minimalist typography.

---

## 🛠️ Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide React Icons
- **Backend:** Node.js, Express REST API
- **Database:** MySQL / MariaDB (`mysql2/promise` connection pool with automatic migrations and seed data)
- **Styling:** Custom Tailwind tokens (`border-slate-200`, `rounded-sm`, `shadow-subtle`, editorial Plus Jakarta Sans & Newsreader typography)

---

## ✨ Key Features

1. **Card-based UI Architecture:**
   - 2px clean border radius (`rounded-sm`), subtle elevation (`shadow-sm` & `hover:shadow-subtle-hover`).
   - Aspect ratio `3:4` high-definition garment editorial photography with smooth micro-zoom on hover.
   - Interactive color swatches on cards with real-time selection.
   - Quick-action buttons ("Quick View" & instant "Add to Bag").
   - Badges (`NEW`, `BESTSELLER`, `LIMITED`, `TAILORED`) with minimal pill borders.

2. **Garment Quick View Modal:**
   - Multi-photo thumbnail gallery with active border rings.
   - Interactive color swatches and size chips (XS, S, M, L, XL, XXL).
   - Quantity counter and live price calculation with discount savings.
   - Tabbed content: Garment description, fabric specs (100% GOTS organic cotton, French linen, Italian wool), and delivery policy.

3. **Dynamic Shopping Bag (Slide-over Drawer):**
   - Free shipping progress bar (e.g. *"Add $X more to unlock free express shipping"*).
   - Real-time quantity adjustments and item deletion.
   - Promo coupon engine (try `MINIMAL10` for 10% off or `FIRST20` for 20% off).
   - Multi-currency switcher (USD `$`, BDT `৳`, EUR `€`).

4. **Multi-Step Checkout & MySQL Order Flow:**
   - Step 1: Customer details & shipping destination.
   - Step 2: Payment mode (Cash on Delivery, simulated bKash/Nagad, Debit/Credit Card).
   - Step 3: MySQL order insertion, automatic product inventory stock deduction, and unique reference code generation (`FNT-XXXXXX`).

5. **Live Order Tracking:**
   - Look up orders by tracking code (`FNT-XXXXXX`).
   - 4-stage visual timeline: *Order Received* ➔ *Processing* ➔ *Shipped* ➔ *Delivered*.

6. **Studio Admin Portal:**
   - Live revenue metrics, total order count, low stock warnings.
   - Order fulfillment manager: update statuses (*Processing*, *Shipped*, *Delivered*, *Cancelled*).
   - Add new garment directly into MySQL database with image URL, colors, sizes, stock, and pricing.

---

## 🚀 Quick Start Guide

### 1. Database Setup (MySQL / MariaDB)

Ensure MySQL is running and create the user/database:

```sql
CREATE DATABASE IF NOT EXISTS fantail_db;
CREATE USER IF NOT EXISTS 'fantail_user'@'localhost' IDENTIFIED BY 'fantail_pass';
GRANT ALL PRIVILEGES ON fantail_db.* TO 'fantail_user'@'localhost';
FLUSH PRIVILEGES;
```

### 2. Environment Variables

Create `server/.env`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=fantail_user
DB_PASSWORD=fantail_pass
DB_NAME=fantail_db
DB_PORT=3306
```

### 3. Run the Application

```bash
# Terminal 1: Run Backend API
cd server
npm install
npm run dev

# Terminal 2: Run Frontend Client
cd client
npm install
npm run dev
```

Open your browser at `http://localhost:5173`.
The backend runs at `http://localhost:5000`.
