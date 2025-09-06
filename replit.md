# TAUlab Dashboard

## Overview

TAUlab Dashboard is a React-based web application for managing equipment, jobs, and location tracking. The application features a clean, minimal Notion-inspired aesthetic with a three-tab navigation system (Map, Equipment, Jobs) and comprehensive data management capabilities. It provides real-time monitoring of equipment status, job tracking with detailed reporting, and CSV export functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens for TAUlab branding
- **State Management**: React hooks for local state, TanStack Query for server state
- **Routing**: Wouter for lightweight client-side routing
- **Type Safety**: Full TypeScript implementation with shared schema validation

### Backend Architecture
- **Framework**: Express.js with TypeScript for REST API endpoints
- **Development Server**: Custom Vite integration for hot module replacement
- **Data Storage**: In-memory storage with interface-based design for easy database migration
- **API Design**: RESTful endpoints for equipment, jobs, and CSV export functionality
- **Error Handling**: Centralized error middleware with structured JSON responses

### Data Storage Solutions
- **Current Implementation**: Memory-based storage using Maps for development
- **Database Ready**: Drizzle ORM configured for PostgreSQL migration
- **Schema Management**: Shared TypeScript schemas with Zod validation
- **Data Models**: Equipment, Jobs, JobWorkers, JobEquipment with relational structure

### Design System
- **Typography**: Inter font family for consistent text rendering
- **Color Palette**: 
  - Background: Off-white (#FAF9F8)
  - Sidebar: Deep indigo (#1B2C50)
  - Primary accent: Chartreuse (#E5F45D)
  - Warning accent: Orange zest (#DC6F3D)
- **Component System**: Consistent spacing, typography scales, and interaction patterns
- **Responsive Design**: Mobile-first approach with adaptive layouts

### Key Features
- **Equipment Management**: Status tracking with color-coded maintenance indicators
- **Job Management**: Complete job lifecycle with worker and equipment assignments
- **Expandable Reports**: Inline job report expansion with detailed time tracking
- **Search Functionality**: Global search across jobs and equipment
- **CSV Export**: Individual and bulk data export capabilities
- **Map Visualization**: Simple dot-based location tracking for equipment and jobs

## External Dependencies

### UI and Component Libraries
- **@radix-ui**: Complete primitive component collection for accessible UI elements
- **class-variance-authority**: Type-safe variant management for component styling
- **clsx & tailwind-merge**: Utility for conditional CSS class composition

### Data Management
- **@tanstack/react-query**: Server state management with caching and synchronization
- **drizzle-orm**: Type-safe SQL query builder and ORM
- **drizzle-zod**: Schema validation integration
- **zod**: Runtime type validation for API contracts

### Database Integration
- **@neondatabase/serverless**: PostgreSQL database connection (configured but not actively used)
- **connect-pg-simple**: Session store for PostgreSQL (prepared for authentication)

### Development Tools
- **Vite**: Fast build tool with Hot Module Replacement
- **@replit/vite-plugin-runtime-error-modal**: Enhanced error reporting in development
- **TypeScript**: Static type checking across the entire codebase
- **ESBuild**: Fast bundling for production builds

### Utility Libraries
- **date-fns**: Date manipulation and formatting
- **nanoid**: URL-safe unique ID generation
- **wouter**: Lightweight routing solution
- **cmdk**: Command palette component for enhanced search