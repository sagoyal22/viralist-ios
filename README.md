# Viralist — iOS App

Viralist is a two-sided marketplace that connects local businesses with everyday customers through reward-based social media campaigns. Customers discover nearby businesses, complete promotional tasks, and earn rewards for sharing their experiences. Businesses can launch campaigns, review submissions, manage vouchers, and measure engagement.

This repository contains the iOS application, its shared React frontend, and the Supabase backend functions and database migrations.

**Website:** [viralist.live](https://viralist.live) · **Web repository:** [Viralist](https://github.com/sagoyal22/viralist)

## Features

| Customers | Businesses | Platform administration |
| --- | --- | --- |
| Business discovery and category browsing | Campaign creation and management | User verification |
| Social media task submissions | Submission review | Business management |
| Rewards and voucher redemption | QR-code campaigns | Submission oversight |
| Profile and account management | Multi-store dashboard (up to three stores in the UI) | Ambassador and referral management |
| Native mobile navigation | Staff accounts and voucher management | Reward code pools |

## Technical architecture

```mermaid
flowchart TD
    A[iOS application - Capacitor / Swift] --> B[React and TypeScript frontend]
    B --> C[Supabase Auth]
    B --> D[Supabase Data API]
    B --> E[Supabase Edge Functions]
    D --> F[(PostgreSQL)]
    E --> F
    B --> G[PostHog analytics]
    E --> G
    E --> H[Email notifications]
    A --> I[Apple Push Notification service]
```

### Engineering highlights

- **Hybrid mobile architecture:** Capacitor 8 packages the React application for iOS, with a native Swift project, Swift Package Manager integration, platform-specific landing screens and mobile navigation.
- **Authentication:** Supabase Auth supports email/password and Google OAuth. Native browser handoff and deep-link callbacks restore sessions after the OAuth round trip.
- **Relational backend:** PostgreSQL migrations define businesses, tasks, customer profiles, submissions, QR scans, analytics and verification workflows. Database RPC functions encapsulate operations such as voucher redemption and business analytics.
- **Authorization:** Role-oriented customer, business, staff and administrator workflows, supported by database authorization mechanisms and server-side functions.
- **Reward lifecycle:** Task submissions enter a pending review state; post-monitoring records, submission notifications, voucher management and redemption logging support the campaign workflow.
- **Multi-store management:** Business dashboards include store switching, store-scoped data and staff management.
- **Native integrations:** Capacitor plugins provide browser, camera and push notification capabilities. Push registration stores iOS device tokens in Supabase and notification taps can navigate to application routes.
- **Product analytics:** PostHog event instrumentation tracks signup, profile completion, submissions and reward redemption, with UTM attribution, duration measurements, event deduplication and a server-side relay for selected events.
- **Business analytics:** PostgreSQL RPC queries and Recharts visualize QR scans, campaign completions, platform distribution and reward redemption activity.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Mobile | Capacitor 8, Swift, Xcode, Swift Package Manager |
| Frontend | React 18, TypeScript, Vite |
| UI | Tailwind CSS, shadcn/ui, Radix UI |
| Routing and data | React Router, TanStack Query |
| Backend | Supabase, PostgreSQL, SQL/PLpgSQL |
| Serverless | Supabase Edge Functions, Deno, TypeScript |
| Authentication | Supabase Auth, Google OAuth |
| Analytics | PostHog, Recharts |
| Notifications | Apple Push Notification service, email functions |

## Repository structure

```text
viralist-ios/
├── ios/                         # Native iOS project
│   └── App/
│       ├── App/                 # Swift application and native assets
│       ├── App.xcodeproj/       # Xcode project
│       └── CapApp-SPM/          # Native package dependencies
├── src/
│   ├── components/              # UI, auth and dashboard components
│   ├── hooks/                   # Authentication and application hooks
│   ├── integrations/supabase/   # Typed Supabase client and schema
│   ├── lib/                     # Analytics, referrals and push registration
│   ├── pages/                   # Customer, business and admin workflows
│   └── utils/                   # Shared utilities
├── supabase/
│   ├── functions/               # Serverless backend endpoints
│   ├── migrations/              # PostgreSQL schema and database logic
│   └── config.toml
├── public/
├── capacitor.config.ts
└── package.json
```

## Local development

### Prerequisites

- Node.js and npm (a version compatible with Capacitor 8)
- macOS and a compatible Xcode installation for iOS development
- A dedicated Supabase development project with the required schema, authentication settings and Edge Functions

### Install and run

```bash
git clone https://github.com/sagoyal22/viralist-ios.git
cd viralist-ios
npm ci
npm run dev
```

Create a local `.env` file for frontend configuration:

```dotenv
VITE_SUPABASE_PROJECT_ID=your-development-project-id
VITE_SUPABASE_URL=https://your-development-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
VITE_POSTHOG_KEY=your-project-key
VITE_POSTHOG_HOST=https://us.i.posthog.com
```

**Important:** The current generated Supabase client in `src/integrations/supabase/client.ts` uses embedded project configuration. Update that configuration to point to your development project before running the application; the environment file alone does not change the client target. Never place service-role keys or other privileged credentials in frontend variables.

Backend services require their own server-side configuration, deployed functions, authentication redirect settings and database migrations. Use a development environment rather than applying changes to the production project.

### Build and run on iOS

```bash
npm run build
npx cap sync ios
npx cap open ios
```

Select a development signing team and simulator or device in Xcode, then build and run. Google OAuth callbacks and push notifications require additional provider and Apple developer configuration; push notification delivery should be tested on a suitably configured device.

### Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build frontend assets |
| `npm run build:dev` | Build in development mode |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the built frontend |

## Security and configuration

Keep local environment files and signing credentials out of version control. Store privileged backend credentials in server-side secrets, and review database policies and Edge Function authorization before deploying to a new environment. Client-side route checks are not a substitute for server-side authorization.

## About

Viralist was built to make local business marketing more accessible by rewarding customers for sharing experiences they already enjoy. The project combines mobile development, marketplace workflows, relational data modeling, serverless backend services and product analytics.

