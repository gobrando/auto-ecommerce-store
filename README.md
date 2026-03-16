# Auto Ecommerce Store Generator

An AI-powered platform that creates fully branded, production-ready online storefronts from product images — with A/B testing, Stripe payments, and integrated dropshipping.

---

## What It Does

Upload a product image and the platform automatically:

- **Analyzes your product** using GPT-4o vision to identify what it is
- **Generates a full brand identity** — store name, tagline, color palette, and brand story
- **Recommends a theme** from three premium options based on your product type
- **Creates marketing copy** — headlines, descriptions, feature lists, and FAQs
- **Publishes a live storefront** at a unique URL, ready to take orders

---

## Features

### AI-Powered Store Creation
- Product image analysis via OpenAI GPT-4o
- Automatic brand name, tagline, and story generation
- Smart theme recommendation (minimalist, luxury, or playful)
- AI-generated product image galleries

### Three Premium Storefront Themes
| Theme | Best For | Style |
|-------|----------|-------|
| **Minimalist** | Tech, lifestyle products | Clean, whitespace-forward |
| **Luxury** | Premium, high-end goods | Dark, elegant, gold accents |
| **Playful** | Kids, gifts, novelty items | Bold colors, fun typography |

### A/B Testing Engine
- Create experiments with multiple content variants
- Test headlines, descriptions, pricing, layouts, and offers
- Statistical significance calculation (95% confidence, Z-score)
- Automatic traffic rebalancing and winner declaration
- Real-time conversion tracking per variant

### Stripe Payment Processing
- Full checkout flow with Stripe Checkout
- Webhook-driven order lifecycle (pending → paid → shipped)
- Shipping address collection at checkout
- Secure payment handling — no card data touches the server

### Dropshipping Catalog
- 18 curated products across 12+ categories
- Supplier info, cost price, suggested retail, and profit margins
- One-click import into any store
- Order fulfillment tracking with carrier + tracking number

### Admin Dashboard
- Cross-store analytics (visits, conversions, revenue)
- Time-range filtering (24h, 7d, 30d, 90d)
- Active experiments overview
- Order management and fulfillment

---

## Tech Stack

**Frontend**
- React + TypeScript
- Vite (build tool)
- Wouter (routing)
- TanStack Query (server state)
- shadcn/ui + Tailwind CSS
- Recharts (data visualization)

**Backend**
- Express.js
- PostgreSQL + Drizzle ORM
- Multer (file uploads)
- Stripe SDK + Webhooks

**AI & Storage**
- OpenAI GPT-4o (via Replit AI Integrations)
- Uppy file upload UI
- Local product image assets

---

## Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL database
- OpenAI API key (or Replit AI Integrations)
- Stripe account (for payments)

### Installation

```bash
git clone https://github.com/gobrando/auto-ecommerce-store.git
cd auto-ecommerce-store
npm install
```

### Environment Variables

Create a `.env` file with:

```env
DATABASE_URL=postgresql://user:password@host:5432/dbname
SESSION_SECRET=your-session-secret

# OpenAI (via Replit AI Integrations or direct)
AI_INTEGRATIONS_OPENAI_BASE_URL=https://...
AI_INTEGRATIONS_OPENAI_API_KEY=sk-...

# Stripe
STRIPE_SECRET_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...
VITE_STRIPE_PUBLIC_KEY=pk_...
```

### Database Setup

```bash
npm run db:push
```

### Run

```bash
npm run dev
```

The app starts at `http://localhost:5000`.

---

## Project Structure

```
├── client/               # React frontend
│   ├── src/
│   │   ├── pages/        # Route-level page components
│   │   ├── components/   # Shared UI components
│   │   └── lib/          # Utilities, query client
│   └── public/
│       └── images/catalog/  # AI-generated product images
├── server/               # Express backend
│   ├── routes.ts         # API route handlers
│   ├── storage.ts        # Database access layer
│   ├── dropshippingCatalog.ts  # Catalog seed data
│   ├── webhookHandlers.ts      # Stripe webhook logic
│   └── aiService.ts      # OpenAI integration
├── shared/
│   └── schema.ts         # Drizzle schema + Zod types
└── README.md
```

---

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/stores` | Create a new store (with AI generation) |
| `GET` | `/api/stores` | List all stores |
| `GET` | `/api/stores/:id` | Get store details |
| `GET` | `/s/:slug` | Public storefront |
| `GET` | `/api/catalog` | Browse dropshipping catalog |
| `POST` | `/api/catalog/import` | Import product to store |
| `GET` | `/api/orders` | List orders |
| `POST` | `/api/orders/:id/fulfill` | Mark order as shipped |
| `GET` | `/api/experiments` | List A/B experiments |
| `POST` | `/api/experiments/:id/auto-optimize` | Auto-rebalance traffic |
| `POST` | `/api/webhook/stripe` | Stripe payment webhooks |

---

## License

MIT
