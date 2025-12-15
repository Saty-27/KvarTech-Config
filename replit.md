# Multi-Page Video Editor

## Overview

A Canva-inspired multi-page video editor built with React that enables users to create video content with drag-and-drop elements across multiple pages. The application features a responsive design with a distinctive pastel gradient aesthetic and supports text, image, video, and marquee elements with customizable properties.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server, providing fast HMR and optimized production builds
- Wouter for lightweight client-side routing

**State Management**
- Custom React hooks-based state management via `useEditorStore`
- No external state management library (Redux/Zustand) - using React's built-in useState and useCallback
- State includes: project data, current page, selected elements, UI panel visibility states

**UI Component Library**
- shadcn/ui components built on Radix UI primitives for accessible, customizable components
- Tailwind CSS for utility-first styling with custom design tokens
- Class Variance Authority (CVA) for component variant management

**Responsive Design Strategy**
- Mobile-first approach with breakpoints: xs (320px), sm (480px), md (768px), lg (1024px), xl (1440px)
- Adaptive layouts: Three-column (desktop) → Two-column (tablet) → Single-column (mobile)
- Transform patterns: Fixed sidebars → Slide-out drawers → Bottom sheets and floating controls
- Touch-optimized interface elements for mobile devices

**Design System**
- Soft pastel gradient backgrounds (peach → pink → cream)
- Frosted glass effect cards with 20px border radius
- Custom color rail system for navigation (Design/Elements/Text/Brand/Uploads)
- Consistent 9px/6px/3px border radius scale

**Canvas & Element Management**
- Custom drag-and-drop implementation for element positioning
- Resize handles for element dimension control
- Z-index management for layering
- Supports text, image, video, and marquee element types
- Element properties: position (x, y), dimensions (width, height), styling (colors, fonts, alignment)

### Backend Architecture

**Server Framework**
- Express.js for HTTP server and API routing
- HTTP server created separately to support potential WebSocket integration

**API Design**
- RESTful API endpoints for CRUD operations on projects, pages, and elements
- Routes organized in `/api` namespace
- JSON request/response format with Zod validation

**Data Persistence Strategy**
- In-memory storage implementation (`MemStorage` class)
- Interface-based storage design (`IStorage`) allows for easy swapping to database-backed storage
- Drizzle ORM configured for PostgreSQL (prepared for future migration from in-memory to persistent storage)

**Data Models**
- **User**: id, username, password (authentication prepared but not fully implemented)
- **EditorProject**: id, name, width, height, pages array, currentPageId
- **EditorPage**: id, name, order, duration, backgroundColor, backgroundImage, elements array
- **EditorElement**: id, type, position (x, y), dimensions (width, height), content/styling properties, zIndex

**Session Management**
- Express session middleware with connect-pg-simple for PostgreSQL session storage (configured but may need initialization)
- Session configuration in place for future authentication features

### Build & Deployment

**Development Workflow**
- `npm run dev`: Runs development server with Vite middleware integration
- Hot Module Replacement (HMR) via Vite with custom error overlay
- TypeScript type checking with path aliases (@/, @shared/, @assets/)

**Production Build**
- Client: Vite builds React app to `dist/public`
- Server: esbuild bundles server code to single `dist/index.cjs` file
- Allowlist approach for bundling critical dependencies, externalizing others
- Static file serving from built client directory

**Code Organization**
- Monorepo structure: `/client` (frontend), `/server` (backend), `/shared` (shared types/schemas)
- Path aliases configured in both TypeScript and Vite for clean imports

## External Dependencies

### UI & Styling
- **shadcn/ui + Radix UI**: Comprehensive accessible component library (17+ component primitives)
- **Tailwind CSS**: Utility-first CSS framework with PostCSS
- **Lucide React**: Icon library for consistent iconography
- **class-variance-authority**: Type-safe component variant styling
- **tailwind-merge + clsx**: Utility for merging Tailwind classes

### Data Management
- **@tanstack/react-query**: Server state management and caching
- **Drizzle ORM**: Type-safe SQL ORM with PostgreSQL dialect
- **drizzle-zod**: Zod schema generation from Drizzle schemas
- **Zod**: Runtime type validation and schema definition

### Backend Services
- **Express.js**: Web server framework
- **connect-pg-simple**: PostgreSQL session store
- **express-session**: Session middleware
- **pg**: PostgreSQL client (configured, awaiting database provisioning)

### Form Handling
- **react-hook-form**: Form state management
- **@hookform/resolvers**: Validation resolver integration

### Development Tools
- **Vite**: Build tool with development server
- **TypeScript**: Static type checking
- **ESBuild**: Fast JavaScript bundler for server code
- **tsx**: TypeScript execution for development and scripts

### Carousel/Interactive Components
- **embla-carousel-react**: Touch-friendly carousel component
- **cmdk**: Command menu component
- **vaul**: Drawer component library

### Utility Libraries
- **date-fns**: Date manipulation and formatting
- **nanoid**: Unique ID generation
- **react-day-picker**: Date picker component

### Database (Configured)
- PostgreSQL database expected via `DATABASE_URL` environment variable
- Drizzle migrations directory: `/migrations`
- Schema location: `/shared/schema.ts`