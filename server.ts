import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import dotenv from 'dotenv';
import express from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const firebaseConfigPath = path.resolve(__dirname, 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf-8')) as {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId: string;
};

const uploadsDir = path.resolve(__dirname, 'uploads');
fs.mkdirSync(uploadsDir, {recursive: true});

const dataDir = path.resolve(__dirname, 'data');
fs.mkdirSync(dataDir, {recursive: true});
const storeFilePath = path.resolve(dataDir, 'store.json');

const BOOTSTRAPPED_ADMIN_EMAIL = 'dgookt@gmail.com';
const DEFAULT_ADMIN_USERNAME = 'Paul';
const DEFAULT_PASSWORD_SALT = 'sweds_admin_salt_v1_2026';
const DEFAULT_PASSWORD_HASH =
  'c9a06706c0de63f46660bbb6ef6b25c2d1a3bf10709821ee82a01bfc62a925562e7fcc723d739563e92bb0b93890f76709a079d7cd91f5aecad81607d98daa83';

const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const VALID_DIVISIONS = ['Home Furniture', 'Office Furniture'] as const;
const VALID_CATEGORIES = [
  'Bed',
  'Dining',
  'Living Rooms',
  "Outdoor Furniture's",
  'Decorations',
  'Desks',
  'Chairs',
  'Conference Tables',
  'Workstation',
  'Cabinets',
  'Reception Chairs',
  'Reception Tables',
] as const;
const VALID_INQUIRY_STATUSES = [
  'New',
  'Quoted',
  'In Production',
  'Completed',
] as const;
const VALID_PROJECT_TYPES = [
  'Residential Home',
  'Corporate Office',
  'Hospitality / Mixed',
] as const;

interface StoredProduct {
  id: string;
  sku: string;
  name: string;
  division: string;
  category: string;
  guidePrice: number;
  dimensions: string;
  leadTime: string;
  materials: string;
  description: string;
  finishes: string[];
  image: string;
  elevationType: string;
  availabilityTag?: string;
}

interface StoredService {
  id: string;
  title: string;
  category: string;
  summary: string;
  deliverables: string;
  turnaround: string;
  priceNote: string;
  imageUrl: string;
}

interface StoredInquiry {
  id: string;
  referenceId: string;
  fullName: string;
  email: string;
  phone: string;
  projectType: string;
  location: string;
  message: string;
  itemsSummary: string[];
  estimatedTotal: number;
  status: 'New' | 'Quoted' | 'In Production' | 'Completed';
  createdAtText: string;
}

interface ServerStore {
  products: StoredProduct[];
  deletedProductIds: string[];
  services: StoredService[];
  deletedServiceIds: string[];
  inquiries: StoredInquiry[];
}

function readStore(): ServerStore {
  try {
    if (!fs.existsSync(storeFilePath)) {
      return {
        products: [],
        deletedProductIds: [],
        services: [],
        deletedServiceIds: [],
        inquiries: [],
      };
    }
    const raw = JSON.parse(fs.readFileSync(storeFilePath, 'utf-8')) as Partial<ServerStore>;
    return {
      products: Array.isArray(raw.products) ? raw.products : [],
      deletedProductIds: Array.isArray(raw.deletedProductIds) ? raw.deletedProductIds : [],
      services: Array.isArray(raw.services) ? raw.services : [],
      deletedServiceIds: Array.isArray(raw.deletedServiceIds) ? raw.deletedServiceIds : [],
      inquiries: Array.isArray(raw.inquiries) ? raw.inquiries : [],
    };
  } catch {
    return {
      products: [],
      deletedProductIds: [],
      services: [],
      deletedServiceIds: [],
      inquiries: [],
    };
  }
}

function writeStore(store: ServerStore): void {
  fs.writeFileSync(storeFilePath, JSON.stringify(store, null, 2), 'utf-8');
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function verifyAdminCredentials(username: string, password: string): boolean {
  if (
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    username.length === 0 ||
    username.length > 128 ||
    password.length === 0 ||
    password.length > 128
  ) {
    return false;
  }

  const expectedUsername = (
    process.env.ADMIN_USERNAME || DEFAULT_ADMIN_USERNAME
  ).trim();
  const userMatch = crypto.timingSafeEqual(
    sha256Buffer(username.trim()),
    sha256Buffer(expectedUsername)
  );

  const envPassword = process.env.ADMIN_PASSWORD?.trim();
  let passwordMatch = false;
  if (envPassword) {
    const dynamicSalt = crypto.createHash('sha256').update(SESSION_SECRET).digest('hex').slice(0, 24);
    const candidate = crypto.scryptSync(password, dynamicSalt, 64);
    const expected = crypto.scryptSync(envPassword, dynamicSalt, 64);
    passwordMatch = crypto.timingSafeEqual(candidate, expected);
  } else {
    const candidate = crypto.scryptSync(password, DEFAULT_PASSWORD_SALT, 64);
    const expected = Buffer.from(DEFAULT_PASSWORD_HASH, 'hex');
    passwordMatch =
      candidate.length === expected.length &&
      crypto.timingSafeEqual(candidate, expected);
  }

  return userMatch && passwordMatch;
}

function issueLocalAdminToken(username: string): string {
  const payload = {
    sub: username,
    role: 'admin',
    exp: Date.now() + 12 * 60 * 60 * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url'
  );
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

function verifyLocalAdminToken(
  token: string
): {uid: string; email: string; method: 'local'} | null {
  if (!token || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, sig] = parts;
  if (!encodedPayload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as {sub?: string; role?: string; exp?: number};
    if (
      decoded.role !== 'admin' ||
      typeof decoded.sub !== 'string' ||
      typeof decoded.exp !== 'number' ||
      decoded.exp < Date.now()
    ) {
      return null;
    }
    return {uid: `local:${decoded.sub}`, email: decoded.sub, method: 'local'};
  } catch {
    return null;
  }
}

async function verifyFirebaseAdminIdToken(
  idToken: string
): Promise<{uid: string; email: string; method: 'firebase'} | null> {
  if (!idToken || !firebaseConfig.apiKey) return null;
  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
      {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({idToken}),
      }
    );
    if (!lookupRes.ok) return null;
    const data = (await lookupRes.json()) as {
      users?: Array<{localId?: string; email?: string; emailVerified?: boolean}>;
    };
    const user = data.users?.[0];
    if (!user?.localId || !user?.email || !user.emailVerified) {
      return null;
    }

    if (user.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) {
      return {uid: user.localId, email: user.email, method: 'firebase'};
    }

    const dbId = firebaseConfig.firestoreDatabaseId || '(default)';
    const adminDocUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseConfig.projectId
    )}/databases/${encodeURIComponent(dbId)}/documents/admins/${encodeURIComponent(user.localId)}`;

    const adminRes = await fetch(adminDocUrl, {
      headers: {Authorization: `Bearer ${idToken}`},
    });
    if (!adminRes.ok) return null;
    return {uid: user.localId, email: user.email, method: 'firebase'};
  } catch {
    return null;
  }
}

async function verifyAdminRequest(
  req: express.Request
): Promise<{uid: string; email: string; method: 'local' | 'firebase'} | null> {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';
  if (!token) return null;

  const localAdmin = verifyLocalAdminToken(token);
  if (localAdmin) return localAdmin;

  return verifyFirebaseAdminIdToken(token);
}

function validateSafeImageUrl(url: unknown): string | null {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim().slice(0, 500);
  if (!trimmed) return null;
  if (
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return trimmed;
  }
  return null;
}

function validateProductBody(
  body: unknown,
  existingId?: string
): StoredProduct | null {
  if (!body || typeof body !== 'object') return null;
  const raw = body as Record<string, unknown>;

  const sku = typeof raw.sku === 'string' ? raw.sku.trim().slice(0, 40) : '';
  const name = typeof raw.name === 'string' ? raw.name.trim().slice(0, 120) : '';
  const division =
    typeof raw.division === 'string' &&
    (VALID_DIVISIONS as readonly string[]).includes(raw.division)
      ? raw.division
      : '';
  const category =
    typeof raw.category === 'string' &&
    (VALID_CATEGORIES as readonly string[]).includes(raw.category)
      ? raw.category
      : '';
  const dimensions =
    typeof raw.dimensions === 'string' ? raw.dimensions.trim().slice(0, 80) : '';
  const leadTime =
    typeof raw.leadTime === 'string' ? raw.leadTime.trim().slice(0, 50) : '';
  const materials =
    typeof raw.materials === 'string' ? raw.materials.trim().slice(0, 300) : '';
  const description =
    typeof raw.description === 'string'
      ? raw.description.trim().slice(0, 1200)
      : '';
  const elevationType =
    typeof raw.elevationType === 'string'
      ? raw.elevationType.trim().slice(0, 40)
      : 'desk';
  const image = validateSafeImageUrl(raw.imageUrl ?? raw.image);
  const guidePrice =
    raw.guidePrice === undefined || raw.guidePrice === null || raw.guidePrice === ''
      ? 0
      : Number(raw.guidePrice);
  const finishes = Array.isArray(raw.finishes)
    ? raw.finishes
        .filter((f): f is string => typeof f === 'string' && f.trim().length > 0)
        .map((f) => f.trim().slice(0, 40))
        .slice(0, 6)
    : [];

  if (
    sku.length < 2 ||
    name.length < 2 ||
    !division ||
    !category ||
    dimensions.length < 2 ||
    leadTime.length < 2 ||
    materials.length < 2 ||
    description.length < 2 ||
    !image ||
    !Number.isFinite(guidePrice) ||
    guidePrice < 0 ||
    guidePrice > 1000000 ||
    finishes.length === 0
  ) {
    return null;
  }

  const safeId =
    existingId ||
    (typeof raw.id === 'string' && /^[a-zA-Z0-9_-]{2,80}$/.test(raw.id)
      ? raw.id
      : `prod-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  const availabilityTag =
    typeof raw.availabilityTag === 'string' && raw.availabilityTag.trim()
      ? raw.availabilityTag.trim().slice(0, 40)
      : undefined;

  return {
    id: safeId,
    sku,
    name,
    division,
    category,
    guidePrice,
    dimensions,
    leadTime,
    materials,
    description,
    finishes,
    image,
    elevationType,
    availabilityTag,
  };
}

function validateServiceBody(
  body: unknown,
  existingId?: string
): StoredService | null {
  if (!body || typeof body !== 'object') return null;
  const raw = body as Record<string, unknown>;

  const title =
    typeof raw.title === 'string' ? raw.title.trim().slice(0, 120) : '';
  const category =
    typeof raw.category === 'string' ? raw.category.trim().slice(0, 60) : '';
  const summary =
    typeof raw.summary === 'string' ? raw.summary.trim().slice(0, 1000) : '';
  const deliverables =
    typeof raw.deliverables === 'string'
      ? raw.deliverables.trim().slice(0, 400)
      : '';
  const turnaround =
    typeof raw.turnaround === 'string' ? raw.turnaround.trim().slice(0, 60) : '';
  const priceNote =
    typeof raw.priceNote === 'string' && raw.priceNote.trim()
      ? raw.priceNote.trim().slice(0, 80)
      : 'Quotation upon inquiry';
  const imageUrl = validateSafeImageUrl(raw.imageUrl);

  if (
    title.length < 2 ||
    category.length < 2 ||
    summary.length < 2 ||
    deliverables.length < 2 ||
    turnaround.length < 2 ||
    priceNote.length < 1 ||
    !imageUrl
  ) {
    return null;
  }

  const safeId =
    existingId ||
    (typeof raw.id === 'string' && /^[a-zA-Z0-9_-]{2,80}$/.test(raw.id)
      ? raw.id
      : `svc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  return {
    id: safeId,
    title,
    category,
    summary,
    deliverables,
    turnaround,
    priceNote,
    imageUrl,
  };
}

const loginAttempts = new Map<string, {count: number; resetAt: number}>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt < now) return false;
  return entry.count >= 15;
}

function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt < now) {
    loginAttempts.set(ip, {count: 1, resetAt: now + 15 * 60 * 1000});
  } else {
    entry.count += 1;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({limit: '7mb'}));

  app.use('/uploads', express.static(uploadsDir, {maxAge: '7d'}));
  app.use('/uploads', (_req, res) => {
    res.status(404).end();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ok: true});
  });

  // Admin Username + Password Sign-In
  app.post('/api/admin/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'Too many sign-in attempts. Please wait 15 minutes and try again.',
      });
      return;
    }

    const {username, password} = (req.body || {}) as {
      username?: unknown;
      password?: unknown;
    };

    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      !verifyAdminCredentials(username, password)
    ) {
      recordFailedLogin(clientIp);
      res.status(401).json({
        error: 'Invalid administrator username or password.',
      });
      return;
    }

    loginAttempts.delete(clientIp);
    const expectedUsername = (
      process.env.ADMIN_USERNAME || DEFAULT_ADMIN_USERNAME
    ).trim();
    const token = issueLocalAdminToken(expectedUsername);
    res.json({
      token,
      username: expectedUsername,
      role: 'admin',
    });
  });

  app.get('/api/admin/session', async (req, res) => {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      res.status(401).json({authenticated: false});
      return;
    }
    res.json({
      authenticated: true,
      username: admin.email,
      method: admin.method,
    });
  });

  // Public Storefront Catalog & Services Read (no PII)
  app.get('/api/storefront', (_req, res) => {
    const store = readStore();
    res.json({
      products: store.products,
      deletedProductIds: store.deletedProductIds,
      services: store.services,
      deletedServiceIds: store.deletedServiceIds,
    });
  });

  // Admin-only Product Mutations
  app.post('/api/admin/products', async (req, res) => {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      res.status(403).json({error: 'Administrator authentication is required.'});
      return;
    }
    const validated = validateProductBody(req.body);
    if (!validated) {
      res.status(400).json({error: 'Invalid product details or category.'});
      return;
    }
    const store = readStore();
    store.products = [
      validated,
      ...store.products.filter((p) => p.id !== validated.id),
    ];
    store.deletedProductIds = store.deletedProductIds.filter(
      (id) => id !== validated.id
    );
    writeStore(store);
    res.status(201).json({product: validated});
  });

  app.put('/api/admin/products/:id', async (req, res) => {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      res.status(403).json({error: 'Administrator authentication is required.'});
      return;
    }
    const targetId = req.params.id;
    if (!/^[a-zA-Z0-9_-]{2,80}$/.test(targetId)) {
      res.status(400).json({error: 'Invalid product identifier.'});
      return;
    }
    const validated = validateProductBody(req.body, targetId);
    if (!validated) {
      res.status(400).json({error: 'Invalid product details or category.'});
      return;
    }
    const store = readStore();
    const exists = store.products.some((p) => p.id === targetId);
    store.products = exists
      ? store.products.map((p) => (p.id === targetId ? validated : p))
      : [validated, ...store.products];
    store.deletedProductIds = store.deletedProductIds.filter(
      (id) => id !== targetId
    );
    writeStore(store);
    res.json({product: validated});
  });

  app.delete('/api/admin/products/:id', async (req, res) => {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      res.status(403).json({error: 'Administrator authentication is required.'});
      return;
    }
    const targetId = req.params.id;
    if (!/^[a-zA-Z0-9_-]{2,80}$/.test(targetId)) {
      res.status(400).json({error: 'Invalid product identifier.'});
      return;
    }
    const store = readStore();
    store.products = store.products.filter((p) => p.id !== targetId);
    if (!store.deletedProductIds.includes(targetId)) {
      store.deletedProductIds.push(targetId);
    }
    writeStore(store);
    res.json({ok: true});
  });

  // Admin-only Service Mutations
  app.post('/api/admin/services', async (req, res) => {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      res.status(403).json({error: 'Administrator authentication is required.'});
      return;
    }
    const validated = validateServiceBody(req.body);
    if (!validated) {
      res.status(400).json({error: 'Invalid service details.'});
      return;
    }
    const store = readStore();
    store.services = [
      validated,
      ...store.services.filter((s) => s.id !== validated.id),
    ];
    store.deletedServiceIds = store.deletedServiceIds.filter(
      (id) => id !== validated.id
    );
    writeStore(store);
    res.status(201).json({service: validated});
  });

  app.put('/api/admin/services/:id', async (req, res) => {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      res.status(403).json({error: 'Administrator authentication is required.'});
      return;
    }
    const targetId = req.params.id;
    if (!/^[a-zA-Z0-9_-]{2,80}$/.test(targetId)) {
      res.status(400).json({error: 'Invalid service identifier.'});
      return;
    }
    const validated = validateServiceBody(req.body, targetId);
    if (!validated) {
      res.status(400).json({error: 'Invalid service details.'});
      return;
    }
    const store = readStore();
    const exists = store.services.some((s) => s.id === targetId);
    store.services = exists
      ? store.services.map((s) => (s.id === targetId ? validated : s))
      : [validated, ...store.services];
    store.deletedServiceIds = store.deletedServiceIds.filter(
      (id) => id !== targetId
    );
    writeStore(store);
    res.json({service: validated});
  });

  app.delete('/api/admin/services/:id', async (req, res) => {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      res.status(403).json({error: 'Administrator authentication is required.'});
      return;
    }
    const targetId = req.params.id;
    if (!/^[a-zA-Z0-9_-]{2,80}$/.test(targetId)) {
      res.status(400).json({error: 'Invalid service identifier.'});
      return;
    }
    const store = readStore();
    store.services = store.services.filter((s) => s.id !== targetId);
    if (!store.deletedServiceIds.includes(targetId)) {
      store.deletedServiceIds.push(targetId);
    }
    writeStore(store);
    res.json({ok: true});
  });

  // Admin-only Starter Seed
  app.post('/api/admin/seed', async (req, res) => {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      res.status(403).json({error: 'Administrator authentication is required.'});
      return;
    }
    const {products, services} = (req.body || {}) as {
      products?: unknown[];
      services?: unknown[];
    };
    const store = readStore();
    const existingProdIds = new Set(store.products.map((p) => p.id));
    const existingSvcIds = new Set(store.services.map((s) => s.id));

    if (Array.isArray(products)) {
      for (const item of products.slice(0, 30)) {
        const valid = validateProductBody(item);
        if (valid && !existingProdIds.has(valid.id)) {
          store.products.push(valid);
          existingProdIds.add(valid.id);
        }
      }
      store.deletedProductIds = [];
    }
    if (Array.isArray(services)) {
      for (const svc of services.slice(0, 20)) {
        const valid = validateServiceBody(svc);
        if (valid && !existingSvcIds.has(valid.id)) {
          store.services.push(valid);
          existingSvcIds.add(valid.id);
        }
      }
      store.deletedServiceIds = [];
    }
    writeStore(store);
    res.json({ok: true});
  });

  // Public Inquiry Creation (no PII returned)
  app.post('/api/inquiries', (req, res) => {
    const raw = (req.body || {}) as Record<string, unknown>;
    const referenceId =
      typeof raw.referenceId === 'string' &&
      /^[a-zA-Z0-9_-]{2,32}$/.test(raw.referenceId)
        ? raw.referenceId
        : `SWE-${Date.now()}`;
    const fullName =
      typeof raw.fullName === 'string' ? raw.fullName.trim().slice(0, 120) : '';
    const email =
      typeof raw.email === 'string' ? raw.email.trim().slice(0, 160) : '';
    const phone =
      typeof raw.phone === 'string' ? raw.phone.trim().slice(0, 40) : '';
    const projectType =
      typeof raw.projectType === 'string' &&
      (VALID_PROJECT_TYPES as readonly string[]).includes(raw.projectType)
        ? raw.projectType
        : 'Residential Home';
    const location =
      typeof raw.location === 'string' ? raw.location.trim().slice(0, 200) : '';
    const message =
      typeof raw.message === 'string' ? raw.message.trim().slice(0, 2000) : '';
    const itemsSummary = Array.isArray(raw.itemsSummary)
      ? raw.itemsSummary
          .filter((i): i is string => typeof i === 'string' && i.trim().length > 0)
          .map((i) => i.trim().slice(0, 240))
          .slice(0, 30)
      : [];
    const estimatedTotal = Math.max(
      0,
      Math.min(10000000, Number(raw.estimatedTotal) || 0)
    );

    if (fullName.length < 2 || email.length < 3 || phone.length < 4) {
      res.status(400).json({error: 'Invalid customer inquiry fields.'});
      return;
    }

    const record: StoredInquiry = {
      id: referenceId,
      referenceId,
      fullName,
      email,
      phone,
      projectType,
      location,
      message,
      itemsSummary:
        itemsSummary.length > 0
          ? itemsSummary
          : ['General Catalog & Custom Timber Consultation'],
      estimatedTotal,
      status: 'New',
      createdAtText: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
    };

    const store = readStore();
    store.inquiries = [
      record,
      ...store.inquiries.filter((i) => i.id !== record.id),
    ].slice(0, 200);
    writeStore(store);
    res.status(201).json({ok: true, referenceId: record.referenceId});
  });

  // Admin-only Inquiries Read / Update / Delete
  app.get('/api/admin/inquiries', async (req, res) => {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      res.status(403).json({error: 'Administrator authentication is required.'});
      return;
    }
    const store = readStore();
    res.json({inquiries: store.inquiries});
  });

  app.patch('/api/admin/inquiries/:id', async (req, res) => {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      res.status(403).json({error: 'Administrator authentication is required.'});
      return;
    }
    const targetId = req.params.id;
    const {status} = (req.body || {}) as {status?: unknown};
    if (
      typeof status !== 'string' ||
      !(VALID_INQUIRY_STATUSES as readonly string[]).includes(status)
    ) {
      res.status(400).json({error: 'Invalid inquiry status.'});
      return;
    }
    const store = readStore();
    store.inquiries = store.inquiries.map((inq) =>
      inq.id === targetId
        ? {...inq, status: status as StoredInquiry['status']}
        : inq
    );
    writeStore(store);
    res.json({ok: true});
  });

  app.delete('/api/admin/inquiries/:id', async (req, res) => {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      res.status(403).json({error: 'Administrator authentication is required.'});
      return;
    }
    const targetId = req.params.id;
    const store = readStore();
    store.inquiries = store.inquiries.filter((inq) => inq.id !== targetId);
    writeStore(store);
    res.json({ok: true});
  });

  // Admin-only Photo Upload
  app.post('/api/uploads', async (req, res) => {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      res.status(403).json({
        error:
          'Only verified administrators can upload product and service photos.',
      });
      return;
    }

    const {dataUrl} = (req.body || {}) as {dataUrl?: string};
    if (typeof dataUrl !== 'string') {
      res.status(400).json({error: 'Missing image payload.'});
      return;
    }

    const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(
      dataUrl
    );
    if (!match) {
      res.status(400).json({
        error: 'Only JPEG, PNG, and WebP images are supported.',
      });
      return;
    }

    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.byteLength === 0 || buffer.byteLength > 5 * 1024 * 1024) {
      res.status(400).json({error: 'Image size must be under 5 MB.'});
      return;
    }

    const ext =
      mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const filename = `${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(uploadsDir, filename);
    fs.writeFileSync(targetPath, buffer);

    res.json({url: `/uploads/${filename}`});
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({error: 'API route not found.'});
  });

  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (err instanceof SyntaxError && 'status' in err && err.status === 400) {
        res.status(400).json({error: 'Invalid JSON request payload.'});
        return;
      }
      next(err);
    }
  );

  if (process.env.NODE_ENV !== 'production') {
    const {createServer} = await import('vite');
    const vite = await createServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`SWEDS WOOD ENTERPRISE server listening on port ${port}`);
  });
}

startServer();
