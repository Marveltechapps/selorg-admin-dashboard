# selorg-admin-dashboard

Operations console for orders, dark stores, warehouses, catalog, riders, pickers, finance, support and roles.

## Production hosting

Set `VITE_API_URL` (or `VITE_API_BASE_URL`) when building. `npm run build` fails without it, so a bundle cannot silently call `localhost`.

Sign-in uses the httpOnly cookie `selorg_admin_token` with `SameSite=Strict`. The dashboard and the API must be served on the same site — for example `admin.selorg.com` and `api.selorg.com` — or the browser will not send the cookie.