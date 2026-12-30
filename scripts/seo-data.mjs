// Fetches the public catalogue and store settings for the build-time SEO scripts.
// Uses the public (anon) key, exactly like the storefront, so only data the shop already shows is read.
export const SUPABASE_URL = 'https://ilzeziznxzaxxudzhdmu.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlsemV6aXpueHpheHh1ZHpoZG11Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE2Njk1ODMsImV4cCI6MjA5NzI0NTU4M30.NrfZ9tuDOHRkkeuotdF838ATIBsEkKa21LCpJ_AdQuI';

// Local testing behind a proxy that rewrites Authorization can set SEO_SUPABASE_APIKEY instead.
const headers = () => (process.env.SEO_SUPABASE_APIKEY
  ? { apikey: process.env.SEO_SUPABASE_APIKEY }
  : { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` });

export async function fetchProducts() {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/products?select=*&order=created_at.desc`, { headers: headers() });
  if (!res.ok) throw new Error(`products: HTTP ${res.status}`);
  return res.json();
}

export async function fetchShippingConfig() {
  const fallback = { shippingWest: 10, shippingEast: 15, freeShippingMin: 120 };
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/settings?key=eq.site_config&select=value`, { headers: headers() });
    const [row] = res.ok ? await res.json() : [];
    const raw = row?.value ? JSON.parse(row.value) : {};
    const num = (v, d) => (Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : d);
    return {
      shippingWest: num(raw.shipping_west, fallback.shippingWest),
      shippingEast: num(raw.shipping_east, fallback.shippingEast),
      freeShippingMin: num(raw.free_shipping_min, fallback.freeShippingMin),
    };
  } catch {
    return fallback;
  }
}
