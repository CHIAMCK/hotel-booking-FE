# Hotel Booking Frontend

React + Material UI frontend for the [hotel-booking](../hotel-booking) API. Implements a multi-step booking flow with form validation, centralized state, API integration, and error handling.

## Stack

- **React 19** + **TypeScript** + **Vite**
- **MUI** — layout, forms, stepper
- **Zustand** — booking flow state
- **React Hook Form** + **Zod** — form validation
- **Axios** — API client with typed errors

## Project structure

```
src/
├── api/              # HTTP client, endpoints, error parsing
├── components/
│   ├── booking/      # Step components (Search, Select Room, Confirm)
│   ├── common/       # ErrorAlert, LoadingButton
│   └── layout/       # App shell, stepper
├── constants/        # Seed-data room mappings
├── schemas/          # Zod validation schemas
├── store/            # Zustand booking store
└── utils/            # Dates, room resolution
```

## Booking flow

1. **Search** — dates + guests → `GET /api/v1/room-categories`
2. **Select Room** — pick a category → resolve first available physical room via `GET /api/v1/rooms/:id/availability`
3. **Confirm** — guest details + terms → `POST /api/v1/bookings`

> The API returns room **categories**, not individual rooms. Step 2 maps categories to physical room IDs (from seed data) and picks the first room free for the selected dates.

## Getting started

### Prerequisites

- Node.js 18+
- Backend API running on `http://localhost:8080` (see `hotel-booking` repo)

### Install & run

```bash
cp .env.example .env
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Vite proxies `/api` to the backend.

### Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | `/api/v1` | API base path (proxied in dev) |
| `VITE_DEFAULT_HOTEL_ID` | `1` | Hotel from seed data |
| `VITE_DEFAULT_CUSTOMER_ID` | `1` | Customer ID for booking API |

## Error handling

- API errors are normalized to `ApiError` with HTTP status and message from `{ "error": "..." }`
- Step-level errors surface in `ErrorAlert` components
- Network timeouts (15s) and validation errors are shown inline on form fields

## Scripts

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run preview  # Preview production build
```
