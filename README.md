> 💡 **Note:** This is the **Frontend** repository. To view and search the **Backend** code, click [here](https://github.com/anaszdev/ezuction-api).

# Ezuction Frontend

> A real-time auction web application built with React, Vite, TypeScript, and Socket.IO — designed for fast auction discovery, secure participation, live bidding, seller monitoring, wallet workflows, and role-aware user experiences.

This repository contains the **frontend application** for Ezuction.

Ezuction is an online auction platform where a single account can operate as both a **buyer and seller**. The frontend communicates with the Ezuction backend through REST APIs for persistent operations and Socket.IO for real-time auction events.

The application is intentionally designed around the auction lifecycle: users can discover upcoming auctions, monitor countdowns, subscribe to auctions, enter live auctions when permitted, place bids in real time, and observe auction state changes without relying on page refreshes.

---

## Table of Contents

- [Overview](#overview)
- [Product Responsibilities](#product-responsibilities)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Application Structure](#application-structure)
- [Routing & Pages](#routing--pages)
- [Component Architecture](#component-architecture)
- [Auction Experience](#auction-experience)
- [Real-Time Communication](#real-time-communication)
- [Authentication & Session Handling](#authentication--session-handling)
- [Authorization & Route Protection](#authorization--route-protection)
- [API Integration](#api-integration)
- [Auction State Management](#auction-state-management)
- [Live Bidding](#live-bidding)
- [Countdown & Server Time](#countdown--server-time)
- [Seller Experience](#seller-experience)
- [Wallet & Deposit Experience](#wallet--deposit-experience)
- [Location & Map Experience](#location--map-experience)
- [Error Handling](#error-handling)
- [Performance Strategy](#performance-strategy)
- [Security Principles](#security-principles)
- [Environment Configuration](#environment-configuration)
- [Local Development](#local-development)
- [Build & Production](#build--production)
- [Frontend/Backend Contract](#frontendbackend-contract)
- [Design Principles](#design-principles)
- [Project Status](#project-status)
- [License](#license)

---

# Overview

Ezuction's frontend is a real-time React application rather than a traditional server-rendered CRUD interface.

The application has two primary communication paths:

```text
                    ┌────────────────────────┐
                    │       React App        │
                    │                        │
                    │ Pages / Components     │
                    │ Context / Hooks        │
                    │ Services / API         │
                    └───────────┬────────────┘
                                │
                 ┌──────────────┴──────────────┐
                 │                             │
              HTTP/REST                    WebSocket
                 │                             │
        ┌────────▼────────┐          ┌────────▼────────┐
        │ Ezuction API    │          │ Socket.IO       │
        │ NestJS Backend  │          │ Realtime Layer  │
        └────────┬────────┘          └────────┬────────┘
                 │                             │
                 └──────────────┬──────────────┘
                                │
                         Application State
```

The frontend is responsible for presenting and interacting with backend state.

It is **not** the authority for:

- Wallet balances
- Bid validity
- Auction timing
- Winner selection
- Reserve-price validation
- User permissions
- Financial settlement

Those decisions remain server-side.

---

# Product Responsibilities

The frontend covers the main user journeys of the auction platform.

### Discovery

Users can:

- Browse auctions
- View upcoming auctions
- See auction details
- See current participation information
- View auction countdowns
- Explore categories
- View auction location information

### Authentication

Users can:

- Sign in using Google
- Maintain an authenticated session
- Complete their profile
- Access protected areas
- Sign out

### Auction participation

Eligible users can:

- Subscribe to auctions
- View their participation status
- Enter live auctions
- See live prices
- Place bids
- Receive live auction updates
- Observe auction completion

### Seller workflow

Sellers can:

- Create auctions
- Manage their auctions
- Monitor auction activity
- Observe live bidding
- Access seller-specific auction interfaces

### Wallet

Users can:

- View wallet information
- Submit deposit requests
- Upload supporting payment/receipt information
- Track deposit status
- Understand their available participation capacity

### Profile

Users can:

- View profile information
- Complete profile information
- Access account-related pages
- View their auction activity

---

# Architecture

The frontend follows a layered React architecture.

A simplified representation of the current project structure is:

```text
src/
├── api/
│   └── apiClient
│
├── assets/
│
├── components/
│   └── auction/
│       ├── StartCountdown
│       ├── UpcomingAuctionCard
│       ├── UpcomingAuctionList
│       ├── AboutAuction
│       ├── AuctionList
│       ├── AuctionPage
│       ├── AuthModal
│       ├── Bidder
│       ├── ExploreAuctionSection
│       ├── Footer
│       ├── GoogleWithHuman
│       ├── Header
│       ├── JoinLive
│       ├── Leaderboard
│       ├── LiveBiddingSection
│       ├── Navbar
│       └── PaymentReserve
│
├── context/
│   └── AuthContext
│
├── hooks/
│   ├── useAuth
│   └── useSocket
│
├── pages/
│   ├── AuctionDetailsPage
│   ├── AuthPage
│   ├── CreateAuctionPage
│   ├── DepositPage
│   ├── ExploreAuctionsPage
│   ├── HomePage
│   ├── LiveAuctionSection
│   ├── MyProfile
│   ├── MySubscriptionsPage
│   └── PostAuctionOrder
│
├── services/
│   └── auth.service
│
├── socket/
│   └── auction socket integration
│
├── App.tsx
├── App.css
├── index.css
├── main.tsx
│
├── .env
├── index.html
├── package.json
└── vite.config.ts
```

The exact file layout may evolve, but the main separation remains:

```text
Pages
  ↓
Feature Components
  ↓
Hooks / Context
  ↓
API + Socket Services
  ↓
Backend
```

---

# Technology Stack

| Technology | Responsibility |
|---|---|
| **React** | UI and component architecture |
| **TypeScript** | Static typing |
| **Vite** | Development server and production bundling |
| **Socket.IO Client** | Real-time auction communication |
| **React Context** | Shared authentication/session state |
| **Custom Hooks** | Reusable client-side behavior |
| **REST API** | Persistent backend operations |
| **CSS** | Application styling |
| **Google OAuth** | Authentication entry point |
| **OpenStreetMap-compatible maps** | Auction location visualization |

---

# Application Structure

## `api/`

The API layer centralizes communication with the NestJS backend.

Its responsibility is to prevent raw HTTP calls from being scattered throughout UI components.

Conceptually:

```text
React Component
      │
      ▼
API Client
      │
      ▼
NestJS REST API
```

This makes it easier to maintain:

- Base URLs
- Credentials/cookies
- Headers
- Error handling
- Request configuration
- API response types

---

## `components/`

Reusable UI and auction-domain components live here.

The auction component group contains the majority of the product's interactive building blocks.

Examples include:

```text
UpcomingAuctionCard
UpcomingAuctionList
AuctionPage
AuctionList
AboutAuction
StartCountdown
Bidder
Leaderboard
LiveBiddingSection
PaymentReserve
JoinLive
AuctionNavbar
```

The goal is to keep page components focused on composition while reusable components own their specific presentation and interaction logic.

---

## `context/`

The application uses React Context for cross-application state that is required by many parts of the UI.

The main example is:

```text
AuthContext
```

Authentication state can be consumed through the corresponding hook:

```text
useAuth()
```

This avoids passing the current user through many levels of component props.

---

## `hooks/`

Custom hooks encapsulate reusable frontend behavior.

Examples include:

```text
useAuth()
useSocket()
```

A custom hook should generally expose a small, predictable interface and hide implementation details from the component consuming it.

---

## `pages/`

Pages represent route-level application experiences.

Examples from the current frontend include:

```text
HomePage
AuthPage
ExploreAuctionsPage
AuctionDetailsPage
CreateAuctionPage
DepositPage
MyProfile
MySubscriptionsPage
PostAuctionOrder
```

A page should primarily compose domain components rather than becoming a monolithic component containing every piece of auction logic.

---

## `services/`

Service modules contain application-level communication or domain integrations that should not live inside visual components.

Authentication-related communication is currently separated into the authentication service.

---

## `socket/`

The socket layer handles real-time communication with the backend.

The main purpose is to isolate Socket.IO connection and event handling from presentation components.

This is especially important for the live auction because several components may depend on the same real-time state.

---

# Routing & Pages

The frontend is organized around user journeys.

A conceptual route structure is:

```text
/
├── Home
│
├── /auth
│
├── /auctions
│   ├── Explore auctions
│   └── Auction details
│
├── /auctions/create
│
├── /auctions/live
│
├── /subscriptions
│
├── /deposit
│
├── /profile
│
└── /post-auction
```

The exact route names can differ from this conceptual structure.

---

## Home page

The home page acts as the primary discovery surface.

It can combine:

```text
Header / Navbar
        │
        ├── Auction highlights
        ├── Upcoming auctions
        ├── Explore sections
        ├── Auction counters
        └── Footer
```

Frequently changing aggregate values should be consumed from backend-provided state rather than calculated from whatever subset of auctions happens to be rendered in the browser.

---

## Explore auctions

The exploration page provides a broader auction browsing experience.

Typical responsibilities:

- List auctions
- Filter/sort
- Open auction details
- Show auction status
- Display countdown
- Display location
- Display participation requirements

---

## Auction details

The auction details page is the main pre-live auction experience.

It presents:

- Auction information
- Images
- Pricing
- Reserve-related information where appropriate
- Seller information
- Location
- Start countdown
- Participation state
- Join/subscribe actions
- Live transition state

---

## Create auction

The seller-facing creation experience collects the data required by the backend.

Conceptually:

```text
Auction information
       │
       ├── Title
       ├── Description
       ├── Images
       ├── Category
       ├── Starting price
       ├── Reserve price
       ├── Bid increment
       ├── Participation deposit
       ├── Start/end time
       ├── Closure settings
       └── Location
```

The backend remains responsible for validating the submitted values.

---

# Component Architecture

The auction UI is divided into focused components instead of one large live-auction component.

A simplified composition can look like:

```text
AuctionPage
│
├── Header / Navbar
│
├── Auction information
│   ├── Images
│   ├── AboutAuction
│   └── Location
│
├── StartCountdown
│
├── Participation
│   └── PaymentReserve
│
└── Live transition
    │
    └── LiveBiddingSection
        ├── Current price
        ├── Bidder
        ├── Leaderboard
        └── Live events
```

This structure allows individual UI pieces to evolve without turning the auction page into a tightly coupled component.

---

# Auction Experience

The auction experience is state-driven.

A typical user journey is:

```text
Discover auction
      │
      ▼
View auction details
      │
      ▼
Subscribe / reserve participation
      │
      ▼
Wait for start
      │
      ▼
Countdown reaches start
      │
      ▼
Join live auction
      │
      ▼
Receive real-time state
      │
      ▼
Place bids
      │
      ▼
Auction closes
      │
      ▼
View final outcome
```

The UI should transition between these states according to backend state rather than independently inventing auction state.

---

# Real-Time Communication

Socket.IO is a core part of the frontend architecture.

Polling is intentionally not used as the primary mechanism for the live bidding experience.

The live page receives server events and updates React state accordingly.

Conceptually:

```text
                   Socket.IO
                       │
                       ▼
                 useSocket()
                       │
                       ▼
              Auction state layer
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
      Price UI     Leaderboard   Participants
```

---

## Why Socket.IO?

Live auctions require low-latency updates.

When one bidder submits a valid bid:

```text
Bidder A
   │
   │ bid
   ▼
Backend
   │
   ├── validate
   ├── persist
   └── broadcast
   │
   ├─────────────┬─────────────┐
   ▼             ▼             ▼
Bidder A      Bidder B      Seller
```

All connected clients receive the resulting authoritative update.

---

# Real-Time Event Design

The frontend should respond to semantic auction events rather than trying to infer state from individual UI actions.

Conceptual events include:

```text
auction:state
auction:started
auction:bid
auction:participant-count
auction:extended
auction:closing
auction:closed
auction:winner
auction:error
```

The exact event names are part of the backend/frontend contract.

---

## Important rule

A successful click is not proof that a bid was accepted.

For example:

```text
User clicks "Bid"
        │
        ▼
Client sends bid
        │
        ▼
Server validates
        │
        ├── rejected → show server error
        │
        └── accepted → receive authoritative event
```

The UI should update the current price from the server's accepted bid event.

---

# Authentication & Session Handling

Authentication is centralized around the authentication context and related hooks/services.

Conceptually:

```text
Google OAuth
     │
     ▼
Backend session
     │
     ▼
Secure cookie
     │
     ▼
AuthContext
     │
     ▼
useAuth()
     │
     ├── current user
     ├── authentication state
     └── session-aware UI
```

The frontend does not store sensitive session credentials as ordinary application state when the backend is using secure cookies.

---

## AuthContext

`AuthContext` provides application-wide authentication state.

Typical consumers include:

- Header
- Navbar
- Protected pages
- Profile
- Auction participation controls
- Seller controls
- Deposit/wallet screens

This allows UI decisions such as:

```text
Authenticated?
     │
     ├── No → show login
     │
     └── Yes → show authenticated experience
```

---

# Authorization & Route Protection

The frontend can improve UX by hiding or disabling actions the current user is not expected to perform.

However:

> **Frontend authorization is a UX mechanism, not a security boundary.**

For example:

```text
Seller creates auction
        │
        ▼
Frontend shows seller controls
        │
        ▼
Backend independently verifies ownership
```

The backend remains responsible for enforcing:

- Authentication
- Ownership
- Auction eligibility
- Bid permission
- Wallet authorization
- Administrative permissions

---

# API Integration

REST APIs are used for durable operations and initial data retrieval.

Typical frontend/backend interactions include:

```text
GET    auctions
GET    auction/:id
POST   auction
PATCH  auction/:id
DELETE auction/:id

POST   auction/:id/subscribe

GET    profile
GET    subscriptions

POST   deposit
GET    deposits

POST   bid
```

The exact endpoint naming is defined by the backend API contract.

The frontend should avoid embedding backend business rules in the API client.

---

# Auction State Management

The frontend needs to distinguish between:

### Server state

Data received from the backend:

```text
auction
currentPrice
participants
subscription state
user permissions
auction status
winner/outcome
```

### UI state

Temporary presentation state:

```text
modal open
selected image
input value
loading indicator
toast visibility
expanded section
```

Keeping these concerns separate prevents the UI from accidentally becoming a second auction engine.

---

# Live Bidding

The live bidding interface is built around three major concerns:

```text
Current Auction State
        +
Bid Submission
        +
Real-Time Events
```

A simplified interaction:

```text
Current price:
500,000

Minimum valid bid:
510,000

        [ Place Bid ]
              │
              ▼
        Server validation
              │
       ┌──────┴──────┐
       ▼             ▼
    Accepted       Rejected
       │             │
       ▼             ▼
Broadcast       Show reason
event
       │
       ▼
Update all clients
```

---

## Optimistic updates

The live auction should generally avoid optimistic changes to authoritative financial/auction values.

For example, the UI should not permanently change:

```text
500,000 → 510,000
```

just because the user clicked the button.

Instead:

```text
Click
  ↓
Request
  ↓
Server accepts
  ↓
Socket event
  ↓
UI updates
```

This keeps the interface synchronized with the actual auction.

---

# Countdown & Server Time

Countdowns are an important part of the user experience.

Components such as `StartCountdown` can render:

```text
Auction starts in

00 : 04 : 21
```

However, the countdown is not authoritative.

The correct conceptual model is:

```text
Server:
startAt = T

Client:
display remaining time until T
```

When the timer reaches zero, the frontend should request/receive the authoritative auction state.

It should not independently declare:

```text
UPCOMING → LIVE
```

The backend and auction worker own that transition.

---

# Soft Close UX

For soft-close auctions, the frontend should react to server-side extension events.

Example:

```text
Auction:
00:00:08 remaining

New valid bid
      │
      ▼
Server extends auction
      │
      ▼
auction:extended
      │
      ▼
Client receives new endAt
      │
      ▼
Countdown recalculates
```

The browser must never assume that an auction has ended merely because its previous countdown reached zero.

---

# Seller Experience

Ezuction allows the same account to be both buyer and seller.

The frontend therefore presents seller functionality based on the current user's relationship to an auction.

Conceptually:

```text
Current User
     │
     ├── Auction owner?
     │       │
     │       └── Seller monitoring UI
     │
     └── Participant?
             │
             └── Bidder UI
```

A seller may see a monitoring-oriented interface containing:

- Current price
- Participant count
- Bid activity
- Auction state
- Remaining time
- Live updates
- Final outcome

The seller interface is still backed by the same server-side auction state.

---

# Wallet & Deposit Experience

The frontend exposes the wallet funding workflow without treating the browser as a financial authority.

A typical flow:

```text
Deposit page
     │
     ├── Amount
     ├── Payment method
     ├── Transaction/reference number
     └── Receipt upload
              │
              ▼
        Submit request
              │
              ▼
            PENDING
              │
       Admin processes it
              │
        ┌─────┴─────┐
        ▼           ▼
    APPROVED      REJECTED
        │
        ▼
   Wallet updated
```

The frontend displays the status returned by the backend.

It does not directly credit the user's balance.

---

## Wallet display

The frontend may display:

```text
Available balance
Frozen/reserved balance
```

but these values should always come from authoritative backend state.

For security-sensitive screens, cached client values should not be treated as proof of available funds.

---

# Location & Map Experience

Auction data includes location information such as:

```text
address
latitude
longitude
```

The frontend can use this data for OpenStreetMap-compatible maps.

Typical presentation:

```text
Auction location
       │
       ▼
Latitude / Longitude
       │
       ▼
Map component
       │
       ▼
OpenStreetMap
```

Location rendering is a presentation feature; the backend remains responsible for storing and validating auction location data.

---

# Error Handling

A real-time auction application must handle errors gracefully.

Possible categories include:

### Authentication errors

```text
401 Unauthorized
```

Response:

```text
Redirect/show authentication UI
```

### Authorization errors

```text
403 Forbidden
```

Response:

```text
Explain that the action is not available
```

### Validation errors

```text
400 Bad Request
```

Response:

```text
Highlight invalid input
```

### Auction state errors

Examples:

```text
Auction is not live
Auction already closed
User is not subscribed
User is not eligible
Bid is below minimum
```

These should be displayed as meaningful domain-level messages rather than generic:

```text
Something went wrong
```

---

# Real-Time Error Handling

Socket errors should be treated separately from HTTP errors.

Conceptually:

```text
Socket request
     │
     ▼
Server
     │
     ├── success → broadcast event
     │
     └── error → socket error event
                         │
                         ▼
                    UI feedback
```

The frontend should avoid silently swallowing real-time errors because auction users need immediate feedback about rejected actions.

---

# Performance Strategy

Real-time applications can become expensive if every state change triggers unnecessary React work.

The frontend therefore benefits from:

### Component isolation

Keep frequently changing components small.

For example:

```text
Live price
```

should not require the entire auction details page to re-render.

### Memoization where justified

Use memoization for expensive derived values or large lists where profiling shows a benefit.

Avoid indiscriminate memoization.

### Stable socket subscriptions

Socket listeners should be registered and cleaned up correctly.

A component should not accidentally register:

```text
listener × 10
```

after repeated renders.

### Avoid unnecessary polling

The live auction should use Socket.IO for real-time changes rather than repeatedly fetching the same state.

### Image optimization

Auction images can represent a significant part of page weight.

Use appropriately sized images and avoid loading full-resolution assets when thumbnails are sufficient.

---

# Socket Lifecycle

A clean Socket.IO lifecycle is essential.

Conceptually:

```text
Component mounts
      │
      ▼
Join auction room
      │
      ▼
Register listeners
      │
      ▼
Receive events
      │
      ▼
Component unmounts
      │
      ├── remove listeners
      └── leave/cleanup room where applicable
```

This prevents:

- Duplicate events
- Memory leaks
- Multiple bid notifications
- Stale closures
- Unexpected state updates

---

# Security Principles

## Never trust the frontend

The browser can be manipulated.

Therefore the frontend must never be treated as the security boundary.

The following are informational/UI values:

```text
current user role
wallet balance
auction status
minimum bid
subscription state
```

The backend verifies them before performing sensitive operations.

---

## No sensitive secrets in Vite variables

Anything exposed through a Vite client build can potentially be inspected by users.

Therefore:

```text
VITE_*
```

variables should only contain values that are safe to expose publicly.

Never put:

```text
private API secrets
database passwords
session secrets
OAuth client secrets
payment secrets
```

into frontend environment variables.

---

# Environment Configuration

A typical frontend environment file can contain:

```env
VITE_API_URL=
VITE_SOCKET_URL=
```

Additional public configuration may be added as the application grows.

Example:

```env
VITE_API_URL=http://localhost:3000
VITE_SOCKET_URL=http://localhost:3000
```

Do not commit production secrets.

If a `.env` file exists locally, verify that it is excluded appropriately through `.gitignore`.

---

# Local Development

## Prerequisites

Install:

- Node.js
- npm
- Running Ezuction backend
- Running Redis/backend infrastructure as required by the backend

---

## Install dependencies

```bash
npm install
```

---

## Configure environment

Create:

```text
.env
```

and provide the frontend API and Socket.IO endpoints.

---

## Start development server

```bash
npm run dev
```

Vite will start the development application and provide a local URL.

---

# Build & Production

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

The resulting static application can be deployed behind a CDN, reverse proxy, or static hosting platform.

---

# Frontend/Backend Contract

The frontend is tightly coupled to the backend at the **contract level**, not at the implementation level.

The main contracts are:

```text
REST API
Socket.IO events
Authentication/session behavior
Auction state model
User permissions
Financial display state
```

Any breaking backend change should be reflected in the frontend contract.

---

## Auction state contract

The frontend understands auction lifecycle states such as:

```text
UPCOMING
LIVE
COMPLETED
CLOSED_SUCCESSFULLY
RESERVE_NOT_MET
CANCELED_INSUFFICIENT_BIDDERS
CANCELED
SELLER_DEFAULTED
BUYER_DEFAULTED
```

The UI should render a deterministic experience for each state.

For example:

```text
UPCOMING
    → Countdown + participation

LIVE
    → Live bidding

CLOSED_SUCCESSFULLY
    → Final auction result

RESERVE_NOT_MET
    → Auction closed without reaching reserve

CANCELED
    → Cancellation state
```

---

# Suggested State Boundaries

A clean frontend implementation should conceptually separate:

```text
                    Application
                        │
         ┌──────────────┼──────────────┐
         │              │              │
         ▼              ▼              ▼
    Auth State     Auction State    UI State
         │              │              │
         ▼              ▼              ▼
    AuthContext      API/Socket      Component
                     events          state
```

This prevents a single global state container from becoming responsible for everything.

---

# API State vs Socket State

The application has two ways to receive auction information.

### Initial / persistent state

REST:

```text
GET auction
```

### Live changes

Socket.IO:

```text
auction:bid
auction:extended
auction:participant-count
auction:closed
```

The frontend should combine them carefully:

```text
Initial REST snapshot
        +
Subsequent Socket.IO events
        =
Current UI state
```

If a socket reconnects, the client should be able to re-synchronize with authoritative backend state rather than assuming that no events were missed.

---

# Reconnection Strategy

Real-time clients can disconnect temporarily because of:

- Network changes
- Browser sleep
- Mobile connectivity
- Server restarts
- Load balancer changes

A robust live auction screen should therefore support:

```text
Connected
   │
   ├── event received
   │
Disconnected
   │
   ├── reconnect
   │
   ▼
Re-synchronize auction state
```

The client should not blindly continue displaying stale auction data after a prolonged disconnection.

---

# User Experience Principles

Ezuction's frontend is built around the idea that an auction is a **time-sensitive state machine**.

The interface should make the following obvious:

### Before the auction

```text
When does it start?
What is being sold?
What is required to participate?
Am I subscribed?
```

### During the auction

```text
Is it live?
What is the current price?
Can I bid?
What is my current position?
How much time remains?
```

### After the auction

```text
Did it close?
Was the reserve met?
Who won?
What happens next?
```

---

# Responsive Design

The auction experience should remain usable across:

```text
Desktop
Tablet
Mobile
```

The live auction is particularly sensitive to responsive layout because users need access to:

- Current price
- Bid action
- Countdown
- Auction information
- Participant/leaderboard information

without losing the primary action.

---

# Accessibility

Interactive auction controls should be implemented with accessibility in mind.

Important considerations include:

- Keyboard navigation
- Visible focus states
- Semantic buttons
- Form labels
- Accessible error messages
- Sufficient color contrast
- Avoiding color as the only indicator of state
- Screen-reader-friendly status updates

Real-time status changes should be presented in a way that does not create excessive or distracting announcements.

---

# Production Deployment

A typical deployment architecture is:

```text
                         CDN / Browser
                              │
                              ▼
                       Static React App
                              │
                 ┌────────────┴────────────┐
                 │                         │
              HTTPS API              WebSocket
                 │                         │
                 ▼                         ▼
          NestJS Backend             Socket.IO
                 │                         │
                 └────────────┬────────────┘
                              │
                         Backend stack
```

The frontend itself is stateless and can be served from multiple edge locations.

---

# Deployment Checklist

Before deploying:

```text
[ ] Production API URL configured
[ ] Production Socket.IO URL configured
[ ] HTTPS enabled
[ ] WebSocket connection works through proxy/CDN
[ ] CORS configured correctly
[ ] Cookie policy verified
[ ] OAuth callback URLs verified
[ ] No secrets exposed through Vite variables
[ ] Production build tested
[ ] Reconnection behavior tested
[ ] Auction countdown tested
[ ] Live bid synchronization tested
[ ] Mobile layout tested
```

---

# Testing Strategy

The frontend should be tested at multiple levels.

## Component tests

Test isolated UI behavior:

```text
StartCountdown
UpcomingAuctionCard
Bidder
Leaderboard
PaymentReserve
```

## Integration tests

Test flows involving:

```text
Authentication
Auction subscription
Auction details
Deposit submission
Bid submission
```

## Real-time tests

Test:

```text
Socket connection
Room joining
Bid events
Auction extension
Auction completion
Reconnect behavior
```

## End-to-end tests

Critical user journeys should be tested from the browser perspective:

```text
Login
  ↓
Find auction
  ↓
Subscribe
  ↓
Wait for auction
  ↓
Enter live auction
  ↓
Bid
  ↓
Observe result
```

---

# Development Guidelines

## Keep business rules out of visual components

Avoid turning a component into:

```text
UI
+ API
+ authorization
+ auction engine
+ wallet engine
+ socket manager
```

Prefer:

```text
Component
   ↓
Hook / service
   ↓
API / Socket layer
```

---

## Keep socket listeners controlled

Do not register Socket.IO listeners directly in many unrelated components unless the event is genuinely component-specific.

Prefer a controlled subscription model.

---

## Keep server state authoritative

Do not permanently derive critical auction state from local component state.

For example:

```text
❌ setCurrentPrice(currentPrice + increment)

✅ update currentPrice from accepted server event
```

---

## Keep pages compositional

A page should primarily answer:

> "Which pieces make up this screen?"

A feature component should answer:

> "How does this piece behave?"

This separation keeps the frontend maintainable as the auction system grows.

---

# Recommended Frontend Evolution

As the product expands, several architectural improvements can further strengthen the frontend.

### Typed API contract

Generate or share types between backend and frontend where practical.

This reduces mismatches such as:

```text
Backend:
reservePrice: Decimal

Frontend:
reservePrice: number
```

without an explicit serialization contract.

---

### Dedicated auction state hook

A mature live auction implementation can expose something similar to:

```text
useAuction(auctionId)
```

which encapsulates:

```text
Initial auction fetch
Socket connection
Room membership
Live events
Reconnect synchronization
Cleanup
```

This keeps the live auction components focused on presentation.

---

### Dedicated wallet state

As wallet functionality grows, it may become useful to centralize:

```text
availableBalance
frozenBalance
deposit status
financial refresh
```

without mixing it into auction UI state.

---

### Error boundary strategy

Add React error boundaries around major application sections so that a rendering failure in one area does not necessarily bring down the complete application.

---

# Project Status

Current frontend capabilities include:

- [x] React application
- [x] Vite development/build pipeline
- [x] TypeScript
- [x] Auction-focused component architecture
- [x] Home page
- [x] Auction exploration
- [x] Auction details
- [x] Upcoming auction experience
- [x] Countdown UI
- [x] Live auction experience
- [x] Real-time Socket.IO integration
- [x] Authentication context
- [x] Authentication hook
- [x] Socket hook
- [x] Google authentication UI/integration
- [x] Profile experience
- [x] Auction subscription experience
- [x] Create auction experience
- [x] Deposit experience
- [x] Seller-oriented auction monitoring
- [x] Bidder/leaderboard UI
- [x] Payment/reservation UI
- [x] Location/map support
- [ ] Full frontend automated test suite
- [ ] Full generated API contract
- [ ] Comprehensive reconnect/reconciliation layer
- [ ] Production observability
- [ ] Dedicated frontend component documentation

The checklist represents the current project direction and can be updated as implementation evolves.

---

# License

This project is proprietary unless a license is explicitly added to the repository.

Copyright © Ezuction.
