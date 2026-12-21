// Single scoring and pricing engine for the app and the transactional API.
globalThis.leagueEngine = function (S, { myP, buyer, squadOf, betsOf } = {}) {
  const P = ['Jorge', 'Galera', 'Pablo', 'Mario', 'Nico', 'Jaime'];

  const BERGER = [
    [
      [0, 5],
      [1, 4],
      [2, 3],
    ],
    [
      [5, 3],
      [4, 2],
      [0, 1],
    ],
    [
      [1, 5],
      [2, 0],
      [3, 4],
    ],
    [
      [5, 4],
      [0, 3],
      [1, 2],
    ],
    [
      [2, 5],
      [3, 1],
      [4, 0],
    ],
  ];
  const pad = (n) => String(n).padStart(2, '0');
  const M = [];
  for (let r = 1; r <= 10; r++)
    BERGER[(r - 1) % 5].forEach(([x, y], k) =>
      M.push({ id: `j${pad(r)}-${k + 1}`, r, n: k + 1, h: r <= 5 ? x : y, a: r <= 5 ? y : x }),
    );
  const MB = Object.fromEntries(M.map((m) => [m.id, m]));
  const PO = { sf1: 'Semifinal 1', sf2: 'Semifinal 2', final: 'Final' };

  const ECO0 = {
    start: 20000,
    win: 5000,
    draw: 3000,
    loss: 1000,
    sf: 7500,
    champ: 15000,
    cap: 40000,
    size: 23,
    gold: 2,
    goldMax: 81,
    goldWins: 3,
    betMax: 5000,
    betOwn: 1,
  };
  const ECOK = [
    ['start', 'Presupuesto inicial', 0, 1e7],
    ['win', 'Victoria', 0, 1e7],
    ['draw', 'Empate', 0, 1e7],
    ['loss', 'Derrota', 0, 1e7],
    ['sf', 'Ganar una semifinal', 0, 1e7],
    ['champ', 'Ganar la final', 0, 1e7],
    ['cap', 'Límite salarial (valor máximo de la plantilla)', 0, 1e7],
    ['size', 'Jugadores como máximo', 1, 60],
    ['gold', 'Oros permitidos al empezar', 0, 60],
    ['goldMax', 'Media máxima de un oro', 75, 99],
    ['goldWins', 'Un oro más cada … victorias (0 = nunca)', 0, 50],
    ['betMax', 'Apuesta máxima por partido (0 = sin apuestas)', 0, 1e7],
    ['betOwn', 'En su propio partido: 0 = no apuestan, 1 = solo a que ganan', 0, 1],
  ];

  const SK = [
    ['pos', 'Posesión', '%'],
    ['tiros', 'Tiros'],
    ['tap', 'Tiros a puerta'],
    ['xg', 'Goles esperados (xG)'],
    ['pases', 'Pases'],
    ['ppas', 'Precisión de pases', '%'],
    ['entr', 'Entradas'],
    ['inter', 'Intercepciones'],
    ['par', 'Paradas'],
    ['faltas', 'Faltas'],
    ['fdj', 'Fueras de juego'],
    ['cor', 'Córners'],
    ['ama', 'Tarjetas amarillas'],
    ['roj', 'Tarjetas rojas'],
  ];
  const SKM = Object.fromEntries(
    SK.map(([k, l, u]) => [k, { l, u: u || '', max: u ? 100 : k === 'xg' ? 30 : 999, dec: k === 'xg' }]),
  );

  const PRICE = [
    [88, 20000],
    [85, 12000],
    [82, 8000],
    [80, 5000],
    [78, 3500],
    [75, 2500],
    [73, 1500],
    [70, 1000],
    [65, 600],
    [0, 300],
  ];
  const price = (o) => PRICE.find(([m]) => o >= m)[1];

  const okInt = (v) => Number.isInteger(v) && v >= 0 && v <= 99;
  const cn = (n) => (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  function clean(id, d) {
    if (!d || typeof d !== 'object' || !okInt(d.h) || !okInt(d.a)) return null;
    const o = { h: d.h, a: d.a, t: typeof d.t === 'number' ? d.t : 0 };
    if (MB[id]) return o;
    if (!PO[id] || !P.includes(d.home) || !P.includes(d.away) || d.home === d.away) return null;
    o.home = d.home;
    o.away = d.away;
    o.et = !!d.et;
    if (d.h === d.a) {
      if (!okInt(d.ph) || !okInt(d.pa) || d.ph === d.pa) return null;
      o.ph = d.ph;
      o.pa = d.pa;
      o.et = true;
    }
    return o;
  }

  function cleanEco(d) {
    const o = { ...ECO0 };
    if (d && typeof d === 'object')
      for (const [k, , mn, mx] of ECOK) if (Number.isInteger(d[k]) && d[k] >= mn && d[k] <= mx) o[k] = d[k];
    return o;
  }

  function cleanSquad(a) {
    return Array.isArray(a)
      ? a
          .filter(
            (c) =>
              c &&
              Number.isInteger(c.id) &&
              typeof c.n === 'string' &&
              Number.isInteger(c.o) &&
              c.o > 0 &&
              c.o < 100 &&
              Number.isInteger(c.pr) &&
              c.pr >= 0,
          )
          .map((c) => ({
            id: c.id,
            n: c.n.slice(0, 60),
            o: c.o,
            pos: typeof c.pos === 'string' ? c.pos.slice(0, 4) : '',
            pr: c.pr,
            t: Number(c.t) || 0,
          }))
          .slice(0, 60)
      : [];
  }

  function wallet(C, p) {
    const E = S.eco,
      L = [],
      kn = { v: 'Victoria', e: 'Empate', d: 'Derrota' };
    for (const q of C.st[p].seq)
      L.push({
        t: S.res[q.m.id].t,
        txt: `${kn[q.k]} ${q.f}-${q.c} ${q.home ? 'contra' : 'en casa de'} ${P[q.o]}`,
        sub: `Jornada ${q.m.r}`,
        amt: q.k === 'v' ? E.win : q.k === 'e' ? E.draw : E.loss,
        g: 'liga',
      });
    for (const t of [C.sf1, C.sf2, C.fin]) {
      if (!t.r || (t.h !== p && t.a !== p)) continue;
      const home = t.h === p,
        won = (t.w === 'h') === home,
        fin = t.id === 'final',
        r = t.r;
      const pen = r.ph != null ? ` (penaltis ${home ? r.ph : r.pa}-${home ? r.pa : r.ph})` : '';
      L.push({
        t: r.t,
        txt: `${won ? (fin ? 'Campeón' : 'Victoria') : 'Derrota'} ${home ? r.h : r.a}-${home ? r.a : r.h}${pen} contra ${P[home ? t.a : t.h]}`,
        sub: PO[t.id],
        amt: won ? (fin ? E.champ : E.sf) : E.loss,
        g: 'po',
      });
    }
    if (myP() === p)
      for (const m of S.acct.moves)
        L.push({
          t: m.t,
          txt: m.note || 'Ajuste del organizador',
          sub: 'Ajuste del organizador',
          amt: m.amount,
          g: 'aj',
        });
    for (const c of squadOf(p))
      L.push({ t: c.t, txt: `Fichaje: ${c.n} (${c.o})`, sub: 'Fichajes', amt: -c.pr, g: 'fich' });
    for (const b of betsOf(p)) {
      const r = settle(b, C),
        d = bDesc(b);
      L.push({ t: b.t, txt: `Apuesta: ${d} · cuota ${odf(b.o)}`, sub: 'Apuestas', amt: -b.st, g: 'ap' });
      if (r.st === 'won')
        L.push({ t: r.t, txt: `Apuesta ganada: ${d}`, sub: 'Apuestas', amt: payout(b), g: 'ap' });
      else if (r.st === 'void')
        L.push({
          t: r.t,
          txt: `Apuesta anulada (${{ stats: 'sin estadísticas', tie: 'posesión igualada' }[r.why] || 'cambió el cruce'}): ${d}`,
          sub: 'Apuestas',
          amt: b.st,
          g: 'ap',
        });
    }
    L.sort((a, b) => b.t - a.t);
    const sum = (g) => L.filter((x) => x.g === g).reduce((s, x) => s + x.amt, 0);
    return {
      L,
      liga: sum('liga'),
      po: sum('po'),
      aj: sum('aj'),
      fich: sum('fich'),
      ap: sum('ap'),
      total: E.start + L.reduce((s, x) => s + x.amt, 0),
    };
  }

  function compute(R = S.res) {
    const st = P.map((name, i) => ({
      i,
      pj: 0,
      v: 0,
      e: 0,
      d: 0,
      gf: 0,
      gc: 0,
      pts: 0,
      cs: 0,
      hm: { v: 0, e: 0, d: 0, gf: 0, gc: 0 },
      aw: { v: 0, e: 0, d: 0, gf: 0, gc: 0 },
      seq: [],
      vs: P.map(() => ({ pj: 0, v: 0, e: 0, d: 0, gf: 0, gc: 0 })),
    }));
    const played = M.filter((m) => R[m.id]);
    const add = (s, f, c, home, m, o) => {
      const k = f > c ? 'v' : f < c ? 'd' : 'e';
      s.pj++;
      s.gf += f;
      s.gc += c;
      s[k]++;
      s.pts += k === 'v' ? 3 : k === 'e' ? 1 : 0;
      if (!c) s.cs++;
      const loc = home ? s.hm : s.aw;
      loc[k]++;
      loc.gf += f;
      loc.gc += c;
      const h = s.vs[o];
      h.pj++;
      h[k]++;
      h.gf += f;
      h.gc += c;
      s.seq.push({ k, f, c, m, o, home });
    };
    for (const m of played) {
      const r = R[m.id];
      add(st[m.h], r.h, r.a, true, m, m.a);
      add(st[m.a], r.a, r.h, false, m, m.h);
    }
    st.forEach((s) => (s.dg = s.gf - s.gc));
    const rk = st.slice().sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf);
    let h2h = false;
    for (let i = 0; i < rk.length;) {
      let j = i + 1;
      while (j < rk.length && rk[j].pts === rk[i].pts && rk[j].dg === rk[i].dg && rk[j].gf === rk[i].gf) j++;
      if (j - i > 1) {
        const ids = rk.slice(i, j).map((x) => x.i);
        const mini = (x) => {
          let p = 0,
            gd = 0,
            gf = 0;
          for (const o of ids) {
            if (o === x.i) continue;
            const h = x.vs[o];
            p += h.v * 3 + h.e;
            gd += h.gf - h.gc;
            gf += h.gf;
          }
          return [p, gd, gf];
        };
        const g = rk.slice(i, j).sort((a, b) => {
          const x = mini(a),
            y = mini(b);
          return y[0] - x[0] || y[1] - x[1] || y[2] - x[2] || a.i - b.i;
        });
        rk.splice(i, j - i, ...g);
        if (g[0].pj) h2h = true;
      }
      i = j;
    }
    rk.forEach((s, k) => (s.pos = k + 1));
    const done = played.length === M.length;
    const sd = rk.slice(0, 4).map((x) => x.i);
    const tie = (id, h, a, hs, as, ready) => {
      const r = R[id];
      const ok = !!r && ready && h != null && r.home === P[h] && r.away === P[a];
      const res = ok ? r : null;
      return {
        id,
        h,
        a,
        hs,
        as,
        ready,
        r: res,
        stale: !!r && !ok,
        w: res ? (res.h > res.a ? 'h' : res.h < res.a ? 'a' : res.ph > res.pa ? 'h' : 'a') : null,
      };
    };
    const sf1 = tie('sf1', sd[0], sd[3], 1, 4, done),
      sf2 = tie('sf2', sd[1], sd[2], 2, 3, done);
    const win = (t) => (t.w === 'h' ? [t.h, t.hs] : [t.a, t.as]);
    let fin;
    if (sf1.w && sf2.w) {
      let x = win(sf1),
        y = win(sf2);
      if (y[1] < x[1]) [x, y] = [y, x];
      fin = tie('final', x[0], y[0], x[1], y[1], true);
    } else fin = tie('final', null, null, null, null, false);
    const champ = fin.w ? (fin.w === 'h' ? fin.h : fin.a) : null;
    let nextR = null;
    for (let r = 1; r <= 10 && nextR == null; r++) if (M.some((m) => m.r === r && !R[m.id])) nextR = r;
    return { st, rk, played, done, h2h, sf1, sf2, fin, champ, nextR, anyPO: !!(sf1.r || sf2.r || fin.r) };
  }

  function fichInfo() {
    const p = buyer();
    if (p == null) return null;
    const C = S.C,
      E = S.eco,
      sq = squadOf(p),
      val = sq.reduce((s, c) => s + c.pr, 0),
      golds = sq.filter((c) => c.o >= 75).length;
    const wins =
      C.st[p].v + [C.sf1, C.sf2, C.fin].filter((t) => t.w && (t.w === 'h' ? t.h : t.a) === p).length;
    return {
      p,
      sq,
      val,
      golds,
      wins,
      goldOk: E.gold + (E.goldWins > 0 ? Math.floor(wins / E.goldWins) : 0),
      bal: wallet(C, p).total,
    };
  }
  // Motivo por el que no se puede fichar una carta ('' si se puede).
  function why(c, I, pr = price(c.o)) {
    const E = S.eco;
    if (I.sq.some((x) => x.id === c.id)) return 'Ya está en tu plantilla';
    if (I.sq.length >= E.size) return `Plantilla llena (${E.size})`;
    if (c.o >= 75 && c.o > E.goldMax) return `Oro de ${c.o}: el máximo es ${E.goldMax}`;
    if (c.o >= 75 && I.golds >= I.goldOk)
      return `Ya tienes ${I.golds} ${I.golds === 1 ? 'oro' : 'oros'} (máximo ${I.goldOk})`;
    if (I.val + pr > E.cap) return `Pasaría del límite salarial (${cn(E.cap)})`;
    if (pr > I.bal) return `Te faltan ${cn(pr - Math.max(0, I.bal))} monedas`;
    return '';
  }

  const BMIN = 100,
    MARGIN = 0.06,
    SMK = ['tap', 'cor', 'tar', 'pos'],
    MKS = ['w', 'ou', 'btts', 'cs', 'adv', ...SMK];
  const odf = (o) => (o / 100).toFixed(2).replace('.', ',');
  const pct = (p) => Math.round(p * 100) + '%';
  const tsMs = (t) => (t && typeof t.toMillis === 'function' ? t.toMillis() : Number(t) || 0);
  const payout = (b) => Math.floor((b.st * b.o) / 100);
  const odd = (p) => Math.max(101, Math.min(5000, Math.floor(100 / (Math.max(p, 1e-4) * (1 + MARGIN)))));
  function cleanBet(d, id) {
    if (
      !d ||
      !(MB[d.m] || PO[d.m]) ||
      !MKS.includes(d.k) ||
      (d.k === 'adv') !== !!PO[d.m] ||
      typeof d.s !== 'string' ||
      !d.s ||
      d.s.length > 8
    )
      return null;
    if (
      !Number.isInteger(d.o) ||
      d.o < 101 ||
      d.o > 5000 ||
      !Number.isInteger(d.st) ||
      d.st < 1 ||
      d.st > 1e7 ||
      !P.includes(d.h) ||
      !P.includes(d.a)
    )
      return null;
    return { id: String(id), m: d.m, k: d.k, s: d.s, o: d.o, st: d.st, h: d.h, a: d.a, t: tsMs(d.t) };
  }

  const mName = (id) => (MB[id] ? `Jornada ${MB[id].r}` : PO[id]);
  const isOpen = (id) => !S.res[id] && !S.locks.has(id);
  // ---- Estadísticas de los partidos ----
  const cards = (s) =>
    s.ama || s.roj ? [0, 1].map((i) => (s.ama ? s.ama[i] : 0) + (s.roj ? s.roj[i] : 0)) : null;

  function cleanStat(id, d) {
    if (
      !d ||
      typeof d !== 'object' ||
      !(MB[id] || PO[id]) ||
      !P.includes(d.h) ||
      !P.includes(d.a) ||
      d.h === d.a
    )
      return null;
    if (MB[id] && (P[MB[id].h] !== d.h || P[MB[id].a] !== d.a)) return null;
    const o = { h: d.h, a: d.a, s: {}, ia: !!d.ia, n: d.n === true, t: typeof d.t === 'number' ? d.t : 0 };
    if (!o.n && d.s && typeof d.s === 'object')
      for (const [k] of SK) {
        const v = d.s[k],
          m = SKM[k];
        if (
          Array.isArray(v) &&
          v.length === 2 &&
          v.every((x) => typeof x === 'number' && x >= 0 && x <= m.max && (m.dec || Number.isInteger(x)))
        )
          o.s[k] = [v[0], v[1]];
      }
    return o.n || Object.keys(o.s).length ? o : null;
  }

  function statAgg(C) {
    const Q = P.map(() => ({ n: 0, f: {}, c: {}, k: {}, g: 0, xg: 0, nx: 0 })),
      L = [];
    const add = (id, h, a, r) => {
      const st = S.stats[id];
      if (!st || st.n || st.h !== P[h] || st.a !== P[a]) return;
      L.push({ id, h, a, r, st });
      [
        [h, 0],
        [a, 1],
      ].forEach(([p, me]) => {
        const x = Q[p];
        x.n++;
        for (const k in st.s) {
          x.f[k] = (x.f[k] || 0) + st.s[k][me];
          x.c[k] = (x.c[k] || 0) + st.s[k][1 - me];
          x.k[k] = (x.k[k] || 0) + 1;
        }
        if (st.s.xg) {
          x.xg += st.s.xg[me];
          x.g += me ? r.a : r.h;
          x.nx++;
        }
      });
    };
    for (const m of C.played) add(m.id, m.h, m.a, S.res[m.id]);
    for (const t of [C.sf1, C.sf2, C.fin]) if (t && t.r && t.h != null) add(t.id, t.h, t.a, t.r);
    L.sort((x, y) => (y.r.t || 0) - (x.r.t || 0));
    return {
      P: Q,
      L,
      first: Math.min(
        Infinity,
        ...Object.values(S.stats)
          .filter((s) => !s.n)
          .map((s) => s.t || 0),
      ),
    };
  }
  // Tiros a puerta, córners y tarjetas que se esperan de cada jugador (mismo método que los goles) y su posesión media.
  const SPRI = { tap: 4.5, cor: 4, tar: 1.2 };
  function smodel(C) {
    const L = (C.sa || statAgg(C)).L,
      o = {},
      K = 2.5;
    for (const k of ['tap', 'cor', 'tar']) {
      const ms = L.map((x) => {
        const v = k === 'tar' ? cards(x.st.s) : x.st.s[k];
        return v && { h: x.h, a: x.a, v };
      }).filter(Boolean);
      if (!ms.length) continue;
      const mu = (ms.reduce((t, x) => t + x.v[0] + x.v[1], 0) + SPRI[k] * 8) / (2 * ms.length + 8);
      o[k] = {
        mu,
        st: P.map((_, p) => {
          let w = 0,
            f = 0,
            c = 0;
          for (const x of ms) {
            if (x.h !== p && x.a !== p) continue;
            const hm = x.h === p;
            f += hm ? x.v[0] : x.v[1];
            c += hm ? x.v[1] : x.v[0];
            w++;
          }
          return { att: (f + K * mu) / (w + K) / mu, def: (c + K * mu) / (w + K) / mu };
        }),
      };
    }
    const pm = L.filter((x) => x.st.s.pos);
    if (pm.length)
      o.pos = P.map((_, p) => {
        let w = 0,
          d = 0;
        for (const x of pm) {
          if (x.h !== p && x.a !== p) continue;
          d += (x.h === p ? x.st.s.pos[0] : x.st.s.pos[1]) - 50;
          w++;
        }
        return d / (w + K);
      });
    return o;
  }
  const Phi = (z) => {
    const t = 1 / (1 + 0.2316419 * Math.abs(z)),
      q =
        0.3989423 *
        Math.exp((-z * z) / 2) *
        t *
        (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z > 0 ? 1 - q : q;
  };
  function sprobs(h, a, B) {
    const sm = B.sm,
      o = {};
    for (const k of ['tap', 'cor', 'tar'])
      if (sm[k]) {
        const m = sm[k],
          l = Math.min(60, Math.max(0.3, m.mu * (m.st[h].att * m.st[a].def + m.st[a].att * m.st[h].def)));
        // Línea x,5 cuya probabilidad de «más» queda más cerca del 50 % (reparto de Poisson del total de los dos).
        const N = Math.ceil(l * 3 + 20),
          pv = [Math.exp(-l)];
        for (let i = 1; i < N; i++) pv.push((pv[i - 1] * l) / i);
        let cum = 0,
          best = null;
        for (let x = 0; x < N - 1; x++) {
          cum += pv[x];
          const po = 1 - cum;
          if (!best || Math.abs(po - 0.5) < Math.abs(best.pO - 0.5)) best = { L: x + 0.5, pO: po };
        }
        o[k] = { l, ...best };
      }
    if (sm.pos) {
      const E = Math.min(78, Math.max(22, 50 + sm.pos[h] - sm.pos[a]));
      o.pos = { E, pH: Math.min(0.97, Math.max(0.03, Phi((E - 50) / 7))) };
    }
    return o;
  }
  // Fuerza de cada jugador: goles que marca y que encaja por partido, con más peso a los partidos recientes
  // y partiendo de la media de la liga (con pocos partidos todos se parecen a la media).
  function model(C) {
    // Si el partido tiene estadísticas, cuenta a medias lo que marcó y sus goles esperados (xG): así pesa menos la suerte.
    const xg = (id, h, a) => {
      const s = S.stats[id];
      return s && !s.n && s.h === P[h] && s.a === P[a] && s.s.xg ? s.s.xg : null;
    };
    const ms = M.filter((m) => S.res[m.id])
      .map((m) => {
        const r = S.res[m.id],
          x = xg(m.id, m.h, m.a);
        return {
          h: m.h,
          a: m.a,
          gh: x ? (r.h + x[0]) / 2 : r.h,
          ga: x ? (r.a + x[1]) / 2 : r.a,
          r: m.r,
          t: r.t,
        };
      })
      .sort((x, y) => x.r - y.r || x.t - y.t);
    for (const t of [C.sf1, C.sf2, C.fin])
      if (t.r) {
        const f = t.r.et ? 0.75 : 1,
          x = xg(t.id, t.h, t.a);
        ms.push({
          h: t.h,
          a: t.a,
          gh: (x ? (t.r.h + x[0]) / 2 : t.r.h) * f,
          ga: (x ? (t.r.a + x[1]) / 2 : t.r.a) * f,
        });
      }
    const n = ms.length,
      G = ms.reduce((s, x) => s + x.gh + x.ga, 0),
      PRI = 1.6,
      K = 2.5,
      DEC = 0.85;
    const mu = (G + PRI * 8) / (2 * n + 8);
    const st = P.map((_, p) => {
      let w = 0,
        f = 0,
        c = 0,
        k = 0;
      for (let j = n - 1; j >= 0; j--) {
        const x = ms[j];
        if (x.h !== p && x.a !== p) continue;
        const q = DEC ** k++,
          hm = x.h === p;
        f += q * (hm ? x.gh : x.ga);
        c += q * (hm ? x.ga : x.gh);
        w += q;
      }
      return { att: (f + K * mu) / (w + K) / mu, def: (c + K * mu) / (w + K) / mu };
    });
    return { ms, mu, st, sm: smodel(C) };
  }
  // Probabilidades de un partido: goles esperados de cada uno (con los cara a cara) y reparto de Poisson.
  function probs(h, a, B) {
    let lh = B.mu * B.st[h].att * B.st[a].def,
      la = B.mu * B.st[a].att * B.st[h].def;
    const hh = B.ms.filter((x) => (x.h === h && x.a === a) || (x.h === a && x.a === h));
    if (hh.length) {
      const W = 4;
      let gh = 0,
        ga = 0;
      for (const x of hh) {
        gh += x.h === h ? x.gh : x.ga;
        ga += x.h === h ? x.ga : x.gh;
      }
      lh = (lh * W + gh) / (W + hh.length);
      la = (la * W + ga) / (W + hh.length);
    }
    lh = Math.min(6, Math.max(0.2, lh));
    la = Math.min(6, Math.max(0.2, la));
    const N = 16,
      pois = (l) => {
        const v = [Math.exp(-l)];
        for (let i = 1; i < N; i++) v.push((v[i - 1] * l) / i);
        const s = v.reduce((x, y) => x + y, 0);
        return v.map((x) => x / s);
      };
    const ph = pois(lh),
      pa = pois(la),
      tot = Array(2 * N).fill(0),
      sc = [];
    let pH = 0,
      pD = 0,
      pA = 0,
      pB = 0;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const q = ph[i] * pa[j];
        if (i > j) pH += q;
        else if (i < j) pA += q;
        else pD += q;
        if (i && j) pB += q;
        tot[i + j] += q;
        sc.push([i, j, q]);
      }
    let L = 0.5,
      pO = 1;
    for (let x = 0.5; x < 12; x++) {
      let o = 0;
      for (let g = x + 0.5; g < tot.length; g++) o += tot[g];
      if (Math.abs(o - 0.5) < Math.abs(pO - 0.5)) {
        L = x;
        pO = o;
      }
    }
    sc.sort((x, y) => y[2] - x[2]);
    return { lh, la, pH, pD, pA, pB, L, pO, sc: sc.slice(0, 9) };
  }
  function bMatch(id, C, B) {
    let h,
      a,
      r,
      ready = true,
      sub;
    if (PO[id]) {
      const t = id === 'final' ? C.fin : C[id];
      h = t.h;
      a = t.a;
      r = t.r;
      ready = t.ready && h != null;
      sub = id === 'final' ? 'Partido único' : id === 'sf1' ? '1º contra 4º' : '2º contra 3º';
    } else {
      const m = MB[id];
      h = m.h;
      a = m.a;
      r = S.res[id] || null;
      sub = `${m.r <= 5 ? 'Ida' : 'Vuelta'} · partido ${m.n}`;
    }
    const closed = r ? 'played' : !ready ? 'wait' : S.res[id] || S.locks.has(id) ? 'lock' : '';
    return {
      id,
      po: !!PO[id],
      h,
      a,
      r,
      closed,
      label: mName(id),
      sub,
      pr: ready && !r ? probs(h, a, B) : null,
      ps: ready && !r && !PO[id] && B.sm ? sprobs(h, a, B) : null,
    };
  }
  function markets(x) {
    const { h, a, pr } = x;
    if (!pr) return [];
    if (x.po) {
      const q = pr.pH + pr.pD / 2;
      return [
        {
          k: 'adv',
          t: x.id === 'final' ? 'Campeón' : 'Pasa a la final',
          opts: [
            ['h', P[h], q],
            ['a', P[a], 1 - q],
          ],
        },
      ];
    }
    const L = String(pr.L).replace('.', ',');
    const out = [
      {
        k: 'w',
        t: 'Resultado',
        opts: [
          ['h', `Gana ${P[h]}`, pr.pH],
          ['d', 'Empate', pr.pD],
          ['a', `Gana ${P[a]}`, pr.pA],
        ],
      },
      {
        k: 'ou',
        t: 'Goles entre los dos',
        opts: [
          [`o${pr.L}`, `Más de ${L}`, pr.pO],
          [`u${pr.L}`, `Menos de ${L}`, 1 - pr.pO],
        ],
      },
      {
        k: 'btts',
        t: '¿Marcan los dos?',
        opts: [
          ['y', 'Sí, los dos', pr.pB],
          ['n', 'No', 1 - pr.pB],
        ],
      },
      {
        k: 'cs',
        t: `Resultado exacto (${P[h]} – ${P[a]})`,
        opts: pr.sc.map(([i, j, q]) => [`${i}-${j}`, `${i}-${j}`, q]),
      },
    ];
    const ps = x.ps || {},
      sl = (n) => String(n).replace('.', ',');
    for (const [k, t] of [
      ['tap', 'Tiros a puerta entre los dos'],
      ['cor', 'Córners entre los dos'],
      ['tar', 'Tarjetas entre los dos (amarillas y rojas)'],
    ])
      if (ps[k])
        out.push({
          k,
          t,
          opts: [
            [`o${ps[k].L}`, `Más de ${sl(ps[k].L)}`, ps[k].pO],
            [`u${ps[k].L}`, `Menos de ${sl(ps[k].L)}`, 1 - ps[k].pO],
          ],
        });
    if (ps.pos)
      out.push({
        k: 'pos',
        t: '¿Quién tendrá más posesión?',
        opts: [
          ['h', P[h], ps.pos.pH],
          ['a', P[a], 1 - ps.pos.pH],
        ],
      });
    return out;
  }
  function bDesc(b) {
    const W = (s) => (s === 'h' ? b.h : b.a),
      O = (s) => (s === 'h' ? b.a : b.h);
    if (b.k === 'w') return b.s === 'd' ? `Empate ${b.h}-${b.a}` : `Gana ${W(b.s)} a ${O(b.s)}`;
    if (b.k === 'ou')
      return `${b.s[0] === 'o' ? 'Más' : 'Menos'} de ${b.s.slice(1).replace('.', ',')} goles en ${b.h}-${b.a}`;
    if (b.k === 'btts') return `${b.s === 'y' ? 'Marcan' : 'No marcan'} los dos en ${b.h}-${b.a}`;
    if (b.k === 'cs') return `Resultado exacto ${b.h} ${b.s} ${b.a}`;
    if (b.k === 'pos') return `Más posesión: ${W(b.s)} contra ${O(b.s)}`;
    if (SMK.includes(b.k))
      return `${b.s[0] === 'o' ? 'Más' : 'Menos'} de ${b.s.slice(1).replace('.', ',')} ${{ tap: 'tiros a puerta', cor: 'córners', tar: 'tarjetas' }[b.k]} en ${b.h}-${b.a}`;
    return `${b.m === 'final' ? 'Campeón' : 'Pasa a la final'}: ${W(b.s)} contra ${O(b.s)}`;
  }
  // Resultado de una apuesta: pendiente, ganada, perdida o anulada (en el playoff, si el cruce ya no es el mismo).
  function settle(b, C) {
    let r, w;
    if (PO[b.m]) {
      const t = b.m === 'final' ? C.fin : C[b.m];
      if (!t.r) return { st: 'pend' };
      if (P[t.h] !== b.h || P[t.a] !== b.a) return { st: 'void', t: t.r.t };
      r = t.r;
      w = t.w;
    } else {
      r = S.res[b.m];
      if (!r) return { st: 'pend' };
    }
    // Apuestas de estadísticas: se cobran al guardar las estadísticas del partido; sin ellas (o sin ese dato) se anulan.
    if (SMK.includes(b.k)) {
      const st = S.stats[b.m],
        t = (st && st.t) || r.t;
      if (st && st.n) return { st: 'void', t, why: 'stats' };
      if (!st || st.h !== b.h || st.a !== b.a) return { st: 'pend', why: 'stats' };
      const v = b.k === 'tar' ? cards(st.s) : st.s[b.k];
      if (!v) return { st: 'void', t, why: 'stats' };
      if (b.k === 'pos')
        return v[0] === v[1]
          ? { st: 'void', t, why: 'tie' }
          : { st: b.s === (v[0] > v[1] ? 'h' : 'a') ? 'won' : 'lost', t };
      const L = parseFloat(b.s.slice(1)),
        T = v[0] + v[1];
      return { st: (b.s[0] === 'o' ? T > L : T < L) ? 'won' : 'lost', t };
    }
    let ok = false;
    if (b.k === 'w') ok = b.s === (r.h > r.a ? 'h' : r.h < r.a ? 'a' : 'd');
    else if (b.k === 'ou') {
      const L = parseFloat(b.s.slice(1)),
        T = r.h + r.a;
      ok = b.s[0] === 'o' ? T > L : T < L;
    } else if (b.k === 'btts') ok = (r.h > 0 && r.a > 0) === (b.s === 'y');
    else if (b.k === 'cs') ok = b.s === `${r.h}-${r.a}`;
    else ok = b.s === w;
    return { st: ok ? 'won' : 'lost', t: r.t };
  }
  function betInfo(C) {
    const p = buyer();
    if (p == null) return null;
    return { p, bal: wallet(C, p).total, bets: betsOf(p) };
  }
  // Motivo por el que no se puede hacer una apuesta ('' si se puede).
  function bWhy(x, k, s, I) {
    const E = S.eco;
    if (!E.betMax) return 'Las apuestas están desactivadas';
    if (x.closed === 'played') return 'Partido jugado';
    if (x.closed === 'wait') return 'Se abre cuando se fijen los cruces';
    if (x.closed === 'lock') return 'Apuestas cerradas';
    if (!I) return '';
    const side = x.h === I.p ? 'h' : x.a === I.p ? 'a' : null;
    if (side) {
      if (!E.betOwn) return 'No puedes apostar en tus partidos';
      if (!((k === 'w' || k === 'adv') && s === side))
        return 'En tu partido solo puedes apostar a que ganas tú';
    }
    const used = I.bets.filter((b) => b.m === x.id).reduce((t, b) => t + b.st, 0);
    if (E.betMax - used < BMIN) return `Ya has apostado el máximo en este partido (${cn(E.betMax)})`;
    if (I.bal < BMIN) return 'No te quedan monedas para apostar';
    return '';
  }

  return {
    PRICE,
    MARGIN,
    P,
    pad,
    M,
    MB,
    PO,
    ECO0,
    ECOK,
    SK,
    SKM,
    price,
    okInt,
    cn,
    clean,
    cleanEco,
    cleanSquad,
    wallet,
    compute,
    fichInfo,
    why,
    BMIN,
    SMK,
    MKS,
    odf,
    pct,
    tsMs,
    payout,
    odd,
    cleanBet,
    mName,
    isOpen,
    cards,
    cleanStat,
    statAgg,
    model,
    bMatch,
    markets,
    bDesc,
    settle,
    betInfo,
    bWhy,
  };
};
