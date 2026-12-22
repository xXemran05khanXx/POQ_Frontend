# README-POQ

React (Vite) frontend for viewing POQ purchase orders: MTO (made to order) and MTS (made to stock).

## Setup

Requires Node.js (developed on v24) and the POQ API.

```bash
npm install
npm run dev     # http://localhost:5173
```

The dev server forwards `/api` to the `API_URL` set in `.env` (default `http://localhost:8000`). Change it there, or override it on one machine in `.env.local`, then restart:

```ini
API_URL=http://host:port
```

This forwarding applies to development only. A deployed build needs its web server to route `/api` to the backend.

With the backend running, its interactive API docs are at `<API_URL>/docs`.

## Scripts

| Command           | What it does                  |
| ----------------- | ----------------------------- |
| `npm run dev`     | Start the development server  |
| `npm test`        | Run the tests                 |
| `npm run build`   | Build for production (`dist`) |
| `npm run preview` | Serve the production build    |

## Structure

```text
.env            backend address (committed, so no secrets)
vite.config.js  dev server and API forwarding
src/
  api/          backend calls and data mapping
  components/   Nav, FilterBar, OrderCard
  pages/        one component per nav link
  styles/       CSS
  routes.js     page list (add new pages here)
```

Routing uses the URL hash (for example `#open-orders`).

## Order data

Mapping from API fields to the screen is in `src/api/openOrders.js`.

- The PO number is `order_id`; when it is empty, the card shows `ticket_id`.
- The received date is read from the timestamp inside `ticket_id`.
- A total shows "—" if any item is missing that value.

## Status

- **Open Orders:** one card per order from `GET /api/v1/open-orders/` (all pages are fetched), with a details popup. MTO cards also show the customer name and address.
- **Dashboard, Validate, Track Orders:** placeholders.
- **Search box and Validate button:** not functional yet.
