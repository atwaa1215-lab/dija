import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

// --- lib/config.js ---
const DEFAULT_PRINTLET_API_BASE_URL = 'https://printleteg.com/api/integrations/v1';
const DEFAULT_EASYORDERS_API_BASE_URL = 'https://api.easy-orders.net/api/v1/external-apps';

const SECRET_PATTERNS = [
  /prnt_(?:test|live)_[A-Za-z0-9_-]+/g,
  /whsec_[A-Za-z0-9_-]+/g,
  /Bearer\s+[A-Za-z0-9._-]+/gi,
];

function redactSecrets(input) {
  let text = typeof input === 'string' ? input : JSON.stringify(input ?? '');
  for (const pattern of SECRET_PATTERNS) {
    text = text.replace(pattern, '[REDACTED]');
  }
  return text;
}

function getPrintletEnvironment(apiKey) {
  if (!apiKey) return 'unconfigured';
  if (apiKey.startsWith('prnt_test_')) return 'test';
  if (apiKey.startsWith('prnt_live_')) return 'live';
  return 'unknown';
}

function getConfig(env = process.env) {
  const printletApiKey = (env.PRINTLET_API_KEY || '').trim();
  const easyOrdersWebhookSecret = (env.EASYORDERS_WEBHOOK_SECRET || '').trim();
  const easyOrdersApiKey = (env.EASYORDERS_API_KEY || '').trim();
  const printletWebhookSecret = (env.PRINTLET_WEBHOOK_SECRET || '').trim();

  return {
    printletApiBaseUrl: (env.PRINTLET_API_BASE_URL || DEFAULT_PRINTLET_API_BASE_URL).replace(/\/+$/, ''),
    printletApiKey,
    printletEnvironment: getPrintletEnvironment(printletApiKey),
    printletWebhookSecret,
    printletCountryId: (env.PRINTLET_COUNTRY_ID || '').trim() || null,
    printletShippingMethodId: (env.PRINTLET_SHIPPING_METHOD_ID || '').trim() || null,
    printletAllowOpenPackage: String(env.PRINTLET_ALLOW_OPEN_PACKAGE || 'false').toLowerCase() === 'true',
    printletCurrency: (env.PRINTLET_CURRENCY || 'EGP').trim().toUpperCase(),
    printletCountryCode: (env.PRINTLET_COUNTRY_CODE || 'EG').trim().toUpperCase(),
    easyOrdersApiBaseUrl: (env.EASYORDERS_API_BASE_URL || DEFAULT_EASYORDERS_API_BASE_URL).replace(/\/+$/, ''),
    easyOrdersWebhookSecret,
    easyOrdersApiKey,
    productMapJson: env.PRODUCT_MAP_JSON || null,
    productMapPath: env.PRODUCT_MAP_PATH || path.join(process.cwd(), 'config', 'product-map.json'),
    forwardEnabled: String(env.PRINTLET_FORWARD_ENABLED || 'true').toLowerCase() !== 'false',
    fetchTimeoutMs: Number(env.REQUEST_TIMEOUT_MS || 12000),
    dryRun: String(env.DRY_RUN || 'false').toLowerCase() === 'true',
    statusSyncEnabled: String(env.EASYORDERS_STATUS_SYNC_ENABLED || 'false').toLowerCase() === 'true',
  };
}

function loadProductMap(config = getConfig()) {
  if (config.productMapJson) {
    const parsed = JSON.parse(config.productMapJson);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('PRODUCT_MAP_JSON must be a JSON object.');
    }
    return parsed;
  }

  if (config.productMapPath && fs.existsSync(config.productMapPath)) {
    const raw = fs.readFileSync(config.productMapPath, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('product-map.json must be a JSON object.');
    }
    return parsed;
  }

  return null;
}

function safeStatusSummary(config = getConfig()) {
  let productMapLoaded = false;
  let productMapEntries = 0;
  let productMapError = null;
  try {
    const map = loadProductMap(config);
    if (map) {
      productMapLoaded = true;
      productMapEntries = Object.keys(map).filter((k) => !k.startsWith('_')).length;
    }
  } catch (err) {
    productMapError = err instanceof Error ? err.message : 'invalid_product_map';
  }

  return {
    easyOrdersWebhookSecretSet: Boolean(config.easyOrdersWebhookSecret),
    easyOrdersApiKeySet: Boolean(config.easyOrdersApiKey),
    printletApiKeySet: Boolean(config.printletApiKey),
    printletEnvironment: config.printletEnvironment,
    printletWebhookSecretSet: Boolean(config.printletWebhookSecret),
    printletApiBaseUrl: config.printletApiBaseUrl,
    forwardEnabled: config.forwardEnabled,
    dryRun: config.dryRun,
    productMapLoaded,
    productMapEntries,
    productMapError,
  };
}

// --- lib/printlet.js ---
class PrintletApiError extends Error {
  constructor({ status, code, message, requestId, retryable, retryAfterSeconds, details }) {
    super(redactSecrets(message || code || `Printlet API error (${status})`));
    this.name = 'PrintletApiError';
    this.status = status;
    this.code = code || 'unknown_error';
    this.requestId = requestId || null;
    this.retryable = Boolean(retryable);
    this.retryAfterSeconds = retryAfterSeconds ?? null;
    this.details = details || null;
  }
}

function buildIdempotencyKey(kind, easyOrdersOrderId) {
  const safeId = String(easyOrdersOrderId || '')
    .trim()
    .replace(/[^a-zA-Z0-9._:-]/g, '_')
    .slice(0, 160);
  if (!safeId) {
    throw new Error('Cannot build Idempotency-Key without an order ID.');
  }
  return `eo-${kind}-${safeId}`;
}

function createPrintletClient({ apiBaseUrl, apiKey, timeoutMs = 12000, fetchImpl = fetch }) {
  if (!apiKey) {
    throw new Error('PRINTLET_API_KEY is required to call Printlet API.');
  }
  const baseUrl = apiBaseUrl.replace(/\/+$/, '');

  async function request(method, pathname, { body, query, idempotencyKey } = {}) {
    const url = new URL(`${baseUrl}${pathname}`);
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null && v !== '') {
          url.searchParams.set(k, String(v));
        }
      }
    }

    const headers = {
      Authorization: `Bearer ${apiKey}`,
      Accept: 'application/json',
    };
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    if (method === 'POST' || method === 'PATCH') {
      if (!idempotencyKey || idempotencyKey.length < 8) {
        throw new Error(`Missing valid Idempotency-Key for ${method} ${pathname}`);
      }
      headers['Idempotency-Key'] = idempotencyKey;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      const text = await response.text();
      let payload = null;
      if (text) {
        try {
          payload = JSON.parse(text);
        } catch {
          payload = null;
        }
      }

      if (!response.ok) {
        const errObj = payload?.error || {};
        const retryAfterRaw = response.headers.get('retry-after');
        const retryAfterSeconds = retryAfterRaw ? Number.parseInt(retryAfterRaw, 10) : null;
        throw new PrintletApiError({
          status: response.status,
          code: errObj.code || `http_${response.status}`,
          message: errObj.message || `Request failed with HTTP ${response.status}`,
          requestId: errObj.request_id || response.headers.get('request-id'),
          retryable: errObj.retryable ?? response.status >= 500,
          retryAfterSeconds: Number.isFinite(retryAfterSeconds) ? retryAfterSeconds : null,
          details: errObj.details || null,
        });
      }

      return payload;
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    /** operationId: getWalletBalances */
    getWalletBalances: () => request('GET', '/wallet'),

    /** operationId: listCatalogCountries */
    listCatalogCountries: () => request('GET', '/catalog/countries'),

    /** operationId: listCatalogProducts */
    listCatalogProducts: (query) => request('GET', '/catalog/products', { query }),

    /** operationId: getCatalogProduct */
    getCatalogProduct: (productId, countryId) =>
      request('GET', `/catalog/products/${encodeURIComponent(productId)}`, {
        query: { country_id: countryId },
      }),

    /** operationId: listCatalogShippingMethods */
    listCatalogShippingMethods: (countryId, cityId) =>
      request('GET', '/catalog/shipping-methods', {
        query: { country_id: countryId, city_id: cityId },
      }),

    /** operationId: createQuote */
    createQuote: (body, idempotencyKey) =>
      request('POST', '/quotes', { body, idempotencyKey }),

    /** operationId: createOrder */
    createOrder: (body, idempotencyKey) =>
      request('POST', '/orders', { body, idempotencyKey }),

    /** operationId: getOrder */
    getOrder: (orderId) =>
      request('GET', `/orders/${encodeURIComponent(orderId)}`),

    /** operationId: listOrders */
    listOrders: (query) => request('GET', '/orders', { query }),

    /** operationId: listEvents */
    listEvents: (query) => request('GET', '/events', { query }),
  };
}

/**
 * Verifies Printlet webhook HMAC-SHA256 signature against the exact raw body bytes.
 * Follows Printlet OpenAPI webhooks.event specification:
 * - Secret is used as UTF-8 bytes including the `whsec_` prefix.
 * - Signed message is `{Printlet-Timestamp}.{rawBody}`.
 * - `Printlet-Signature` may contain comma-separated `v1=<hex>` entries during secret rotation.
 * - Reject timestamps older/newer than maxAgeSeconds (default 300s).
 */
function verifyPrintletWebhookSignature({
  rawBody,
  signatureHeader,
  timestampHeader,
  webhookSecret,
  nowSeconds = Math.floor(Date.now() / 1000),
  maxAgeSeconds = 300,
}) {
  if (!webhookSecret) {
    return { valid: false, reason: 'missing_webhook_secret' };
  }
  if (!signatureHeader || !timestampHeader) {
    return { valid: false, reason: 'missing_signature_headers' };
  }
  if (!/^[0-9]+$/.test(String(timestampHeader))) {
    return { valid: false, reason: 'invalid_timestamp_format' };
  }

  const ts = Number.parseInt(String(timestampHeader), 10);
  if (Math.abs(nowSeconds - ts) > maxAgeSeconds) {
    return { valid: false, reason: 'timestamp_out_of_range' };
  }

  const rawBuffer = Buffer.isBuffer(rawBody)
    ? rawBody
    : Buffer.from(String(rawBody ?? ''), 'utf8');
  const signedPayload = Buffer.concat([
    Buffer.from(`${ts}.`, 'utf8'),
    rawBuffer,
  ]);
  const expectedHex = crypto
    .createHmac('sha256', Buffer.from(webhookSecret, 'utf8'))
    .update(signedPayload)
    .digest('hex');
  const expectedBuf = Buffer.from(expectedHex, 'utf8');

  const candidates = String(signatureHeader)
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => /^v1=[0-9a-f]{64}$/.test(entry))
    .map((entry) => entry.slice(3));

  if (candidates.length === 0) {
    return { valid: false, reason: 'invalid_signature_format' };
  }

  for (const hex of candidates) {
    const candidateBuf = Buffer.from(hex, 'utf8');
    if (
      candidateBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(candidateBuf, expectedBuf)
    ) {
      return { valid: true, reason: 'ok' };
    }
  }

  return { valid: false, reason: 'signature_mismatch' };
}

// --- api/printlet-webhook.js ---
export const config = {
  api: {
    bodyParser: false,
  },
};

const processedEventIds = new Set();

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  const cfg = getConfig();

  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      endpoint: 'printlet-webhook',
      webhookSecretConfigured: Boolean(cfg.printletWebhookSecret),
      processedEventsInMemory: processedEventIds.size,
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  const rawBody = await readRawBody(req);
  const verification = verifyPrintletWebhookSignature({
    rawBody,
    signatureHeader: req.headers['printlet-signature'],
    timestampHeader: req.headers['printlet-timestamp'],
    webhookSecret: cfg.printletWebhookSecret,
  });

  if (!verification.valid) {
    return res.status(401).json({ ok: false, error: verification.reason });
  }

  const eventId = String(req.headers['printlet-event-id'] || '').trim();
  if (eventId && processedEventIds.has(eventId)) {
    return res.status(200).json({ ok: true, duplicate: true, eventId });
  }

  let event;
  try {
    event = JSON.parse(rawBody.toString('utf8'));
  } catch {
    return res.status(400).json({ ok: false, error: 'invalid_json' });
  }

  if (eventId) {
    processedEventIds.add(eventId);
    if (processedEventIds.size > 1000) {
      const oldest = processedEventIds.values().next().value;
      processedEventIds.delete(oldest);
    }
  }

  const summary = {
    eventId: event?.id || eventId || null,
    type: event?.type || null,
    environment: event?.environment || null,
    resourceId: event?.resource?.id || null,
    resourceVersion: event?.resource?.version ?? null,
    orderStatus: event?.resource?.data?.status || null,
    shippingStatus: event?.resource?.data?.shipping_status || null,
    trackingNumber: event?.resource?.data?.carrier_tracking_number || null,
  };
  console.log('[printlet-webhook] verified event:', redactSecrets(JSON.stringify(summary)));

  return res.status(200).json({ ok: true, received: summary });
}
