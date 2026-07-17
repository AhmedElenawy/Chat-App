# Chat Application

A full-stack, real-time chat application built with a Django REST Framework backend and an Expo (React Native) frontend.

## Features
- **Real-time Messaging**: Instant message delivery using WebSockets (Django Channels).
- **Offline-First Capabilities**: Seamless offline support and background syncing powered by WatermelonDB.
- **Rich Media**: Support for sending images, videos, and files.
- **Dynamic UI**: Beautiful, modern dark-mode-first user interface following premium design aesthetics.
- **Friend System**: Add friends, manage your network, and create private chats.
- **Group Chats**: Create group rooms, set descriptions and group avatars.

## Architecture
This project is split into two main components:
1. **`backend/`**: A Django application utilizing Django REST Framework for API endpoints, Django Channels for WebSocket connections, and PostgreSQL for the primary database.
2. **`frontend/`**: An Expo React Native application utilizing Expo Router for navigation, TanStack Query for server state, and WatermelonDB for the local SQLite database.

## Prerequisites
- Node.js (v18+)
- Python 3.10+
- PostgreSQL
- Redis (Required for Django Channels WebSocket layer)
- Expo CLI

---

## Setup Instructions

### 1. Backend Setup (Django)

1. Navigate to the project root and create a virtual environment:
   ```bash
   python3 -m venv chatenv
   source chatenv/bin/activate
   ```

2. Install dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```

3. Setup your environment variables (create a `.env` file in the `backend` directory) with your database credentials and secret key.

4. Run migrations:
   ```bash
   cd backend
   python manage.py migrate
   ```

5. Start the backend server (using Daphne for WebSocket support):
   ```bash
   daphne -b 0.0.0.0 -p 8000 project.asgi:application
   # OR for development:
   python manage.py runserver 0.0.0.0:8000
   ```

*(Note: Ensure Redis is running on port 6379 for WebSocket routing).*

### 2. Frontend Setup (Expo)

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Setup your environment variables (create a `.env` file in the `frontend` directory) pointing to your local network IP (e.g., `EXPO_PUBLIC_API_URL=http://<YOUR_IP>:8000`).

4. Start the Expo development server:
   ```bash
   npm run start
   ```

5. Press `i` to launch on the iOS simulator, `a` for Android, or scan the QR code using the Expo Go app on your physical device.

---

## Technical Highlights
- **Sync Engine**: The frontend features a robust synchronization engine (`frontend/db/sync.ts`) that listens to WebSocket notifications and polls a REST `/sync/` endpoint to bring down missing changes (messages, rooms, profile updates) when the app comes back online.
- **WatermelonDB**: Enables lightning-fast UI rendering by caching all chat history locally and lazily loading it.
- **Custom Pagination**: Infinite scrolling message lists utilize custom `CursorPagination` and fallback synchronization logic.

## License
MIT License
