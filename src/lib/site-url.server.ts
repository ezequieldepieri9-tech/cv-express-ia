const PROJECT_ID = "3e9017b4-abef-4f3a-824c-31cda8b7b47a";

// Direcciones estables: no cambian aunque el proyecto se renombre.
export const PUBLISHED_ORIGIN = `https://project--${PROJECT_ID}.lovable.app`;
export const PREVIEW_ORIGIN = `https://project--${PROJECT_ID}-dev.lovable.app`;

// Sitios públicos a los que puede volver quien paga. Sumar acá el dominio propio cuando exista.
const PUBLIC_HOSTS: readonly string[] = [`project--${PROJECT_ID}.lovable.app`];

const PREVIEW_SUFFIXES = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];

export function isPreviewHost(rawHostname: string): boolean {
  const hostname = rawHostname.toLowerCase();
  if (hostname === "localhost" || hostname === "127.0.0.1") return true;
  if (hostname.endsWith(".lovableproject.com") || hostname.endsWith(".lovableproject-dev.com")) {
    return true;
  }
  if (!PREVIEW_SUFFIXES.some((suffix) => hostname.endsWith(suffix))) return false;
  const first = hostname.split(".")[0] ?? "";
  return (
    /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(first) ||
    /^project--[0-9a-f-]{36}-dev$/.test(first) ||
    /^live--[0-9a-f-]{36}(?:-thr[_-][a-z0-9]+)?$/.test(first)
  );
}

export function resolveSiteUrls(serverHostname: string, clientOrigin: string) {
  const preview = isPreviewHost(serverHostname);
  const stable = preview ? PREVIEW_ORIGIN : PUBLISHED_ORIGIN;
  let baseUrl = stable;
  if (!preview) {
    try {
      const url = new URL(clientOrigin);
      if (url.protocol === "https:" && PUBLIC_HOSTS.includes(url.hostname)) baseUrl = url.origin;
    } catch {
      // origen inválido: se usa la dirección estable
    }
  }
  return { baseUrl, notificationUrl: `${stable}/api/public/mercadopago-webhook` };
}
