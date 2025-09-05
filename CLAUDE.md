# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build and Development Commands

### Frontend Development
```bash
# Install dependencies
cd frontend
npm install

# Development server (port 3000)
npm start

# Production build
npm run build

# Run tests
npm test

# Relay compiler (GraphQL schema)
npm run relay
```

### Backend Development
```bash
# Restore dependencies
cd backend
dotnet restore

# Run development server (port 5100)
dotnet run

# Build project
dotnet build

# Run with watch mode
dotnet watch run
```

### Docker Operations
```bash
# Build and start all services
docker-compose up --build

# Rebuild specific service after changes
docker-compose build --no-cache frontend
docker-compose up -d

# View logs
docker-compose logs -f frontend
docker-compose logs -f backend

# Stop all services
docker-compose down
```

## Architecture Overview

### Backend (ASP.NET Core 8.0 + HotChocolate GraphQL)

The backend uses a code-first GraphQL approach with HotChocolate:

- **Entry Point**: `Program.cs` configures services, GraphQL server, and WebSocket support
- **Data Layer**: Entity Framework Core with SQLite, context in `Data/TodoContext.cs`
- **GraphQL Layer**: 
  - `GraphQL/Query.cs`: Fetches all tasks
  - `GraphQL/Mutation.cs`: Creates tasks and updates status
  - `GraphQL/Subscription.cs`: Real-time updates via WebSocket
- **Domain Model**: `Models/TodoTask.cs` with GUID ids, status enum (PENDING/COMPLETED)

Key architectural patterns:
- In-memory event provider for GraphQL subscriptions
- Topic-based subscription system ("TaskCreated", "TaskUpdated")
- Automatic timestamp management (CreatedAt, UpdatedAt)

### Frontend (React + TypeScript)

The frontend currently uses a monolithic component architecture:

- **Main Component**: `RealTimeSpectrumApp.tsx` contains all application logic (330 lines)
- **State Management**: Local React hooks (useState, useEffect, useRef)
- **Real-time**: graphql-ws client for WebSocket subscriptions
- **UI Framework**: Adobe React Spectrum (installed) OR custom modern UI (`ModernTodoApp.tsx`)

WebSocket subscription pattern:
```typescript
// Subscribes to both task creation and updates
// Handles connection status and fallback to REST on disconnect
// Prevents duplicate tasks with ID checking
```

### GraphQL Schema

Key operations:
- **Queries**: `allTasks` - fetches all todo items
- **Mutations**: 
  - `createTask(title, description)` - creates new task
  - `updateTaskStatus(id, status)` - toggles task status
- **Subscriptions**:
  - `onTaskCreated` - broadcasts new tasks
  - `onTaskUpdated` - broadcasts task updates

### Docker Architecture

Multi-stage builds for optimization:
- **Frontend**: Node build stage → Nginx serving stage
- **Backend**: .NET SDK build → ASP.NET runtime
- **Network**: Custom bridge network for service communication
- **Volumes**: Persistent SQLite database storage

### Important Implementation Details

1. **WebSocket Connection Management**: The frontend maintains a persistent WebSocket connection with automatic retry (5 attempts) and connection status tracking.

2. **Optimistic Updates**: When WebSocket is disconnected, mutations still update local state immediately for better UX.

3. **Task Deduplication**: Frontend checks for existing task IDs before adding to prevent duplicates from subscription events.

4. **CORS Configuration**: Backend allows all origins in development (should be restricted in production).

5. **Database Migrations**: Entity Framework handles automatic SQLite database creation and migrations.

6. **GraphQL Endpoints**:
   - HTTP: `http://localhost:5100/graphql`
   - WebSocket: `ws://localhost:5100/graphql`

### Current UI Implementation

The app has two UI implementations:
- `RealTimeSpectrumApp.tsx`: Adobe React Spectrum UI components
- `ModernTodoApp.tsx`: Custom modern CSS with animations and gradients

Switch between them by editing the import in `App.tsx`.

### Testing Approach

Frontend has Jest and React Testing Library installed but no tests implemented yet. To run tests:
```bash
cd frontend
npm test
```

Backend can be tested with:
```bash
cd backend
dotnet test
```