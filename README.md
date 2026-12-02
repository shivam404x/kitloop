# KITLOOP — Buy Less. Reuse More. Save on Campus.

A mobile-first campus marketplace MVP for students to buy, sell, or give away used textbooks, calculators, lab kits, drawing tools, cycles, and hostel essentials within one campus.

## Stack
- **Frontend:** React + Vite + Tailwind CSS (`kitloop/frontend`)
- **Backend:** Node.js + Express (`kitloop/backend`)
- **Database:** MongoDB (via Mongoose when `MONGODB_URI` is set) with zero-config local JSON persistence (`backend/data/kitloop-db.json`) for instant offline/pilot demos

## Quick Start (Local)
1. **Start the Backend API (port 5001):**
   ```bash
   cd kitloop/backend
   npm install
   npm start
   ```
2. **Start the Frontend (port 5173):**
   ```bash
   cd kitloop/frontend
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.

## Demo Accounts (1-Click Sign-In on `/login`)
- **Demo Seller:** `aarav.seller@campus.edu` / `kitloop123`
- **Demo Buyer:** `priya.buyer@campus.edu` / `kitloop123`
- **Campus Moderator:** `mod@kitloop.campus` / `kitloop123`

## Automated Backend Tests
```bash
cd kitloop/backend
npm test
```
