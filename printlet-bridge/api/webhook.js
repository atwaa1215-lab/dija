import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
// --- Verified DIJA catalog mapping (zero secrets: opaque Printlet/EasyOrders IDs only) ---
const DIJA_HOODIE_ID = "662f39d7-b28f-4190-8686-4b128e20bca4";
const DIJA_FRONT_AREA = {"id":"par_351f67f7a3a18917e3f770ab","revision":3};
const DIJA_FRONT_TECH = {"id":"9d1b7fc3-ccd3-477a-b8aa-705965e0d9c7","revision":1};
const DIJA_BACK_AREA = {"id":"par_754d2725b0cd17ffe1e90bd6","revision":4};
const DIJA_BACK_TECH = {"id":"6b2f6cf8-385a-4d01-8f57-02aaab363f2f","revision":1};
const DIJA_FRONT_PLACEMENT = 'top_center';
const DIJA_BACK_PLACEMENT = 'center';
const DIJA_VARIANTS_BY_COLOR = {
  "Black": {
    "XL": {
      "id": "8d9f1769-4c22-4007-885c-09a0ecf8810c",
      "revision": 1
    },
    "2XL": {
      "id": "d1f976ed-918e-47c4-81dd-ff1dc83b6d76",
      "revision": 1
    },
    "S": {
      "id": "718a3b89-9a9a-41b3-9656-aa9a281403d8",
      "revision": 1
    },
    "L": {
      "id": "a90d2493-118a-4f32-beb1-8b9c104e5785",
      "revision": 1
    },
    "M": {
      "id": "5bf87e4a-c0b8-41c1-a3dc-c38f589287e8",
      "revision": 1
    }
  },
  "White": {
    "M": {
      "id": "c25f821b-3844-4379-a245-1329ea950652",
      "revision": 1
    },
    "L": {
      "id": "9c8823d9-e3d0-4f33-b217-e3f5a55aac2c",
      "revision": 1
    },
    "S": {
      "id": "dae909e3-145b-452e-b0a8-b28fa57c28bb",
      "revision": 1
    },
    "2XL": {
      "id": "13ecca48-6d82-402d-8a4f-1ed87d089da1",
      "revision": 1
    },
    "XL": {
      "id": "0cdaadcb-9c5e-4bf2-ba07-0812cf00b90a",
      "revision": 1
    }
  },
  "Brown": {
    "XL": {
      "id": "78ce33b6-bb1f-44f9-8a99-d1854bcbabad",
      "revision": 2
    },
    "2XL": {
      "id": "92a6c457-e741-4a2c-a765-b1242eeab380",
      "revision": 2
    },
    "L": {
      "id": "58dd8377-3812-4ddf-bc21-c34bef59a30d",
      "revision": 2
    },
    "M": {
      "id": "2a13f21e-74b1-4151-91d5-d24c18bca821",
      "revision": 2
    },
    "S": {
      "id": "572e7843-2b86-4263-8eb9-154e1bb6972f",
      "revision": 2
    }
  }
};
const DIJA_PRODUCT_SPECS = [
  {
    "name": "DIJA Bloom & Shine — Noir",
    "eoId": "e52fcb65-e79e-4faa-8f9f-2e5d9389c11e",
    "slug": "13HOODIE",
    "color": "Black",
    "frontArtId": "art_5338b5cfa8494e0abc048a33a2fa19d0",
    "frontArtRev": 1,
    "backArtId": "art_c9b945c054dd4b168fb58b438e1c76f9",
    "backArtRev": 1
  },
  {
    "name": "DIJA Broken Sunflower — Espresso",
    "eoId": "ba9f8b4d-fd77-4b66-bff9-ddf4ffd88680",
    "slug": "3-HOODIE",
    "color": "Brown",
    "frontArtId": "art_5338b5cfa8494e0abc048a33a2fa19d0",
    "frontArtRev": 1,
    "backArtId": "art_875d6d80b1e846ed879af928e2651500",
    "backArtRev": 1
  },
  {
    "name": "DIJA Crimson Wings — Pure White",
    "eoId": "9d8c6b9a-96cd-42f1-8878-e0b9e0a2351d",
    "slug": "HOODIE9",
    "color": "White",
    "frontArtId": "art_b02c20ec36e64f518af7fc93f8a33fae",
    "frontArtRev": 1,
    "backArtId": "art_5f8a5f0d623045b6b697cdf880a7a695",
    "backArtRev": 1
  },
  {
    "name": "DIJA Faith Over Fear — Pure White",
    "eoId": "48c74bb1-0ace-4548-8bf5-f62d100d7a52",
    "slug": "HOODIE",
    "color": "White",
    "frontArtId": "art_b02c20ec36e64f518af7fc93f8a33fae",
    "frontArtRev": 1,
    "backArtId": "art_09a83ded066846918a46ac026b95f733",
    "backArtRev": 1
  },
  {
    "name": "DIJA Faith Through No — Noir",
    "eoId": "573e01b8-e1ea-4a80-8cb5-056675495715",
    "slug": "16HOODIE",
    "color": "Black",
    "frontArtId": "art_5338b5cfa8494e0abc048a33a2fa19d0",
    "frontArtRev": 1,
    "backArtId": "art_6cd7d7f985d54b4cb3a5ea4d77f3f559",
    "backArtRev": 1
  },
  {
    "name": "DIJA Floral Bunny — Pure White",
    "eoId": "3630a20f-82bb-4800-800a-3b3563d602ae",
    "slug": "8HOODIE",
    "color": "White",
    "frontArtId": "art_b02c20ec36e64f518af7fc93f8a33fae",
    "frontArtRev": 1,
    "backArtId": "art_60427f7bcab741d58389d88fd69642c3",
    "backArtRev": 1
  },
  {
    "name": "DIJA Grace Floral — Noir",
    "eoId": "b9e6ace1-15f7-4324-bfeb-fabc1ef7d5ce",
    "slug": "2-HOODIE",
    "color": "Black",
    "frontArtId": "art_5338b5cfa8494e0abc048a33a2fa19d0",
    "frontArtRev": 1,
    "backArtId": "art_07915de7bfe94866af1d978b2de760b5",
    "backArtRev": 1
  },
  {
    "name": "DIJA Looney Squad — Pure White",
    "eoId": "bc2008f8-4181-409b-bbf9-da49f3a468b6",
    "slug": "11HOODIE",
    "color": "White",
    "frontArtId": "art_b02c20ec36e64f518af7fc93f8a33fae",
    "frontArtRev": 1,
    "backArtId": "art_adb09b65db14442b80c0a8074a9268db",
    "backArtRev": 1
  },
  {
    "name": "DIJA Money Split — Espresso",
    "eoId": "464096f9-eb6c-4fbd-920e-7614ecf55522",
    "slug": "4HOODIE",
    "color": "Brown",
    "frontArtId": "art_5338b5cfa8494e0abc048a33a2fa19d0",
    "frontArtRev": 1,
    "backArtId": "art_c9e17ed6471547dc9b79e75e3cbc8442",
    "backArtRev": 1
  },
  {
    "name": "DIJA Palestine Edition — Espresso",
    "eoId": "d496df5f-d409-47bf-9837-a3c84705a17a",
    "slug": "5HOODIE",
    "color": "Brown",
    "frontArtId": "art_5338b5cfa8494e0abc048a33a2fa19d0",
    "frontArtRev": 1,
    "backArtId": "art_e067789233f14bd79b8b041d98f30c0b",
    "backArtRev": 1
  },
  {
    "name": "DIJA Palestine Stamp — Noir",
    "eoId": "c5e0d681-7a5b-403e-8a21-0da9420a8991",
    "slug": "12HOODIE",
    "color": "Black",
    "frontArtId": "art_5338b5cfa8494e0abc048a33a2fa19d0",
    "frontArtRev": 1,
    "backArtId": "art_36dcc5870c0b423e99f364a92fda8209",
    "backArtRev": 1
  },
  {
    "name": "DIJA Peacefully — Noir",
    "eoId": "ab225b00-77db-4902-8a47-7344e78f0d3e",
    "slug": "14HOODIE",
    "color": "Black",
    "frontArtId": "art_5338b5cfa8494e0abc048a33a2fa19d0",
    "frontArtRev": 1,
    "backArtId": "art_12bf040043a94fc29cfd719fc406b29f",
    "backArtRev": 1
  },
  {
    "name": "DIJA Positive Bloom — Espresso",
    "eoId": "737f7d64-76ca-4133-b8d9-18148830b2bd",
    "slug": "7HOODIE",
    "color": "Brown",
    "frontArtId": "art_5338b5cfa8494e0abc048a33a2fa19d0",
    "frontArtRev": 1,
    "backArtId": "art_44e5b7bd1e994c969dc1d26e1e52dcdc",
    "backArtRev": 1
  },
  {
    "name": "DIJA Renaissance — Espresso",
    "eoId": "e84549bf-4491-48ee-b1ac-205eaaf00ffa",
    "slug": "6HOODIE",
    "color": "Brown",
    "frontArtId": "art_5338b5cfa8494e0abc048a33a2fa19d0",
    "frontArtRev": 1,
    "backArtId": "art_6f972f1ee01a4af782cbbeb65fd1ddae",
    "backArtRev": 1
  },
  {
    "name": "DIJA Salvation — Noir",
    "eoId": "c7feca12-3316-486b-a0c7-2c375f730f1c",
    "slug": "17HOODIE",
    "color": "Black",
    "frontArtId": "art_5338b5cfa8494e0abc048a33a2fa19d0",
    "frontArtRev": 1,
    "backArtId": "art_fb29434a7e334b59b9543519d1ab88f5",
    "backArtRev": 1
  },
  {
    "name": "DIJA The Eyes — Noir",
    "eoId": "38f79195-dd4f-4267-bfbb-a7e42f0fb63f",
    "slug": "15HOODIE",
    "color": "Black",
    "frontArtId": "art_5338b5cfa8494e0abc048a33a2fa19d0",
    "frontArtRev": 1,
    "backArtId": "art_782833cb62bc43cc8ba1909c215c0936",
    "backArtRev": 1
  },
  {
    "name": "DIJA Unseen — Pure White",
    "eoId": "1581c97e-940d-452a-8d47-157361938298",
    "slug": "10HOODIE",
    "color": "White",
    "frontArtId": "art_b02c20ec36e64f518af7fc93f8a33fae",
    "frontArtRev": 1,
    "backArtId": "art_925d676108fc4bfbb1dd89925c5b7f7b",
    "backArtRev": 1
  }
];

function buildEmbeddedProductMap() {
  const map = {};
  for (const p of DIJA_PRODUCT_SPECS) {
    const entry = {
      product_id: DIJA_HOODIE_ID,
      variants_by_size: DIJA_VARIANTS_BY_COLOR[p.color],
      default_size: 'L',
      print_areas: [
        {
          print_area: DIJA_FRONT_AREA,
          technique: DIJA_FRONT_TECH,
          placement_preset: DIJA_FRONT_PLACEMENT,
          artwork: { id: p.frontArtId, revision: p.frontArtRev },
        },
        {
          print_area: DIJA_BACK_AREA,
          technique: DIJA_BACK_TECH,
          placement_preset: DIJA_BACK_PLACEMENT,
          artwork: { id: p.backArtId, revision: p.backArtRev },
        },
      ],
    };
    map[`product:${p.eoId}`] = entry;
    if (p.slug) map[`slug:${p.slug}`] = entry;
  }
  return map;
}
const DEFAULT_EMBEDDED_PRODUCT_MAP = buildEmbeddedProductMap();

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
    printletCountryId: (env.PRINTLET_COUNTRY_ID || '').trim() || 'c0b36df6-0000-4000-8000-000000000001',
    printletShippingMethodId: (env.PRINTLET_SHIPPING_METHOD_ID || '').trim() || 'ab767941-9c1b-49f2-bcff-5ca666b13019',
    printletAllowOpenPackage: String(env.PRINTLET_ALLOW_OPEN_PACKAGE || 'false').toLowerCase() === 'true',
    printletCurrency: (env.PRINTLET_CURRENCY || 'EGP').trim().toUpperCase(),
    printletCountryCode: (env.PRINTLET_COUNTRY_CODE || 'EG').trim().toUpperCase(),
    easyOrdersApiBaseUrl: (env.EASYORDERS_API_BASE_URL || DEFAULT_EASYORDERS_API_BASE_URL).replace(/\/+$/, ''),
    easyOrdersWebhookSecret,
    easyOrdersApiKey,
    productMapJson: env.PRODUCT_MAP_JSON || null,
    productMapPath: env.PRODUCT_MAP_PATH || path.join(process.cwd(), 'config', 'product-map.json'),
    forwardEnabled: String(env.PRINTLET_FORWARD_ENABLED || 'true').toLowerCase() !== 'false',
    fetchTimeoutMs: Number(env.REQUEST_TIMEOUT_MS || 35000),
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

  return typeof DEFAULT_EMBEDDED_PRODUCT_MAP !== 'undefined' ? DEFAULT_EMBEDDED_PRODUCT_MAP : null;
}

function safeStatusSummary(config = getConfig()) {
  let productMapLoaded = false;
  let productMapEntries = 0;
  let productMapError = null;
  try {
    const map = loadProductMap(config);
    if (map) {
      productMapLoaded = true;
      const allKeys = Object.keys(map).filter((k) => !k.startsWith('_')); const prodKeys = allKeys.filter((k) => k.startsWith('product:')); productMapEntries = prodKeys.length || allKeys.length;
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

// --- lib/governorates.js ---
const GOVERNORATE_ALIASES = new Map([
  ['cairo', ['cairo', 'القاهره', 'قاهره', 'el qahera', 'al qahirah']],
  ['giza', ['giza', 'الجيزه', 'جيزه', 'el giza', 'gizah']],
  ['alexandria', ['alexandria', 'alex', 'الاسكندريه', 'اسكندريه']],
  ['qalyubia', ['qalyubia', 'qalyoubia', 'qaliubiya', 'kaliobeya', 'القليوبيه', 'قليوبيه']],
  ['sharqia', ['sharqia', 'sharkia', 'الشرقيه', 'شرقيه']],
  ['dakahlia', ['dakahlia', 'dakahliya', 'الدقهليه', 'دقهليه', 'mansoura', 'المنصوره']],
  ['gharbia', ['gharbia', 'gharbeya', 'الغربيه', 'غربيه', 'tanta', 'طنطا']],
  ['monufia', ['monufia', 'menofia', 'menoufia', 'المنوفيه', 'منوفيه']],
  ['beheira', ['beheira', 'behira', 'bohira', 'البحيره', 'بحيره']],
  ['kafr el sheikh', ['kafr el sheikh', 'kafr elsheikh', 'كفر الشيخ']],
  ['damietta', ['damietta', 'domyat', 'دمياط']],
  ['port said', ['port said', 'portsaid', 'بورسعيد', 'بور سعيد']],
  ['ismailia', ['ismailia', 'ismaliya', 'الاسماعيليه', 'اسماعيليه']],
  ['suez', ['suez', 'السويس', 'سويس']],
  ['faiyum', ['faiyum', 'fayoum', 'fayum', 'الفيوم', 'فيوم']],
  ['beni suef', ['beni suef', 'benisuef', 'بني سويف']],
  ['minya', ['minya', 'menya', 'المنيا', 'منيا']],
  ['asyut', ['asyut', 'assiut', 'assuit', 'اسيوط']],
  ['sohag', ['sohag', 'سوهاج']],
  ['qena', ['qena', 'قنا']],
  ['luxor', ['luxor', 'الاقصر', 'اقصر']],
  ['aswan', ['aswan', 'اسوان']],
  ['red sea', ['red sea', 'البحر الاحمر', 'بحر احمر', 'hurghada', 'الغردقه']],
  ['new valley', ['new valley', 'الوادي الجديد', 'وادي جديد']],
  ['matrouh', ['matrouh', 'matruh', 'مطروح', 'مرسي مطروح']],
  ['north sinai', ['north sinai', 'شمال سيناء']],
  ['south sinai', ['south sinai', 'جنوب سيناء', 'sharm el sheikh', 'شرم الشيخ']],
]);

function normalizeGeoName(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ');
}

function canonicalGovernorate(value) {
  const norm = normalizeGeoName(value);
  if (!norm) return null;
  for (const [canonical, aliases] of GOVERNORATE_ALIASES.entries()) {
    if (aliases.some((alias) => normalizeGeoName(alias) === norm)) {
      return canonical;
    }
  }
  return norm;
}

function resolvePrintletCityId(governmentName, shippingMethod) {
  const raw = normalizeGeoName(governmentName);
  if (!raw || !shippingMethod || !Array.isArray(shippingMethod.rates)) {
    return null;
  }

  const targetCanonical = canonicalGovernorate(governmentName);
  const allCities = [];
  for (const rate of shippingMethod.rates) {
    if (!Array.isArray(rate.cities)) continue;
    for (const city of rate.cities) {
      if (city?.id && city?.name) {
        allCities.push(city);
      }
    }
  }

  const exact = allCities.find((city) => normalizeGeoName(city.name) === raw);
  if (exact) return exact;

  const byCanonical = allCities.find(
    (city) => canonicalGovernorate(city.name) === targetCanonical,
  );
  if (byCanonical) return byCanonical;

  const partial = allCities.find((city) => {
    const cityNorm = normalizeGeoName(city.name);
    return cityNorm.includes(raw) || raw.includes(cityNorm);
  });
  return partial || null;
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

    /** operationId: createArtworkUploadIntent */
    createArtworkUploadIntent: (body, idempotencyKey) =>
      request('POST', '/artwork-upload-intents', { body, idempotencyKey }),

    /** operationId: completeArtworkUploadIntent */
    completeArtworkUploadIntent: (uploadIntentId, idempotencyKey) =>
      request('POST', `/artwork-upload-intents/${encodeURIComponent(uploadIntentId)}/complete`, {
        idempotencyKey,
      }),

    /** operationId: getArtwork */
    getArtwork: (artworkId) =>
      request('GET', `/artworks/${encodeURIComponent(artworkId)}`),

    /** operationId: createPreview */
    createPreview: (body, idempotencyKey) =>
      request('POST', '/previews', { body, idempotencyKey }),

    /** operationId: getPreview */
    getPreview: (previewId) =>
      request('GET', `/previews/${encodeURIComponent(previewId)}`),

    /** operationId: createQuote */
    createQuote: (body, idempotencyKey) =>
      request('POST', '/quotes', { body, idempotencyKey }),

    /** operationId: createOrder */
    createOrder: (body, idempotencyKey) =>
      request('POST', '/orders', { body, idempotencyKey }),

    /** operationId: setCodVerification */
    setCodVerification: (orderId, body, idempotencyKey) =>
      request('POST', `/orders/${encodeURIComponent(orderId)}/cod-verification`, {
        body,
        idempotencyKey,
      }),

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

// --- lib/easyorders.js ---
function verifyEasyOrdersSecret(receivedSecret, expectedSecret) {
  if (!expectedSecret) {
    return { valid: false, reason: 'missing_configured_secret' };
  }
  if (!receivedSecret) {
    return { valid: false, reason: 'missing_secret_header' };
  }
  const a = Buffer.from(String(receivedSecret), 'utf8');
  const b = Buffer.from(String(expectedSecret), 'utf8');
  if (a.length !== b.length) {
    return { valid: false, reason: 'secret_mismatch' };
  }
  return crypto.timingSafeEqual(a, b)
    ? { valid: true, reason: 'ok' }
    : { valid: false, reason: 'secret_mismatch' };
}

async function fetchEasyOrdersOrder({
  orderId,
  apiBaseUrl,
  apiKey,
  timeoutMs = 12000,
  fetchImpl = fetch,
}) {
  if (!apiKey) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const url = `${apiBaseUrl.replace(/\/+$/, '')}/orders/${encodeURIComponent(orderId)}`;
    const response = await fetchImpl(url, {
      method: 'GET',
      headers: {
        'Api-Key': apiKey,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`EasyOrders GET order failed with HTTP ${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

function normalizePaymentMethod(paymentMethod) {
  const raw = String(paymentMethod || 'cod').trim().toLowerCase();
  if (raw === 'cod' || raw === 'cash' || raw === 'cash_on_delivery') {
    return 'cod';
  }
  if (['card', 'credit_card', 'prepaid', 'paid', 'online', 'wallet', 'paymob', 'fawry', 'stripe'].includes(raw)) {
    return 'prepaid';
  }
  return 'cod';
}

function formatMoneyString(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    return '0.00';
  }
  return num.toFixed(2);
}

function extractItemSize(item) {
  const candidates = [];
  if (item?.size) candidates.push(item.size);
  if (item?.variant?.name) candidates.push(item.variant.name);
  if (Array.isArray(item?.variant?.variation_props)) {
    for (const prop of item.variant.variation_props) {
      if (prop?.value) candidates.push(prop.value);
      if (prop?.variation_prop) candidates.push(prop.variation_prop);
    }
  }
  if (Array.isArray(item?.variation_props)) {
    for (const prop of item.variation_props) {
      if (prop?.value) candidates.push(prop.value);
    }
  }
  if (item?.variant?.taq) candidates.push(item.variant.taq);

  for (const raw of candidates) {
    const norm = String(raw).trim().toUpperCase().replace(/\s+/g, '');
    if (norm === 'XXL' || norm === '2XL') return '2XL';
    if (norm === 'XXXL' || norm === '3XL') return '3XL';
    if (['XS', 'S', 'M', 'L', 'XL'].includes(norm)) return norm;
  }
  return null;
}

function resolveItemMapping(item, productMap) {
  if (!productMap) return null;
  const variantSku = item?.variant?.sku || item?.sku || null;
  const variantId = item?.variant_id || item?.variant?.id || null;
  const productSku = item?.product?.sku || null;
  const productId = item?.product_id || item?.product?.id || null;
  const slug = item?.product?.slug || null;

  const keys = [
    variantSku && `sku:${variantSku}`,
    variantSku,
    variantId && `variant:${variantId}`,
    productSku && `sku:${productSku}`,
    productSku,
    productId && variantId && `${productId}:${variantId}`,
    productId && `product:${productId}`,
    productId,
    slug && `slug:${slug}`,
    slug,
  ].filter(Boolean);

  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(productMap, key)) {
      const entry = productMap[key];
      if (entry?.variants_by_size && typeof entry.variants_by_size === 'object') {
        const size = extractItemSize(item) || entry.default_size || null;
        const sizeVariant = size ? entry.variants_by_size[size] : null;
        if (!sizeVariant) {
          throw new Error(`Size "${size || 'unknown'}" not found in variants_by_size for ${key}.`);
        }
        return {
          key,
          size,
          entry: { ...entry, variant: sizeVariant },
        };
      }
      return { key, entry };
    }
  }
  return null;
}

// --- lib/bridge.js ---
function normalizeIdRevision(entry, fieldName) {
  if (!entry || !entry.id) {
    throw new Error(`Missing ${fieldName}.id in product mapping.`);
  }
  const rev = entry.revision;
  if (rev !== undefined && rev !== null) {
    return { id: String(entry.id), revision: Number(rev) };
  }
  return { id: String(entry.id), revision: null };
}

async function resolveConfigurationWithCatalog(mappingEntry, quantity, countryId, client, productCache) {
  const variantRef = normalizeIdRevision(mappingEntry.variant || { id: mappingEntry.variant_id, revision: mappingEntry.variant_revision }, 'variant');
  const rawAreas = Array.isArray(mappingEntry.print_areas) ? mappingEntry.print_areas : [];
  const needsCatalogLookup =
    mappingEntry.product_id &&
    (variantRef.revision === null ||
      rawAreas.some((area) => area?.print_area?.revision == null || area?.technique?.revision == null));

  let productDetail = null;
  if (needsCatalogLookup) {
    if (!productCache.has(mappingEntry.product_id)) {
      productCache.set(
        mappingEntry.product_id,
        await client.getCatalogProduct(mappingEntry.product_id, countryId),
      );
    }
    productDetail = productCache.get(mappingEntry.product_id);
  }

  let variantRevision = variantRef.revision;
  if (variantRevision === null && productDetail) {
    const foundVariant = (productDetail.variants || []).find((v) => String(v.id) === variantRef.id);
    if (!foundVariant) {
      throw new Error(`Variant ${variantRef.id} not found in Printlet product ${mappingEntry.product_id}.`);
    }
    if (!foundVariant.available) {
      throw new Error(`Variant ${variantRef.id} is currently unavailable on Printlet.`);
    }
    variantRevision = foundVariant.revision;
  }

  if (!Number.isInteger(variantRevision) || variantRevision < 1) {
    throw new Error(`Variant ${variantRef.id} is missing a valid catalog revision.`);
  }

  const printAreas = rawAreas.map((area) => {
    const areaRef = normalizeIdRevision(area.print_area, 'print_area');
    const techRef = normalizeIdRevision(area.technique, 'technique');
    const artworkRef = normalizeIdRevision(area.artwork, 'artwork');

    let areaRevision = areaRef.revision;
    let techRevision = techRef.revision;
    if ((areaRevision === null || techRevision === null) && productDetail) {
      const foundArea = (productDetail.print_areas || []).find((a) => String(a.id) === areaRef.id || a.key === areaRef.id);
      if (!foundArea) {
        throw new Error(`Print area ${areaRef.id} not found on Printlet product ${mappingEntry.product_id}.`);
      }
      if (areaRevision === null) areaRevision = foundArea.revision;
      if (techRevision === null) {
        const foundTech = (foundArea.techniques || []).find((t) => String(t.id) === techRef.id);
        if (!foundTech) {
          throw new Error(`Technique ${techRef.id} not found on print area ${foundArea.id}.`);
        }
        techRevision = foundTech.revision;
      }
    }

    if (!Number.isInteger(areaRevision) || areaRevision < 1) {
      throw new Error(`Print area ${areaRef.id} is missing a valid catalog revision.`);
    }
    if (!Number.isInteger(techRevision) || techRevision < 1) {
      throw new Error(`Technique ${techRef.id} is missing a valid catalog revision.`);
    }
    if (!Number.isInteger(artworkRef.revision) || artworkRef.revision < 1) {
      throw new Error(`Artwork ${artworkRef.id} is missing a valid catalog revision.`);
    }
    if (!area.placement_preset) {
      throw new Error(`Print area ${areaRef.id} is missing placement_preset.`);
    }

    return {
      print_area: { id: areaRef.id, revision: areaRevision },
      technique: { id: techRef.id, revision: techRevision },
      placement_preset: String(area.placement_preset),
      artwork: { id: artworkRef.id, revision: artworkRef.revision },
    };
  });

  const configuration = {
    variant: { id: variantRef.id, revision: variantRevision },
    quantity: Math.max(1, Number.parseInt(String(quantity || 1), 10) || 1),
  };
  if (mappingEntry.phone_model) {
    configuration.phone_model = String(mappingEntry.phone_model);
  }
  if (printAreas.length > 0) {
    configuration.print_areas = printAreas;
  }

  return configuration;
}

async function forwardEasyOrdersOrderToPrintlet(
  webhookPayload,
  { config = getConfig(), fetchImpl = fetch, productMapOverride = undefined } = {},
) {
  const incomingOrderId = webhookPayload?.id;
  if (!incomingOrderId) {
    return { ok: false, status: 400, reason: 'missing_order_id', message: 'EasyOrders payload is missing id.' };
  }

  if (!config.forwardEnabled) {
    return {
      ok: true,
      skipped: true,
      reason: 'forwarding_disabled',
      easyOrdersOrderId: String(incomingOrderId),
    };
  }

  if (!config.printletApiKey) {
    return {
      ok: false,
      status: 500,
      reason: 'missing_printlet_api_key',
      easyOrdersOrderId: String(incomingOrderId),
    };
  }

  // Enrich payload from EasyOrders REST API if configured and cart_items look incomplete.
  let order = webhookPayload;
  if (config.easyOrdersApiKey && (!Array.isArray(order.cart_items) || order.cart_items.length === 0)) {
    const fetched = await fetchEasyOrdersOrder({
      orderId: incomingOrderId,
      apiBaseUrl: config.easyOrdersApiBaseUrl,
      apiKey: config.easyOrdersApiKey,
      timeoutMs: config.fetchTimeoutMs,
      fetchImpl,
    });
    if (fetched) order = fetched;
  }

  const cartItems = Array.isArray(order.cart_items) ? order.cart_items : [];
  if (cartItems.length === 0) {
    return {
      ok: false,
      status: 422,
      reason: 'empty_cart_items',
      easyOrdersOrderId: String(incomingOrderId),
      message: 'EasyOrders order contains no cart_items.',
    };
  }

  const productMap = productMapOverride !== undefined ? productMapOverride : loadProductMap(config);
  if (!productMap) {
    return {
      ok: false,
      status: 422,
      reason: 'missing_product_map',
      easyOrdersOrderId: String(incomingOrderId),
      message: 'Configure PRODUCT_MAP_JSON or config/product-map.json before live forwarding.',
    };
  }

  const unmapped = [];
  const mappedItems = [];
  for (let i = 0; i < cartItems.length; i += 1) {
    const item = cartItems[i];
    const resolved = resolveItemMapping(item, productMap);
    if (!resolved) {
      unmapped.push({
        line_index: i,
        product_id: item?.product_id || item?.product?.id || null,
        variant_id: item?.variant_id || item?.variant?.id || null,
        sku: item?.variant?.sku || item?.product?.sku || item?.sku || null,
      });
      continue;
    }
    mappedItems.push({ item, resolved, lineIndex: i });
  }

  if (unmapped.length > 0) {
    return {
      ok: false,
      status: 422,
      reason: 'unmapped_products',
      easyOrdersOrderId: String(incomingOrderId),
      unmapped,
      message: 'One or more EasyOrders items are not mapped to Printlet catalog IDs.',
    };
  }

  const client = createPrintletClient({
    apiBaseUrl: config.printletApiBaseUrl,
    apiKey: config.printletApiKey,
    timeoutMs: config.fetchTimeoutMs,
    fetchImpl,
  });

  // 1) Discover market (operationId: listCatalogCountries)
  let countryId = config.printletCountryId;
  let currency = config.printletCurrency;
  let countryCode = config.printletCountryCode;
  if (!countryId) {
    const countriesRes = await client.listCatalogCountries();
    const countries = countriesRes?.data || [];
    const egypt =
      countries.find((c) => String(c.code || '').toUpperCase() === countryCode) ||
      countries[0];
    if (!egypt) {
      return {
        ok: false,
        status: 502,
        reason: 'no_printlet_market',
        easyOrdersOrderId: String(incomingOrderId),
      };
    }
    countryId = egypt.id;
    currency = egypt.currency || currency;
    countryCode = egypt.code || countryCode;
  }

  // 2) Discover shipping method & match governorate -> city_id (cached per warm instance)
  if (!globalThis.__printletShippingCache) globalThis.__printletShippingCache = new Map();
  let shippingRes = globalThis.__printletShippingCache.get(countryId);
  if (!shippingRes) {
    shippingRes = await client.listCatalogShippingMethods(countryId);
    if (shippingRes?.data?.length) globalThis.__printletShippingCache.set(countryId, shippingRes);
  }
  const methods = shippingRes?.data || [];
  const shippingMethod =
    (config.printletShippingMethodId &&
      methods.find((m) => String(m.id) === config.printletShippingMethodId)) ||
    methods[0];
  if (!shippingMethod) {
    return {
      ok: false,
      status: 502,
      reason: 'no_shipping_method',
      easyOrdersOrderId: String(incomingOrderId),
    };
  }

  const matchedCity = resolvePrintletCityId(order.government, shippingMethod);
  if (!matchedCity) {
    return {
      ok: false,
      status: 422,
      reason: 'unmatched_city',
      easyOrdersOrderId: String(incomingOrderId),
      government: order.government || null,
      message: `Could not map governorate "${order.government || ''}" to a Printlet city_id.`,
    };
  }

  // 3) Resolve Printlet configurations (uses getCatalogProduct when revision omitted)
  const productCache = new Map();
  const quoteItems = [];
  for (const { item, resolved, lineIndex } of mappedItems) {
    const configuration = await resolveConfigurationWithCatalog(
      resolved.entry,
      item.quantity,
      countryId,
      client,
      productCache,
    );
    quoteItems.push({
      merchant_line_id: String(item.id || `${incomingOrderId}-line-${lineIndex}`),
      configuration,
    });
  }

  // 4) Build CreateQuoteRequest (operationId: createQuote)
  const recipientName = String(order.full_name || '').trim();
  const recipientPhone = String(order.phone || '').trim();
  const addressLine1 = String(order.address || order.government || '').trim();
  if (!recipientName || !recipientPhone || !addressLine1) {
    return {
      ok: false,
      status: 422,
      reason: 'incomplete_recipient',
      easyOrdersOrderId: String(incomingOrderId),
      message: 'Recipient name, phone, and address are required.',
    };
  }

  const quoteBody = {
    merchant_quote_id: String(incomingOrderId),
    market: { country_id: countryId, currency },
    items: quoteItems,
    shipping: {
      method_id: shippingMethod.id,
      allow_open_package: config.printletAllowOpenPackage,
      recipient: {
        name: recipientName,
        phone: recipientPhone,
        email: order.email || null,
        address_line_1: addressLine1,
        city_id: matchedCity.id,
        area: order.area || null,
        country: countryCode,
      },
    },
  };

  // Deterministic Idempotency-Key prevents duplicate orders on webhook retries.
  const quoteIdempotencyKey = buildIdempotencyKey('quote', incomingOrderId);
  const orderIdempotencyKey = buildIdempotencyKey('order', incomingOrderId);
  const paymentMethod = normalizePaymentMethod(order.payment_method);
  const collectionAmount =
    paymentMethod === 'cod'
      ? formatMoneyString(order.total_cost ?? order.cost ?? 0)
      : null;

  if (config.dryRun) {
    return {
      ok: true,
      dryRun: true,
      environment: config.printletEnvironment,
      easyOrdersOrderId: String(incomingOrderId),
      quoteIdempotencyKey,
      orderIdempotencyKey,
      matchedCity,
      quoteBody,
      payment: {
        method: paymentMethod,
        currency,
        collection_amount: collectionAmount,
        includes_merchant_shipping: paymentMethod === 'cod' ? true : null,
      },
    };
  }

  const quote = await client.createQuote(quoteBody, quoteIdempotencyKey);
  if (!quote?.id) {
    return {
      ok: false,
      status: 502,
      reason: 'invalid_quote_response',
      easyOrdersOrderId: String(incomingOrderId),
    };
  }

  // 5) Build CreateOrderRequest (operationId: createOrder)
  const orderBody = {
    merchant_order_id: String(incomingOrderId),
    merchant_order_number: order.short_id ? String(order.short_id) : String(incomingOrderId),
    quote_id: quote.id,
    end_customer_payment: {
      method: paymentMethod,
      currency,
      collection_amount: collectionAmount,
      includes_merchant_shipping: paymentMethod === 'cod' ? true : null,
    },
    notes: order.notes ? String(order.notes).slice(0, 1000) : null,
    metadata: {
      source: 'easyorders',
      easyorders_order_id: String(incomingOrderId),
      easyorders_status: order.status || null,
      easyorders_store_id: order.store_id || null,
    },
  };

  let printletOrder = await client.createOrder(orderBody, orderIdempotencyKey);

  // Auto-verify COD orders so Printlet skips On Hold and triggers Wallet auto-fulfillment immediately.
  if (printletOrder?.id && printletOrder?.status === 'pending_verification') {
    try {
      const verifyKey = buildIdempotencyKey('codverify', incomingOrderId);
      printletOrder = await client.setCodVerification(
        printletOrder.id,
        { status: 'verified', reference: `easyorders-${order.short_id || incomingOrderId}` },
        verifyKey,
      );
    } catch (verifyErr) {
      console.warn('[printlet-bridge] auto cod-verification warning:', redactSecrets(verifyErr?.message || ''));
    }
  }

  return {
    ok: true,
    environment: printletOrder?.environment || config.printletEnvironment,
    easyOrdersOrderId: String(incomingOrderId),
    quoteId: quote.id,
    printletOrderId: printletOrder?.id || null,
    printletStatus: printletOrder?.status || null,
    printletPaymentStatus: printletOrder?.payment_status || null,
    printletTotal: printletOrder?.printlet_total || null,
    dashboardPaymentUrl: printletOrder?.dashboard_payment_url || null,
    message: redactSecrets('Order forwarded to Printlet.'),
  };
}

// --- api/webhook.js ---
// In-memory diagnostics for the current warm serverless instance (never stores secrets).
const state = {
  lastReceivedAt: null,
  lastSecretCheck: 'بانتظار طلب',
  lastOrderId: null,
  lastResult: null,
};

function renderStatusHtml(summary) {
  const esc = (v) =>
    String(v ?? '—')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const okBadge = (ok, yes = 'مضبوط ✓', no = 'غير مضبوط ✗') =>
    `<strong style="color:${ok ? '#16a34a' : '#dc2626'}">${ok ? yes : no}</strong>`;

  const lastResultText = state.lastResult
    ? esc(redactSecrets(JSON.stringify(state.lastResult)))
    : 'لم تتم معالجة طلب بعد';

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>حالة ربط EasyOrders و Printlet</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #0f172a; color: #f1f5f9; padding: 24px; line-height: 1.8; }
    .card { max-width: 720px; margin: 0 auto; background: #1e293b; border-radius: 12px; padding: 24px; border: 1px solid #334155; }
    h2 { margin-top: 0; font-size: 20px; }
    code { background: #0f172a; padding: 2px 6px; border-radius: 4px; direction: ltr; display: inline-block; }
    pre { background: #0f172a; padding: 12px; border-radius: 8px; overflow-x: auto; direction: ltr; text-align: left; font-size: 12px; }
  </style>
</head>
<body>
  <div class="card">
    <h2>لوحة متابعة الربط (EasyOrders → Vercel → Printlet)</h2>
    <p>1. وجود متغير <code>EASYORDERS_WEBHOOK_SECRET</code>: ${okBadge(summary.easyOrdersWebhookSecretSet)}</p>
    <p>2. وجود متغير <code>PRINTLET_API_KEY</code>: ${okBadge(summary.printletApiKeySet)} (${esc(summary.printletEnvironment)})</p>
    <p>3. وجود متغير <code>PRINTLET_WEBHOOK_SECRET</code>: ${okBadge(summary.printletWebhookSecretSet)}</p>
    <p>4. خريطة المنتجات (<code>product-map</code>): ${okBadge(summary.productMapLoaded, `مضبوطة (${summary.productMapEntries} عنصر) ✓`, 'غير مضافة بعد ✗')}${summary.productMapError ? ` — ${esc(summary.productMapError)}` : ''}</p>
    <p>5. وضع التشغيل: <strong>${summary.dryRun ? 'DRY RUN (بدون إنشاء طلب)' : summary.forwardEnabled ? 'إرسال مباشر ✓' : 'متوقف مؤقتاً'}</strong></p>
    <p>6. آخر وصول لطلب من EasyOrders: <strong>${esc(state.lastReceivedAt || 'لم يصل أي طلب POST حتى الآن')}</strong></p>
    <p>7. التحقق من Secret آخر طلب: <strong>${esc(state.lastSecretCheck)}</strong></p>
    <p>8. رقم آخر طلب مستلم: <code>${esc(state.lastOrderId || '—')}</code></p>
    <p>9. نتيجة آخر إرسال إلى Printlet:</p>
    <pre>${lastResultText}</pre>
  </div>
</body>
</html>`;
}

export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  const config = getConfig();

  if (req.method === 'GET') {
    const summary = safeStatusSummary(config);
    const accept = String(req.headers.accept || '');
    if (accept.includes('application/json') || req.query?.format === 'json') {
      return res.status(200).json({ ...summary, state });
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(renderStatusHtml(summary));
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const receivedSecret = req.headers.secret || req.headers['x-easyorders-secret'] || '';
  const auth = verifyEasyOrdersSecret(receivedSecret, config.easyOrdersWebhookSecret);
  state.lastReceivedAt = new Date().toISOString();
  state.lastSecretCheck = auth.valid ? 'صحيح ✓' : `مرفوض (${auth.reason})`;

  if (!auth.valid) {
    return res.status(401).json({ ok: false, error: auth.reason });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: 'invalid_json' });
    }
  }

  const normalizedOrder =
    body?.id ? body : (body?.order?.id ? body.order : (body?.data?.id ? body.data : body));

  state.lastOrderId = normalizedOrder?.id ? String(normalizedOrder.id) : null;

  try {
    const result = await forwardEasyOrdersOrderToPrintlet(normalizedOrder, { config });
    state.lastResult = result;
    const httpStatus = result.ok ? 200 : (result.status || 500);
    return res.status(httpStatus).json(result);
  } catch (err) {
    const safeError = {
      ok: false,
      error: err?.code || err?.name || 'forward_failed',
      message: redactSecrets(err?.message || 'Unexpected error forwarding order.'),
      requestId: err?.requestId || null,
      retryable: Boolean(err?.retryable),
    };
    state.lastResult = safeError;
    console.error('[printlet-bridge] forward failed:', JSON.stringify(safeError));
    const httpStatus = err?.status && err.status >= 400 && err.status < 600 ? err.status : 502;
    return res.status(httpStatus).json(safeError);
  }
}
