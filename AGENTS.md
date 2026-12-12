<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project architecture
- Render logo wordmarks through Brand so the vivid-blue X stays consistent across all pages.
- On Vercel, proxy `/__l5e/assets-v1/*` to the published Lovable origin so CDN asset pointers work outside Lovable hosting.
- Use TanStack content routes with shared TrafficApp map UI; contextual route planning stays in the map panel to retain route state.
- Dynamically import Leaflet only behind ClientOnly; keep navigation data in browser-safe modules so SSR never evaluates Leaflet.
- Use Lovable Cloud (generated supabase client) for auth and data; Google sign-in goes through the lovable broker.
- Apple sign-in uses the Lovable broker with owner-supplied Apple credentials; use official Apple artwork and do not enable managed Apple for new apps.
- Private profiles, saved_places and recent_searches are owner-scoped by RLS; public reports are immutable with a per-user confirmations table (composite key prevents duplicates) and realtime refresh.
- Fetch public geocoding on explicit search submission and use OSRM for actual driving routes; do not portray its durations as live-traffic estimates.
- During a drive, use accurate GPS fixes and point-to-segment route distance for rerouting; require consecutive off-route fixes, throttle requests, and discard stale responses to avoid GPS-jitter and stopped-drive updates.
- Refresh live GPS with the shared five-second poller, retain the faster drive watch, and clean up both on exit; periodic fixes must not reset routes or alter demo playback.

- Keep the browser showcase at `/` and installed-app entry at `/navigation`; detect standalone launches after hydration to support older installed icons without SSR browser access.
