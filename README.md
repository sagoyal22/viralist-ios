<p align="center">
  <img src="./ios/App/App/Assets.xcassets/AppIcon.appiconset/poster%20logo%20.png" width="112" alt="Viralist iOS app icon" />
</p>

<h1 align="center">Viralist — iOS</h1>
<p align="center"><strong>Post what you love. Get rewarded.</strong></p>
<p align="center">A hybrid iOS marketplace for local discovery, social campaigns and in-store rewards.</p>

<p align="center">
  <a href="https://viralist.live">Live platform</a> ·
  <a href="https://github.com/sagoyal22/viralist">Web application</a>
</p>

<p align="center">
  <img alt="iOS" src="https://img.shields.io/badge/iOS-15%2B-111111?logo=apple&amp;logoColor=white" />
  <img alt="Swift" src="https://img.shields.io/badge/Swift-Native-F05138?logo=swift&amp;logoColor=white" />
  <img alt="Capacitor" src="https://img.shields.io/badge/Capacitor-8-119EFF?logo=capacitor&amp;logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-18-149ECA?logo=react&amp;logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&amp;logoColor=white" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Backend-3FCF8E?logo=supabase&amp;logoColor=white" />
</p>

## Overview

Viralist connects local businesses with everyday creators through reward-based social media campaigns. Users discover businesses, complete promotional tasks, submit content for review and redeem approved rewards in person. Businesses can create campaigns, manage staff and rewards, and measure engagement.

This repository extends the web marketplace into a dedicated iOS experience using **Capacitor, React, TypeScript and native Swift integration**. Rather than rebuilding the marketplace separately in SwiftUI, it packages the web frontend inside a native iOS container and integrates platform capabilities where they are needed.

### Product experience

| Discover | Participate | Get rewarded |
| --- | --- | --- |
| Browse businesses and community-ranked categories | Complete social media campaigns and submit proof | View approved rewards and redeem in store |
| Explore local events and request categories | Rank favorite places, comment and reply | Track active and previously redeemed rewards |

Business-facing workflows include campaign creation, multi-store management, QR codes, analytics, staff accounts and vouchers. Administrative workflows include account verification, submission review, ambassador management and Explore content management.

## System architecture

```mermaid
flowchart TB
    subgraph IOS["iOS device"]
        N["Native Swift application"]
        W["Capacitor bridge / WKWebView"]
        R["React + TypeScript application"]
        N --> W --> R
        W <--> P["App, Browser, Camera, Push plugins"]
    end
    R --> S["Supabase client"]
    S --> A["Auth"]
    S --> D["PostgreSQL + RPC"]
    S --> ST["Storage"]
    S --> E["Edge Functions"]
    E --> D
    E --> G["Google Places"]
    E --> M["Email services"]
    R --> H["PostHog analytics"]
    E --> H
    P <--> APNS["Apple Push Notification service"]
```

| Backend inventory | In this repository |
| --- | ---: |
| Edge Function entry points | 19 |
| SQL migration files | 103 |

Counts reflect the inspected repository tree, not the number of services running in production. Native dependencies include Capacitor 8.5.0 through Swift Package Manager, whose package declares iOS 15 as its minimum platform.

## Mobile engineering

### 1. Native container and mobile interaction

The iOS project uses a Swift application delegate and scene delegate to initialize the Capacitor bridge. Native application lifecycle callbacks, custom URL handling and APNs registration events are forwarded through the bridge.

The frontend chooses a platform-specific landing page at runtime and includes safe-area-aware bottom navigation, touch-driven pull-to-refresh and swipe gesture components.

- [Native application delegate](ios/App/App/AppDelegate.swift)
- [Scene delegate and bridge](ios/App/App/SceneDelegate.swift)
- [Capacitor configuration](capacitor.config.ts)
- [Native landing experience](src/pages/NativeLanding.tsx)
- [Mobile navigation](src/components/MobileBottomNavigation.tsx)
- [Pull-to-refresh hook](src/hooks/usePullToRefresh.tsx)
- [Swipe-back component](src/components/SwipeBack.tsx)

### 2. Google OAuth across the native/browser boundary

Authentication in a hybrid application requires more than redirecting a web page. The user must return from the external authorization browser to the native container and establish a valid application session.

The authentication provider detects native execution, requests Google OAuth through Supabase, opens the authorization URL with Capacitor Browser and handles the incoming custom-scheme URL through the App plugin. It can restore a session from returned tokens or exchange an authorization code, then closes the browser and forwards routing information to the application callback.

```mermaid
sequenceDiagram
    actor U as User
    participant R as React auth provider
    participant B as Capacitor Browser
    participant S as Supabase / Google
    participant N as Native URL handler
    U->>R: Continue with Google
    R->>S: Request OAuth URL
    S-->>R: Authorization URL
    R->>B: Open authorization
    B->>S: User signs in
    S-->>N: Redirect via app URL scheme
    N->>R: appUrlOpen event
    R->>S: Restore session or exchange code
    S-->>R: Authenticated session
    R->>B: Close browser
    R-->>U: Continue account routing
```

- [Authentication provider and deep-link listener](src/hooks/useAuth.tsx)
- [Authentication callback](src/pages/AuthCallback.tsx)
- [OAuth return routing](src/components/auth/OAuthReturnGate.tsx)
- [Native URL scheme and permission declarations](ios/App/App/Info.plist)

### 3. Native push notification registration

The app checks whether it is running on a native platform, requests notification permission when necessary and registers with the Apple Push Notification service (APNs).

Swift forwards registration callbacks to Capacitor. The TypeScript listener associates the device token with an authenticated user through an upsert into the Supabase push-token table. Notification tap handlers support routing into the application. The app also attempts to record the user's latest activity when initialized.

```mermaid
sequenceDiagram
    actor U as User
    participant R as Capacitor push plugin
    participant A as APNs
    participant S as Swift AppDelegate
    participant D as Supabase
    R->>U: Request permission if needed
    U-->>R: Grant permission
    R->>A: Register device
    A-->>S: Device token
    S-->>R: Registration callback
    R->>D: Get authenticated session
    alt Active user session
        R->>D: Upsert device token
    else No user session
        Note over R: Skip token persistence
    end
```

- [Push registration and notification handlers](src/lib/pushNotifications.ts)
- [APNs callback bridge](ios/App/App/AppDelegate.swift)
- [Activity tracking](src/lib/updateUserActivity.ts)
- [App initialization](src/App.tsx)

The checked-in entitlement is configured for the development APNs environment. Production notification delivery depends on provisioning and server-side configuration; this repository inspection verifies the client registration and handling code, not an end-to-end production notification delivery service.

### 4. Community-powered local discovery

The Explore experience adds a social discovery layer beyond traditional business listings. Users can browse categories and events, submit ranked preferences, interact with community comments and see aggregated leaderboards.

Individual preferences and ranking items are persisted separately. PostgreSQL RPCs retrieve the category leaderboard and voter counts, while comment and like records support community interaction. A dedicated Edge Function fetches place imagery using Google Places.

```mermaid
flowchart LR
    U["User ranks places"] --> R["Category ranking"]
    R --> I["Ranking items"]
    I --> DB["PostgreSQL"]
    DB --> RPC["Leaderboard RPC"]
    RPC --> L["Community leaderboard"]
    P["Place photo Edge Function"] --> G["Google Places"]
    G --> P
    P --> L
    U --> C["Comments and replies"]
    C --> DB
    U --> K["Comment likes"]
    K --> DB
```

- [Explore home](src/pages/ExploreBusinesses.tsx)
- [Category rankings, comments and leaderboard](src/pages/ExploreCategory.tsx)
- [Explore administration](src/pages/AdminExplore.tsx)
- [Google Places integration](supabase/functions/place-photo/index.ts)

### 5. In-store rewards without POS integration

Viralist uses a swipe-to-redeem workflow to avoid requiring a custom integration with every merchant's point-of-sale system.

After a campaign submission is reviewed and a reward becomes available, the customer can redeem it in front of store staff. The rewards interface invokes a database redemption function and reflects the resulting voucher state. Business and staff interfaces also support voucher-code redemption.

```mermaid
flowchart LR
    C["Campaign"] --> S["Submit proof"]
    S --> P["Pending review"]
    P -->|Approved| V["Reward available"]
    P -->|Rejected| X["Rejected"]
    V --> W["Swipe in store"]
    W --> D["Database redemption RPC"]
    D -->|Success| R["Redeemed"]
    D -->|Failure| E["Show error"]
    R --> A["Business reporting"]
```

- [Rewards and redemption](src/pages/Rewards.tsx)
- [Swipe-to-redeem component](src/components/SwipeToRedeem.tsx)
- [Server-side voucher endpoint](supabase/functions/redeem-voucher/index.ts)
- [Staff redemption](src/pages/StaffRedeem.tsx)

### 6. Product analytics and backend

The application integrates PostHog for product event tracking, UTM attribution, event deduplication and duration measurements. Selected events have a server-side relay. Business analytics combine PostgreSQL RPCs with Recharts for campaign, QR and redemption reporting.

The relational backend includes creator profiles, businesses, tasks, submissions, vouchers, staff accounts, QR events, push tokens and community ranking data. Role-oriented interfaces and profile checks complement database-level authorization; the frontend is not the security boundary.

- [Analytics instrumentation](src/lib/analytics.ts)
- [Business analytics](src/pages/BusinessAnalytics.tsx)
- [PostHog relay](supabase/functions/posthog-relay/index.ts)
- [Database schema types](src/integrations/supabase/types.ts)
- [SQL migration history](supabase/migrations/)

## Technology stack

| Layer | Technologies |
| --- | --- |
| Native application | Swift, UIKit, WKWebView, Xcode |
| Hybrid bridge | Capacitor 8, Swift Package Manager |
| Native plugins | App, Browser, Camera, Push Notifications |
| Frontend | React 18, TypeScript, Vite |
| UI | Tailwind CSS, shadcn/ui, Radix UI, Lucide |
| Routing and state | React Router, TanStack Query |
| Backend | Supabase, PostgreSQL, SQL / PLpgSQL |
| Serverless | Supabase Edge Functions, Deno |
| Authentication | Supabase Auth, Google OAuth |
| Integrations | APNs, Google Places, Resend |
| Analytics | PostHog, Recharts |

The Camera plugin is included in native dependencies and camera/photo permissions are declared in the iOS project. The inspected profile screen uploads images through a file-input workflow; this is not a claim that every image flow uses the native Camera API.

## Repository structure

```text
viralist-ios/
├── ios/App/
│   ├── App/
│   │   ├── AppDelegate.swift       Native lifecycle and APNs callbacks
│   │   ├── SceneDelegate.swift     Capacitor bridge and URL handling
│   │   ├── Info.plist              URL schemes and permissions
│   │   └── Assets.xcassets/         Native icon and splash assets
│   ├── App.xcodeproj/              Xcode application project
│   └── CapApp-SPM/                 Swift Package Manager dependencies
├── src/
│   ├── assets/                    Brand and product media
│   ├── components/                Shared UI and mobile interactions
│   ├── hooks/                     Auth and application hooks
│   ├── integrations/supabase/      Client and typed database schema
│   ├── lib/                       Push registration and analytics
│   └── pages/                     Marketplace and community experiences
├── supabase/
│   ├── functions/                 Edge Functions
│   └── migrations/                PostgreSQL schema and database logic
├── capacitor.config.ts             Native build configuration
└── package.json                    Frontend and Capacitor dependencies
```

## Development and build

### Prerequisites

- Node.js and npm compatible with the installed Capacitor version
- macOS and compatible Xcode for native iOS builds
- An authorized, dedicated Supabase development project

### Install and configure

```bash
git clone https://github.com/sagoyal22/viralist-ios.git
cd viralist-ios
npm ci
```

**Before running:** the generated [Supabase client](src/integrations/supabase/client.ts) currently embeds its project configuration. Point it at a development project before using the application. Adding an environment file alone does not change this client target. Review the authentication callback configuration and analytics relay configuration for the same environment.

Optional frontend analytics configuration:

```dotenv
VITE_POSTHOG_KEY=your-development-project-key
VITE_POSTHOG_HOST=https://us.i.posthog.com
```

Never put service-role keys, private Apple signing credentials or other privileged secrets in frontend configuration.

### Run in a browser

```bash
npm run dev
```

### Build and run on iOS

```bash
npm run build
npx cap sync ios
npx cap open ios
```

The build generates the web bundle in `dist/`; Capacitor syncs it with the native Xcode project. Select an authorized development signing team and a simulator or device in Xcode, then build and run.

Google OAuth, APNs and backend integrations need their respective provider configuration, redirect allow-lists, signing capabilities and server-side secrets. Validate notification delivery on a suitably configured device.

```bash
npm run lint       # ESLint
npm run build:dev  # Development-mode build
npm run preview    # Preview built web assets
```

## About

Viralist is a startup project co-founded by [Saniya Goyal](https://github.com/sagoyal22), combining mobile engineering, full-stack marketplace development, relational data modeling and product analytics with real-world local business operations.

<p align="center">
  <img src="./src/assets/viralist-logo-transparent.png" width="160" alt="Viralist logo" />
</p>

This is a private application repository. Access is limited to authorized collaborators.
