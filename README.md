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
| `npm run typecheck` | Check the TypeScript files  |
| `npm run build`   | Build for production (`dist`) |
| `npm run preview` | Serve the production build    |

## Structure

```text
.env            backend address (committed, so no secrets)
vite.config.js  dev server and API forwarding
src/
  api/          backend calls and data mapping
  components/   Nav, OrderCard, OrderList, FixForm
  orders/       Open Orders table (TypeScript)
  pages/        one component per sidebar link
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

- **Open Orders:** table with one row per order that expands to its line items. Type, status, date and text filters, sorting (kept in the URL), a column chooser (remembered per browser) and CSV export. Row actions other than Open are disabled until the backend supports them.
- **Validate:** board with Price Validation, Due Date Validation and Flagged columns. Orders with missing or inconsistent data are flagged automatically. Resolving a flag saves the correction with `PATCH /api/v1/open-orders/{id}`.
- **Track Orders:** orders that passed both checks. They no longer appear under Open Orders.
- **Approvals are stored in the browser** (`localStorage`), not the database, because orders have no status field yet. Other users and browsers do not see them.
- **Dashboard:** placeholder.
- **SLA:** the Age chip assumes 24 hours (`SLA_HOURS` in `src/orders/orderColumns.ts`).
