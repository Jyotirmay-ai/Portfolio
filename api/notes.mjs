import crypto from 'node:crypto';

const COOKIE_NAME = 'jb_notes_session';
const NOTES_KEY = 'notes:items';
const MAX_ATTEMPTS = 5;
const LOCK_SECONDS = 900;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const sha256 = (val) => crypto.createHash('sha256').update(String(val)).digest();
const safeEq = (a, b) => crypto.timingSafeEqual(sha256(a), sha256(b));

const getRedisConfig = () => ({
  url: process.env.KV_REST_API_URL || process.env.STORAGE_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.STORAGE_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
});

async function redis(command, ...args) {
  const { url, token } = getRedisConfig();
  if (!url || !token) throw new Error('Redis env vars missing');
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify([command, ...args]),
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  return (await res.json()).result;
}

const getSecret = (passcode) => process.env.NOTES_SESSION_SECRET || sha256(`jb-notes:${passcode}`).toString('hex');

const signToken = (exp, secret) => {
  const sig = crypto.createHmac('sha256', secret).update(String(exp)).digest('hex');
  return `${exp}.${sig}`;
};

const verifyToken = (token, secret) => {
  if (!token || !token.includes('.')) return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEq(signToken(exp, secret), `${exp}.${sig}`);
};

const parseCookie = (header, name) => {
  const match = (header || '').split(';').map((s) => s.trim()).find((s) => s.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : '';
};

const json = (res, status, data, extraHeaders = {}) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [k, v] of Object.entries(extraHeaders)) res.setHeader(k, v);
  res.end(JSON.stringify(data));
};

const readBody = (req) => new Promise((resolve) => {
  if (req.body && typeof req.body === 'object') return resolve(req.body);
  let raw = '';
  req.on('data', (c) => { raw += c; if (raw.length > 32768) req.destroy(); });
  req.on('end', () => { try { resolve(JSON.parse(raw || '{}')); } catch { resolve({}); } });
});

export default async function handler(req, res) {
  const passcode = process.env.NOTES_PASSCODE;
  const { url, token } = getRedisConfig();
  if (!passcode || !url || !token) {
    return json(res, 503, { error: 'Vault not configured on server.' });
  }

  const secret = getSecret(passcode);
  const isLocal = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(req.headers.host || '');
  const cookieFlags = `HttpOnly; SameSite=Strict; Path=/api/notes${isLocal ? '' : '; Secure'}`;
  const sessionCookie = parseCookie(req.headers.cookie, COOKIE_NAME);
  const authed = verifyToken(sessionCookie, secret);

  if (req.method === 'POST') {
    const body = await readBody(req);

    if (body.action === 'logout') {
      return json(res, 200, { ok: true }, { 'Set-Cookie': `${COOKIE_NAME}=; Max-Age=0; ${cookieFlags}` });
    }

    if (body.action === 'login') {
      const ip = (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
      const rlKey = `notes:rl:${sha256(ip).toString('hex').slice(0, 16)}`;
      const attempts = Number((await redis('GET', rlKey)) || 0);
      if (attempts >= MAX_ATTEMPTS) {
        return json(res, 429, { error: 'Too many attempts. Try again in 15 minutes.' });
      }
      if (typeof body.passcode !== 'string' || !safeEq(body.passcode, passcode)) {
        const next = await redis('INCR', rlKey);
        if (next === 1) await redis('EXPIRE', rlKey, LOCK_SECONDS);
        return json(res, 401, { error: 'Invalid passcode.' });
      }
      await redis('DEL', rlKey);
      const exp = Date.now() + SESSION_TTL_MS;
      const cookie = `${COOKIE_NAME}=${encodeURIComponent(signToken(exp, secret))}; Max-Age=${SESSION_TTL_MS / 1000}; ${cookieFlags}`;
      return json(res, 200, { ok: true }, { 'Set-Cookie': cookie });
    }

    if (!authed) return json(res, 401, { error: 'Unauthorized.' });
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    if (!text || text.length > 4000) return json(res, 400, { error: 'Note must be 1–4000 characters.' });

    const raw = await redis('GET', NOTES_KEY);
    const notes = raw ? JSON.parse(raw) : [];
    const note = { id: crypto.randomUUID(), text, createdAt: new Date().toISOString() };
    const updated = [note, ...notes].slice(0, 200);
    await redis('SET', NOTES_KEY, JSON.stringify(updated));
    return json(res, 201, { note, notes: updated });
  }

  if (!authed) return json(res, 401, { error: 'Unauthorized.' });

  if (req.method === 'GET') {
    const raw = await redis('GET', NOTES_KEY);
    return json(res, 200, { notes: raw ? JSON.parse(raw) : [] });
  }

  if (req.method === 'DELETE') {
    const id = new URL(req.url, 'http://localhost').searchParams.get('id');
    if (!id) return json(res, 400, { error: 'Missing id.' });
    const raw = await redis('GET', NOTES_KEY);
    const updated = (raw ? JSON.parse(raw) : []).filter((n) => n.id !== id);
    await redis('SET', NOTES_KEY, JSON.stringify(updated));
    return json(res, 200, { notes: updated });
  }

  return json(res, 405, { error: 'Method not allowed.' });
}
