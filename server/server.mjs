// Servidor de la FIFA LEAGUE que lee con IA la foto de la pantalla de estadísticas de un partido.
// La clave de la IA (ANTHROPIC_API_KEY) solo vive aquí, en las variables de entorno de Render: nunca en la web.
//
// Variables de entorno:
//   ANTHROPIC_API_KEY  clave de la API de Claude (obligatoria para leer fotos)
//   ORIGENES           webs que pueden usarlo, separadas por comas (por defecto, GitHub Pages y Render de la liga)
//   FIREBASE_PROJECT   proyecto de Firebase de la liga (por defecto apudes-league)
//   LIMITE_JUGADOR     fotos que puede leer cada cuenta al día (por defecto 20)
//   LIMITE_DIA         fotos que se leen en total al día (por defecto 120)
import { authorize, execute, Denied } from './league.mjs';
import { serviceToken, technicalDb } from './technical.mjs';
import http from 'node:http';
import { leer, demo, ErrorLector } from './lector.mjs';

const PORT = Number(process.env.PORT) || 10000;
const PROJECT = process.env.FIREBASE_PROJECT || 'apudes-league';
const ORIGENES = (process.env.ORIGENES || 'https://freeprior777.github.io,https://apudes-league.onrender.com')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''))
  .filter(Boolean);
const FS = process.env.FIRESTORE_EMULATOR_HOST
  ? `http://${process.env.FIRESTORE_EMULATOR_HOST}`
  : 'https://firestore.googleapis.com';
const LIM_JUG = Number(process.env.LIMITE_JUGADOR) || 20;
const LIM_DIA = Number(process.env.LIMITE_DIA) || 120;
const DEMO = process.env.LECTOR_DEMO === '1'; // solo para las pruebas: devuelve una lectura inventada sin llamar a la IA
const TIPOS = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_IMG = 5 * 1024 * 1024; // tamaño máximo de imagen que admite la API
const MAX_BODY = Math.ceil((MAX_IMG * 4) / 3) + 4096;

// Lecturas de hoy, por cuenta y en total. Se pierden si Render duerme el servidor, y no pasa nada.
let hoy = '',
  porCuenta = new Map(),
  total = 0;
function cupo(uid) {
  const d = new Date().toISOString().slice(0, 10);
  if (d !== hoy) {
    hoy = d;
    porCuenta = new Map();
    total = 0;
  }
  if (total >= LIM_DIA)
    return 'Por hoy ya se han leído todas las fotos permitidas en la liga. Prueba mañana o apunta las estadísticas a mano.';
  if ((porCuenta.get(uid) || 0) >= LIM_JUG)
    return `Por hoy ya has leído ${LIM_JUG} fotos. Prueba mañana o apunta las estadísticas a mano.`;
  porCuenta.set(uid, (porCuenta.get(uid) || 0) + 1);
  total++;
  return '';
}
function devolver(uid) {
  total = Math.max(0, total - 1);
  porCuenta.set(uid, Math.max(0, (porCuenta.get(uid) || 1) - 1));
}

// ¿Quién llama? Se pregunta a Firestore con el token de la propia persona: si el token no es válido Firestore lo rechaza,
// y sus reglas dicen si la cuenta tiene jugador (members/{uid}, y claims/{jugador} dice que sigue siendo suyo)
// o es el organizador (admin/check).
async function quien(token) {
  const partes = token.split('.');
  if (partes.length !== 3) return null;
  let p;
  try {
    p = JSON.parse(Buffer.from(partes[1], 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  const uid = p.user_id || p.sub;
  if (typeof uid !== 'string' || !/^[\w-]{1,128}$/.test(uid) || p.aud !== PROJECT) return null;
  const doc = (ruta) =>
    fetch(`${FS}/v1/projects/${PROJECT}/databases/(default)/documents/${ruta}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10000),
    });
  const m = await doc(`members/${uid}`);
  if (m.status === 401) return null;
  if (m.status === 200) {
    const j = await m.json().catch(() => ({}));
    const jugador = j.fields && j.fields.p && j.fields.p.stringValue;
    if (jugador) {
      // claims es público. Si da 403 son las reglas de antes de las cuentas propias, que no lo tenían.
      const c = await doc(`claims/${encodeURIComponent(jugador)}`);
      if (c.status === 403) return { uid, quien: jugador };
      if (c.status === 200) {
        const k = await c.json().catch(() => ({}));
        if (k.fields && k.fields.u && k.fields.u.stringValue === uid) return { uid, quien: jugador };
      }
    }
  }
  const a = await doc('admin/check');
  if (a.status === 200 || a.status === 404) return { uid, quien: 'organizador' };
  return { uid, quien: null };
}

function cabeceras(req, res) {
  const o = req.headers.origin;
  if (o && ORIGENES.includes(o)) {
    res.setHeader('Access-Control-Allow-Origin', o);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
}
function enviar(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}
function cuerpo(req) {
  return new Promise((ok, mal) => {
    let n = 0;
    const trozos = [];
    req.on('data', (c) => {
      n += c.length;
      if (n > MAX_BODY) {
        mal(new ErrorLector('La foto es demasiado grande.', 413));
        req.destroy();
      } else trozos.push(c);
    });
    req.on('end', () => ok(Buffer.concat(trozos).toString('utf8')));
    req.on('error', mal);
  });
}

async function leerFoto(req, res) {
  const o = req.headers.origin;
  if (o && !ORIGENES.includes(o)) return enviar(res, 403, { error: 'Esta web no puede usar el lector.' });
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return enviar(res, 401, { error: 'Entra con tu cuenta de Google para leer fotos.' });
  let u;
  try {
    u = await quien(token);
  } catch {
    return enviar(res, 503, { error: 'No se pudo comprobar tu cuenta. Inténtalo de nuevo.' });
  }
  if (!u) return enviar(res, 401, { error: 'Tu sesión ha caducado: vuelve a entrar con Google.' });
  if (!u.quien)
    return enviar(res, 403, { error: 'Solo los jugadores con cuenta y el organizador pueden leer fotos.' });
  let d;
  try {
    d = JSON.parse(await cuerpo(req));
  } catch (e) {
    return enviar(res, e.status || 400, {
      error: e instanceof ErrorLector ? e.message : 'No se ha recibido bien la foto.',
    });
  }
  const img = d && typeof d.imagen === 'string' ? d.imagen : '',
    tipo = d && d.tipo;
  if (!img || !TIPOS.includes(tipo) || !/^[A-Za-z0-9+/]+={0,2}$/.test(img))
    return enviar(res, 400, { error: 'Eso no parece una foto (JPG, PNG, WEBP o GIF).' });
  if (Math.floor((img.length * 3) / 4) > MAX_IMG)
    return enviar(res, 413, { error: 'La foto es demasiado grande.' });
  if (!DEMO && !process.env.ANTHROPIC_API_KEY)
    return enviar(res, 503, { error: 'Falta poner la clave de la IA en Render (ANTHROPIC_API_KEY).' });
  const no = cupo(u.uid);
  if (no) return enviar(res, 429, { error: no });
  const t0 = Date.now();
  try {
    const lectura = DEMO ? await demo() : await leer(img, tipo);
    console.log(`foto leída para ${u.quien} en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    enviar(res, 200, { ok: true, lectura });
  } catch (e) {
    devolver(u.uid);
    if (e instanceof ErrorLector) return enviar(res, e.status || 502, { error: e.message });
    console.error('error inesperado:', e && e.message);
    enviar(res, 500, { error: 'Algo ha fallado al leer la foto. Inténtalo de nuevo.' });
  }
}

// Solo expone el estado de conexión. No devuelve ningún documento ni token.
let probe;
async function checkTechnical() {
  if (!process.env.LEAGUE_ACCOUNT) return {};
  if (!probe || Date.now() > probe.until) {
    probe = {
      until: Date.now() + 60000,
      job: (async () => {
        try {
          await serviceToken();
        } catch {
          return { cuenta: false, firestore: false };
        }
        try {
          const db = technicalDb(PROJECT, FS);
          await db.runTransaction(async (tx) => {
            await tx.get(db.doc('backups/connection-check'));
          });
          return { cuenta: true, firestore: true };
        } catch {
          return { cuenta: true, firestore: false };
        }
      })(),
    };
  }
  return probe.job;
}

const server = http.createServer(async (req, res) => {
  cabeceras(req, res);
  const ruta = new URL(req.url, 'http://x').pathname;
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }
  if (req.method === 'GET' && (ruta === '/' || ruta === '/salud'))
    return enviar(res, 200, {
      ok: true,
      ...(ruta === '/salud' ? await checkTechnical() : {}),
      ligaConfigurada: !!(
        process.env.LEAGUE_ACCOUNT ||
        process.env.FIREBASE_SERVICE_ACCOUNT ||
        process.env.GOOGLE_APPLICATION_CREDENTIALS
      ),
      ia: DEMO || !!process.env.ANTHROPIC_API_KEY,
    });
  if (req.method === 'POST' && ruta === '/liga') {
    if (!ORIGENES.includes(req.headers.origin)) return enviar(res, 403, { error: 'Origen no autorizado.' });
    try {
      const payload = await cuerpo(req);
      if (payload.length > 100000) return enviar(res, 413, { error: 'Solicitud demasiado grande.' });
      const d = JSON.parse(payload);
      const actor = await authorize(
        (req.headers.authorization || '').replace(/^Bearer /i, ''),
        PROJECT,
        FS,
        d.op,
      );
      return enviar(res, 200, { ok: true, ...(await execute(actor, d)) });
    } catch (e) {
      if (e instanceof Denied) return enviar(res, 409, { error: e.message });
      console.error('liga', e.code || e.name);
      return enviar(res, 503, {
        error: 'Operación no completada. Comprueba el servicio y vuelve a intentarlo.',
      });
    }
  }
  if (req.method === 'POST' && ruta === '/leer')
    return leerFoto(req, res).catch(() => enviar(res, 500, { error: 'Algo ha fallado al leer la foto.' }));
  enviar(res, 404, { error: 'No existe.' });
});
server.requestTimeout = 180000;
server.listen(PORT, () =>
  console.log(`Lector de estadísticas escuchando en el puerto ${PORT}${DEMO ? ' (modo demo, sin IA)' : ''}`),
);
