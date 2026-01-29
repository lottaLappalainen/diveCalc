# Dive Event Pro

A comprehensive diving competition management system built with modern web technologies. This unified platform manages everything from competitor registration to real-time scoring and results.

## Features

**Competition Management:**

- Create and organize diving competitions with multiple events
- Manage individual divers and team registrations
- Handle various age groups, genders, and competition categories
- Support for World Aquatics and FinnCup rule sets

**Live Operations:**

- Real-time dive scoring by judges
- Automatic calculations with age compensation
- Results and rankings generation
- Event scheduling and management

**Technical:**

- Modern React frontend with Node.js/Express backend
- PostgreSQL database with automatic migrations
- Internationalization support (English/Finnish)
- Unified development experience with single command startup
- Hot-reload development environment

## Architecture

**Frontend (React + Vite):**

- React 19 with modern hooks and performance optimizations
- Redux for state management
- Vite for fast development and building
- Runs on http://localhost:5173

**Backend (Node.js + Express):**

- RESTful API with ES6+ modules
- PostgreSQL integration with automatic migrations
- Comprehensive error handling and middleware
- Runs on http://localhost:3000

**Database (PostgreSQL):**

- Normalized schema with proper relationships
- Version-controlled migrations with automatic execution
- Complete table creation on first startup
- Migration tracking to prevent duplicate execution

## Quick Start

### Prerequisites

- **Node.js:** 22.20.0+ (latest LTS recommended)
- **PostgreSQL:** 12+ (running and accessible)
- **npm:** 9.0.0+

### Installation & Setup

```bash
# 1. Clone and navigate
git clone <repository-url>
cd DIve-Event_Pro-Software_Engineering_Project_2

# 2. Configure database (see Environment Setup below)
cp .env.example .env
# Edit .env with your PostgreSQL credentials

# 3. Start everything (installs deps, runs migrations, starts servers)
# Production
docker compose up --build

# Development
docker compose -f docker-compose.dev.yml up 

# 4. Stop and remove container + volume
docker compose down -v
```

The application will be available at:

- **Frontend:** http://localhost:5173
- **API:** http://localhost:3000
- **Health Check:** http://localhost:3000/api/health

## Project Structure

```
dive-event-pro/
├── package.json              # Unified dependencies and scripts
├── .env                      # Environment variables
├── vite.config.js           # Vite configuration
├── eslint.config.js         # ESLint configuration
├── README.md                # This file
├── public/                  # Static assets (served by Vite)
├── dist/                    # Build output directory
├── backend/                 # Express.js API server
│   ├── main.js             # Server entry point
│   ├── config/             # Database configuration
│   │   └── databaseConnect.js
│   ├── migrations/         # SQL migration files
│   │   ├── migrationRunner.js
│   │   ├── migrate.js
│   │   ├── migrationRunner.js
│   │   ├── 0000_remove_old_tables.sql
│   │   ├── 0001_create_competitions_table.sql
│   │   ├── 0002_create_teams_table.sql
│   │   ├── 0003_create_participants_table.sql
│   │   ├── 0004_create_judges_table.sql
│   │   ├── 0005_create_events_table.sql
│   │   ├── 0006_create_event_groups_table.sql
│   │   ├── 0007_create_schedule_table.sql
│   │   └── 0008_create_dives_table.sql
│   ├── routes/             # API endpoints
│   │   ├── allRouterMount.js
│   │   ├── events.js
│   │   ├── health.js
│   │   ├── rules.js
│   │   └── users.js
│   ├── Services/           # Business logic classes
│   │   ├── AgeCompensation.js
│   │   ├── Competition.js
│   │   ├── Competitor.js
│   │   ├── Dive.js
│   │   ├── Event.js
│   │   └── Judge.js
│   ├── middleware/         # Express middlewares
│   │   ├── cors.js
│   │   ├── errorHandler.js
│   │   └── notFound.js
│   └── rules/              # Competition rule configurations
└── frontend/               # React application
    ├── index.html          # Main HTML template
    └── src/
        ├── App.jsx         # Main React component
        ├── main.jsx        # React entry point
        ├── i18n.js         # Internationalization setup
        ├── actions/        # Redux actions
        ├── components/     # Reusable React components
        ├── locales/        # Translation files (en, fi)
        ├── middleware/     # Redux middleware
        ├── pages/          # Page components
        ├── reducers/       # Redux reducers
        ├── redux/          # Redux store configuration
        ├── styles/         # CSS stylesheets
        └── utils/          # Utility functions
```

## Environment Setup

Create a `.env` file in the root directory:

```env
# Database Configuration
DB_USER=postgres
DB_HOST=localhost
DB_NAME=dive_competition
DB_PASSWORD=your_password
DB_PORT=5432

# Server Configuration
PORT=3000
NODE_ENV=development

# Frontend Configuration
VITE_API_URL=http://localhost:3000
VITE_APP_NAME=Dive Event Pro
VITE_APP_VERSION=1.0.0
```

## Available Commands

```bash
# Development
npm start                    # Complete setup and start (recommended)
npm run dev                 # Start both servers (after initial setup)
npm run dev:frontend        # Frontend only (Vite dev server)
npm run dev:backend         # Backend only (nodemon auto-restart)


# Database
npm run migrate             # Run pending migrations
npm run migrate:status      # Check migration status
npm run migrate:rollback    # Rollback last migration

# Production
npm run build              # Build for production
npm run start:frontend     # Serve production build
npm run start:backend      # Start backend in production

# Utilities
npm run lint               # Code linting
npm test                   # Run tests
npm run clean             # Clean build files
```

## Database Schema

The system uses PostgreSQL with automatic migrations:

**Core Tables:**

- `competitions` - Competition events and details
- `teams` - Team registrations and information
- `participants` - Individual diver profiles
- `judges` - Judge information and assignments
- `events` - Competition events and categories
- `event_groups` - Event groupings and organization
- `schedule` - Event scheduling and timing
- `dives` - Dive codes, difficulties, and descriptions

**Migration System:**

```bash
npm run migrate:status    # View applied/pending migrations
npm run migrate          # Apply new migrations
npm run migrate:rollback # Undo last migration
```

## Production Deployment

```bash
# Build and start
npm run build
NODE_ENV=production npm run start:backend
```

Update `.env` for production environment:

```env
NODE_ENV=production
DB_HOST=your_production_host
DB_USER=your_production_user
DB_PASSWORD=your_secure_password
DB_NAME=dive_competition_prod
PORT=3000
```

## Troubleshooting

**Common Issues:**

1. **Node.js Version:** Ensure Node.js 22.20.0+ (`node --version`)
2. **Database Connection:** Verify PostgreSQL is running and `.env` credentials are correct
3. **Database Missing:** Create database with `createdb dive_competition`
4. **Port Conflicts:** Frontend (5173) or Backend (3000) ports in use
5. **Migration Errors:** Run `npm run migrate:status` to check status

**Quick Fixes:**

```bash
# Reset everything
npm run clean && npm install && npm start

# Check logs
# Browser console (F12) for frontend errors
# Terminal output for backend errors
```

## API Endpoints

- `GET /api/health` - System health check
- `GET /api/events` - List competition events
- `GET /api/rules` - Competition rule sets
- `POST /api/competitions` - Create new competition
- Additional endpoints documented in `/backend/routes/`

---

## Quick Reference

| Command                  | Purpose                  |
| ------------------------ | ------------------------ |
| `npm start`              | Complete setup and start |
| `npm run dev`            | Development mode         |
| `npm run migrate:status` | Check database status    |
| `npm run build`          | Production build         |

**Team:** G13 DiveEventPro Team
