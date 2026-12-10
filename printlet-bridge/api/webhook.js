let lastWebhookInfo = {
  receivedAt: null,
  method: null,
  hasSecretHeader: false,
  secretMatches: null,
  orderId: null,
  error: null
};

export default async function handler(req, res) {
  const hasSecretEnv = Boolean(process.env.EASYORDERS_WEBHOOK_SECRET);
  const hasPrintletKeyEnv = Boolean(process.env.PRINTLET_API_KEY);

  if (req.method === "POST") {
    const incomingSecret =
      req.headers["secret"] ||
      req.headers["x-easyorders-secret"] ||
      req.headers["authorization"] ||
      "";

    const matches = hasSecretEnv
      ? String(incomingSecret).trim() === String(process.env.EASYORDERS_WEBHOOK_SECRET).trim()
      : false;

    const orderId =
      req.body?.id ||
      req.body?.order?.id ||
      req.body?.data?.id ||
      "غير محدد";

    lastWebhookInfo = {
      receivedAt: new Date().toISOString(),
      method: req.method,
      hasSecretHeader: Boolean(incomingSecret),
      secretMatches: matches,
      orderId,
      error: matches ? null : "عدم تطابق Secret أو غيابه في الهيدر"
    };

    return res.status(200).json({
      ok: true,
      secretMatches: matches,
      orderId
    });
  }

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  return res.status(200).send(`
    <!doctype html>
    <html lang="ar" dir="rtl">
    <head>
      <meta charset="utf-8" />
      <title>حالة ربط EasyOrders و Printlet</title>
      <style>
        body { font-family: Arial, sans-serif; background: #0f1115; color: #f3f4f6; padding: 24px; line-height: 1.7; }
        .card { max-width: 720px; margin: auto; background: #181b22; border: 1px solid #2a2f3a; border-radius: 12px; padding: 20px; }
        .ok { color: #22c55e; font-weight: bold; }
        .warn { color: #f59e0b; font-weight: bold; }
        .bad { color: #ef4444; font-weight: bold; }
        .row { padding: 10px 0; border-bottom: 1px solid #262b36; }
        .row:last-child { border-bottom: none; }
      </style>
    </head>
    <body>
      <div class="card">
        <h2>لوحة متابعة الربط (EasyOrders → Vercel → Printlet)</h2>
        <div class="row">1. وجود متغير EASYORDERS_WEBHOOK_SECRET على Vercel: <span class="${hasSecretEnv ? "ok" : "bad"}">${hasSecretEnv ? "مضبوط ✓" : "غير مضبوط ✕"}</span></div>
        <div class="row">2. وجود متغير PRINTLET_API_KEY على Vercel: <span class="${hasPrintletKeyEnv ? "ok" : "bad"}">${hasPrintletKeyEnv ? "مضبوط ✓" : "غير مضبوط ✕"}</span></div>
        <div class="row">3. آخر وصول لطلب من EasyOrders: <span class="${lastWebhookInfo.receivedAt ? "ok" : "warn"}">${lastWebhookInfo.receivedAt ? lastWebhookInfo.receivedAt : "لم يصل أي طلب POST حتى الآن"}</span></div>
        <div class="row">4. التحقق من Secret آخر طلب: <span class="${lastWebhookInfo.secretMatches === null ? "warn" : lastWebhookInfo.secretMatches ? "ok" : "bad"}">${lastWebhookInfo.secretMatches === null ? "بانتظار طلب" : lastWebhookInfo.secretMatches ? "متطابق ✓" : lastWebhookInfo.error}</span></div>
        <div class="row">5. رقم آخر طلب مستلم: <strong>${lastWebhookInfo.orderId || "—"}</strong></div>
        <div class="row">6. إرسال الطلب إلى Printlet: <span class="warn">قيد الإعداد بعد تأكيد وصول طلب EasyOrders</span></div>
      </div>
    </body>
    </html>
  `);
}
