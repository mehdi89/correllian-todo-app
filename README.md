# Real-Time Todo Application

A simple task manager with real-time synchronization across browser tabs.

## Tech Stack

- **Backend**: ASP.NET Core 8.0 with HotChocolate GraphQL
- **Frontend**: React with Adobe React Spectrum UI
- **Database**: SQLite with Entity Framework Core
- **Real-time**: GraphQL Subscriptions over WebSocket
- **Deployment**: Docker & Docker Compose

## Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd correllian-todo-app

# Run with Docker Compose
docker-compose up --build

# Access the application
# Frontend: http://localhost:3000
# GraphQL Playground: http://localhost:5100/graphql
```

## Docker Commands

### Build and Run
```bash
# Build and start all services
docker-compose up --build

# Run in detached mode (background)
docker-compose up -d

# Rebuild specific service (e.g., after UI changes)
docker-compose build --no-cache frontend
docker-compose up -d
```

### Management Commands
```bash
# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# View logs for specific service
docker-compose logs -f frontend
docker-compose logs -f backend

# Restart services
docker-compose restart

# Rebuild and restart a specific service
docker-compose up -d --build frontend
```

## Development

### Backend
```bash
cd backend
dotnet restore
dotnet run
```

### Frontend
```bash
cd frontend
npm install
npm start
```

## Features

- ✅ Create, list, and update tasks
- ✅ Real-time synchronization via WebSocket
- ✅ GraphQL API with subscriptions
- ✅ Containerized deployment
- ✅ Adobe React Spectrum UI components
- ✅ Dark/light mode support
- ✅ Visual connection status indicator

## API Endpoints

- **GraphQL**: `http://localhost:5100/graphql`
- **WebSocket**: `ws://localhost:5100/graphql`

## Docker Configuration

The application uses Docker Compose to orchestrate:
- Backend service on port 5100
- Frontend service on port 3000
- Persistent SQLite volume for data storage