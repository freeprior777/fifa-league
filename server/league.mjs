import './domain.js';
import { technicalDb } from './technical.mjs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { randomUUID } from 'node:crypto';
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const { P, MB, PO, clean, cleanStat, cleanSquad, cleanEco, cleanBet, price } = leagueEngine({});
const fixtures = [...Object.keys(MB), ...Object.keys(PO)];
const privatePath = (i, group) => 'private/' + P[i] + '/' + group;
const collections = [
  'matches',
  'stats',
  'locks',
  'pending',
  'offers',
  'profiles',
  'seasons',
  'sanctions',
  ...P.flatMap((_, i) => ['moves', 'bets', 'squad', 'prefs'].map((g) => privatePath(i, g))),
];
const adminActions = ['backup', 'restore', 'season', 'reset', 'fine', 'import'];
export class Denied extends Error {}
function check(condition, msg = 'Operación no disponible. Actualiza la página.') {
  if (!condition) throw new Denied(msg);
}
let app;
export async function authorize(token, project, base, op) {
  const key = process.env.FIREBASE_SERVICE_ACCOUNT;
  check(
    key ||
      process.env.LEAGUE_ACCOUNT ||
      process.env.GOOGLE_APPLICATION_CREDENTIALS ||
      process.env.FIRESTORE_EMULATOR_HOST,
    'Falta configurar Firebase Admin en Render.',
  );
  if (!app)
    app = initializeApp({ projectId: project, ...(key ? { credential: cert(JSON.parse(key)) } : {}) });
  const user = await getAuth(app)
    .verifyIdToken(token)
    .catch(() => null);
  check(user, 'Vuelve a iniciar sesión.');
  let admin = false;
  if (adminActions.includes(op)) {
    const r = await fetch(base + '/v1/projects/' + project + '/databases/(default)/documents/admin/check', {
      headers: { Authorization: 'Bearer ' + token },
      signal: AbortSignal.timeout(10000),
    });
    admin = r.status === 200 || r.status === 404;
    check(admin, 'Solo el organizador puede hacerlo.');
  }
  return {
    db: process.env.LEAGUE_ACCOUNT ? technicalDb(project, base) : getFirestore(app),
    uid: user.uid,
    admin,
  };
}
let catalog,
  loaded = 0;
async function lookup(id) {
  if (!catalog || Date.now() - loaded > 3600000) {
    const r = await fetch('https://raw.githubusercontent.com/freeprior777/fifa-league/main/data/cards.json', {
      signal: AbortSignal.timeout(18000),
    });
    check(r.ok, 'Catálogo temporalmente no disponible.');
    const d = await r.json();
    catalog = new Map(
      d.players.map(([id, n, , o, pos]) => [
        id,
        { id, n: n.slice(0, 60), o, pos: d.positions[pos][0], pr: price(o) },
      ]),
    );
    loaded = Date.now();
  }
  return catalog.get(id);
}
function snapshot(tx, db, state, t) {
  const ref = db.collection('snapshots').doc();
  const data = gzipSync(JSON.stringify(state));
  check(data.length < 950000, 'La copia supera el límite. No se ha modificado la liga.');
  tx.create(ref, { data, t });
  tx.create(db.doc('backups/' + ref.id), { t, count: Object.keys(state).length });
  return ref.id;
}
function index(state, group) {
  return Object.fromEntries(
    Object.entries(state)
      .filter(([k]) => k.startsWith(group + '/'))
      .map(([k, v]) => [k.slice(group.length + 1), v]),
  );
}
function money(n) {
  check(Number.isSafeInteger(n) && n > 0 && n <= 1e7, 'Importe no válido.');
}
export async function execute({ db, uid, admin }, d, find = lookup) {
  const { op, id } = d;
  check(typeof op === 'string');
  const privileged = adminActions.includes(op);
  check(!privileged || admin, 'Solo el organizador.');
  const validId = typeof id === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(id);
  return db.runTransaction(async (tx) => {
    const doc = (k) => db.doc(k),
      get = async (k) => (await tx.get(doc(k))).data();
    const set = (k, v) => tx.set(doc(k), v),
      del = (k) => tx.delete(doc(k));
    const t = Date.now();
    let p = -1;
    if (!privileged) {
      const member = await get('members/' + uid);
      p = P.indexOf(member?.p);
      check(p >= 0 && (await get('claims/' + P[p]))?.u === uid, 'Vincula tu jugador.');
    }
    const whole = ['backup', 'restore', 'season', 'reset', 'import'].includes(op);
    const groups = whole ? collections : ['matches', 'stats', 'locks'];
    const state = {};
    const eco = await get('config/economy');
    if (eco) state['config/economy'] = eco;
    await Promise.all(
      groups.map(async (group) => {
        const docs = await tx.get(db.collection(group));
        docs.forEach((x) => {
          const v = x.data();
          if (v.t?.toMillis) v.t = v.t.toMillis();
          state[x.ref.path] = v;
        });
      }),
    );
    const S = {
      eco: cleanEco(eco),
      res: index(state, 'matches'),
      stats: index(state, 'stats'),
      locks: new Set(Object.keys(index(state, 'locks'))),
      acct: { moves: [] },
    };
    const core = leagueEngine(S, { myP: () => p, buyer: () => p, squadOf: () => S.sq, betsOf: () => S.bets });
    const C = (S.C = core.compute());
    const fixture = (k) => MB[k] || (k === 'final' ? C.fin : C[k]);
    const checkFixture = (k) => {
      check(fixtures.includes(k));
      const x = fixture(k);
      check(MB[k] || x.ready, 'El cruce aún no está decidido.');
      return x;
    };
    if (whole && op !== 'import') {
      const old = op === 'restore' && validId ? await get('snapshots/' + id) : null;
      if (op === 'restore') check(old?.data, 'Copia desconocida.');
      if (op === 'season') check(C.champ != null, 'Hay que terminar el playoff.');
      const key = snapshot(tx, db, state, t);
      if (op === 'backup') return { key };
      if (op === 'restore') {
        const saved = JSON.parse(gunzipSync(old.data));
        for (const k of Object.keys(state)) if (!Object.hasOwn(saved, k)) del(k);
        for (const [k, v] of Object.entries(saved)) set(k, v);
      } else {
        if (op === 'season')
          set('seasons/' + key, {
            t,
            champ: C.champ,
            table: C.rk.map(({ i, pts, gf, gc, v }) => ({ i, pts, gf, gc, v })),
            results: S.res,
          });
        for (const k of Object.keys(state))
          if (!/^(profiles|config|seasons)\//.test(k) && !k.includes('/prefs/')) del(k);
      }
      return { key };
    }
    if (op === 'import') {
      const data = d.data;
      check(
        data?.results &&
          Object.keys(data.results).every((k) => fixtures.includes(k) && clean(k, data.results[k])),
        'Copia no válida.',
      );
      const stats = data.stats || {};
      check(
        Object.keys(stats).every((k) => data.results[k] && cleanStat(k, stats[k])),
        'Estadísticas no válidas.',
      );
      snapshot(tx, db, state, t);
      for (const k of fixtures) {
        const r = clean(k, data.results[k]),
          s = cleanStat(k, stats[k]);
        if (r) set('matches/' + k, r);
        else del('matches/' + k);
        if (s) set('stats/' + k, s);
        else del('stats/' + k);
        del('pending/' + k);
        del('locks/' + k);
      }
      if (data.eco) set('config/economy', cleanEco(data.eco));
      return {};
    }
    const move = (i, amount, note) => set(privatePath(i, 'moves') + '/' + randomUUID(), { amount, note, t });
    if (op === 'fine') {
      check(
        Number.isInteger(d.player) &&
          P[d.player] &&
          typeof d.reason === 'string' &&
          d.reason.trim().length > 0 &&
          d.reason.length <= 60,
      );
      if (d.amount !== 0) {
        money(d.amount);
        move(d.player, -d.amount, 'Multa · ' + d.reason);
      }
      set('sanctions/' + randomUUID(), { player: d.player, reason: d.reason, amount: d.amount, t });
      return {};
    }
    if (op === 'lock') {
      const x = checkFixture(id);
      check(
        [x.h, x.a].includes(p) && !S.res[id] && !S.locks.has(id),
        'Solo los dos rivales pueden cerrar un partido abierto.',
      );
      set('locks/' + id, { t });
      return {};
    }
    if (['propose', 'approve', 'reject'].includes(op)) {
      check(fixtures.includes(id));
      const path = 'pending/' + id,
        q = await get(path);
      if (op === 'reject') {
        check(q && q.t === d.version && [q.h, q.a].includes(p));
        del(path);
        return {};
      }
      const x = checkFixture(id);
      check([x.h, x.a].includes(p) && !S.res[id], 'Partido ajeno o ya jugado.');
      if (op === 'propose') {
        check(!q, 'Ya hay una propuesta.');
        const result = clean(id, d.result),
          stat = cleanStat(id, d.stat);
        check(
          result && (!PO[id] || (result.home === P[x.h] && result.away === P[x.a])),
          'Marcador no válido.',
        );
        check(
          !d.stat || (stat && !stat.n && stat.h === P[x.h] && stat.a === P[x.a]),
          'Datos de partido no válidos.',
        );
        result.t = t;
        if (stat) stat.t = t;
        set(path, { from: p, h: x.h, a: x.a, result, stat, t });
        set('locks/' + id, { t });
      } else {
        check(q && q.t === d.version && q.h === x.h && q.a === x.a, 'La propuesta ha cambiado.');
        if (op === 'approve') {
          check(q.from !== p, 'Debe confirmar tu rival.');
          set('matches/' + id, { ...q.result, t });
          if (q.stat) set('stats/' + id, q.stat);
        }
        del(path);
      }
      return {};
    }
    const trade = ['offer', 'counter', 'accept', 'decline'].includes(op);
    const offer = trade && op !== 'offer' && validId ? await get('offers/' + id) : null;
    if (trade && op !== 'offer') {
      check(
        offer?.status === 'open' && offer.t === d.version && [offer.buyer, offer.seller].includes(p),
        'Oferta caducada.',
      );
      if (op === 'decline') {
        set('offers/' + id, { ...offer, status: 'closed', t });
        return {};
      }
      check(offer.turn === p, 'Debe responder la otra parte.');
    }
    const buyer = offer ? offer.buyer : p,
      seller = offer ? offer.seller : d.seller;
    if (trade) check(Number.isInteger(seller) && P[seller] && seller !== buyer);
    const path = (i) => privatePath(i, 'squad') + '/main';
    const sq = (await get(path(buyer))) || {},
      other = trade ? await get(path(seller)) : null;
    const list = cleanSquad(sq.cards),
      source = cleanSquad(other?.cards);
    const card = trade ? source.find((c) => c.id === (offer ? offer.card : id)) : null;
    if (trade) {
      check(card && (!offer || offer.acquired === card.t), 'La carta ya no está en venta.');
      if (op !== 'accept') {
        money(d.amount);
        const ref = op === 'offer' ? buyer + '-' + seller + '-' + card.id : id;
        if (!offer) check((await get('offers/' + ref))?.status !== 'open', 'Ya hay una oferta.');
        set('offers/' + ref, {
          buyer,
          seller,
          card: card.id,
          name: card.n,
          acquired: card.t,
          amount: d.amount,
          turn: p === buyer ? seller : buyer,
          status: 'open',
          t,
        });
        return {};
      }
    }
    p = buyer;
    S.sq = list;
    const rows = async (g) => (await tx.get(db.collection(privatePath(p, g)))).docs;
    S.acct.moves = (await rows('moves')).map((x) => x.data());
    S.bets = (await rows('bets')).map((x) => cleanBet(x.data(), x.id)).filter(Boolean);
    if (op === 'bet') {
      const b = cleanBet(d.bet, 'new');
      check(b);
      checkFixture(b.m);
      const x = core.bMatch(b.m, C, core.model(C)),
        I = core.betInfo(C);
      check(!(await get('pending/' + b.m)));
      const option = core
        .markets(x)
        .find((y) => y.k === b.k)
        ?.opts.find((y) => y[0] === b.s);
      const used = S.bets.filter((y) => y.m === b.m).reduce((a, y) => a + y.st, 0);
      check(
        option &&
          core.odd(option[2]) === b.o &&
          P[x.h] === b.h &&
          P[x.a] === b.a &&
          !core.bWhy(x, b.k, b.s, I) &&
          b.st >= core.BMIN &&
          b.st <= I.bal &&
          b.st + used <= S.eco.betMax,
        'Revisa el saldo, la cuota y el límite.',
      );
      delete b.id;
      set(privatePath(p, 'bets') + '/' + randomUUID(), { ...b, t });
      return {};
    }
    if (op === 'cancelBet') {
      const b = S.bets.find((x) => x.id === id);
      check(validId && b && core.isOpen(b.m));
      del(privatePath(p, 'bets') + '/' + id);
      return {};
    }
    function update(i, old, cards, c, k, pr) {
      const event = { id: c.id, n: c.n, o: c.o, k, pr, t };
      const next = { ...old, cards, t, h: [...(old.h || []), event].slice(-120) };
      for (const key of ['xi', 'bn'])
        if (next[key]) next[key] = next[key].map((v) => (cards.some((a) => a.id === v) ? v : null));
      set(path(i), next);
    }
    if (op === 'sell') {
      const c = list.find((c) => c.id === id);
      check(c && c.pr === d.price);
      update(
        p,
        sq,
        list.filter((x) => x.id !== id),
        c,
        'v',
        c.pr,
      );
      return {};
    }
    check(op === 'buy' || op === 'accept');
    const c = card || (await find(id));
    check(c && Number.isInteger(c.id), 'Carta desconocida.');
    const amount = card ? offer.amount : c.pr;
    check(card || amount === d.price, 'El precio ha cambiado.');
    const reason = core.why(c, core.fichInfo(), amount);
    check(!reason, reason);
    update(p, sq, [...list, { ...c, pr: amount, t }], c, 'c', amount);
    if (card) {
      update(
        seller,
        other,
        source.filter((x) => x.id !== c.id),
        c,
        'v',
        amount,
      );
      // Removing the original purchase already refunds its cost in wallet().
      if (amount !== c.pr) move(seller, amount - c.pr, 'Traspaso · ' + c.n);
      set('offers/' + id, { ...offer, status: 'accepted', t });
    }
    return {};
  });
}
