import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Request, Response, NextFunction } from 'express';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const ADMIN_AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');
const FIREBASE_CONFIG_FILE = path.resolve(process.cwd(), 'firebase-applet-config.json');

const AUTHORIZED_ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || 'co2024.varun.lund@ves.ac.in'
).toLowerCase();

// Ephemeral fallback secret per server boot if ADMIN_SESSION_SECRET env is unset
const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getHmacSecret(): string {
  // Never reuse ADMIN_PASSCODE directly as a cryptographic HMAC signing key
  return process.env.ADMIN_SESSION_SECRET || EPHEMERAL_SECRET;
}

function getFirebaseProjectId(): string {
  try {
    if (fs.existsSync(FIREBASE_CONFIG_FILE)) {
      const cfg = JSON.parse(fs.readFileSync(FIREBASE_CONFIG_FILE, 'utf8'));
      if (cfg.projectId) return String(cfg.projectId);
    }
  } catch {
    // Ignore
  }
  return 'ai-studio-adhikaarsaathi-42255cf2-3af4-4144-bfad-7d6e4e10ec4b';
}

let cachedCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  if (cachedCerts && Date.now() < cachedCerts.expiresAt) {
    return cachedCerts.certs;
  }
  const resp = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  if (!resp.ok) {
    throw new Error('Could not fetch Google SecureToken public certificates');
  }
  const certs = (await resp.json()) as Record<string, string>;
  cachedCerts = { certs, expiresAt: Date.now() + 3600 * 1000 };
  return certs;
}

function base64UrlDecode(str: string): Buffer {
  const normalized = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, 'base64');
}

async function verifyFirebaseIdToken(
  token: string
): Promise<{ valid: boolean; email?: string; reason?: string }> {
  const parts = token.split('.');
  if (parts.length !== 3) return { valid: false, reason: 'Malformed JWT' };

  try {
    const header = JSON.parse(base64UrlDecode(parts[0]).toString('utf8'));
    const payload = JSON.parse(base64UrlDecode(parts[1]).toString('utf8'));
    const signature = base64UrlDecode(parts[2]);

    if (header.alg !== 'RS256' || !header.kid) {
      return { valid: false, reason: 'Unsupported JWT algorithm' };
    }

    const certs = await getFirebasePublicCerts();
    const cert = certs[header.kid];
    if (!cert) return { valid: false, reason: 'Unknown signing key' };

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${parts[0]}.${parts[1]}`);
    verifier.end();
    if (!verifier.verify(cert, signature)) {
      return { valid: false, reason: 'Invalid token signature' };
    }

    const projectId = getFirebaseProjectId();
    const nowSec = Math.floor(Date.now() / 1000);
    if (!payload.exp || payload.exp <= nowSec) {
      return { valid: false, reason: 'Token expired' };
    }
    if (payload.aud !== projectId) {
      return { valid: false, reason: 'Invalid audience' };
    }
    if (payload.iss !== `https://securetoken.google.com/${projectId}`) {
      return { valid: false, reason: 'Invalid issuer' };
    }
    if (!payload.email_verified || String(payload.email || '').toLowerCase() !== AUTHORIZED_ADMIN_EMAIL) {
      return { valid: false, reason: 'Account is not authorized for scheme verification administration' };
    }

    return { valid: true, email: String(payload.email) };
  } catch (err: any) {
    return { valid: false, reason: err?.message || 'Token verification error' };
  }
}

interface StoredAdminAuth {
  salt: string;
  hash: string;
  claimedAt: string;
}

function readStoredAdmin(): StoredAdminAuth | null {
  try {
    if (fs.existsSync(ADMIN_AUTH_FILE)) {
      return JSON.parse(fs.readFileSync(ADMIN_AUTH_FILE, 'utf8')) as StoredAdminAuth;
    }
  } catch {
    // Ignore
  }
  return null;
}

export function getAdminAuthStatus() {
  const hasEnvPasscode = Boolean(process.env.ADMIN_PASSCODE);
  const stored = readStoredAdmin();
  return {
    hasAdminPasscodeConfigured: hasEnvPasscode || Boolean(stored),
    requiresFirstTimeSetup: !hasEnvPasscode && !stored
  };
}

export function issueAdminSessionToken(subject: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: subject,
      exp: Date.now() + 8 * 3600 * 1000
    })
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', getHmacSecret())
    .update(payload)
    .digest('base64url');

  return `adm.${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string): { valid: boolean; subject?: string } {
  if (!token.startsWith('adm.')) return { valid: false };
  const parts = token.split('.');
  if (parts.length !== 3) return { valid: false };

  const [, payloadB64, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getHmacSecret())
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false };
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) return { valid: false };
    return { valid: true, subject: String(payload.sub || 'admin') };
  } catch {
    return { valid: false };
  }
}

const WEAK_PASSCODES = new Set(['12345678', 'password', 'admin123', 'adhikaar', 'qwerty123']);

export function claimInitialAdminPasscode(passcode: string): { ok: boolean; token?: string; error?: string } {
  if (process.env.ADMIN_PASSCODE || readStoredAdmin()) {
    return { ok: false, error: 'Admin passcode is already configured. Please sign in.' };
  }
  const clean = typeof passcode === 'string' ? passcode.trim() : '';
  if (clean.length < 8 || WEAK_PASSCODES.has(clean.toLowerCase())) {
    return { ok: false, error: 'Passcode must be at least 8 non-trivial characters long.' };
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(clean, salt, 64).toString('hex');

  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(
    ADMIN_AUTH_FILE,
    JSON.stringify({ salt, hash, claimedAt: new Date().toISOString() }, null, 2),
    { encoding: 'utf8', mode: 0o600 }
  );

  return { ok: true, token: issueAdminSessionToken('local-admin') };
}

export function loginWithAdminPasscode(passcode: string): { ok: boolean; token?: string; error?: string } {
  if (!passcode || typeof passcode !== 'string') return { ok: false, error: 'Passcode required.' };

  if (process.env.ADMIN_PASSCODE) {
    // Compare SHA-256 digests so timingSafeEqual runs on fixed 32-byte lengths without leaking length
    const a = crypto.createHash('sha256').update(passcode).digest();
    const b = crypto.createHash('sha256').update(process.env.ADMIN_PASSCODE).digest();
    if (crypto.timingSafeEqual(a, b)) {
      return { ok: true, token: issueAdminSessionToken('env-admin') };
    }
    return { ok: false, error: 'Invalid admin passcode.' };
  }

  const stored = readStoredAdmin();
  if (!stored) {
    return { ok: false, error: 'Admin passcode not set up yet. Claim admin access first.' };
  }

  const derived = crypto.scryptSync(passcode, stored.salt, 64);
  const storedBuf = Buffer.from(stored.hash, 'hex');
  if (derived.length === storedBuf.length && crypto.timingSafeEqual(derived, storedBuf)) {
    return { ok: true, token: issueAdminSessionToken('local-admin') };
  }

  return { ok: false, error: 'Invalid admin passcode.' };
}

// Per-IP sliding-window brute-force limiter for admin login/claim endpoints
const authAttempts = new Map<string, { failures: number; lockedUntil: number }>();

export function checkAdminAuthRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const rec = authAttempts.get(ip);
  if (!rec) return { allowed: true };
  if (rec.lockedUntil > Date.now()) {
    return { allowed: false, retryAfterSec: Math.ceil((rec.lockedUntil - Date.now()) / 1000) };
  }
  return { allowed: true };
}

export function recordAdminAuthResult(ip: string, success: boolean) {
  if (success) {
    authAttempts.delete(ip);
    return;
  }
  const prev = authAttempts.get(ip) || { failures: 0, lockedUntil: 0 };
  const failures = prev.failures + 1;
  const lockedUntil = failures >= 5 ? Date.now() + 5 * 60 * 1000 : 0;
  authAttempts.set(ip, { failures, lockedUntil });
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return res.status(401).json({
      error: 'Admin verification required. Sign in with the authorized admin account or admin passcode.'
    });
  }

  if (token.startsWith('adm.')) {
    const sessionCheck = verifyAdminSessionToken(token);
    if (sessionCheck.valid) {
      (req as any).adminSubject = sessionCheck.subject;
      return next();
    }
    return res.status(401).json({ error: 'Admin session expired or invalid.' });
  }

  const fbCheck = await verifyFirebaseIdToken(token);
  if (fbCheck.valid) {
    (req as any).adminSubject = fbCheck.email;
    return next();
  }

  return res.status(403).json({
    error: fbCheck.reason || 'Forbidden: Admin privileges required.'
  });
}
