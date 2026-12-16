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

const BOOTSTRAPPED_ADMIN_EMAIL = 'dgookt@gmail.com';

async function verifyAdminIdToken(idToken: string): Promise<{uid: string; email: string} | null> {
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
      return {uid: user.localId, email: user.email};
    }

    // Check /admins/{uid} in Firestore using the caller's verified ID token
    const dbId = firebaseConfig.firestoreDatabaseId || '(default)';
    const adminDocUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseConfig.projectId
    )}/databases/${encodeURIComponent(dbId)}/documents/admins/${encodeURIComponent(user.localId)}`;

    const adminRes = await fetch(adminDocUrl, {
      headers: {Authorization: `Bearer ${idToken}`},
    });
    if (!adminRes.ok) return null;
    return {uid: user.localId, email: user.email};
  } catch {
    return null;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '7mb'}));

  app.use('/uploads', express.static(uploadsDir, {maxAge: '7d'}));
  app.use('/uploads', (_req, res) => {
    res.status(404).end();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ok: true});
  });

  app.post('/api/uploads', async (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const admin = await verifyAdminIdToken(token);
    if (!admin) {
      res.status(403).json({error: 'Only verified administrators can upload product and service photos.'});
      return;
    }

    const {dataUrl} = (req.body || {}) as {dataUrl?: string};
    if (typeof dataUrl !== 'string') {
      res.status(400).json({error: 'Missing image payload.'});
      return;
    }

    const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({error: 'Only JPEG, PNG, and WebP images are supported.'});
      return;
    }

    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.byteLength === 0 || buffer.byteLength > 5 * 1024 * 1024) {
      res.status(400).json({error: 'Image size must be under 5 MB.'});
      return;
    }

    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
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
