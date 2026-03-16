# Design Guidelines: Auto Ecommerce Store Generator

## Design Approach

**Dual-Context Architecture:**
- **Admin Dashboard:** Design system approach inspired by Shopify Admin, Stripe Dashboard, and Linear - prioritizing data density, workflow efficiency, and professional polish
- **Customer Storefronts:** Reference-based approach drawing from Shopify themes, Gumroad, and modern DTC brands - emphasizing conversion optimization and brand flexibility across three distinct theme variants

## Typography System

**Admin Interface:**
- Font Family: Inter via Google Fonts CDN
- Headers: 24-32px (font-bold), Subheaders: 18-20px (font-semibold), Body: 14-16px (font-normal), Small/Meta: 12-13px (font-medium)
- Tight line-height (leading-tight to leading-snug) for data density
- Tabular numbers (font-variant-numeric: tabular-nums) for metrics alignment

**Customer Storefronts:**
- **Minimalist:** Single geometric sans (e.g., Outfit or DM Sans) - Headers: 32-56px, Product titles: 24-32px, Body: 16-18px
- **Luxury:** Serif headlines (e.g., Playfair Display) + elegant sans body (e.g., Montserrat) - Headers: 36-64px with letter-spacing tracking-tight
- **Playful:** Rounded sans throughout (e.g., Quicksand or Nunito) - Headers: 32-48px, emphasize font-bold for energy
- All storefronts: Button text 14-16px (font-semibold), generous line-height (leading-relaxed) for readability

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24, 32 for consistent rhythm across all contexts

**Admin Dashboard:**
- Sidebar navigation: fixed w-64 with collapsible option to w-16 (icon-only)
- Main content: max-w-7xl mx-auto with px-6 to px-8 padding
- Card-based layouts with rounded-lg borders and p-6 padding
- Data tables with compact rows (h-12), sticky headers
- Two-column layouts for creation flows (60/40 split: form left, preview right)

**Customer Storefronts:**
- Container max-widths: Full-bleed for hero sections, max-w-6xl for product grids, max-w-prose for text content
- Product grids: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 with gap-6 to gap-8
- Section padding: py-16 md:py-24 on desktop, py-12 on mobile
- Asymmetric layouts encouraged for visual interest (e.g., 60/40 image-to-content splits)

## Component Library

### Admin Dashboard Components

**Navigation:**
- Top bar (h-16): logo, global search input (w-96), notifications bell icon, user avatar dropdown
- Sidebar: navigation items with icon + label, active state with border-l-4 indicator, grouped sections with uppercase labels (text-xs tracking-wide)

**Data Visualization:**
- Stats cards grid (grid-cols-4 gap-6): metric value (text-3xl font-bold), label (text-sm), trend indicator (+/-% with arrow icon)
- Line/bar charts using Chart.js or Recharts, height 300-400px
- Conversion funnel visualization: stacked horizontal bars showing drop-off rates
- Activity timeline: vertical line with timestamp nodes (left) and event descriptions (right)

**A/B Testing Interface:**
- Variant comparison: grid-cols-2 lg:grid-cols-3 layout with bordered preview cards
- Each variant card: thumbnail screenshot (aspect-video), performance metrics overlay (conversion rate, revenue, sample size in badge format)
- Traffic distribution: range slider input with percentage display, real-time update on adjustment
- Statistical significance badge: "95% confident" indicator before winner declaration
- Winner declaration CTA: prominent button with confetti animation trigger

**Forms & Controls:**
- Image upload: border-2 border-dashed rounded-lg dropzone (h-64), drag-drop instructions, instant thumbnail preview (w-32 h-32)
- Multi-step wizard: progress indicator (step 1/3) with completed/current/upcoming visual states, prev/next navigation
- Price inputs: currency symbol prefix, inline validation with checkmark/error icon
- Toggle switches for experiment states (running/paused), status badges with icon indicators

### Customer Storefront Components

**Hero Section:**
- Full-width hero image (min-h-screen lg:h-[90vh]) with overlay gradient for text contrast
- Headline (text-5xl md:text-6xl font-bold), subheadline (text-xl md:text-2xl), CTA button with backdrop-blur-sm bg-opacity-90
- Scroll indicator animation (bounce) at bottom of viewport

**Product Display:**
- Two-column layout (lg:grid-cols-2 gap-12): image gallery (sticky top-8) left, details right
- Gallery: main image (aspect-square) with thumbnail strip below (grid-cols-4 gap-2)
- Details panel: title (text-3xl font-bold), price (text-2xl), description (prose), feature bullets with checkmark icons, accordion FAQ (border-b dividers)
- Add to cart: sticky bottom-0 bar on mobile, inline button on desktop (w-full rounded-full h-14)

**Supporting Sections:**
- Benefits grid (grid-cols-3 gap-8): icon (w-12 h-12), headline (text-xl font-semibold), description (text-base)
- Testimonials: grid-cols-1 md:grid-cols-2 lg:grid-cols-3, cards with quote, customer name, star rating, avatar image
- Related products carousel: horizontal scroll with snap-x snap-mandatory, cards with hover lift effect (hover:scale-105 transition)
- Footer: multi-column grid (grid-cols-2 md:grid-cols-4) with navigation links, trust badges, payment icons (grayscale opacity-70)

## Theme Variant Specifications

**Minimalist:**
- Emphasis on whitespace and breathing room (section padding py-24 md:py-32)
- Single-column centered layouts, max-w-4xl for content
- Borders: subtle border-gray-200, rounded corners minimal (rounded-sm)
- Photography hero with minimal text overlay, product images on pure backgrounds

**Luxury:**
- Dense, elevated spacing (py-20 md:py-28)
- Serif typography for headlines with dramatic sizing (text-6xl md:text-7xl)
- Generous letter-spacing (tracking-wide) on subheadings
- Product images with artistic lighting, lifestyle context shots
- Border accents on cards (border-2), sophisticated hover states

**Playful:**
- Energetic spacing variations, asymmetric layouts
- Rounded corners throughout (rounded-2xl on cards, rounded-full on buttons)
- Gradient backgrounds on CTAs and hero sections
- Illustrated icons instead of line icons, friendly micro-copy
- Bouncy animations (hover:rotate-2 transition)

## Images

**Admin Dashboard:**
- Product thumbnails in lists: 64x64px, rounded-md, object-cover
- Store preview screenshots: aspect-video ratio in gallery cards
- Empty state illustrations: centered, max-w-md, simple line art style
- Chart placeholders: use gradient fills for visual interest during load

**Customer Storefronts:**
- **Hero Image (Critical):** Full-width 1920x1080 minimum, high-quality lifestyle product shot with negative space for text overlay
- **Product Gallery:** Primary image 1200x1200, minimum 4-6 angle variations, detail close-ups, lifestyle context
- **Benefits Section:** Icon images or SVG illustrations, 400x400px
- **Social Proof:** Customer testimonial photos 200x200px (rounded-full), authentic user-generated content encouraged
- **Brand Story:** Behind-the-scenes photography, team photos, process images (aspect-video)

## Critical UX Patterns

**Store Creation Wizard:**
1. Upload screen: large dropzone (h-96), immediate preview with image metadata
2. AI generation: animated progress bar with stage indicators ("Analyzing image → Generating brand → Writing copy → Creating variants")
3. Review & edit: split-screen layout, editable fields left, live preview iframe right (w-1/2), instant preview updates
4. Launch: success modal with shareable URL, social share buttons, "View Live Store" CTA

**A/B Test Dashboard:**
- Overview table: experiment name, status badge, running time, conversion rate delta, actions dropdown
- Experiment detail: variant performance charts (side-by-side comparison), traffic allocation controls, winner selection workflow
- Statistical warnings: tooltip explaining significance thresholds, minimum sample size requirements

## Accessibility & Interactions

- Touch targets: min-h-11 min-w-11 for all interactive elements
- Focus states: ring-2 ring-offset-2 for keyboard navigation
- ARIA labels for icon-only buttons, role="status" for loading states
- Skeleton screens (animate-pulse) preferred over spinners
- Toast notifications: fixed top-4 right-4, slide-in animation, auto-dismiss after 5s
- Animations: subtle (duration-200 to duration-300), respect prefers-reduced-motion

## Responsive Strategy

**Admin:** Desktop-optimized (min-w-1280px), tablet collapses sidebar to icons-only, mobile (<768px) uses bottom tab navigation (fixed bottom-0)
**Storefronts:** Mobile-first implementation, single-column on mobile, hamburger menu (top-right), product images full-width, sticky add-to-cart bar on mobile