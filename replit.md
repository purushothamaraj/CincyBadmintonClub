# Cincy Badminton Club Management App

A full-stack web application for managing badminton club registrations, payments, and events.

## Overview

This application allows users to:
- View and register for recurring badminton sessions
- Join waitlists when events are full
- Submit payment confirmations via Zelle
- Track their registrations and payment status
- Manage recurring Monday, Wednesday, and Sunday badminton sessions

## Architecture

### Frontend
- React with TypeScript
- Wouter for routing
- TanStack Query for data fetching
- Shadcn UI components with Tailwind CSS
- Replit Auth for authentication

### Backend
- Express.js server
- PostgreSQL database (Neon)
- Drizzle ORM for database operations
- OpenID Connect (Replit Auth) for user authentication
- Session management with connect-pg-simple

## Database Schema

### Users
- Managed by Replit Auth
- Stores user profile information (name, email, profile image)
- Admin flag for payment verification access

### Events
- Recurring badminton sessions
- Monday 8pm-11pm
- Wednesday 8pm-11pm  
- Sunday 9am-1pm
- 24-person capacity per session

### Registrations
- Links users to events
- Tracks registration status (registered/waitlist)
- Automatically manages capacity limits

### Payments
- $5 per session via Zelle
- Tracks Zelle transaction IDs
- Admin verification workflow
- Payment statuses: pending, verified, rejected

## Key Features

### Phase 1 (Implemented)
- ✅ Replit Auth integration (login, register, OAuth)
- ✅ Recurring event scheduling system
- ✅ Event registration with 24-person capacity
- ✅ Automatic waitlist when events are full
- ✅ Payment submission and tracking
- ✅ User dashboard showing registrations
- ✅ Admin payment verification (endpoints ready)

### Phase 2 (Future)
- UBR (Universal Badminton Rating) integration
- Automatic player matching based on skill levels
- Email notifications for registration confirmations
- Waitlist promotion system

## API Endpoints

### Authentication
- `GET /api/login` - Initiate login flow
- `GET /api/logout` - Logout user
- `GET /api/auth/user` - Get current user (protected)

### Events
- `GET /api/events` - Get upcoming events with capacity info
- `GET /api/events/:id` - Get specific event details

### Registrations
- `POST /api/registrations` - Register for event (protected)
- `GET /api/registrations/me` - Get user's registrations (protected)
- `DELETE /api/registrations/:id` - Cancel registration (protected)

### Payments
- `POST /api/payments/:id/submit` - Submit payment confirmation (protected)

### Admin
- `GET /api/admin/payments` - List pending payments (admin only)
- `POST /api/admin/payments/:id/verify` - Verify/reject payment (admin only)
- `POST /api/admin/events/generate` - Generate recurring events (admin only)

## Development

### Running the Project
```bash
npm run dev
```
This starts both the Express backend and Vite frontend on the same port.

### Database Operations
```bash
npm run db:push    # Sync schema to database
npm run db:studio  # Open Drizzle Studio
```

## Environment Variables

Required environment variables (automatically set by Replit):
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Session encryption secret
- `REPL_ID` - Replit project ID
- `ISSUER_URL` - OIDC issuer URL (defaults to Replit)

## User Preferences

None documented yet.

## Recent Changes

- December 2024: Initial implementation of badminton club management system
  - Replit Auth integration
  - Event scheduling and registration
  - Payment tracking system
  - User dashboard
