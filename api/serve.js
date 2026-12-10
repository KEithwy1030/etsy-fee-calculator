// Logs each request to Supabase, then serves the static file from GitHub main.
// Logging must never break the page: 1.5s timeout, all errors swallowed.
//
// NOTE: Vercel checks the filesystem BEFORE rewrites, so a `rewrites` rule whose
// source matches an existing static file is silently dead. Routing therefore
// uses `routes` (evaluated before the filesystem) with `?file=` carrying the
// target, and this function accepts both signals: the original pathname
// (when Vercel shows it) or the `file` query param (when it shows the
// rewritten destination).
const SUPABASE_URL = 'https://hrqlyfsvhjvggnwksbbs.supabase.co/rest/v1/site_requests';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhycWx5ZnN2aGp2Z2dud2tzYmJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5MjAxMTUsImV4cCI6MjExMjQ5NjExNX0.AEoTOytPuABEEOxeNewt5uNFExSm9HxKrExr49FlKE4';
const SITE = 'etsy-fee-calculator-two.vercel.app';
const RAW_BASE = 'https://raw.githubusercontent.com/KEithwy1030/etsy-fee-calculator/main/';

const FILES = {
  '/': 'index.html',
  '/index.html': 'index.html',
  '/llms.txt': 'llms.txt',
  '/robots.txt': 'robots.txt',
  '/sitemap.xml': 'sitemap.xml',
};

const TYPES = {
  'index.html': 'text/html; charset=utf-8',
  'llms.txt': 'text/plain; charset=utf-8',
  'robots.txt': 'text/plain; charset=utf-8',
  'sitemap.xml': 'application/xml; charset=utf-8',
};

async function logRequest(req, path) {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 1500);
    await fetch(SUPABASE_URL, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: 'Bearer ' + SUPABASE_KEY,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        site: SITE,
        path: path,
        user_agent: req.headers['user-agent'] || null,
        referer: req.headers['referer'] || req.headers['referrer'] || null,
        country: req.headers['x-vercel-ip-country'] || null,
      }),
      signal: ctrl.signal,
    }).catch(() => {});
    clearTimeout(timer);
  } catch (_) {
    // logging must never break the page
  }
}

module.exports = async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const fileParam = url.searchParams.get('file');
  let file = null;
  let path = url.pathname;
  if (FILES[url.pathname]) {
    file = FILES[url.pathname];
  } else if (fileParam && TYPES[fileParam]) {
    file = fileParam;
    path = file === 'index.html' ? '/' : '/' + file;
  }

  await logRequest(req, path);

  res.setHeader('x-served-by', 'log-function');
  res.setHeader('Cache-Control', 'no-store');

  if (!file) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Not found');
    return;
  }

  try {
    const upstream = await fetch(RAW_BASE + file);
    if (!upstream.ok) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('Not found');
      return;
    }
    const body = await upstream.text();
    res.statusCode = 200;
    res.setHeader('Content-Type', TYPES[file]);
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    res.end(body);
  } catch (_) {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Upstream unavailable');
  }
};
