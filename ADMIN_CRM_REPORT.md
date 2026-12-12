# GIG Admin CRM — Phase 1 Report

Date: 12 Dec 2026  
Scope: **Admin side only**. Existing Catalog / Customers / Orders behaviour preserved and still reachable.

---

## What you asked for

Rebuild toward **GIG Waahole System CRM** with Admin Control Centre first, without breaking today’s admin tools.

## What was delivered in this pass

### 1. Database / schema foundations (JSON store extensions)

New private Supabase Storage documents (alongside existing `products.json` / `orders.json`):

| File | Purpose |
|------|---------|
| `crm_settings.json` | Company, tax codes, payment methods, roles matrix, drivers, routes, business rules, adjustment types |
| `crm_audit.json` | Who / what / when / old → new / reason |
| `crm_stock_ledger.json` | Every stock delta as a ledger row (never blind overwrite) |

Backend module: `backend/app/crm_store.py`  
Bootstrapped on API start via `ensure_crm()` in `main.py`.

### 2. Admin Control Centre (live)

Sidebar section **Admin control centre** with:

- Set-up checklist from real health data (negative stock, duplicates, missing contacts, no drivers/routes, pending approvals, non-products, test data)
- Users & roles matrix (Admin / Office / Warehouse / Driver + permissions list)
- Routes & drivers (add driver, add weekday route)
- Business rules toggles (credit limit block, stop stock &lt; 0, supplier confirmation, weekly statements, reorder sanity)
- Company & branding fields
- Stock tools (receive / count / waste / adjust → ledger + audit, reason required)
- Audit log viewer
- Data tools: migration plan + **dry-run only** (`GET /admin/crm/migrations/dry-run` — never mutates)

### 3. Overview dashboard (live)

KPI cards, date filter Today / 7 / 30 days, data-health banner, recent orders, stock gaps, pending accounts, routes this week.

### 4. Existing admin kept

| Old tab | New location | Status |
|---------|--------------|--------|
| Catalog create/edit/delete | **Products & stock** | Same API + same actions |
| Customers approve/reject/revoke | **Customers** | Same API + same actions |
| Orders list | **Orders & invoices** | Same API; now newest-first |

Legacy UI extracted to `frontend/src/components/admin/legacy-panels.tsx` and restyled to match the CRM shell only.

### 5. Shell / UX

- Dark navy sidebar IA matching the brief
- Global search (Ctrl+K) across customers, products, orders
- Top actions: + New order, Record payment (route to Orders for now)
- Mobile drawer menu
- Space Grotesk + Inter on admin only
- Teal / slate visual system (`admin-theme.css`)

---

## New API endpoints (all require admin JWT; no data-changing GETs)

| Method | Path | Notes |
|--------|------|-------|
| GET | `/admin/crm/overview` | KPIs |
| GET | `/admin/crm/health` | Checklist + samples |
| GET/PUT | `/admin/crm/settings` | Control Centre config |
| GET | `/admin/crm/audit` | Audit log |
| GET | `/admin/crm/stock-ledger` | Stock ledger |
| POST | `/admin/crm/stock/adjust` | Ledger stock change |
| POST | `/admin/crm/drivers` | Add driver |
| POST | `/admin/crm/routes` | Add route |
| GET | `/admin/crm/migrations/dry-run` | Read-only migration report |

Existing `/admin/products|users|orders|login` unchanged (approve/reject/product CRUD now also write audit rows).

---

## Migration plan (dry-run ready; apply not auto-run)

1. Match `(V)` / `(VAT)` / `*` product copies to base SKU  
2. Convert Credit Note / Discount / Free Item / Collection / Missing Item into `adjustment_types`  
3. Archive test categories/products  
4. Cut over all stock moves to ledger  
5. Apply only after explicit confirmed POST (not implemented yet — by design)

---

## Intentionally not built yet (slots reserved in sidebar)

- Full delivery stop lists / driver phone POD
- Supplier PO Draft → Sent → Received
- Payments allocation + expenses screens
- Reports charts/export
- Multi-staff login (roles matrix stored; still single admin JWT)
- Customer account deep page + 30-second order entry UI
- Destructive actions → “…” menu everywhere

These appear as **Soon** placeholders so the IA matches the brief without breaking current ops.

---

## How to try it

1. Start backend + frontend as usual  
2. Open `/admin` and sign in with existing admin credentials  
3. Land on **Overview**  
4. Open **Admin control centre** for checklist / stock ledger / drivers  
5. Use **Products & stock**, **Customers**, **Orders & invoices** for the old workflows  

---

## File map

**Backend**

- `backend/app/crm_store.py` (new)
- `backend/app/routers/admin.py` (extended)
- `backend/app/schemas.py` (CRM models)
- `backend/app/main.py` (`ensure_crm`)

**Frontend**

- `frontend/src/app/admin/page.tsx` (shell rewrite)
- `frontend/src/components/admin/admin-theme.css`
- `frontend/src/components/admin/overview-panel.tsx`
- `frontend/src/components/admin/control-centre.tsx`
- `frontend/src/components/admin/legacy-panels.tsx`
- `frontend/src/lib/api.ts` / `types.ts` (CRM client types)

---

## Recommended next phase

1. Customer account page (balance, invoices newest-first, payment allocation)  
2. Fast order entry with customer prices  
3. Confirmed migration apply endpoint with backup snapshot  
4. Deliveries driver phone view  
5. Reports with real exports  
