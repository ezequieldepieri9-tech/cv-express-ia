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

## Project rules

- Server logic lives in `src/lib/*.functions.ts` (server function declarations) with helpers in sibling `*.server.ts`; why: keeps secrets and the admin database client out of the browser bundle.
- CV orders are read and written only on the server with the admin client; the order's UUID in the URL is the only credential (there is no sign-in); why: the table has no browser access.
- A payment changes an order only through `applyPayment` in `src/lib/mercadopago.server.ts`, reached from both the webhook and the return-path check, and the rule itself is `paymentCoversOrder`; why: notifications get lost and are unsigned, so status and amount are always re-read from Mercado Pago.
- The clean PDF is generated on the server (`/api/cv-pdf/$id`) and only for paid orders; why: the download gate must not depend on browser code.
- The price and currency live in `src/lib/pricing.ts`; why: one source for the UI, the order and the payment check.
- AI writing calls the Groq API directly (model set in `src/lib/groq.server.ts`) with the user's own `GROQ_API_KEY`, and payments use the user's own `MP_ACCESS_TOKEN`; why: the user asked for those variables.
