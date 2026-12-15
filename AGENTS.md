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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## QIRA architecture
- Keep the supported TanStack Start / React / Vite stack; do not replace the router, because SSR and hosting depend on it.
- Place shared brand, public layout, template art, pricing, and account UI in their corresponding `src/components` modules to keep the three experiences independently extensible.
- Keep Phase 1 catalog and package definitions in `src/data` as published design content, not simulated orders, customers, or transactions; replace catalog reads with managed Cloud data in Phase 2.
- Keep staff entrances out of public navigation and keep Phase 1 account forms inactive until reviewed backend authorization exists.
- Use independent `templates_.$templateId` routing so previews do not render inside the gallery page.
- Keep timestamp helpers client-safe for display and tests; PostgreSQL must independently enforce editing, expiration, and extension decisions in Phase 2.
- Keep schema proposals under `docs` only; do not apply them as migrations before explicit security review.
