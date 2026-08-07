# DejligLama.dk - Portfolio Website

## Overview

DejligLama.dk is a personal portfolio website for Kåre Mulvad Steffensen, showcasing 25+ years of digital platform development experience. The site features a modern, tech-forward design with retro-digital aesthetics, highlighting expertise in WordPress Core development (particularly GDPR implementation), digital strategy, and platform architecture.

This is a single-page application built with React and Express, featuring interactive sections including a hero with neural network animation, automated yearly forecasts from Hey.com, live LinkedIn posts via SociableKIT, career timeline, featured projects, expertise matrix, about section, and contact information.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack Query (React Query) v5 for server state
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system

**Design System**:
- Dark mode primary theme with "temporal fusion" aesthetic (retro-digital + modern AI)
- Typography: Space Grotesk (primary), JetBrains Mono (monospace accents)
- Custom color palette: Deep space backgrounds, neon cyan/electric purple accents, DejligLama orange for CTAs
- Responsive breakpoints: mobile-first approach (base, md, lg)

**Key Components**:
- `HeroSection`: Animated neural network background with glitch text effects
- `YearlyForecastSection`: Auto-fetched RSS feed from Hey.com showcasing annual predictions (purple accents)
- `LinkedInSection`: Live LinkedIn posts via SociableKIT widget integration (cyan accents)
- `TimelineSection`: Interactive career timeline with hover states
- `FeaturedWorkSection`: Portfolio project showcase with images
- `ExpertiseSection`: Animated skills matrix with category rotation
- `NeuralBackground`: Canvas-based particle animation system

**Rationale**: Chose React for component reusability and ecosystem. Wouter provides lightweight routing vs React Router. TanStack Query handles async state efficiently. Shadcn/ui offers accessible, customizable components without the overhead of full component libraries.

### Backend Architecture

**Framework**: Express.js with TypeScript
- **Server**: Node.js HTTP server
- **Middleware**: JSON parsing, URL encoding, request logging
- **Development**: Vite dev server integration with HMR
- **Build**: esbuild for server bundling, Vite for client bundling

**Storage Layer**:
- In-memory storage implementation (`MemStorage`) with interface pattern
- Designed for easy migration to persistent storage (database)
- User management structure in place (currently unused by application)

**API Structure**:
- Routes prefixed with `/api`
- Modular route registration system in `server/routes.ts`
- Active endpoints:
  - `GET /api/forecast`: Fetches RSS feed from https://world.hey.com/dejliglama/feed.atom using rss-parser
  - Returns 3 most recent yearly forecast posts with title, link, date, and content

**Rationale**: Express provides minimal overhead for serving the SPA. In-memory storage allows rapid development with clear migration path. Interface-based storage design enables swapping implementations without changing business logic.

### Build & Development

**Development Mode**:
- Vite middleware mode for HMR
- Source maps enabled
- Replit-specific plugins (cartographer, dev banner, runtime error overlay)

**Production Build**:
- Client: Vite bundled to `dist/public`
- Server: esbuild bundled to `dist` (ESM format)
- Static file serving from build output

**Module System**: ESM throughout (`.ts` files with `"type": "module"`)

**Rationale**: Vite provides fastest HMR experience. esbuild offers rapid server bundling. ESM enables modern JavaScript patterns and better tree-shaking.

## Content Automation

### Yearly Forecasts
**Source**: Hey.com RSS feed (https://world.hey.com/dejliglama/feed.atom)
- **Library**: `rss-parser` for RSS/Atom feed parsing
- **Backend**: `/api/forecast` endpoint fetches and normalizes feed data
- **Frontend**: `YearlyForecastSection` displays 3 most recent posts
- **Auto-update**: Fetches fresh content on each page load via TanStack Query
- **Security**: Content rendered as plain text (XSS-safe) instead of raw HTML

### LinkedIn Posts
**Source**: SociableKIT widget integration
- **Service**: SociableKIT LinkedIn Profile Posts widget (Widget ID: 25607082)
- **Implementation**: Third-party embed script loaded via useEffect
- **Frontend**: `LinkedInSection` with widget container
- **Auto-update**: Widget automatically fetches new posts when published on LinkedIn
- **Profile**: https://www.linkedin.com/in/mulvad/

## External Dependencies

### Database

**Configured**: PostgreSQL via Neon Database serverless driver
- Drizzle ORM for type-safe database queries
- Schema defined in `shared/schema.ts` (users table with username/password)
- Migrations configured via Drizzle Kit

**Status**: Database schema defined but not actively used by current application (portfolio site is static content). Infrastructure ready for future features requiring persistence.

### UI Component Library

**Shadcn/ui**: Extensive component collection
- All Radix UI primitives integrated (accordion, dialog, dropdown, popover, etc.)
- Custom variants using `class-variance-authority`
- Tailwind-based styling with CSS variables for theming

### Styling & Design

**Tailwind CSS**: Utility-first styling
- Custom configuration with extended color system
- HSL color values with alpha channel support
- Custom border radius values
- Dark mode class strategy

**Google Fonts**: 
- Space Grotesk (300-700 weights)
- JetBrains Mono (400-600 weights)

### Development Tools

**Replit-specific**:
- `@replit/vite-plugin-cartographer`: Visual navigation
- `@replit/vite-plugin-dev-banner`: Development UI
- `@replit/vite-plugin-runtime-error-modal`: Error handling

### Image Assets

Static images stored in `attached_assets/`:
- Profile photos
- Speaking engagement photos
- GDPR sketch diagrams
- Logo files

**Access**: Vite alias `@assets` configured for easy imports

### Session Management

**Configured**: `connect-pg-simple` for PostgreSQL-backed sessions (not currently active)

**Rationale**: Infrastructure prepared for future authentication features if needed.