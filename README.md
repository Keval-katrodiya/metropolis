# Interactive Event Seating Map - Full Stack Application

## Quick Start

```bash
pnpm install && pnpm dev
```

Frontend: http://localhost:5173  
Backend: http://localhost:3001

## Architecture Choices & Trade-offs

**Frontend**: Built with React 18 + TypeScript (strict mode) and Vite for fast development. SVG was chosen over Canvas for the seating map to maintain accessibility (screen readers, keyboard navigation) and simplify interaction handling. React.memo optimization ensures smooth rendering with 15,000+ seats by preventing unnecessary re-renders. LocalStorage provides simple persistence without backend dependency. The absolute positioning approach (per requirements) eliminates complex layout algorithms. Trade-off: SVG performance degrades beyond ~50,000 seats (Canvas would be better), but meets the 15,000 seat requirement with 60fps rendering.

**Backend**: Express.js with TypeScript implements a custom LRU cache with 60-second TTL and background cleanup (every 10s). A request queue with concurrent request deduplication prevents duplicate database calls when multiple clients request the same resource simultaneously. Rate limiting uses a token bucket algorithm with burst capacity (10 requests/minute, burst of 5 in 10 seconds). Trade-offs: In-memory cache (vs Redis) simplifies deployment but doesn't scale horizontally; custom implementations (vs libraries like `node-cache` or `express-rate-limit`) provide better learning demonstration but require more maintenance.

**Monorepo Structure**: pnpm workspaces manage both frontend and backend with a single `pnpm install && pnpm dev` command using concurrently. This simplifies development but requires both Node.js services running simultaneously.

## Features Status

**Complete**:
- ✅ All core requirements (seat selection, keyboard navigation, 8-seat limit, persistence, accessibility)
- ✅ Backend with LRU cache, rate limiting, async queue, all bonus endpoints
- ✅ Hover-to-preview seat details
- ✅ Responsive design (desktop + mobile)
- ✅ TypeScript strict mode enabled throughout
- ✅ Dark mode UI (built-in, no toggle)

**Incomplete/TODOs**:
- ⏱️ WebSocket live updates (stretch goal)
- ⏱️ Heat-map price tier visualization (stretch goal)
- ⏱️ Adjacent seat finder (stretch goal)
- ⏱️ Pinch-zoom/pan gestures (stretch goal)
- ⏱️ E2E tests with Playwright/Cypress (stretch goal)

## Testing

**Frontend**: 
- Manual testing: Click seats (max 8), hover for details, use Tab+Enter/Space for keyboard navigation
- Performance testing: Run `cd frontend && pnpm generate:large-venue` then visit http://localhost:5173?large to test with 15,000 seats
- Persistence: Select seats, refresh page - selections persist via localStorage

**Backend API**:
```bash
# Test caching (first request ~200ms, second request <5ms)
curl http://localhost:3001/users/1
curl http://localhost:3001/users/1

# Test 404 handling
curl http://localhost:3001/users/999

# Test cache statistics
curl http://localhost:3001/users/cache-status

# Test user creation
curl -X POST http://localhost:3001/users -H "Content-Type: application/json" -d '{"name":"Test User","email":"test@example.com"}'

# Test rate limiting (send 6+ rapid requests)
for i in {1..6}; do curl http://localhost:3001/users/1; done

# Clear cache
curl -X DELETE http://localhost:3001/users/cache
```

## Technology Stack

**Frontend**: React 18, TypeScript 5, Vite 5, SVG rendering, ESLint, Prettier  
**Backend**: Express 4, TypeScript 5, Custom LRU cache, Token bucket rate limiter, Request queue  
**Dev Tools**: pnpm workspaces, concurrently, tsx watch mode

## Project Structure

```
seating_ass/
├── frontend/          # React seating map application
│   ├── src/
│   │   ├── components/   # Seat, SeatMap, SeatDetails, SelectionSummary
│   │   ├── hooks/        # useVenue, useSelectedSeats
│   │   ├── types/        # TypeScript interfaces
│   │   └── utils/        # Pricing utilities
│   └── public/venue.json # Venue data (140 seats, expandable to 15K)
│
└── backend/           # Express API with caching & rate limiting
    └── src/
        ├── cache/        # LRU cache implementation
        ├── middleware/   # Rate limiter
        ├── queue/        # Request queue for concurrency
        └── routes/       # User API endpoints
```

