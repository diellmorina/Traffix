const OAUTH_INITIATE_URL = "https://pixel-perfect-promise-0056.lovable.app/~oauth/initiate";
const LOVABLE_HOST_SUFFIXES = [
  "lovable.app",
  "lovableproject.com",
  "lovableproject-dev.com",
  "gpt-eng.com",
  "gptengineer.run",
];

function isLovableHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "[::1]" ||
    LOVABLE_HOST_SUFFIXES.some((suffix) => host === suffix || host.endsWith(`.${suffix}`))
  );
}

function isVercelHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return host === "vercel.app" || host.endsWith(".vercel.app");
}

export function externalGoogleOAuthUrl(hostname: string, origin: string): string | null {
  if (isLovableHost(hostname)) return null;

  const url = isVercelHost(hostname)
    ? new URL("/~oauth/initiate", origin)
    : new URL(OAUTH_INITIATE_URL);
  url.searchParams.set("provider", "google");
  url.searchParams.set("redirect_uri", origin);
  return url.toString();
}
