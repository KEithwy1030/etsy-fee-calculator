// Logs page requests to Supabase without touching the response.
// The page itself is served by Vercel's static hosting as usual; this
// middleware only records one row per matched path, asynchronously.
const SUPABASE_URL = 'https://hrqlyfsvhjvggnwksbbs.supabase.co/rest/v1/site_requests';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhycWx5ZnN2aGp2Z2dud2tzYmJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5MjAxMTUsImV4cCI6MjExMjQ5NjExNX0.AEoTOytPuABEEOxeNewt5uNFExSm9HxKrExr49FlKE4';
const SITE = 'etsy-fee-calculator-six.vercel.app';

export const config = {
  matcher: ['/', '/index.html', '/llms.txt', '/robots.txt', '/sitemap.xml', '/etsy-fees-on-a-20-dollar-item', '/etsy-fees-on-a-50-dollar-item', '/etsy-offsite-ads-fee'],
};

export default function middleware(request, event) {
  const url = new URL(request.url);
  const body = JSON.stringify({
    site: SITE,
    path: url.pathname,
    user_agent: request.headers.get('user-agent') || null,
    referer: request.headers.get('referer') || null,
    country: request.headers.get('x-vercel-ip-country') || null,
  });
  event.waitUntil(
    fetch(SUPABASE_URL, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body,
    }).catch(() => {})
  );
  // No response returned: the request continues to the static file.
}
