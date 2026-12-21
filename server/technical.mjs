// Adaptador de transacciones para una cuenta de Firebase Auth sometida a las reglas de Firestore.
// La API Admin se sigue admitiendo en despliegues con una identidad de Google Cloud.
import { randomUUID } from 'node:crypto';
import { setTimeout as pause } from 'node:timers/promises';

let session;
export function serviceToken() {
  if (!session || session.until < Date.now()) {
    const next = { until: Date.now() + 45 * 60 * 1000 };
    next.value = signIn().catch((err) => {
      if (session === next) session = null;
      throw err;
    });
    session = next;
  }
  return session.value;
}
async function signIn() {
  const { email, password, key, uid } = JSON.parse(process.env.LEAGUE_ACCOUNT);
  const r = await fetch(
    'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + encodeURIComponent(key),
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
      signal: AbortSignal.timeout(15000),
    },
  );
  const result = await r.json();
  if (!r.ok || result.localId !== uid || !result.idToken)
    throw Error('Identidad del servicio no disponible.');
  return result.idToken;
}
const map = (v, f) => Object.fromEntries(Object.entries(v || {}).map(([k, x]) => [k, f(x)]));
function encode(v) {
  if (v === null) return { nullValue: null };
  if (typeof v === 'number' && Number.isFinite(v))
    return Number.isSafeInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === 'string') return { stringValue: v };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (Buffer.isBuffer(v)) return { bytesValue: v.toString('base64') };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(encode) } };
  if (v && typeof v === 'object') return { mapValue: { fields: map(v, encode) } };
  throw Error('Valor no admitido.');
}
function decode(v) {
  if ('nullValue' in v) return null;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('stringValue' in v) return v.stringValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('bytesValue' in v) return Buffer.from(v.bytesValue, 'base64');
  if ('timestampValue' in v) return Date.parse(v.timestampValue);
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(decode);
  if ('mapValue' in v) return map(v.mapValue.fields, decode);
  throw Error('Tipo de Firestore no reconocido.');
}

export function technicalDb(project, base, token = serviceToken) {
  const prefix = 'projects/' + project + '/databases/(default)/documents';
  const root = base + '/v1/' + prefix;
  const doc = (path) => ({ path, id: path.split('/').at(-1) });
  const collection = (path) => ({ path, list: true, doc: () => doc(path + '/' + randomUUID()) });
  async function call(path, body) {
    const response = await fetch(root + path, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + (await token()), 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });
    const result = await response.json();
    if (!response.ok || result.error) {
      const err = new Error('Firestore rechazó la operación.');
      err.code = result.error?.status || response.status;
      throw err;
    }
    return result;
  }
  const snapshot = (x) => ({ ref: doc(x.name.slice(prefix.length + 1)), data: () => map(x.fields, decode) });
  async function runTransaction(fn) {
    for (let attempt = 0; ; attempt++) {
      const { transaction } = await call(':beginTransaction', { options: { readWrite: {} } });
      const writes = [];
      const write = (ref, v, extra = {}) =>
        writes.push({ update: { name: prefix + '/' + ref.path, fields: map(v, encode) }, ...extra });
      const tx = {
        set: write,
        create: (ref, v) => write(ref, v, { currentDocument: { exists: false } }),
        delete: (ref) => writes.push({ delete: prefix + '/' + ref.path }),
        async get(ref) {
          if (!ref.list) {
            const [row] = await call(':batchGet', { documents: [prefix + '/' + ref.path], transaction });
            if (row.found) return snapshot(row.found);
            if (!row.missing) throw Error('Respuesta inesperada de Firestore.');
            return { ref, data: () => undefined };
          }
          const parts = ref.path.split('/'),
            collectionId = parts.pop();
          const rows = await call(
            (parts.length ? '/' + parts.map(encodeURIComponent).join('/') : '') + ':runQuery',
            { transaction, structuredQuery: { from: [{ collectionId }] } },
          );
          const docs = rows.filter((r) => r.document).map((r) => snapshot(r.document));
          return { docs, forEach: (f) => docs.forEach(f) };
        },
      };
      try {
        const result = await fn(tx);
        await call(':commit', { transaction, writes });
        return result;
      } catch (e) {
        await call(':rollback', { transaction }).catch(() => {});
        if (e.code !== 'ABORTED' || attempt >= 4) throw e;
        await pause((30 + Math.random() * 50) * 2 ** attempt);
      }
    }
  }
  return { doc, collection, runTransaction };
}
