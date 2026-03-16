# Auto Ecommerce Store Generator

## Overview

This is an AI-powered e-commerce store generator that creates customized online storefronts from product images. The platform features a dual-context architecture with a professional admin dashboard for store management and A/B testing, plus customer-facing storefronts with three distinct theme options (minimalist, luxury, and playful). The system uses AI to analyze product images and automatically generate brand identities, product descriptions, and optimized content.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System:**
- React with TypeScript for type safety
- Vite as the build tool and development server
- Wouter for client-side routing (lightweight alternative to React Router)
- TanStack Query (React Query) for server state management and caching

**UI Component System:**
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for styling with custom design tokens
- Custom theme system supporting light/dark modes
- Component variants using class-variance-authority (CVA)

**Design Philosophy:**
- Admin interface: Data-dense, workflow-focused design inspired by Shopify/Stripe dashboards
- Customer storefronts: Three distinct themes (minimalist, luxury, playful) for brand flexibility
- Responsive layouts with mobile-first breakpoints
- Typography system using Google Fonts (Inter for admin, theme-specific fonts for storefronts)

### Backend Architecture

**Server Framework:**
- Express.js for HTTP server and API routing
- Session management (implied by dependencies but configuration not visible in provided files)
- Rate limiting and CORS support for API protection

**Database & ORM:**
- PostgreSQL as the primary database
- Drizzle ORM for type-safe database queries
- Schema-first approach with Drizzle migrations
- Connection pooling via node-postgres (pg)

**Data Model:**
- **Stores:** Brand identity, theme configuration, performance metrics
- **Products:** Product details, pricing, features, FAQs
- **Experiments:** A/B testing framework with variant management
- **Variants:** Different content versions for testing (headlines, descriptions, pricing, layouts, offers)
- **Analytics Events:** User interaction tracking for conversion optimization

### AI Integration

**OpenAI Integration:**
- Using Replit's AI Integrations service for OpenAI-compatible API access
- GPT-4o for vision-based product analysis
- Automatic generation of brand identity from product images
- AI-generated product descriptions, headlines, and marketing copy
- Variant content generation for A/B testing
- Error handling with retry logic for rate limits and quota issues

**AI-Powered Features:**
- Product image analysis to identify products and create brand concepts
- Automatic brand story and tagline generation
- Theme recommendation based on product characteristics
- Color palette extraction and suggestion
- Multi-variant content generation for experimentation

### File Upload & Storage

**Image Handling:**
- Multer for multipart form data processing
- Uppy for client-side file upload UI with dashboard
- AWS S3 integration for cloud storage (via @uppy/aws-s3)
- Base64 encoding for AI image analysis

### Build & Deployment

**Build Process:**
- Custom build script using esbuild for server bundling
- Vite for client-side bundling with optimizations
- Selective dependency bundling (allowlist) to reduce cold start times
- Separate public asset compilation

**Development Environment:**
- Hot Module Replacement (HMR) via Vite
- Development-only Replit plugins (cartographer, dev-banner)
- Runtime error overlay for debugging
- TypeScript type checking

### Analytics & Experimentation

**A/B Testing Engine:**
- Experiment status management (draft, running, paused, completed)
- Variant performance tracking (visits, conversions, revenue)
- Statistical significance calculation using Z-score with 95% confidence threshold
- Consistent visitor assignment using session ID hashing
- Optimal traffic distribution calculation for performance-based rebalancing
- Auto-optimization endpoint that persists traffic changes and declares winners

**A/B Testing API Endpoints:**
- `GET /api/experiments/:id/significance` - Calculate statistical significance for experiment
- `GET /api/experiments/:id/assign-variant` - Assign visitor to a variant (requires sessionId)
- `GET /api/experiments/:id/optimal-traffic` - Get recommended traffic distribution
- `POST /api/experiments/:id/auto-optimize` - Auto-rebalance traffic and declare winners

**Analytics Tracking:**
- Event-based analytics system with time-range filtering
- Store-level and product-level metrics aggregation from analyticsEvents table
- Proper filtering by storeId and time range (24h, 7d, 30d, 90d)
- Dashboard aggregations (total stores, active experiments, visits, conversions, revenue)
- Falls back to store-level aggregates when no events exist

### Routing Strategy

**Admin Routes:**
- `/` - Dashboard overview with metrics and charts
- `/create` - AI-powered store creation wizard
- `/catalog` - Dropshipping product catalog (browse/search/import supplier products)
- `/stores` - Store listing and management
- `/stores/:id` - Individual store details and settings
- `/orders` - Order management and fulfillment tracking
- `/experiments` - A/B testing experiment list
- `/experiments/:id` - Experiment details and results
- `/create-experiment` - Create new A/B tests
- `/analytics` - Cross-store analytics and insights
- `/settings` - Application preferences

**Public Routes:**
- `/s/:slug` - Customer-facing storefront (dynamic theme rendering)

### Dropshipping Integration

**Data Model:**
- `supplierProducts` - Curated catalog of dropshipping products with supplier info, cost, suggested retail, shipping times
- `orders` - Customer orders linked to stores, products, and suppliers with payment/fulfillment status tracking
- Products table has `supplierProductId` foreign key linking store products to their supplier source

**Dropshipping API Endpoints:**
- `GET /api/catalog` - Browse supplier product catalog (supports ?category= and ?search= filters)
- `GET /api/catalog/categories` - Get list of available product categories
- `GET /api/catalog/:id` - Get specific supplier product details
- `POST /api/catalog/import` - Import supplier product to an existing store
- `POST /api/catalog/import-with-store` - Import supplier product and create a new store simultaneously
- `GET /api/orders` - List all orders (supports ?storeId= filter)
- `GET /api/orders/:id` - Get specific order details
- `PATCH /api/orders/:id` - Update order status/details
- `POST /api/orders/:id/fulfill` - Mark order as shipped with tracking info

**Order Flow:**
1. Customer purchases product via Stripe checkout
2. Order record created automatically with pending status
3. After Stripe payment completes, order status updates to paid
4. Admin can fulfill order by adding tracking number and marking as shipped
5. Shipping address collected during Stripe checkout

**Catalog Seeding:**
- 18 curated products across 12+ categories seeded on server startup
- Products from multiple supplier brands (ZenDrop, CJ Dropshipping, Spocket, AliDrop)
- Each product includes cost price, suggested retail, profit margins, shipping times, and images

### Type Safety & Validation

**Schema Validation:**
- Zod for runtime type validation
- Drizzle-Zod integration for automatic schema-to-validator conversion
- Insert schemas for all database entities
- Type-safe API request/response handling

## External Dependencies

### Third-Party Services

**AI Services:**
- OpenAI API (via Replit AI Integrations) - GPT-5 model for image analysis and content generation
- Requires: `AI_INTEGRATIONS_OPENAI_BASE_URL` and `AI_INTEGRATIONS_OPENAI_API_KEY` environment variables (auto-configured by Replit)

**Database:**
- PostgreSQL database connection
- Requires: `DATABASE_URL` environment variable
- Connection pooling for performance

**Cloud Storage:**
- AWS S3 for image storage (implied by Uppy integration)
- Requires S3 credentials configuration (not explicitly shown but needed for @uppy/aws-s3)

### Key NPM Packages

**UI & Component Libraries:**
- @radix-ui/* - Accessible component primitives
- recharts - Data visualization charts
- cmdk - Command palette/search
- lucide-react - Icon system

**Data & State Management:**
- @tanstack/react-query - Server state and caching
- react-hook-form - Form management
- @hookform/resolvers - Form validation integration

**Utilities:**
- nanoid - Unique ID generation
- date-fns - Date manipulation (implied by dependencies)
- clsx & tailwind-merge - Conditional CSS class merging

**Development:**
- tsx - TypeScript execution for development
- drizzle-kit - Database migrations and management
- vite plugins - Development tooling (Replit-specific)