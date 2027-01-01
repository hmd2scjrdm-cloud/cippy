import Stripe from "stripe";

const SUPABASE_URL = "https://ilzeziznxzaxxudzhdmu.supabase.co";

function headers(key, extra = {}) {
  return { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...extra };
}

async function sbPatch(path, body, key) {
  return fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method: "PATCH",
    headers: { ...headers(key), Prefer: "return=minimal" },
    body: JSON.stringify(body),
  });
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { orderId, sessionId } = req.body || {};
  if (typeof orderId !== "string" || !/^[1-9]\d{4,15}$/.test(orderId) ||
      typeof sessionId !== "string" || !/^cs_(test|live)_[a-zA-Z0-9]{12,240}$/.test(sessionId)) {
    return res.status(400).json({ error: "Invalid checkout reference" });
  }

  // Orders are not readable anonymously, so this needs the service role. The browser is not
  // trusted: the Stripe session comes from the stored order and must match it.
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) return res.status(503).json({ error: "订单服务尚未配置" });
  const byId = `order_id=eq.${encodeURIComponent(orderId)}`;

  const found = await fetch(`${SUPABASE_URL}/rest/v1/orders?${byId}&select=status,totals,stripe_session_id`, { headers: headers(serviceKey) });
  if (!found.ok) return res.status(502).json({ error: "无法读取订单" });
  const order = (await found.json())[0];
  if (!order) return res.status(404).json({ error: "找不到订单" });

  if (sessionId !== order.stripe_session_id) return res.status(400).json({ error: "Invalid checkout reference" });

  // Idempotent — already confirmed
  if (order.status === "paid") return res.status(200).json({ ok: true, alreadyPaid: true });
  if (order.status !== "pending") return res.status(400).json({ error: "订单状态异常" });

  // Verify Stripe payment
  if (!process.env.STRIPE_SECRET_KEY) return res.status(500).json({ error: "Stripe not configured" });
  if (!order.stripe_session_id) return res.status(400).json({ error: "Missing Stripe session" });
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  let stripeSession;
  try {
    stripeSession = await stripe.checkout.sessions.retrieve(order.stripe_session_id);
  } catch (e) {
    return res.status(400).json({ error: "无法验证支付状态" });
  }
  if (stripeSession.payment_status !== "paid") return res.status(402).json({ error: "支付未完成" });
  if (stripeSession.metadata?.orderId !== orderId || stripeSession.amount_total !== Math.round(Number(order.totals?.total || 0) * 100)) {
    return res.status(400).json({ error: "支付记录与订单不符" });
  }

  // Mark order paid. Member points are added by the database trigger (supabase/loyalty-points.sql).
  // Inventory was already reserved by create-checkout-session.js when the order was created.
  const updated = await sbPatch(`orders?${byId}&status=eq.pending`, { status: "paid" }, serviceKey);
  if (!updated.ok) return res.status(502).json({ error: "订单状态更新失败" });

  return res.status(200).json({ ok: true });
}
