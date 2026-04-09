# Food Share Platform

NestJS + MySQL + TypeScript frontend project for a map-based food sharing platform.

## Structure

- `backend`: NestJS API server
- `frontend`: Vite + TypeScript client
- `docker-compose.yml`: MySQL for local development

## Quick Start

1. Start MySQL.
2. Install backend and frontend packages.
3. Run the backend.
4. Run the frontend.

Detailed commands are included in each package section below.

### 1. MySQL

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
npm install
copy .env.example .env
npm run start:dev
```

The backend runs on `http://localhost:3000`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

## Demo Features

- View shared ingredients on a map
- Filter markers by vegetable category
- Click a vegetable marker to see contact information
- Register a new item by selecting a location and filling in the form

