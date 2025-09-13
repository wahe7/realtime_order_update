# Real-Time Orders Updates System

## Overview
Backend service that pushes DB changes (INSERT/UPDATE/DELETE on `orders` table) to clients via WebSockets. Uses Postgres NOTIFY, Bull queue, Socket.io.

## Setup (No Docker Required)

1. **Clone the project:**
   ```sh
   git clone <repo-url>
   cd realtime_order
   ```
2. **Install dependencies:**
   ```sh
   npm install
   ```
3. **Install Postgres and Redis locally** (if not already installed):
   - **Mac (Homebrew):**
     ```sh
     brew install postgresql@14 redis
     brew services start postgresql@14
     brew services start redis
     ```
   - **Ubuntu/Debian:**
     ```sh
     sudo apt-get install postgresql redis-server
     sudo service postgresql start
     sudo service redis-server start
     ```
5. **Initialize tables and triggers:**
   ```sh
   psql -U <your_postgres_user> -d <your_database> -f server/triggers.sql
   ```
   Replace `<your_postgres_user>` and `<your_database>` with your actual Postgres username and database name.

6. **Configure environment variables:**
   Update `.env` file with your Postgres connection string and Redis URL:
     ```env
     PG_CONN=postgresql://username:password@localhost:5432/realtime_order
     REDIS_URL=redis://localhost:6379
     ```
7. **Start the backend:**
   ```sh
   npm run dev
   # or
   node server/index.js
   ```
8. **Open the client:**
   - Open `client/index.html` in your browser.

## Testing
- Update an order in Postgres:
  ```sh
  psql -U wahegurusingh -d realtime_order -c "UPDATE orders SET status='shipped' WHERE id=1;"
  ```
- Watch the browser for a real-time update.

## Architecture
- **DB**: Triggers → NOTIFY.
- **Backend**: LISTEN → Queue Job → Fetch & Broadcast.
- **Client**: Socket.io listener.

## Scaling
- Run multiple `node queue.js` for workers.
- Use Redis adapter for Socket.io multi-node.

## Troubleshooting
- Logs: `docker-compose logs postgres`.
- Queue: `redis-cli monitor`.