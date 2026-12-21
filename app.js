{
  const S = {};
  const {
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
  } = leagueEngine(S, {
    myP: () => myP(),
    buyer: () => buyer(),
    squadOf: (p) => squadOf(p),
    betsOf: (p) => betsOf(p),
  });
  const $ = (s) => document.querySelector(s);
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const AB = ['JO', 'GA', 'PA', 'MA', 'NI', 'JA'];
  const COL = ['#d93636', '#1f68d6', '#ef8a17', '#7448d1', '#0d9a8c', '#e5b511'];
  const TX = ['#fff', '#fff', '#1d1200', '#fff', '#fff', '#1d1400'];
  // Calendario a doble vuelta (tablas de Berger): cada jornada juegan los seis, cada cruce una vez en casa y otra fuera.
  const VIEWS = [
    'inicio',
    'club',
    'clasificacion',
    'jornadas',
    'resultados',
    'estadisticas',
    'playoff',
    'apuestas',
    'fichajes',
    'perfil',
    'jugador',
    'entrar',
    'admin',
  ];
  const KEY = 'fifa-league-v1';
  const KL = { v: 'V', e: 'E', d: 'D' };
  // Monedas de la liga (ficticias, sin dinero real) y reglas de la plantilla. El organizador puede cambiarlas.
  const ECOL = 'fifa-league-eco',
    SQL = 'fifa-league-squads',
    BTL = 'fifa-league-bets',
    LUL = 'fifa-league-lineups';
  // Formaciones de EA SPORTS FC 27. Cada línea va de izquierda a derecha y de la defensa al ataque; el portero va aparte.
  const B4 = ['LI', 'DFC', 'DFC', 'LD'],
    B5 = ['LI', 'DFC', 'DFC', 'DFC', 'LD'];
  const FORMS = [
    ['3-1-4-2', '', [['DFC', 'DFC', 'DFC'], ['MCD'], ['MI', 'MC', 'MC', 'MD'], ['DC', 'DC']]],
    ['3-4-1-2', '', [['DFC', 'DFC', 'DFC'], ['MI', 'MC', 'MC', 'MD'], ['MCO'], ['DC', 'DC']]],
    ['3-4-2-1', '', [['DFC', 'DFC', 'DFC'], ['MI', 'MC', 'MC', 'MD'], ['MCO', 'MCO'], ['DC']]],
    [
      '3-4-3',
      '',
      [
        ['DFC', 'DFC', 'DFC'],
        ['MI', 'MC', 'MC', 'MD'],
        ['EI', 'DC', 'ED'],
      ],
    ],
    ['3-5-2', '', [['DFC', 'DFC', 'DFC'], ['MI', 'MCD', 'MCD', 'MD'], ['MCO'], ['DC', 'DC']]],
    ['4-1-2-1-2', 'abierta', [B4, ['MCD'], ['MI', 'MD'], ['MCO'], ['DC', 'DC']]],
    ['4-1-2-1-2 (2)', 'cerrada', [B4, ['MCD'], ['MC', 'MC'], ['MCO'], ['DC', 'DC']]],
    ['4-1-3-2', '', [B4, ['MCD'], ['MI', 'MC', 'MD'], ['DC', 'DC']]],
    ['4-1-4-1', '', [B4, ['MCD'], ['MI', 'MC', 'MC', 'MD'], ['DC']]],
    ['4-2-1-3', '', [B4, ['MCD', 'MCD'], ['MCO'], ['EI', 'DC', 'ED']]],
    ['4-2-2-2', '', [B4, ['MCD', 'MCD'], ['MCO', 'MCO'], ['DC', 'DC']]],
    ['4-2-3-1', 'cerrada', [B4, ['MCD', 'MCD'], ['MCO', 'MCO', 'MCO'], ['DC']]],
    ['4-2-3-1 (2)', 'abierta', [B4, ['MCD', 'MCD'], ['MI', 'MCO', 'MD'], ['DC']]],
    ['4-2-4', '', [B4, ['MC', 'MC'], ['EI', 'DC', 'DC', 'ED']]],
    ['4-3-1-2', '', [B4, ['MC', 'MC', 'MC'], ['MCO'], ['DC', 'DC']]],
    ['4-3-2-1', '', [B4, ['MC', 'MC', 'MC'], ['MCO', 'MCO'], ['DC']]],
    ['4-3-3', 'en línea', [B4, ['MC', 'MC', 'MC'], ['EI', 'DC', 'ED']]],
    ['4-3-3 (2)', 'con pivote', [B4, ['MC', 'MCD', 'MC'], ['EI', 'DC', 'ED']]],
    ['4-3-3 (3)', 'defensiva', [B4, ['MCD', 'MC', 'MCD'], ['EI', 'DC', 'ED']]],
    ['4-3-3 (4)', 'ofensiva', [B4, ['MC', 'MCO', 'MC'], ['EI', 'DC', 'ED']]],
    ['4-4-1-1', 'con mediapunta', [B4, ['MI', 'MC', 'MC', 'MD'], ['MCO'], ['DC']]],
    ['4-4-2', 'en línea', [B4, ['MI', 'MC', 'MC', 'MD'], ['DC', 'DC']]],
    ['4-4-2 (2)', 'con pivotes', [B4, ['MI', 'MCD', 'MCD', 'MD'], ['DC', 'DC']]],
    ['4-5-1', 'ofensiva', [B4, ['MI', 'MC', 'MD'], ['MCO', 'MCO'], ['DC']]],
    ['4-5-1 (2)', 'en línea', [B4, ['MI', 'MC', 'MC', 'MC', 'MD'], ['DC']]],
    ['5-2-1-2', '', [B5, ['MC', 'MC'], ['MCO'], ['DC', 'DC']]],
    ['5-2-3', '', [B5, ['MC', 'MC'], ['EI', 'DC', 'ED']]],
    ['5-3-2', '', [B5, ['MC', 'MC', 'MC'], ['DC', 'DC']]],
    ['5-4-1', 'en línea', [B5, ['MI', 'MC', 'MC', 'MD'], ['DC']]],
  ];
  const F0 = '4-3-3';
  const POSN = {
    POR: 'Portero',
    LI: 'Lateral izquierdo',
    DFC: 'Defensa central',
    LD: 'Lateral derecho',
    MCD: 'Mediocentro defensivo',
    MC: 'Mediocentro',
    MCO: 'Mediocentro ofensivo',
    MI: 'Medio izquierdo',
    MD: 'Medio derecho',
    EI: 'Exterior izquierdo',
    ED: 'Exterior derecho',
    DC: 'Delantero centro',
  };
  // Altura de cada posición en el campo (0 = portería rival, 100 = la propia) y bandas.
  const LY = {
      POR: 91,
      DFC: 76,
      LI: 71,
      LD: 71,
      MCD: 63,
      MC: 49,
      MI: 45,
      MD: 45,
      MCO: 34,
      EI: 21,
      ED: 21,
      DC: 12,
    },
    WL = new Set(['LI', 'MI', 'EI']),
    WR = new Set(['LD', 'MD', 'ED']);
  function slots(f) {
    const F = FORMS.find((x) => x[0] === f) || FORMS.find((x) => x[0] === F0),
      out = [{ pos: 'POR', x: 50, y: LY.POR }];
    for (const line of F[2]) {
      const k = line.filter((p) => !WL.has(p) && !WR.has(p)).length,
        g = k === 2 ? 24 : k === 3 ? 20 : 16;
      let j = 0;
      for (const p of line)
        out.push({ pos: p, y: LY[p], x: WL.has(p) ? 12 : WR.has(p) ? 88 : 50 - (g * (k - 1)) / 2 + g * j++ });
    }
    return out;
  }
  // Estadísticas de cada partido: se leen con IA de la foto de la pantalla de estadísticas o se apuntan a mano.
  const STK = 'fifa-league-stats',
    LECTOR = String(window.FIFA_LECTOR || '').replace(/\/+$/, '');
  // Cuenta: mem = jugador de la cuenta (members/{uid}; undefined mientras se comprueba).
  // Quién es el dueño de cada jugador y su nombre de usuario están en S.claims (público).
  const A0 = () => ({
    mem: undefined,
    old: false,
    admin: false,
    mems: [],
    code: undefined,
    moves: [],
    squad: [],
    lu: null,
    bets: [],
    hist: [],
    fav: null,
  });
  Object.assign(S, {
    res: {},
    mode: 'local',
    backend: 'local',
    user: null,
    canWrite: true,
    slow: false,
    dbErr: false,
    filter: -1,
    pick: null,
    partied: false,
    C: null,
    raf: 0,
    eco: { ...ECO0 },
    acct: A0(),
    squads: {},
    bets: {},
    locks: new Set(),
    bj: null,
    stats: {},
    ms: null,
    claims: undefined,
    claimsErr: false,
    reg: false,
    am: 'login',
    back: null,
    lus: {},
    prof: {},
    profErr: false,
    pub: {},
    pubErr: false,
    hist: {},
    favs: [],
    cmp: [],
  });
  // Fase 6: perfil público (foto, equipo favorito, formación principal), historial del mercado y cartas favoritas.
  const PRL = 'fifa-league-profiles',
    HSL = 'fifa-league-history',
    FVL = 'fifa-league-favs',
    HMAX = 120,
    FMAX = 60,
    PHMAX = 60000;
  const PHRX = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
  // Precio de cada carta en monedas de la liga según su media, y tipo de carta (oro 75+, plata 65-74, bronce).
  const tier = (o) => (o >= 75 ? 'g' : o >= 65 ? 's' : 'b');
  const TN = { g: 'oro', s: 'plata', b: 'bronce' };
  const GRP = {
    POR: 0,
    LD: 1,
    LI: 1,
    DFC: 1,
    CAD: 1,
    CAI: 1,
    MCD: 2,
    MC: 2,
    MCO: 2,
    MD: 2,
    MI: 2,
    ED: 3,
    EI: 3,
    DC: 3,
    SD: 3,
  };
  const IMG0 = 'https://ratings-images-prod.pulse.ea.com/FC25/full/player-portraits/p{id}.png?padding=0.7';
  let db = null,
    FB = null;
  const FBV = '12.6.0';

  const sg = (n) => (n > 0 ? '+' + n : String(n));
  const dec = (n) => n.toFixed(1).replace('.', ',');
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const lst = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1]);
  // La foto de perfil se guarda como texto (data:image/jpeg;base64,…); para pintarla en muchos sitios se usa una URL blob corta.
  const PHU = {};
  function phUrl(p) {
    const d = S.prof[p] && S.prof[p].ph,
      c = PHU[p];
    if (!d) {
      if (c) {
        URL.revokeObjectURL(c.url);
        delete PHU[p];
      }
      return '';
    }
    if (c && c.src === d) return c.url;
    try {
      const [h, b] = d.split(','),
        bin = atob(b),
        u = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([u], { type: h.slice(5, h.indexOf(';')) }));
      if (c) URL.revokeObjectURL(c.url);
      PHU[p] = { src: d, url };
      return url;
    } catch (e) {
      return '';
    }
  }
  const av = (i, c = '') => {
    const u = phUrl(i);
    return `<span class="av ${c}${u ? ' ph' : ''}" style="--c:${COL[i]};--t:${TX[i]}${u ? `;background-image:url(${u})` : ''}" aria-hidden="true">${AB[i]}</span>`;
  };
  const bigAv = (p) => {
    const u = phUrl(p);
    return u ? `<img class="pfimg" src="${u}" alt="Foto de ${P[p]}">` : av(p, 'xl');
  };
  const canEdit = () => S.canWrite && S.mode !== 'loading';
  const needLogin = () => S.backend === 'fb' && S.mode === 'shared' && !S.user;
  const fbOn = () => S.backend === 'fb' && S.mode === 'shared';
  // Estado de la cuenta: out (sin entrar), checking, old (reglas antiguas), unlinked (sin jugador), noname (cuenta
  // antigua sin nombre de usuario), lost (su jugador es ahora de otra cuenta) o linked.
  function acctSt() {
    const a = S.acct;
    if (!S.user) return 'out';
    if (S.reg) return 'checking';
    if (a.old) return 'old';
    if (a.mem === undefined) return 'checking';
    if (!a.mem) return 'unlinked';
    if (S.claimsErr) return 'linked';
    if (S.claims === undefined) return 'checking';
    const c = S.claims[a.mem.p];
    return !c ? 'noname' : c.u !== S.user.uid ? 'lost' : 'linked';
  }
  const myP = () => (fbOn() && acctSt() === 'linked' ? S.acct.mem.p : null);
  const needLink = () =>
    fbOn() && !!S.user && !S.acct.admin && ['unlinked', 'noname', 'lost'].includes(acctSt());
  const uname = (p) => (S.backend === 'fb' && S.claims && S.claims[p] ? S.claims[p].n : '');
  const acctMsg = (w) => {
    const st = acctSt();
    return st === 'old'
      ? `Todavía no se puede ${w}: el organizador tiene que publicar las reglas nuevas en Firebase.`
      : st === 'lost'
        ? 'Tu jugador pertenece ahora a otra cuenta. Si es un error, habla con el organizador.'
        : st === 'noname'
          ? `Para ${w}, elige antes tu nombre de usuario en Mi perfil.`
          : `Para ${w}, termina de crear tu cuenta en Mi perfil: elige tu nombre de usuario y qué jugador eres.`;
  };
  const canTry = () => canEdit() || needLogin() || needLink();
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sgc = (n) => (n > 0 ? '+' + cn(n) : cn(n));
  const fd = (t) =>
    t > 1e12 ? new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) : '';

  function lsLoad() {
    try {
      const j = JSON.parse(localStorage.getItem(KEY) || '{}');
      const out = {};
      if (j && j.results && typeof j.results === 'object')
        for (const [k, v] of Object.entries(j.results)) {
          const c = clean(k, v);
          if (c) out[k] = c;
        }
      return out;
    } catch (e) {
      return {};
    }
  }
  function lsSave() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: 1, results: S.res }));
    } catch (e) {}
  }
  function ecoLoad() {
    try {
      return cleanEco(JSON.parse(localStorage.getItem(ECOL) || 'null'));
    } catch (e) {
      return { ...ECO0 };
    }
  }
  function squadsLoad() {
    try {
      const j = JSON.parse(localStorage.getItem(SQL) || '{}'),
        o = {};
      P.forEach((_, i) => {
        o[i] = cleanSquad(j[i]);
      });
      return o;
    } catch (e) {
      return {};
    }
  }
  // Las plantillas son públicas: las de los demás llegan a S.pub; la propia, a S.acct (también con las reglas antiguas).
  const pubOf = (p) => S.pub[p] || { sq: [], lu: null, h: [] };
  const squadOf = (p) => (fbOn() ? (myP() === p ? S.acct.squad : pubOf(p).sq) : S.squads[p] || []);
  const histOf = (p) => (fbOn() ? (myP() === p ? S.acct.hist : pubOf(p).h) : S.hist[p] || []);
  function cleanHist(a) {
    return Array.isArray(a)
      ? a
          .filter(
            (x) =>
              x &&
              (x.k === 'c' || x.k === 'v') &&
              Number.isInteger(x.id) &&
              typeof x.n === 'string' &&
              Number.isInteger(x.o) &&
              Number.isInteger(x.pr) &&
              x.pr >= 0,
          )
          .map((x) => ({ k: x.k, id: x.id, n: x.n.slice(0, 60), o: x.o, pr: x.pr, t: Number(x.t) || 0 }))
          .slice(-HMAX)
      : [];
  }
  function histLoad() {
    try {
      const j = JSON.parse(localStorage.getItem(HSL) || '{}'),
        o = {};
      P.forEach((_, i) => {
        o[i] = cleanHist(j[i]);
      });
      return o;
    } catch (e) {
      return {};
    }
  }
  // Historial para enseñar: compras y ventas guardadas y, para los fichajes de antes de la fase 6, la fecha de compra de la carta.
  function histView(p) {
    const h = histOf(p),
      L = h.slice();
    for (const c of squadOf(p))
      if (!h.some((x) => x.k === 'c' && x.id === c.id && x.t === c.t))
        L.push({ k: 'c', id: c.id, n: c.n, o: c.o, pr: c.pr, t: c.t });
    return L.sort((a, b) => b.t - a.t);
  }
  function cleanProf(d) {
    if (!d || typeof d !== 'object') return null;
    const o = {};
    if (typeof d.ph === 'string' && d.ph.length <= PHMAX && PHRX.test(d.ph)) o.ph = d.ph;
    if (Number.isInteger(d.tm) && d.tm >= 0) o.tm = d.tm;
    if (typeof d.tn === 'string' && d.tn) o.tn = d.tn.slice(0, 60);
    if (typeof d.f === 'string' && FORMS.some((x) => x[0] === d.f)) o.f = d.f;
    return o;
  }
  function profsLoad() {
    try {
      const j = JSON.parse(localStorage.getItem(PRL) || '{}'),
        o = {};
      P.forEach((_, i) => {
        const c = cleanProf(j[i]);
        if (c) o[i] = c;
      });
      return o;
    } catch (e) {
      return {};
    }
  }
  function favLoad() {
    try {
      const j = JSON.parse(localStorage.getItem(FVL) || '[]');
      return Array.isArray(j) ? j.filter(Number.isInteger).slice(0, FMAX) : [];
    } catch (e) {
      return [];
    }
  }
  const cleanFav = (a) => (Array.isArray(a) ? a.filter(Number.isInteger).slice(0, FMAX) : []);
  // Alineación guardada {f: formación, xi: 11 ids (0 = hueco), bn: 7 ids del banquillo}. Solo vale con jugadores de la plantilla.
  function cleanLu(d, sq) {
    if (!d || typeof d !== 'object' || !FORMS.some((x) => x[0] === d.f)) return null;
    const have = new Set(sq.map((c) => c.id)),
      seen = new Set();
    const ok = (id) => Number.isInteger(id) && have.has(id) && !seen.has(id) && (seen.add(id), true);
    const at = (a, i) => (Array.isArray(a) && ok(a[i]) ? a[i] : 0);
    return {
      f: d.f,
      xi: Array.from({ length: 11 }, (_, i) => at(d.xi, i)),
      bn: Array.from({ length: 7 }, (_, i) => at(d.bn, i)),
    };
  }
  function lusLoad() {
    try {
      const j = JSON.parse(localStorage.getItem(LUL) || '{}');
      return j && typeof j === 'object' ? j : {};
    } catch (e) {
      return {};
    }
  }
  const luOf = (p) => cleanLu(fbOn() ? (myP() === p ? S.acct.lu : pubOf(p).lu) : S.lus[p], squadOf(p));
  function cleanMem(d) {
    const p = d ? P.indexOf(d.p) : -1;
    return p >= 0 ? { p, email: typeof d.email === 'string' ? d.email : '' } : null;
  }

  function cleanMove(d) {
    return d && Number.isInteger(d.amount) && d.amount
      ? { amount: d.amount, note: typeof d.note === 'string' ? d.note.slice(0, 80) : '', t: Number(d.t) || 0 }
      : null;
  }

  // Monedas de un jugador: presupuesto inicial + lo ganado en cada partido + ajustes privados del organizador.

  function form(s) {
    const q = s.seq.slice(-5);
    if (!q.length) return '<span class="mut">—</span>';
    return `<span class="fm">${q.map((x) => `<i class="f${x.k}" title="J${x.m.r}: ${x.f}-${x.c} ${x.home ? 'contra' : 'en casa de'} ${P[x.o]}">${KL[x.k]}</i>`).join('')}</span>`;
  }
  function tbl(C, mini) {
    const cols = mini ? ['PJ', 'DG', 'PTS'] : ['PJ', 'V', 'E', 'D', 'GF', 'GC', 'DG', 'PTS'];
    const tip = {
      PJ: 'Partidos jugados',
      V: 'Victorias',
      E: 'Empates',
      D: 'Derrotas',
      GF: 'Goles a favor',
      GC: 'Goles en contra',
      DG: 'Diferencia de goles',
      PTS: 'Puntos',
    };
    const head = `<tr><th class="l">Pos</th><th class="l">Jugador</th>${cols.map((c) => `<th title="${tip[c]}"${c === 'PTS' ? ' class="pc"' : ''}>${c}</th>`).join('')}<th class="l hs">Forma</th></tr>`;
    const body = C.rk
      .map((s, k) => {
        const v = { PJ: s.pj, V: s.v, E: s.e, D: s.d, GF: s.gf, GC: s.gc, DG: sg(s.dg), PTS: s.pts };
        return `<tr class="${k < 4 ? 'q' : ''}${k === 3 ? ' cut' : ''}"><td class="l"><span class="pos">${k + 1}</span></td><td class="l"><a class="who" href="#jugador/${P[s.i]}">${av(s.i)}${P[s.i]}</a></td>${cols.map((c) => (c === 'PTS' ? `<td class="pc"><b class="pts">${v[c]}</b></td>` : `<td>${v[c]}</td>`)).join('')}<td class="l hs">${form(s)}</td></tr>`;
      })
      .join('');
    return `<div class="scroll"><table class="tb"><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
  }
  function fx(m) {
    const r = S.res[m.id],
      ed = canTry() && (!fbOn() || S.acct.admin || !S.user || (!r && [m.h, m.a].includes(myP()))),
      hw = r && r.h > r.a,
      aw = r && r.a > r.h;
    return `<button type="button" class="fx${ed ? '' : ' ro'}" data-m="${m.id}" aria-label="Jornada ${m.r}: ${P[m.h]} contra ${P[m.a]}${r ? `, ${r.h} a ${r.a}` : ', sin resultado'}"><span class="p home${hw ? ' w' : aw ? ' ls' : ''}"><span class="nm">${P[m.h]}</span>${av(m.h)}</span>${r ? `<span class="sb">${r.h}<i>–</i>${r.a}</span>` : `<span class="sb e">${ed ? '+ Añadir' : 'vs'}</span>`}<span class="p${aw ? ' w' : hw ? ' ls' : ''}">${av(m.a)}<span class="nm">${P[m.a]}</span></span></button>`;
  }
  const jh = (r) => {
    const k = M.filter((m) => m.r === r && S.res[m.id]).length;
    return `<div class="jh"><b>Jornada ${r}</b><span>${r <= 5 ? 'Ida' : 'Vuelta'} · ${k}/3 jugados</span></div>`;
  };
  function champHTML(C) {
    const c = C.champ,
      f = C.fin,
      r = f.r,
      home = c === f.h,
      o = home ? f.a : f.h,
      s = C.st[c];
    const cs = home ? r.h : r.a,
      os = home ? r.a : r.h;
    const how =
      r.ph != null
        ? `en los penaltis (${cs}-${os} y ${home ? r.ph : r.pa}-${home ? r.pa : r.ph} en la tanda)`
        : `por ${cs}-${os}${r.et ? ' en la prórroga' : ''}`;
    return `<section class="champ"><div class="in"><svg class="trophy" viewBox="0 0 120 140" aria-hidden="true"><use href="#cup"/></svg><div><p class="ck">CAMPEÓN DE LA FIFA LEAGUE</p><h2 class="cn">${P[c]}</h2><p class="cd">Ganó la final a ${P[o]} ${how}. Terminó la fase regular ${s.pos}º con ${pl(s.pts, 'punto', 'puntos')}.</p><button type="button" class="btn gold" data-party>Celebrar otra vez</button></div></div></section>`;
  }

  function rHome(C) {
    $('#champHome').innerHTML = C.champ != null ? champHTML(C) : '';
    const n = C.played.length;
    $('#progL').textContent = C.done ? 'Fase regular terminada' : `Fase regular · jornada ${C.nextR}`;
    $('#progN').textContent = `${n} de 30 partidos`;
    $('#segs').innerHTML = Array.from(
      { length: 10 },
      (_, i) =>
        `<div class="seg" title="Jornada ${i + 1}">${[1, 2, 3].map((k) => `<i class="${S.res[`j${pad(i + 1)}-${k}`] ? 'on' : ''}"></i>`).join('')}<b>J${i + 1}</b></div>`,
    ).join('');
    let L;
    if (C.champ != null)
      L = `<svg class="mc" viewBox="0 0 120 140" aria-hidden="true"><use href="#cup"/></svg><div><small>Campeón</small><b>${P[C.champ]}</b><span class="d">Ganador del playoff</span></div>`;
    else if (!n)
      L = `<svg class="ball" viewBox="0 0 40 40" aria-hidden="true"><use href="#ball"/></svg><div><small>Jornada 1</small><b>Todo por decidir</b><span class="d">Apunta el primer resultado para estrenar la tabla.</span></div>`;
    else {
      const a = C.rk[0],
        b = C.rk[1],
        d = a.pts - b.pts;
      L = `${av(a.i, 'lg')}<div><small>${C.done ? 'Primero de la fase regular' : 'Líder'}</small><b>${P[a.i]}</b><span class="d">${pl(a.pts, 'punto', 'puntos')} · DG ${sg(a.dg)}</span><span class="d">${d ? `${pl(d, 'punto', 'puntos')} más que ${P[b.i]}` : `Empatado a puntos con ${P[b.i]}`}</span></div>`;
    }
    $('#leadc').innerHTML = L;
    $('#mini').innerHTML = tbl(C, true);
    if (C.nextR) {
      $('#nextT').textContent = `Próxima jornada: ${C.nextR}`;
      $('#next').innerHTML = `<div class="jc">${jh(C.nextR)}${M.filter((m) => m.r === C.nextR)
        .map(fx)
        .join('')}</div>`;
    } else {
      $('#nextT').textContent = 'Fase regular terminada';
      $('#next').innerHTML =
        `<div class="empty">Las 10 jornadas están completas. <a href="#playoff">Ir al playoff</a></div>`;
    }
    const last = C.played
      .slice()
      .sort((a, b) => S.res[b.id].t - S.res[a.id].t)
      .slice(0, 4);
    $('#last').innerHTML = last.length
      ? last.map((m) => `<div class="lr"><span class="jt">J${m.r}</span>${fx(m)}</div>`).join('')
      : `<div class="empty">Aún no hay resultados. Toca un partido de la jornada para apuntar el marcador.</div>`;
  }
  function rTable(C) {
    $('#full').innerHTML = tbl(C, false);
    $('#h2hNote').textContent = C.h2h
      ? 'Ahora mismo hay jugadores empatados en puntos, diferencia y goles: su orden lo decide el enfrentamiento directo.'
      : '';
  }
  function rJor(C) {
    $('#chips').innerHTML = Array.from({ length: 10 }, (_, i) => {
      const r = i + 1,
        k = M.filter((m) => m.r === r && S.res[m.id]).length;
      return `<button type="button" class="chip${k === 3 ? ' full' : k ? ' part' : ''}" data-jump="${r}" aria-label="Ir a la jornada ${r}, ${k} de 3 jugados">J${r}</button>`;
    }).join('');
    const f = S.filter;
    $('#jgrid').innerHTML = Array.from({ length: 10 }, (_, i) => {
      const r = i + 1;
      return `<div class="jc" id="jc-${r}">${jh(r)}${M.filter(
        (m) => m.r === r && (f < 0 || m.h === f || m.a === f),
      )
        .map(fx)
        .join('')}</div>`;
    }).join('');
  }
  function rRes(C) {
    const n = C.played.length;
    let g = 0,
      hw = 0,
      dr = 0,
      aw = 0;
    for (const m of C.played) {
      const r = S.res[m.id];
      g += r.h + r.a;
      if (r.h > r.a) hw++;
      else if (r.h < r.a) aw++;
      else dr++;
    }
    const pc = (x) => Math.round((x * 100) / n);
    const seg = (x, c) => (x ? `<i class="${c}" style="flex:${x}">${x}</i>` : '');
    $('#rfigs').innerHTML =
      `<div class="fg"><small>Partidos jugados</small><b>${n}<span>/30</span></b></div><div class="fg"><small>Goles marcados</small><b>${g}</b></div><div class="fg"><small>Goles por partido</small><b>${n ? dec(g / n) : '—'}</b></div><div class="fg"><small>Empates</small><b>${dr}</b></div>` +
      `<div class="fg wide"><small>Quién gana: local, empate o visitante</small>${n ? `<div class="split">${seg(hw, 'kh')}${seg(dr, 'kd')}${seg(aw, 'ka')}</div><div class="keys"><span><i class="kh"></i>Gana el local ${pc(hw)}%</span><span><i class="kd"></i>Empate ${pc(dr)}%</span><span><i class="ka"></i>Gana el visitante ${pc(aw)}%</span></div>` : '<p class="note">Aparecerá con el primer resultado.</p>'}</div>`;
    const cell = (i, j) => {
      if (i === j) return '<td class="mxx"></td>';
      const m = M.find((q) => q.h === i && q.a === j),
        r = S.res[m.id];
      const cls = r ? (r.h > r.a ? 'mw' : r.h < r.a ? 'ml' : 'md') : 'mp';
      return `<td class="${cls}"><button type="button" class="mb" data-m="${m.id}" title="Jornada ${m.r}: ${P[i]} contra ${P[j]}">${r ? `${r.h}-${r.a}` : `J${m.r}`}</button></td>`;
    };
    $('#mx').innerHTML =
      `<thead><tr><th></th>${P.map((_, j) => `<th title="${P[j]}">${av(j)}</th>`).join('')}</tr></thead><tbody>${P.map((_, i) => `<tr><th title="${P[i]}">${av(i)}</th>${P.map((_, j) => cell(i, j)).join('')}</tr>`).join('')}</tbody>`;
    const f = S.filter,
      L = C.played.filter((m) => f < 0 || m.h === f || m.a === f);
    let out = '';
    for (let r = 1; r <= 10; r++) {
      const ms = L.filter((m) => m.r === r);
      if (ms.length) out += `<div class="rg"><h3>Jornada ${r}</h3>${ms.map(fx).join('')}</div>`;
    }
    $('#rlist').innerHTML =
      out ||
      `<div class="empty">${n ? `${P[f]} todavía no tiene resultados.` : 'Todavía no se ha jugado ningún partido.'}</div>`;
  }
  function rStats(C) {
    const act = C.st.filter((s) => s.pj);
    const top = (fn, min) => {
      if (!act.length) return null;
      const v = act.map(fn);
      const b = min ? Math.min(...v) : Math.max(...v);
      if (!min && b === 0) return null;
      return { v: b, n: lst(act.filter((_, k) => v[k] === b).map((s) => P[s.i])) };
    };
    const mws = (s) => {
      let b = 0,
        c = 0;
      for (const q of s.seq) {
        c = q.k === 'v' ? c + 1 : 0;
        b = Math.max(b, c);
      }
      return b;
    };
    let big = null;
    for (const m of C.played) {
      const r = S.res[m.id],
        k = [Math.abs(r.h - r.a), r.h + r.a];
      if (k[0] && (!big || k[0] > big.k[0] || (k[0] === big.k[0] && k[1] > big.k[1]))) big = { m, r, k };
    }
    const card = (t, x, f) =>
      `<div class="lc"><small>${t}</small><b>${x ? x.n : '—'}</b><span>${x ? f(x.v) : 'Sin datos todavía'}</span></div>`;
    $('#leaders').innerHTML =
      card(
        'Máximo goleador',
        top((s) => s.gf),
        (v) => pl(v, 'gol a favor', 'goles a favor'),
      ) +
      card(
        'Mejor defensa',
        top((s) => s.gc / s.pj, true),
        (v) => `${dec(v)} goles encajados por partido`,
      ) +
      card(
        'Más victorias',
        top((s) => s.v),
        (v) => pl(v, 'victoria', 'victorias'),
      ) +
      card(
        'Porterías a cero',
        top((s) => s.cs),
        (v) => pl(v, 'partido sin encajar', 'partidos sin encajar'),
      ) +
      card('Mejor racha', top(mws), (v) => pl(v, 'victoria seguida', 'victorias seguidas')) +
      `<div class="lc"><small>Mayor goleada</small><b>${big ? `${P[big.m.h]} ${big.r.h}-${big.r.a} ${P[big.m.a]}` : '—'}</b><span>${big ? `Jornada ${big.m.r} · diferencia de ${big.k[0]}` : 'Sin datos todavía'}</span></div>`;
    $('#fichaNote').innerHTML =
      `Cada jugador tiene su perfil público con sus logros, su ficha (rachas, cara a cara, en casa y fuera) y su plantilla: toca su nombre en la <a href="#clasificacion">clasificación</a> o entra en <a href="#jugador">Jugadores</a>.${fbOn() ? ' Tus monedas y tus apuestas están en <a href="#perfil">Mi perfil</a> y solo las ves tú.' : ''}`;
    const mg = Math.max(1, ...C.st.map((x) => Math.max(x.gf, x.gc)));
    $('#gbars').innerHTML = C.st
      .slice()
      .sort((a, b) => b.gf - a.gf || a.gc - b.gc)
      .map(
        (x) =>
          `<div class="gb"><span class="who">${av(x.i)}${P[x.i]}</span><div class="trk"><i class="gf" style="width:${(x.gf / mg) * 100}%"></i></div><b>${x.gf}</b><div class="trk"><i class="gc" style="width:${(x.gc / mg) * 100}%"></i></div><b>${x.gc}</b></div>`,
      )
      .join('');
    rMS(C);
  }
  function fichaHTML(C, p) {
    const s = C.st[p];
    const recs = (o) => {
      const t = o.v + o.e + o.d;
      return t ? `${o.v}V ${o.e}E ${o.d}D · goles ${o.gf}-${o.gc}` : 'Sin partidos';
    };
    const mt = (q) => (q ? `${q.f}-${q.c} ${q.home ? 'contra' : 'en casa de'} ${P[q.o]} · J${q.m.r}` : '—');
    const bw = s.seq.filter((q) => q.k === 'v').sort((a, b) => b.f - b.c - (a.f - a.c) || b.f - a.f)[0];
    const bl = s.seq.filter((q) => q.k === 'd').sort((a, b) => b.c - b.f - (a.c - a.f) || b.c - a.c)[0];
    let streak = 'Sin partidos';
    if (s.seq.length) {
      const k = s.seq[s.seq.length - 1].k;
      let c = 0;
      for (let j = s.seq.length - 1; j >= 0 && s.seq[j].k === k; j--) c++;
      streak =
        k === 'v'
          ? pl(c, 'victoria seguida', 'victorias seguidas')
          : k === 'e'
            ? pl(c, 'empate seguido', 'empates seguidos')
            : pl(c, 'derrota seguida', 'derrotas seguidas');
    }
    const kv = [
      ['Puntos', s.pts],
      ['Partidos', `${s.pj}<span>/10</span>`],
      ['Puntos por partido', s.pj ? dec(s.pts / s.pj) : '—'],
      ['% victorias', s.pj ? Math.round((s.v * 100) / s.pj) + '%' : '—'],
      ['Goles a favor', s.gf],
      ['Goles en contra', s.gc],
      ['Diferencia', sg(s.dg)],
      ['Porterías a cero', s.cs],
    ];
    const ved = s.pj
      ? ['v', 'e', 'd']
          .filter((k) => s[k])
          .map((k) => `<i class="f${k}" style="flex:${s[k]}">${s[k]} ${KL[k]}</i>`)
          .join('')
      : '<i class="fn">Sin partidos todavía</i>';
    const rows = P.map((_, o) => o)
      .filter((o) => o !== p)
      .map((o) => {
        const h = s.vs[o];
        return `<tr><td class="l"><span class="who">${av(o)}${P[o]}</span></td><td>${h.pj}</td><td>${h.v}</td><td>${h.e}</td><td>${h.d}</td><td>${h.gf}-${h.gc}</td></tr>`;
      })
      .join('');
    return `<div class="fi"><div><div class="kv">${kv.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div><div class="ved">${ved}</div><dl class="ln"><dt>Forma</dt><dd>${form(s)}</dd><dt>Racha</dt><dd>${streak}</dd><dt>En casa</dt><dd>${recs(s.hm)}</dd><dt>Fuera</dt><dd>${recs(s.aw)}</dd><dt>Mayor victoria</dt><dd>${mt(bw)}</dd><dt>Peor derrota</dt><dd>${mt(bl)}</dd></dl></div><div><h3 class="h3">Cara a cara</h3><div class="scroll"><table class="tb sm"><thead><tr><th class="l">Rival</th><th>PJ</th><th>V</th><th>E</th><th>D</th><th>Goles</th></tr></thead><tbody>${rows}</tbody></table></div></div></div>`;
  }
  function profHTML(C, p) {
    const s = C.st[p],
      w = wallet(C, p),
      fb = fbOn();
    const mv = (x) =>
      `<div class="mv"><div><b>${esc(x.txt)}</b><small>${esc([x.sub, fd(x.t)].filter(Boolean).join(' · '))}</small></div><span class="amt ${x.amt < 0 ? 'dn' : 'up'}">${sgc(x.amt)}</span></div>`;
    return (
      `<div class="pfh">${bigAv(p)}<div><h2>${P[p]}</h2><p>${uname(p) ? '@' + esc(uname(p)) + ' · ' : ''}${s.pj ? `${s.pos}º en la clasificación${s.pos <= 4 ? ' · zona de playoff' : ''}` : 'Todavía sin partidos'}${luOf(p) ? ' · juega con ' + luOf(p).f : ''} · <a href="#jugador/${P[p]}">Ver ${fb ? 'mi' : 'su'} perfil público</a></p></div></div>` +
      `<div class="g2"><div class="wal"><small>${fb ? 'Tus monedas' : 'Monedas'}</small><div class="bal"><svg class="coin" viewBox="0 0 40 40" aria-hidden="true"><use href="#coin"/></svg>${cn(w.total)}</div><p>Sirven para fichar jugadores y para apostar.</p>` +
      `<dl><dt>Presupuesto inicial</dt><dd>${cn(S.eco.start)}</dd><dt>Partidos de liga</dt><dd>${sgc(w.liga)}</dd><dt>Playoff</dt><dd>${sgc(w.po)}</dd>${fb ? `<dt>Ajustes del organizador</dt><dd>${sgc(w.aj)}</dd>` : ''}<dt>Fichajes (<a href="#fichajes">ver plantilla</a>)</dt><dd>${sgc(w.fich)}</dd><dt>Apuestas (<a href="#apuestas">ver</a>)</dt><dd>${sgc(w.ap)}</dd></dl></div>` +
      `<div><h3 class="h3">Movimientos</h3>${w.L.length ? w.L.map(mv).join('') : '<div class="empty">Aún no hay movimientos: cada partido jugado suma monedas.</div>'}</div></div>` +
      `<h2 class="mt">${fb ? 'Tus logros' : 'Logros'}</h2>${logrosHTML(C, p)}` +
      `<h2 class="mt">${fb ? 'Tu ficha' : 'Ficha'}</h2>${fichaHTML(C, p)}` +
      `<h2 class="mt">${fb ? 'Tus estadísticas de partido' : 'Estadísticas de partido'}</h2>${msProf(C, p)}`
    );
  }
  // ===== Fase 6: logros, perfil público y perfil personalizado =====
  // Logros de la temporada: se calculan solos con los resultados.
  function logros(C, p) {
    const s = C.st[p],
      po = [C.sf1, C.sf2, C.fin].filter((t) => t.r && (t.h === p || t.a === p)),
      pow = po.filter((t) => (t.w === 'h' ? t.h : t.a) === p).length;
    const wins = s.v + pow,
      games = s.pj + po.length;
    let best = 0,
      c = 0;
    for (const q of s.seq) {
      c = q.k === 'v' ? c + 1 : 0;
      best = Math.max(best, c);
    }
    const act = C.st.filter((x) => x.pj),
      mg = act.length ? Math.max(...act.map((x) => x.gf)) : 0,
      lead = C.rk[0],
      f = C.fin;
    const gol = C.done && mg > 0 && s.gf === mg;
    return [
      {
        t: 'Primera victoria',
        d: 'Gana un partido de liga o del playoff.',
        ok: wins >= 1,
        pr: wins >= 1 ? pl(wins, 'victoria', 'victorias') : 'Todavía sin ganar',
      },
      {
        t: '10 partidos',
        d: 'Juega 10 partidos entre liga y playoff.',
        ok: games >= 10,
        pr: `${Math.min(games, 10)} de 10`,
        v: games / 10,
      },
      {
        t: 'Racha de 5',
        d: 'Gana 5 partidos de liga seguidos.',
        ok: best >= 5,
        pr: best ? `Mejor racha: ${pl(best, 'victoria', 'victorias')}` : 'Sin victorias seguidas',
        v: best / 5,
      },
      {
        t: 'Campeón de liga',
        d: 'Termina primero la fase regular.',
        ok: C.done && lead.i === p,
        pr: C.done
          ? lead.i === p
            ? 'Primero de la fase regular'
            : `Terminó ${s.pos}º`
          : s.pj
            ? `Ahora va ${s.pos}º`
            : 'Sin partidos',
      },
      {
        t: 'Campeón del playoff',
        d: 'Gana la final del playoff.',
        ok: C.champ === p,
        pr:
          C.champ === p
            ? 'Ganó la final'
            : C.champ != null
              ? `Campeón: ${P[C.champ]}`
              : f.ready && (f.h === p || f.a === p)
                ? 'Está en la final'
                : 'Se decide en el playoff',
      },
      {
        t: 'Máximo goleador',
        d: 'Termina la fase regular con más goles a favor.',
        ok: gol,
        pr: gol
          ? pl(s.gf, 'gol', 'goles')
          : !s.pj
            ? 'Sin partidos'
            : C.done
              ? `Terminó con ${s.gf}; el máximo fue ${mg}`
              : s.gf === mg
                ? `Va primero con ${pl(s.gf, 'gol', 'goles')}`
                : `A ${pl(mg - s.gf, 'gol', 'goles')} del primero`,
      },
    ];
  }
  function logrosHTML(C, p) {
    return `<div class="lgr">${logros(C, p)
      .map(
        (x) =>
          `<div class="lo${x.ok ? '' : ' no'}"><svg viewBox="0 0 40 40" aria-hidden="true"><use href="#medal"/></svg><b>${x.t}</b><span>${x.d}</span><small>${x.ok ? 'Conseguido · ' : 'Pendiente · '}${esc(x.pr)}</small>${!x.ok && x.v != null ? `<div class="capb" aria-hidden="true"><i style="width:${Math.round(Math.min(1, x.v) * 100)}%"></i></div>` : ''}</div>`,
      )
      .join('')}</div>`;
  }
  const teamOf = (pr) =>
    pr && pr.tm != null && DB.st === 'ok' ? DB.d.tm.find((x) => x.id === pr.tm) || null : null;
  function teamHTML(pr) {
    if (!pr || (pr.tm == null && !pr.tn)) return '<span class="mut">Sin elegir</span>';
    const t = teamOf(pr);
    return `${t && t.u ? `<img src="${esc(t.u)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}${esc(t ? t.l : pr.tn || '')}`;
  }
  const histRow = (x) =>
    `<div class="hr"><span class="tag ${x.k}">${x.k === 'c' ? 'Fichaje' : 'Venta'}</span><span><b>${esc(x.n)}</b> (${x.o})<small>${[x.k === 'c' ? 'Fichado' : 'Vendido', fd(x.t)].filter(Boolean).join(' · ')}</small></span><span class="amt ${x.k === 'c' ? 'dn' : 'up'}">${x.k === 'c' ? '−' : '+'}${cn(x.pr)}</span></div>`;
  const sqRow = (c, sell) =>
    `<div class="sqr"><img src="${esc(cardImg(c.id))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='icons/player.svg'"><span class="o ${tier(c.o)}">${c.o}</span><span class="n">${esc(c.n)}<small>${esc(c.pos)} · ${TN[tier(c.o)]} · ${sell ? 'pagaste' : 'costó'} ${cn(c.pr)}</small></span>${sell ? `<button type="button" class="btn" data-sell="${c.id}">Vender</button>` : ''}</div>`;
  const sqSort = (sq) => sq.slice().sort((a, b) => (GRP[a.pos] ?? 9) - (GRP[b.pos] ?? 9) || b.o - a.o);
  // Jugador del perfil público: el de la dirección (#jugador/Pablo) o, si no, el propio.
  function jugP() {
    const i = P.indexOf(decodeURIComponent(location.hash.split('/')[1] || ''));
    return i >= 0 ? i : (myP() ?? S.pick ?? (S.C ? S.C.rk[0].i : 0));
  }
  function rJug(C) {
    if (view() !== 'jugador') return;
    const el = $('#jg');
    if (S.mode === 'loading') {
      el.innerHTML = '<div class="empty">Conectando con la liga…</div>';
      return;
    }
    const p = jugP(),
      s = C.st[p],
      pr = S.prof[p] || {},
      fb = fbOn(),
      mine = fb ? myP() === p : true,
      u = uname(p),
      lu = luOf(p),
      mf = pr.f || (lu && lu.f) || '';
    const L = logros(C, p),
      n = L.filter((x) => x.ok).length;
    const chips = `<nav class="pick" aria-label="Elige un jugador">${P.map((x, i) => `<a class="pk" href="#jugador/${x}"${i === p ? ' aria-current="page"' : ''}>${av(i)}<span>${x}</span></a>`).join('')}</nav>`;
    const head =
      `<div class="jgh">${bigAv(p)}<div><h2>${P[p]}</h2><p>${u ? '@' + esc(u) + ' · ' : ''}${s.pj ? `${s.pos}º en la clasificación · ${pl(s.pts, 'punto', 'puntos')}` : 'Todavía sin partidos'}${C.champ === p ? ' · campeón de la liga' : ''}</p>` +
      `<dl class="jgd"><div><dt>Equipo favorito</dt><dd>${teamHTML(pr)}</dd></div><div><dt>Formación principal</dt><dd>${mf ? esc(mf) : '<span class="mut">Sin elegir</span>'}</dd></div><div><dt>Logros</dt><dd><span>${n}<span class="mut">/${L.length}</span></span></dd></div></dl>` +
      `${mine ? `<div class="row"><a class="btn" href="#perfil" data-pick="${p}">${fb ? 'Editar mi perfil' : 'Editar el perfil'}</a></div>` : ''}</div></div>`;
    const sq = squadOf(p),
      blocked = fb && !mine && S.pubErr,
      wait = fb && !mine && !S.pub[p] && !S.pubErr;
    let sqh,
      H = '';
    if (blocked)
      sqh =
        '<div class="empty">Las plantillas de los demás se verán cuando el organizador publique en Firebase las reglas nuevas (archivo firestore.rules).</div>';
    else if (wait) sqh = '<div class="empty">Cargando la plantilla…</div>';
    else if (!sq.length) sqh = `<div class="empty">${P[p]} todavía no ha fichado a nadie.</div>`;
    else {
      const val = sq.reduce((a, c) => a + c.pr, 0),
        golds = sq.filter((c) => c.o >= 75).length;
      sqh =
        `<div class="sqh"><div class="fg"><small>Jugadores</small><b>${sq.length}</b></div><div class="fg"><small>Oros</small><b>${golds}</b></div><div class="fg"><small>Valor de la plantilla</small><b>${cn(val)}</b></div></div>` +
        (lu
          ? `<h3 class="h3 mt">Alineación · ${esc(lu.f)}</h3>${pitchHTML(sq, lu, true)}`
          : '<p class="note">Todavía no ha hecho su alineación.</p>') +
        `<h3 class="h3 mt">Plantilla completa</h3>${sqSort(sq)
          .map((c) => sqRow(c, false))
          .join('')}`;
    }
    if (!blocked && !wait) {
      const hv = histView(p);
      H = hv.length
        ? hv.slice(0, 10).map(histRow).join('') +
          (hv.length > 10
            ? `<p class="note">Y ${pl(hv.length - 10, 'movimiento', 'movimientos')} más.</p>`
            : '')
        : '<div class="empty">Todavía no ha fichado ni vendido a nadie.</div>';
    }
    el.innerHTML =
      chips +
      head +
      `<h2 class="mt">Logros</h2>${logrosHTML(C, p)}<h2 class="mt">Plantilla</h2>${sqh}${H ? `<h2 class="mt">Mercado</h2>${H}` : ''}<h2 class="mt">Ficha</h2>${fichaHTML(C, p)}`;
  }
  // Jugador cuyo perfil se puede editar: el de la cuenta (en la nube) o el elegido (en este navegador).
  function profP() {
    if (S.mode === 'loading' || !S.C) return null;
    if (fbOn()) return myP();
    return S.pick ?? S.C.rk[0].i;
  }
  function profEdHTML(p, pr) {
    const ok = DB.st === 'ok',
      t = teamOf(pr),
      lu = luOf(p);
    const lgo = ok
      ? DB.d.lg
          .map((l, i) => ({ i, l }))
          .filter((x) => x.l)
          .sort(byL)
          .map((x) => `<option value="${x.i}"${t && x.i === t.lg ? ' selected' : ''}>${esc(x.l)}</option>`)
          .join('')
      : '';
    return (
      `<div class="box pfe mt"><h2>${fbOn() ? 'Tu perfil público' : 'Perfil público de ' + P[p]}</h2><p>Lo ve toda la liga en <a href="#jugador/${P[p]}">Jugadores</a>, junto con los logros, la ficha y la plantilla. Las monedas y las apuestas siguen siendo privadas.</p>` +
      `<div class="pfrow"><span class="pfph"></span><div class="row"><button type="button" class="btn" data-ph="up">${pr.ph ? 'Cambiar la foto' : 'Subir una foto'}</button><button type="button" class="btn dan" data-ph="del"${pr.ph ? '' : ' hidden'}>Quitar la foto</button><input type="file" id="pfFile" accept="image/*" hidden></div></div>` +
      `<form data-pf="${p}" novalidate><div class="frm"><label>Liga de tu equipo favorito<select name="lg"${ok ? '' : ' disabled'}><option value="">${ok ? 'Sin equipo favorito' : 'Cargando los equipos…'}</option>${lgo}</select></label><label>Equipo favorito<select name="tm" disabled></select></label>` +
      `<label>Formación principal<select name="f"><option value="">La de mi alineación${lu ? ` (${esc(lu.f)})` : ''}</option>${FORMS.map(([id, al]) => `<option value="${id}"${id === pr.f ? ' selected' : ''}>${id}${al ? ' · ' + al : ''}</option>`).join('')}</select></label></div>` +
      `<p class="err" data-err></p><button class="btn pri">Guardar el perfil</button></form></div>`
    );
  }
  function fillPfTeams(f, sel) {
    const lg = f.elements.lg.value,
      s = f.elements.tm;
    if (!DB.d || lg === '') {
      s.innerHTML = `<option value="">${DB.d ? 'Elige antes la liga' : 'Cargando…'}</option>`;
      s.disabled = true;
      return;
    }
    s.innerHTML =
      '<option value="">Elige el equipo</option>' +
      DB.d.tm
        .filter((t) => t.lg === +lg)
        .sort(byL)
        .map((t) => `<option value="${t.id}"${t.id === sel ? ' selected' : ''}>${esc(t.l)}</option>`)
        .join('');
    s.disabled = false;
  }
  function rProfEd() {
    const el = $('#pfEd'),
      p = profP();
    if (p == null) {
      setHTML(el, '', 'none');
      return;
    }
    if (DB.st === 'idle' && view() === 'perfil') loadCards();
    const pr = S.prof[p] || {},
      k = ['pe', p, DB.st, pr.tm ?? '', pr.f || '', !!pr.ph, (luOf(p) || {}).f || ''].join('|');
    if (el.dataset.k !== k) {
      setHTML(el, profEdHTML(p, pr), k);
      const f = el.querySelector('form');
      if (f) fillPfTeams(f, pr.tm);
    }
    const ph = el.querySelector('.pfph');
    if (ph) ph.innerHTML = bigAv(p);
  }
  async function saveProf(p, o) {
    const c = cleanProf(o) || {};
    if (fbOn()) {
      if (myP() !== p && !S.acct.admin) return false;
      return fbTry(() => FB.fs.setDoc(R('profiles', P[p]), { ...c, t: Date.now() }));
    }
    if (Object.keys(c).length) S.prof[p] = c;
    else delete S.prof[p];
    try {
      localStorage.setItem(PRL, JSON.stringify(S.prof));
    } catch (e) {
      toast('No cabe en este navegador: prueba con una foto más pequeña.');
      return false;
    }
    render();
    return true;
  }
  // Recorta la foto en cuadrado (un poco por arriba, donde suele estar la cara) y la reduce a 192 px en JPEG.
  async function shrink(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => {
        const i = new Image();
        i.onload = () => res(i);
        i.onerror = rej;
        i.src = url;
      });
      const w = img.naturalWidth,
        h = img.naturalHeight,
        s = Math.min(w, h);
      if (!s) return null;
      const cv = document.createElement('canvas');
      cv.width = cv.height = 192;
      const x = cv.getContext('2d');
      x.fillStyle = '#fff';
      x.fillRect(0, 0, 192, 192);
      x.drawImage(img, (w - s) / 2, (h - s) * 0.3, s, s, 0, 0, 192, 192);
      for (const q of [0.85, 0.72, 0.6, 0.45]) {
        const d = cv.toDataURL('image/jpeg', q);
        if (d.length <= PHMAX && PHRX.test(d)) return d;
      }
      return null;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  document.addEventListener('change', async (e) => {
    if (e.target.id === 'pfFile') {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      const p = profP();
      if (!file || p == null) return;
      if (!/^image\//.test(file.type)) {
        toast('Elige una imagen (JPG, PNG…).');
        return;
      }
      let d = null;
      try {
        d = await shrink(file);
      } catch (x) {}
      if (!d) {
        toast('No se pudo leer esa imagen. Prueba con otra.');
        return;
      }
      if (await saveProf(p, { ...(S.prof[p] || {}), ph: d }))
        toast('Foto actualizada: ya la ve toda la liga.');
    } else if (e.target.name === 'lg' && e.target.form && e.target.form.dataset.pf != null)
      fillPfTeams(e.target.form, null);
  });
  document.addEventListener('submit', async (e) => {
    const f = e.target.closest && e.target.closest('form[data-pf]');
    if (!f) return;
    e.preventDefault();
    const p = Number(f.dataset.pf);
    if (p !== profP()) return;
    const o = { ...(S.prof[p] || {}) },
      fv = f.elements.f.value;
    if (DB.d) {
      delete o.tm;
      delete o.tn;
      const v = f.elements.tm.value,
        t = v !== '' ? DB.d.tm.find((x) => x.id === +v) : null;
      if (f.elements.lg.value !== '' && !t) {
        f.querySelector('[data-err]').textContent =
          'Elige el equipo o deja la liga en «Sin equipo favorito».';
        return;
      }
      if (t) {
        o.tm = t.id;
        o.tn = t.l.slice(0, 60);
      }
    }
    delete o.f;
    if (fv) o.f = fv;
    f.querySelector('[data-err]').textContent = '';
    const b = f.querySelector('button:not([type=button])');
    b.disabled = true;
    try {
      if (await saveProf(p, o)) toast('Perfil guardado.');
    } finally {
      b.disabled = false;
    }
  });
  const COIN = '<svg class="coin" viewBox="0 0 40 40" aria-hidden="true"><use href="#coin"/></svg>';
  const lockBox = (t, x, su = true) =>
    `<div class="box lock">${COIN}<div><h2>${t}</h2><p>${x}</p><div class="row"><a class="btn pri" href="#entrar" data-am="login">Entrar</a>${su ? '<a class="btn" href="#entrar" data-am="signup">Crear cuenta</a>' : ''}</div></div></div>`;
  const toPerfil = (t, x) =>
    `<div class="box lock">${COIN}<div><h2>${t}</h2><p>${x}</p><a class="btn" href="#perfil">Ir a Mi perfil</a></div></div>`;
  // Cambia el contenido solo si cambia la clave, para no borrar lo que se está escribiendo en un formulario.
  function setHTML(el, h, k) {
    if (k && el.dataset.k === k) return;
    el.dataset.k = k || '';
    el.innerHTML = h;
  }
  const NRX = /^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ._-]{3,20}$/,
    EMRX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    REM = 'fifa-league-remember';
  const NMSG =
    'El nombre de usuario tiene que tener de 3 a 20 caracteres: letras, números, punto, guion o guion bajo, sin espacios.';
  const RULESMSG =
    'Las cuentas nuevas todavía no están activadas: el organizador tiene que publicar en Firebase las reglas nuevas (archivo firestore.rules).';
  const remPref = () => {
    try {
      return localStorage.getItem(REM) !== '0';
    } catch (e) {
      return true;
    }
  };
  const nameSug = () =>
    ((S.user && S.user.name) || '').replace(/[^A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ._-]/g, '').slice(0, 20);
  const userIn = (v = '') =>
    `<label>Nombre de usuario<input name="user" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(v)}"><small>De 3 a 20 letras o números, sin espacios. Lo ve toda la liga.</small></label>`;
  const codeIn = () =>
    `<label class="wide">Código de la liga<input name="code" autocomplete="off" autocapitalize="none" spellcheck="false"><small>Te lo pasa el organizador.</small></label>`;
  const remHTML = () =>
    `<label class="chk"><input type="checkbox" name="rem"${remPref() ? ' checked' : ''}>Recordar la sesión en este dispositivo</label>`;
  const seatsHTML = () =>
    `<fieldset><legend>¿Qué jugador eres?</legend><div class="seats">${P.map((n, i) => `<label class="seat"><input type="radio" name="p" value="${i}">${av(i)}<span>${n}<small></small></span></label>`).join('')}</div></fieldset>`;
  // Marca como ocupados los jugadores que ya tienen cuenta.
  function syncSeats(el) {
    const me = S.user && S.user.uid;
    el.querySelectorAll('input[name=p]').forEach((r) => {
      const c = S.claims && S.claims[Number(r.value)],
        own = !!c && c.u !== me;
      r.disabled = own;
      if (own) r.checked = false;
      const sm = r.parentNode.querySelector('small');
      if (sm) sm.textContent = own ? `Ya tiene cuenta${c.n ? ': @' + c.n : ''}` : '';
    });
  }
  const ACCF = {
    login: () =>
      `<form class="acf" data-f="login" novalidate><h2>Entrar</h2><p>Con el correo y la contraseña de tu cuenta.</p><div class="frm one"><label>Correo<input name="email" type="email" autocomplete="email" autocapitalize="none" spellcheck="false"></label><label>Contraseña<input name="pass" type="password" autocomplete="current-password"></label></div>${remHTML()}<p class="err" data-err></p><div class="row"><button class="btn pri">Entrar</button><button type="button" class="lnk" data-am="reset">He olvidado mi contraseña</button></div><p class="alt">¿Todavía no tienes cuenta?<button type="button" class="lnk" data-am="signup">Crear cuenta</button></p><p class="alt">¿Entrabas con Google?<button type="button" class="btn" data-act="google">Entrar con Google</button></p></form>`,
    signup: () =>
      `<form class="acf" data-f="signup" novalidate><h2>Crear cuenta</h2><p>Para los jugadores de la liga. Necesitas el código de la liga, que te pasa el organizador; con él tu cuenta queda lista al momento, sin esperar a que nadie la confirme.</p><div class="frm">${userIn()}<label>Correo<input name="email" type="email" autocomplete="email" autocapitalize="none" spellcheck="false"><small>Para recuperar la contraseña. Nadie más lo ve.</small></label><label>Contraseña<input name="pass" type="password" autocomplete="new-password"><small>8 caracteres como mínimo.</small></label><label>Repite la contraseña<input name="pass2" type="password" autocomplete="new-password"></label>${codeIn()}</div>${seatsHTML()}${remHTML()}<p class="err" data-err></p><button class="btn pri">Crear cuenta</button><p class="alt">¿Ya tienes cuenta?<button type="button" class="lnk" data-am="login">Entrar</button></p></form>`,
    reset: () =>
      `<form class="acf" data-f="reset" novalidate><h2>Recuperar la contraseña</h2><p>Escribe el correo de tu cuenta y te enviaremos un enlace para poner una contraseña nueva.</p><div class="frm one"><label>Correo<input name="email" type="email" autocomplete="email" autocapitalize="none" spellcheck="false"></label></div><p class="err" data-err></p><p class="ok" data-ok></p><div class="row"><button class="btn pri">Enviar el enlace</button><button type="button" class="lnk" data-am="login">Volver a entrar</button></div></form>`,
  };
  function completeHTML() {
    const ad = S.acct.admin;
    return `<form class="acf box" data-f="complete" novalidate><h2>Termina de crear tu cuenta</h2><p>Has entrado como ${esc(S.user.email)}. Elige tu nombre de usuario y qué jugador eres${ad ? '' : ', y escribe el código de la liga'}. No hace falta que nadie lo confirme.${ad ? ' Si no juegas en la liga, no hace falta: ya puedes usar el panel del organizador.' : ''}</p><div class="frm">${userIn(nameSug())}${ad ? '' : codeIn()}</div>${seatsHTML()}<p class="err" data-err></p><div class="row"><button class="btn pri">Crear cuenta</button><button type="button" class="btn" data-act="logout">Cerrar sesión</button></div></form>`;
  }
  const name0HTML = (p) =>
    `<form class="acf box" data-f="name0" novalidate><div class="pfh">${av(p, 'lg')}<div><h2>${P[p]}</h2><p>Ahora cada jugador tiene un nombre de usuario.</p></div></div><p>Elige el tuyo para seguir: lo verá toda la liga y podrás cambiarlo cuando quieras.</p><div class="frm one">${userIn(nameSug())}</div><p class="err" data-err></p><button class="btn pri">Guardar</button></form>`;
  function rPerfil(C) {
    const fb = fbOn(),
      st = acctSt(),
      a = S.acct,
      el = $('#pf');
    let h,
      k = '';
    if (S.mode === 'loading') h = '<div class="empty">Conectando con la liga…</div>';
    else if (!fb) {
      const p = S.pick ?? C.rk[0].i;
      h = `<div class="pick">${P.map((n, i) => `<button type="button" class="pk" data-pick="${i}" aria-pressed="${i === p}">${av(i)}<span>${n}</span></button>`).join('')}</div>${profHTML(C, p)}`;
    } else if (st === 'out')
      h = lockBox(
        'Tu perfil es privado',
        'Entra con tu cuenta para ver tus monedas, tu plantilla y tu ficha. Nadie más puede verlas. Si todavía no tienes cuenta, créala en un momento con el código de la liga.',
      );
    else if (st === 'checking') h = '<div class="empty">Comprobando tu cuenta…</div>';
    else if (st === 'old')
      h =
        '<div class="empty">Los perfiles todavía no están activados: el organizador tiene que publicar en Firebase las reglas nuevas (archivo firestore.rules).</div>';
    else if (st === 'unlinked') {
      k = `complete:${S.user.uid}:${a.admin}`;
      h = completeHTML();
    } else if (st === 'noname') {
      k = 'name0:' + S.user.uid;
      h = name0HTML(a.mem.p);
    } else if (st === 'lost')
      h = `<div class="box"><h2>Tu jugador tiene otra cuenta</h2><p>${P[a.mem.p]} pertenece ahora a otra cuenta, así que esta ya no puede ver su perfil ni apuntar resultados. Si es un error, habla con el organizador para que lo libere.</p><button type="button" class="btn" data-act="logout">Cerrar sesión</button></div>`;
    else h = profHTML(C, a.mem.p);
    setHTML(el, h, k);
    if (k) syncSeats(el);
    rProfEd();
    $('#pfSub').textContent = fb
      ? 'Tus monedas, tus apuestas y tu cuenta solo las ves tú. Tu foto, tus logros y tu plantilla salen en tu perfil público.'
      : 'Las monedas, los logros, la ficha y el perfil público de cada jugador.';
    $('#pfTop').innerHTML =
      S.mode === 'loading'
        ? ''
        : fb
          ? a.admin
            ? '<div class="row pft"><a class="btn" href="#admin">Panel del organizador</a></div>'
            : ''
          : '<div class="row pft"><a class="btn" href="#admin">Ajustes de la liga</a></div>';
    rAccBox();
    const E = S.eco;
    $('#ecoRules').innerHTML =
      `<p>Monedas de la liga, sin dinero real. Cada jugador empieza con ${cn(E.start)}. Por cada partido de liga: victoria +${cn(E.win)}, empate +${cn(E.draw)} y derrota +${cn(E.loss)}.</p><p>Playoff: ganar una semifinal +${cn(E.sf)} y ganar la final +${cn(E.champ)}. Perder un partido del playoff cuenta como una derrota (+${cn(E.loss)}).</p><p>Apuestas: ${E.betMax ? `hasta ${cn(E.betMax)} monedas por partido; en su propio partido cada uno ${E.betOwn ? 'solo puede apostar a que gana' : 'no puede apostar'}.` : 'desactivadas.'}</p>`;
  }
  // Datos de la cuenta en Mi perfil: nombre de usuario, correo, cambiar nombre y contraseña, recordar la sesión y salir.
  function rAccBox() {
    const el = $('#pfAcc');
    if (!fbOn() || acctSt() !== 'linked') {
      setHTML(el, '', 'none');
      return;
    }
    const u = S.user,
      p = S.acct.mem.p,
      n = uname(p);
    setHTML(
      el,
      `<div class="box acb"><h2>Tu cuenta</h2><dl class="ln"><dt>Nombre de usuario</dt><dd>${n ? '@' + esc(n) : '—'}</dd><dt>Jugador</dt><dd>${P[p]}</dd><dt>Correo</dt><dd>${esc(u.email)} <small>(solo lo ves tú)</small></dd><dt>Entras con</dt><dd>${u.pw ? 'Correo y contraseña' : 'Google'}</dd></dl>` +
        (n
          ? `<details><summary>Cambiar el nombre de usuario</summary><form data-f="rename" novalidate><div class="frm">${userIn(n)}</div><p class="err" data-err></p><button class="btn pri">Cambiar el nombre</button></form></details>`
          : '') +
        (u.pw
          ? `<details><summary>Cambiar la contraseña</summary><form data-f="pass" novalidate><div class="frm"><label>Contraseña actual<input name="cur" type="password" autocomplete="current-password"></label><label>Contraseña nueva<input name="pass" type="password" autocomplete="new-password"><small>8 caracteres como mínimo.</small></label><label>Repite la contraseña nueva<input name="pass2" type="password" autocomplete="new-password"></label></div><p class="err" data-err></p><button class="btn pri">Cambiar la contraseña</button></form></details>`
          : '') +
        `<div class="row"><label class="chk"><input type="checkbox" id="remT"${remPref() ? ' checked' : ''}>Recordar la sesión en este dispositivo</label><span class="sp"></span><button type="button" class="btn dan" data-act="logout">Cerrar sesión</button></div></div>`,
      ['acc', u.uid, n, u.pw].join('|'),
    );
  }
  // Página Entrar: formularios para entrar, crear cuenta y recuperar la contraseña.
  function rAcc() {
    const el = $('#acc');
    if (S.backend !== 'fb') {
      setHTML(
        el,
        '<div class="empty">Esta liga se guarda en este navegador y no usa cuentas: puedes verlo y editarlo todo desde aquí. <a href="#perfil">Ir a Mi perfil</a></div>',
        'nofb',
      );
      return;
    }
    if (S.user && !S.reg) {
      const p = myP(),
        n = p != null ? uname(p) : '';
      setHTML(
        el,
        `<div class="box"><h2>Ya has entrado</h2><p>Estás dentro como ${n ? '@' + esc(n) + ' (' + esc(S.user.email) + ')' : esc(S.user.email)}.</p><div class="row"><a class="btn pri" href="#perfil">Ir a Mi perfil</a><button type="button" class="btn" data-act="logout">Cerrar sesión</button></div></div>`,
        `in:${S.user.uid}:${n}`,
      );
      return;
    }
    const m = ACCF[S.am] ? S.am : 'login';
    setHTML(el, ACCF[m](), 'f:' + m);
    syncSeats(el);
  }
  // Panel del organizador (en la liga en la nube) o ajustes de la liga (en este navegador).
  function rAdmin() {
    const fb = fbOn(),
      a = S.acct,
      ok = fb ? a.admin : S.mode !== 'loading';
    $('#admNo').innerHTML = ok
      ? ''
      : S.mode === 'loading'
        ? '<div class="empty">Conectando con la liga…</div>'
        : !S.user
          ? lockBox(
              'Solo para el organizador',
              'Entra con la cuenta del organizador para ver este panel.',
              false,
            )
          : S.backend === 'fb' && acctSt() === 'checking'
            ? '<div class="empty">Comprobando tu cuenta…</div>'
            : '<div class="empty">Este panel es solo para el organizador de la liga. <a href="#perfil">Ir a Mi perfil</a></div>';
    $('#adm').hidden = !ok;
    $('#admL').hidden = !fb;
    $('#adjBox').hidden = !fb;
    $('#admT').textContent = fb ? 'Panel del organizador' : 'Ajustes de la liga';
    $('#admS').textContent = fb
      ? 'El código para crear cuentas, quién es cada jugador, las monedas y las reglas de la plantilla.'
      : 'Las monedas que gana cada jugador y las reglas de la plantilla.';
    fillEco();
    if (!ok || !fb) return;
    const ci = $('#codeIn');
    if (a.code != null && ci.dataset.v !== a.code && document.activeElement !== ci) {
      ci.value = a.code;
      ci.dataset.v = a.code;
    }
    $('#codeSt').textContent =
      a.code === undefined
        ? 'Comprobando el código…'
        : a.code === null
          ? 'No se pudo leer el código: publica en Firebase las reglas nuevas (archivo firestore.rules).'
          : a.code
            ? 'Los jugadores escriben este código al crear su cuenta.'
            : 'Todavía no hay código: hasta que lo guardes, nadie puede crear una cuenta.';
    $('#admSeats').innerHTML = P.map((n, i) => {
      const c = S.claims && S.claims[i],
        ms = a.mems.filter((m) => m.p === i),
        own = c && ms.find((m) => m.uid === c.u);
      const d = c
        ? `<b>@${esc(c.n)}</b><small>${own ? esc(own.email) : 'Sin correo'}</small>`
        : ms.length
          ? `<b>Cuenta antigua sin nombre de usuario</b><small>${esc(ms.map((m) => m.email).join(', '))}</small>`
          : '<small>Libre: todavía no tiene cuenta</small>';
      return `<div class="arow"><span class="who">${av(i)}${n}</span><div>${d}</div><span class="sp"></span>${S.prof[i] && S.prof[i].ph ? `<button type="button" class="btn" data-act="unphoto" data-p="${i}">Quitar la foto</button>` : ''}${c || ms.length ? `<button type="button" class="btn dan" data-act="release" data-p="${i}">Liberar</button>` : ''}</div>`;
    }).join('');
  }
  let ecoDirty = false;
  function fillEco() {
    if (ecoDirty) return;
    for (const [k] of ECOK) {
      const el = $('#eco-' + k);
      if (el && document.activeElement !== el) el.value = S.eco[k];
    }
  }

  // ===== Fichajes: cartas de EA SPORTS FC (data/cards.json) y plantilla de cada jugador =====
  const DB = { st: 'idle', cards: [], byId: new Map(), d: null };
  const STL = ['RIT', 'TIR', 'PAS', 'REG', 'DEF', 'FÍS'],
    GKL = ['EST', 'PAR', 'SAQ', 'REF', 'VEL', 'COL'];
  const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const cardImg = (id) => (DB.d ? DB.d.img : IMG0).replace('{id}', id);
  let cardN = 48;
  async function loadCards() {
    if (DB.st === 'loading' || DB.st === 'ok') return;
    DB.st = 'loading';
    rFich();
    try {
      const r = await fetch('data/cards.json');
      if (!r.ok) throw new Error(r.status);
      const d = await r.json(),
        pos = d.positions.map((x) => x[0]),
        as = (u) => (!u ? '' : /^https?:/.test(u) ? u : d.asset + u);
      DB.d = {
        img: d.img || IMG0,
        edition: d.edition || 'EA SPORTS FC',
        updated: d.updated || '',
        nat: d.nations.map(([id, l, u]) => ({ id, l, u: as(u) })),
        lg: d.leagues,
        tm: d.teams.map(([id, l, u, lg]) => ({ id, l, u: as(u), lg })),
        pos,
      };
      DB.cards = d.players.map((r) => ({
        id: r[0],
        n: r[1],
        f: r[2],
        o: r[3],
        p: pos[r[4]],
        alt: r[5]
          ? String(r[5])
              .split(',')
              .map((i) => pos[+i])
          : [],
        nat: r[6],
        tm: r[7],
        st: r.slice(8, 14),
        sk: r[14],
        wf: r[15],
        fem: r[17],
        img: r[18] || '',
        k: '',
      }));
      DB.byId = new Map(DB.cards.map((c) => [c.id, c]));
      DB.st = 'ok';
      fillFilters();
    } catch (e) {
      DB.st = 'error';
    }
    if (S.C) render();
    else rFich();
  }
  const opt = (v, l) => `<option value="${v}">${esc(l)}</option>`;
  const byL = (a, b) => a.l.localeCompare(b.l, 'es');
  function fillClubs() {
    const lg = $('#fLg').value,
      cur = $('#fTm').value;
    const tms = DB.d.tm
      .map((t, i) => ({ i, l: t.l, lg: t.lg }))
      .filter((t) => lg === '' || t.lg === +lg)
      .sort(byL);
    $('#fTm').innerHTML = opt('', 'Todos los clubes') + tms.map((t) => opt(t.i, t.l)).join('');
    if (tms.some((t) => String(t.i) === cur)) $('#fTm').value = cur;
  }
  function fillFilters() {
    const D = DB.d,
      ord = ['POR', 'LD', 'DFC', 'LI', 'CAD', 'CAI', 'MCD', 'MC', 'MCO', 'MD', 'MI', 'ED', 'EI', 'SD', 'DC'];
    $('#fPos').innerHTML =
      opt('', 'Todas') +
      ord
        .filter((p) => D.pos.includes(p))
        .concat(D.pos.filter((p) => !ord.includes(p)))
        .map((p) => opt(p, p))
        .join('');
    $('#fNat').innerHTML =
      opt('', 'Todos los países') +
      D.nat
        .map((n, i) => ({ i, l: n.l }))
        .sort(byL)
        .map((n) => opt(n.i, n.l))
        .join('');
    $('#fLg').innerHTML =
      opt('', 'Todas las ligas') +
      D.lg
        .map((l, i) => ({ i, l }))
        .filter((x) => x.l)
        .sort(byL)
        .map((x) => opt(x.i, x.l))
        .join('');
    fillClubs();
  }
  function buyer() {
    if (S.mode === 'loading' || !S.C) return null;
    if (fbOn()) return myP();
    return S.pick ?? S.C.rk[0].i;
  }
  function filtered(I) {
    const q = norm($('#q').value.trim()),
      pos = $('#fPos').value,
      nat = $('#fNat').value,
      lg = $('#fLg').value,
      tm = $('#fTm').value,
      tr = $('#fTier').value,
      sx = $('#fSex').value,
      so = $('#fSort').value;
    const mn = Number($('#fMin').value) || 0,
      mx = Number($('#fMax').value) || 99,
      ok = $('#fOk').checked && I,
      fv = $('#fFav').checked;
    const T = DB.d.tm;
    const L = DB.cards.filter(
      (c) =>
        (!q || (c.k ||= norm(c.n + ' ' + c.f)).includes(q)) &&
        (!pos || c.p === pos) &&
        (nat === '' || c.nat === +nat) &&
        (lg === '' || T[c.tm].lg === +lg) &&
        (tm === '' || c.tm === +tm) &&
        (!tr || tier(c.o) === tr) &&
        c.o >= mn &&
        c.o <= mx &&
        (sx === '' || c.fem === +sx) &&
        (!fv || FAV.has(c.id)) &&
        (!ok || !why(c, I)),
    );
    if (so === 'oa') L.reverse();
    else if (so === 'n') {
      const co = new Intl.Collator('es');
      L.sort((a, b) => co.compare(a.n, b.n));
    } else if (so !== 'o') {
      const k = +so,
        v = (c) => (c.p === 'POR' ? -1 : c.st[k]);
      L.sort((a, b) => v(b) - v(a) || b.o - a.o);
    }
    return L;
  }
  function cardHTML(c, I) {
    const t = tier(c.o),
      lb = c.p === 'POR' ? GKL : STL,
      nat = DB.d.nat[c.nat] || { l: '', u: '' },
      tm = DB.d.tm[c.tm] || { l: '', u: '' },
      own = I && I.sq.some((x) => x.id === c.id);
    let ft = '';
    if (I) {
      const w = own ? '' : why(c, I);
      ft = own
        ? `<button type="button" class="btn" data-sell="${c.id}">Vender</button>`
        : w
          ? `<span class="why">${esc(w)}</span>`
          : `<button type="button" class="btn pri" data-buy="${c.id}" aria-label="Fichar a ${esc(c.n)}">Fichar</button>`;
    }
    const alt = c.alt.length ? ` · también ${c.alt.join(', ')}` : '';
    const fv = FAV.has(c.id),
      cp = S.cmp.includes(c.id);
    const acts = `<div class="cca"><button type="button" class="bfav" data-fav="${c.id}" aria-pressed="${fv}" aria-label="${fv ? 'Quitar de favoritas' : 'Guardar en favoritas'}: ${esc(c.n)}" title="${fv ? 'Quitar de favoritas' : 'Guardar en favoritas'}"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-fav"/></svg></button><button type="button" class="bcmp" data-cmp="${c.id}" aria-pressed="${cp}" aria-label="${cp ? 'Quitar de la comparación' : 'Comparar'}: ${esc(c.n)}" title="${cp ? 'Quitar de la comparación' : 'Comparar con otras cartas'}"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-cmp"/></svg></button></div>`;
    return (
      `<article class="cc ${t}${own ? ' own' : ''}" title="${esc((c.f || c.n) + ' · ' + c.p + alt)}">${acts}<div class="cct"><div class="ov"><b>${c.o}</b><span>${c.p}</span>${nat.u ? `<img src="${esc(nat.u)}" alt="${esc(nat.l)}" loading="lazy" referrerpolicy="no-referrer">` : ''}${tm.u ? `<img class="bd" src="${esc(tm.u)}" alt="${esc(tm.l)}" loading="lazy" referrerpolicy="no-referrer">` : ''}</div><img class="fo" src="${esc(c.img || cardImg(c.id))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='icons/player.svg'"></div>` +
      `<div class="ccn">${esc(c.n)}</div><div class="ccc">${esc(tm.l)} · ${esc(nat.l)}</div><dl class="ccs">${c.st.map((v, i) => `<div><dt>${lb[i]}</dt><dd>${v}</dd></div>`).join('')}</dl>` +
      `<div class="ccf"><span class="ccp"><svg class="coin" viewBox="0 0 40 40" aria-hidden="true"><use href="#coin"/></svg>${cn(price(c.o))}</span>${ft}</div></article>`
    );
  }
  let FAV = new Set();
  function rGrid() {
    const I = fichInfo();
    FAV = new Set(favsOf());
    $('#fFavN').textContent = FAV.size ? `(${FAV.size})` : '';
    $('#fOkL').hidden = !I;
    if (DB.st !== 'ok') {
      $('#cgrid').innerHTML =
        DB.st === 'error'
          ? '<div class="empty">No se pudieron cargar las cartas. Revisa la conexión y vuelve a entrar en Fichajes.</div>'
          : '<div class="empty">Cargando las cartas de EA SPORTS FC…</div>';
      $('#cnt').textContent = '';
      $('#more').hidden = true;
      return;
    }
    const L = filtered(I);
    $('#cnt').textContent =
      `${pl(L.length, 'carta', 'cartas')}${L.length > cardN ? `: se ven las ${cardN} primeras` : ''}.`;
    $('#cgrid').innerHTML = L.length
      ? L.slice(0, cardN)
          .map((c) => cardHTML(c, I))
          .join('')
      : '<div class="empty">Ninguna carta cumple esos filtros.</div>';
    $('#more').hidden = L.length <= cardN;
  }
  function rSquad() {
    const el = $('#sqd'),
      fb = fbOn(),
      st = acctSt();
    if (S.mode === 'loading') {
      el.innerHTML = '';
      return;
    }
    if (fb && myP() == null) {
      el.innerHTML =
        st === 'out'
          ? lockBox(
              'Tu plantilla',
              'Entra con tu cuenta para fichar con tus monedas. Las cartas se pueden buscar sin entrar.',
            )
          : st === 'checking'
            ? '<div class="empty">Comprobando tu cuenta…</div>'
            : toPerfil('Tu plantilla', acctMsg('fichar'));
      return;
    }
    const I = fichInfo(),
      E = S.eco;
    const warn = [];
    if (I.golds > I.goldOk)
      warn.push(`Tienes ${I.golds} oros y ahora el máximo es ${I.goldOk}: vende alguno.`);
    const big = I.sq.filter((c) => c.o >= 75 && c.o > E.goldMax);
    if (big.length)
      warn.push(
        `${lst(big.map((c) => c.n))} ${big.length > 1 ? 'pasan' : 'pasa'} de la media máxima de un oro (${E.goldMax}).`,
      );
    if (I.val > E.cap) warn.push(`El valor de la plantilla pasa del límite salarial (${cn(E.cap)}).`);
    if (I.sq.length > E.size) warn.push(`Hay más jugadores que el máximo (${E.size}).`);
    if (I.bal < 0) warn.push('Las monedas están en negativo: vende algún jugador.');
    const rows = sqSort(I.sq)
        .map((c) => sqRow(c, true))
        .join(''),
      hv = histView(I.p);
    const nx =
      E.goldWins > 0
        ? ` · otro oro con ${E.goldWins - (I.wins % E.goldWins)} ${E.goldWins - (I.wins % E.goldWins) === 1 ? 'victoria' : 'victorias'} más`
        : '';
    el.innerHTML =
      (fb
        ? ''
        : `<div class="pick">${P.map((n, i) => `<button type="button" class="pk" data-pick="${i}" aria-pressed="${i === I.p}">${av(i)}<span>${n}</span></button>`).join('')}</div>`) +
      `<div class="sqh"><div class="fg"><small>${fb ? 'Tus monedas' : 'Monedas de ' + P[I.p]}</small><b>${cn(I.bal)}</b></div><div class="fg"><small>Jugadores</small><b>${I.sq.length}<span>/${E.size}</span></b></div>` +
      `<div class="fg"><small>Oros (media ${E.goldMax} como máximo)</small><b>${I.golds}<span>/${I.goldOk}</span></b><small>${pl(I.wins, 'victoria', 'victorias')}${nx}</small></div>` +
      `<div class="fg"><small>Valor de la plantilla</small><b>${cn(I.val)}</b><div class="capb"><i class="${I.val > E.cap ? 'over' : ''}" style="width:${E.cap ? Math.min(100, (I.val / E.cap) * 100) : 100}%"></i></div><small>Límite salarial: ${cn(E.cap)}</small></div></div>` +
      (warn.length ? `<p class="warn">${warn.map(esc).join(' ')}</p>` : '') +
      luHTML(I) +
      `<h3 class="h3 mt">${fb ? 'Tu plantilla' : 'Plantilla de ' + P[I.p]}</h3>${rows || '<div class="empty">Todavía no hay fichajes. Busca cartas aquí abajo y pulsa Fichar.</div>'}` +
      `<p class="note">${fb ? 'Tu plantilla, tu alineación y tus fichajes salen en <a href="#jugador/' + P[I.p] + '">tu perfil público</a>; tus monedas, no.' : 'La plantilla y la alineación salen en el <a href="#jugador/' + P[I.p] + '">perfil público</a>.'}</p>` +
      (hv.length
        ? `<h3 class="h3 mt">Historial de fichajes</h3>${hv.slice(0, 15).map(histRow).join('')}${hv.length > 15 ? `<p class="note">Y ${pl(hv.length - 15, 'movimiento', 'movimientos')} más.</p>` : ''}`
        : '');
  }
  function rFich() {
    rSquad();
    if (view() === 'fichajes') {
      if (DB.st === 'idle') loadCards();
      rGrid();
    }
    const E = S.eco,
      src = DB.d
        ? ` Datos: valoraciones oficiales de ${esc(DB.d.edition)} publicadas por EA${DB.d.updated ? ` (copiadas el ${new Date(DB.d.updated + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })})` : ''}. Solo cartas base, sin cartas especiales.`
        : '';
    $('#fiRules').innerHTML =
      `<p>Precio en monedas de la liga según la media: ${PRICE.map(([m, p], i) => `${i ? (PRICE[i - 1][0] - 1 === m ? m : `${m}–${PRICE[i - 1][0] - 1}`) : `${m} o más`}: ${cn(p)}`).join(' · ')}.</p>`.replace(
        '0–64',
        'hasta 64',
      ) +
      `<p>Alineación: elige una de las ${FORMS.length} formaciones de EA SPORTS FC 27 y pon 11 titulares y 7 suplentes de tu plantilla. La media del once es la media de los titulares.</p>` +
      `<p>Química, parecida a la de EA SPORTS FC: cada titular que juega en su posición suma de 0 a 3 puntos según cuántos titulares (también en su posición) comparten su club (2, 5 y 7), su liga (3, 5 y 8) o su país (2, 5 y 8). Un once perfecto tiene 33. Quien juega fuera de su posición no suma ni ayuda a los demás.</p>` +
      `<p>Con el corazón guardas cartas en favoritas${fbOn() ? ' (las ves en todos tus dispositivos)' : ' (en este navegador)'} y con el botón de barras eliges hasta 3 cartas para compararlas.</p>` +
      `<p>Reglas de la plantilla: hasta ${E.size} jugadores; platas y bronces sin límite; ${pl(E.gold, 'oro', 'oros')} al empezar, de media ${E.goldMax} como máximo${E.goldWins > 0 ? `, y un oro más por cada ${pl(E.goldWins, 'victoria', 'victorias')}` : ''}; el valor de la plantilla no puede pasar del límite salarial (${cn(E.cap)}). Al vender recuperas lo que pagaste.${src}</p>`;
  }
  async function buy(id) {
    const c = DB.byId.get(id),
      I = fichInfo();
    if (!c || !I) return;
    let w = why(c, I);
    if (w) {
      toast(w);
      return;
    }
    const pr = price(c.o);
    if (
      !(await ask(
        `¿Fichar a ${c.n} (${c.o}, ${TN[tier(c.o)]}) por ${cn(pr)} monedas? Te quedarán ${cn(I.bal - pr)}.`,
        'Fichar',
      ))
    )
      return;
    const J = fichInfo();
    w = J && why(c, J);
    if (!J || w) {
      toast(w || 'No se pudo fichar.');
      return;
    }
    const now = Date.now();
    if (
      await saveSquad(J.p, [...J.sq, { id: c.id, n: c.n.slice(0, 60), o: c.o, pos: c.p, pr, t: now }], {
        k: 'c',
        id: c.id,
        n: c.n.slice(0, 60),
        o: c.o,
        pr,
        t: now,
      })
    )
      toast(`¡Fichado! ${c.n} ya está en ${fbOn() ? 'tu plantilla' : 'la plantilla de ' + P[J.p]}.`);
  }
  async function sell(id) {
    const I = fichInfo();
    if (!I) return;
    const c = I.sq.find((x) => x.id === id);
    if (!c) return;
    if (!(await ask(`¿Vender a ${c.n}? Recuperas las ${cn(c.pr)} monedas que pagaste.`, 'Vender'))) return;
    const J = fichInfo();
    if (!J) return;
    if (
      await saveSquad(
        J.p,
        J.sq.filter((x) => x.id !== id),
        { k: 'v', id: c.id, n: c.n, o: c.o, pr: c.pr, t: Date.now() },
      )
    )
      toast(`${c.n} vendido: +${cn(c.pr)} monedas.`);
  }
  // ev: la compra o venta que se apunta en el historial (h, las últimas 120).
  async function saveSquad(p, list, ev) {
    if (fbOn() && club.secure) return command(ev.k === 'c' ? 'buy' : 'sell', { id: ev.id, price: ev.pr });
    const lu = luOf(p),
      L = lu && cleanLu(lu, list),
      h = (ev ? [...histOf(p), ev] : histOf(p)).slice(-HMAX);
    if (fbOn()) {
      if (myP() !== p) return false;
      const ref = R('private', P[p], 'squad', 'main'),
        base = { cards: list, t: Date.now(), ...(L || {}) };
      // Con las reglas antiguas el historial no se puede guardar: entonces se guarda la plantilla sin él.
      return fbTry(async () => {
        try {
          await FB.fs.setDoc(ref, { ...base, h });
        } catch (e) {
          if (!e || e.code !== 'permission-denied') throw e;
          await FB.fs.setDoc(ref, base);
        }
      });
    }
    S.squads[p] = list;
    S.hist[p] = h;
    try {
      localStorage.setItem(SQL, JSON.stringify(S.squads));
      localStorage.setItem(HSL, JSON.stringify(S.hist));
    } catch (e) {}
    if (L) {
      S.lus[p] = L;
      try {
        localStorage.setItem(LUL, JSON.stringify(S.lus));
      } catch (e) {}
    }
    render();
    return true;
  }
  // ----- Alineación -----
  // Encaje de una carta en una posición: 3 la suya, 2 una de sus otras posiciones, 1 de la misma línea, 0 fuera de sitio.
  function fit(c, pos) {
    if (c.pos === pos) return 3;
    if (pos === 'POR' || c.pos === 'POR') return 0;
    const d = DB.byId.get(c.id);
    if (d && d.alt.includes(pos)) return 2;
    return GRP[c.pos] === GRP[pos] ? 1 : 0;
  }
  // Mejor once para una formación: primero los que juegan en su posición y, a igualdad, los de más media.
  // Los porteros solo van a la portería. El banquillo: un portero si queda alguno y los de más media.
  function autoLu(sq, f) {
    const sl = slots(f),
      xi = Array(11).fill(0),
      used = new Set(),
      pairs = [];
    sl.forEach((s, i) =>
      sq.forEach((c) => {
        const v = fit(c, s.pos);
        if (v > 0 || (s.pos !== 'POR' && c.pos !== 'POR')) pairs.push([v, c.o, i, c.id]);
      }),
    );
    pairs.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
    for (const [, , i, id] of pairs)
      if (!xi[i] && !used.has(id)) {
        xi[i] = id;
        used.add(id);
      }
    const rest = sq.filter((c) => !used.has(c.id)).sort((a, b) => b.o - a.o),
      gk = rest.find((c) => c.pos === 'POR'),
      bn = [];
    if (gk) bn.push(gk.id);
    for (const c of rest) if (bn.length < 7 && !bn.includes(c.id)) bn.push(c.id);
    while (bn.length < 7) bn.push(0);
    return { f, xi, bn };
  }
  // Al cambiar de formación se quedan los mismos titulares, recolocados donde mejor encajan.
  function refit(lu, f, sq) {
    const ids = new Set(lu.xi.filter(Boolean)),
      xi = autoLu(
        sq.filter((c) => ids.has(c.id)),
        f,
      ).xi,
      left = [...ids].filter((id) => !xi.includes(id));
    for (let i = 0; i < 11 && left.length; i++) if (!xi[i]) xi[i] = left.shift();
    return { f, xi, bn: lu.bn.slice() };
  }
  // Pone una carta (o nada, id 0) en un hueco; si ya estaba en otro sitio, cambia su sitio con el que había.
  function place(lu, tg, id) {
    const L = { f: lu.f, xi: lu.xi.slice(), bn: lu.bn.slice() },
      arr = (k) => (k === 'x' ? L.xi : L.bn),
      cur = arr(tg.k)[tg.i];
    if (id) {
      const a = L.xi.indexOf(id),
        b = L.bn.indexOf(id);
      if (a >= 0) L.xi[a] = cur;
      else if (b >= 0) L.bn[b] = cur;
    }
    arr(tg.k)[tg.i] = id;
    return L;
  }
  async function saveLu(p, L) {
    if (fbOn()) {
      if (myP() !== p) return false;
      return fbTry(() =>
        FB.fs.setDoc(
          R('private', P[p], 'squad', 'main'),
          { f: L.f, xi: L.xi, bn: L.bn, t: Date.now() },
          { merge: true },
        ),
      );
    }
    S.lus[p] = L;
    try {
      localStorage.setItem(LUL, JSON.stringify(S.lus));
    } catch (e) {}
    render();
    return true;
  }
  // Nombre corto para el campo, como en el juego: el apellido (con «de», «van»… delante) o el nombre entero si es uno solo.
  function shortN(n) {
    const w = String(n).trim().split(/\s+/);
    if (w.length < 2) return n;
    let i = w.length - 1;
    if (/^(jr\.?|sr\.?|ii|iii|iv|júnior|junior|neto|filho)$/i.test(w[i])) i--;
    while (
      i > 0 &&
      /^(de|da|do|dos|das|del|della|di|du|van|von|der|den|le|la|el|al|ben|bin|mac|ter|ten|y)$/i.test(w[i - 1])
    )
      i--;
    return i <= 0 ? n : w.slice(i).join(' ');
  }
  const PITCH =
    '<svg viewBox="0 0 70 90" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="rgba(255,255,255,.55)" stroke-width=".45"><rect x="3" y="3" width="64" height="84"/><path d="M3 45h64"/><circle cx="35" cy="45" r="8"/><rect x="17" y="3" width="36" height="13"/><rect x="26" y="3" width="18" height="5"/><rect x="17" y="74" width="36" height="13"/><rect x="26" y="82" width="18" height="5"/></svg>';
  // Química parecida a la de EA SPORTS FC: puntos por compartir club, liga o país con otros titulares en su posición.
  const CHT = { tm: [2, 5, 7], lg: [3, 5, 8], nat: [2, 5, 8] };
  function chem(sq, lu) {
    if (DB.st !== 'ok' || !lu) return null;
    const by = new Map(sq.map((c) => [c.id, c])),
      sl = slots(lu.f);
    const on = lu.xi.map((id, i) => {
      const c = by.get(id),
        d = c && DB.byId.get(c.id);
      if (!d || fit(c, sl[i].pos) < 2) return null;
      const t = DB.d.tm[d.tm];
      return { tm: 't' + d.tm, lg: t ? 'l' + t.lg : '-', nat: 'n' + d.nat };
    });
    const M = {};
    for (const k of ['tm', 'lg', 'nat']) {
      M[k] = new Map();
      for (const x of on) if (x) M[k].set(x[k], (M[k].get(x[k]) || 0) + 1);
    }
    const pts = (k, n) => CHT[k].filter((t) => n >= t).length;
    const per = on.map((x) =>
      x
        ? Math.min(3, pts('tm', M.tm.get(x.tm)) + pts('lg', M.lg.get(x.lg)) + pts('nat', M.nat.get(x.nat)))
        : 0,
    );
    return { per, total: per.reduce((a, b) => a + b, 0) };
  }
  // Campo con el once, el banquillo y los números. ro = solo para ver (perfil público).
  function pitchHTML(sq, lu, ro) {
    const f = lu ? lu.f : F0,
      sl = slots(f),
      by = new Map(sq.map((c) => [c.id, c])),
      ch = chem(sq, lu);
    const slot = (c, pos, key, s, q) => {
      const off = !!c && !!pos && fit(c, pos) < 2,
        t = c
          ? `${c.n}, ${c.o}${pos ? ` (${POSN[pos]}${off ? ', fuera de su posición' : ''})` : ''}${c && q != null ? `, química ${q} de 3` : ''}`
          : pos
            ? `${POSN[pos]}: ${ro ? 'vacío' : 'elegir jugador'}`
            : `Suplente: ${ro ? 'vacío' : 'elegir jugador'}`;
      const tg = ro ? 'span' : 'button';
      return `<${tg}${ro ? ' role="img"' : ' type="button"'} class="slot${c ? '' : ' emp'}${off ? ' off' : ''}"${s ? ` style="left:${s.x}%;top:${s.y}%"` : ''}${ro ? '' : ` data-slot="${key}"`} title="${esc(t)}" aria-label="${esc(t)}"><span class="ci">${c ? `<img src="${esc(cardImg(c.id))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='icons/player.svg'"><b class="o ${tier(c.o)}">${c.o}</b>` : ro ? '' : '+'}${pos ? `<i>${pos}</i>` : ''}${c && q != null ? `<em class="q${q}" aria-hidden="true">${q}</em>` : ''}</span><span class="nm">${c ? esc(shortN(c.n)) : pos || 'Suplente'}</span></${tg}>`;
    };
    const X = lu ? lu.xi.map((id) => by.get(id)).filter(Boolean) : [],
      nb = lu ? lu.bn.filter(Boolean).length : 0;
    const off = lu
      ? lu.xi.reduce((s, id, i) => {
          const c = by.get(id);
          return s + (c && fit(c, sl[i].pos) < 2 ? 1 : 0);
        }, 0)
      : 0;
    return (
      `<div class="lu"><div class="pitch">${PITCH}${sl.map((s, i) => slot(lu && by.get(lu.xi[i]), s.pos, 'x:' + i, s, ch ? ch.per[i] : null)).join('')}</div><div>` +
      `<div class="sqh"><div class="fg"><small>Media del once</small><b>${X.length ? dec(X.reduce((s, c) => s + c.o, 0) / X.length) : '—'}</b></div><div class="fg"><small>Química</small><b>${ch ? `${ch.total}<span>/33</span>` : '—'}</b>${ch ? '' : `<small>${DB.st === 'error' ? 'Sin datos de las cartas' : 'Cargando las cartas…'}</small>`}</div><div class="fg"><small>Valor del once</small><b>${cn(X.reduce((s, c) => s + c.pr, 0))}</b></div><div class="fg"><small>Titulares y suplentes</small><b>${X.length}<span>/11</span> · ${nb}<span>/7</span></b></div></div>` +
      `<h4 class="luh">Banquillo</h4><div class="bench">${Array.from({ length: 7 }, (_, i) => slot(lu && by.get(lu.bn[i]), null, 'b:' + i)).join('')}</div>` +
      (ro
        ? off
          ? `<p class="note">${off === 1 ? 'Hay un titular' : `Hay ${off} titulares`} fuera de su posición (en amarillo).</p>`
          : ''
        : `<p class="note">${lu ? 'Toca un hueco para elegir quién juega ahí o para cambiar a dos jugadores de sitio.' : 'Pulsa «Alinear automáticamente» o toca un hueco para elegir quién juega ahí.'}${off ? ` ${off === 1 ? 'Hay un titular' : `Hay ${off} titulares`} fuera de su posición (en amarillo).` : ''} El número de cada titular es su química (de 0 a 3).</p>`) +
      `</div></div>`
    );
  }
  function luHTML(I) {
    if (!I.sq.length) return '';
    const lu = luOf(I.p),
      f = lu ? lu.f : F0;
    return (
      `<h3 class="h3 mt">Alineación</h3><div class="lut"><label>Formación<select id="luF">${FORMS.map(([id, al]) => `<option value="${id}"${id === f ? ' selected' : ''}>${id}${al ? ' · ' + al : ''}</option>`).join('')}</select></label><button type="button" class="btn" data-lu="auto">Alinear automáticamente</button></div>` +
      pitchHTML(I.sq, lu, false)
    );
  }
  let pk = null;
  function openPk(key) {
    const I = fichInfo();
    if (!I || !I.sq.length) return;
    const lu = luOf(I.p) || { f: F0, xi: Array(11).fill(0), bn: Array(7).fill(0) },
      [k, si] = key.split(':'),
      i = Number(si),
      sl = slots(lu.f);
    if (!(k === 'x' && i >= 0 && i < 11) && !(k === 'b' && i >= 0 && i < 7)) return;
    const pos = k === 'x' ? sl[i].pos : null,
      cur = k === 'x' ? lu.xi[i] : lu.bn[i];
    const where = (id) => {
      const a = lu.xi.indexOf(id);
      return a >= 0 ? `titular (${sl[a].pos})` : lu.bn.includes(id) ? 'en el banquillo' : 'sin convocar';
    };
    const L = I.sq.slice().sort((a, b) => (pos ? fit(b, pos) - fit(a, pos) : 0) || b.o - a.o);
    pk = { p: I.p, lu, tg: { k, i } };
    $('#pkT').textContent = pos ? POSN[pos] : `Suplente ${i + 1}`;
    const cc = cur && I.sq.find((c) => c.id === cur);
    $('#pkS').textContent = cc ? `Ahora: ${cc.n}` : 'Hueco vacío';
    $('#pkL').innerHTML = L.map((c) => {
      const v = pos ? fit(c, pos) : -1;
      return `<button type="button" class="pkr" data-pk="${c.id}"${c.id === cur ? ' aria-current="true"' : ''}><img src="${esc(cardImg(c.id))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='icons/player.svg'"><span class="o ${tier(c.o)}">${c.o}</span><span class="n">${esc(c.n)}<small>${esc(c.pos)} · ${where(c.id)}${pos ? ` · <span class="ft${v >= 2 ? '' : ' no'}">${v === 3 ? 'su posición' : v === 2 ? 'también juega ahí' : v === 1 ? 'posición parecida' : 'fuera de su posición'}</span>` : ''}</small></span></button>`;
    }).join('');
    $('#pkOut').hidden = !cur;
    $('#pkd').showModal();
  }
  $('#pkL').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pk]');
    if (!b || !pk) return;
    const p = pk.p,
      L = place(pk.lu, pk.tg, Number(b.dataset.pk));
    $('#pkd').close();
    saveLu(p, L);
  });
  $('#pkOut').addEventListener('click', () => {
    if (!pk) return;
    const p = pk.p,
      L = place(pk.lu, pk.tg, 0);
    $('#pkd').close();
    saveLu(p, L);
  });
  $('#pkNo').addEventListener('click', () => $('#pkd').close());
  $('#pkd').addEventListener('close', () => {
    pk = null;
  });
  async function luAuto() {
    const I = fichInfo();
    if (!I || !I.sq.length) return;
    const lu = luOf(I.p),
      L = autoLu(I.sq, lu ? lu.f : F0);
    if (await saveLu(I.p, L))
      toast(`Alineación hecha con la ${L.f}: los mejores en su posición y siete suplentes.`);
  }
  document.addEventListener('change', (e) => {
    if (e.target.id !== 'luF') return;
    const I = fichInfo(),
      f = e.target.value;
    if (!I || !I.sq.length || !FORMS.some((x) => x[0] === f)) return;
    const lu = luOf(I.p);
    saveLu(I.p, lu ? refit(lu, f, I.sq) : autoLu(I.sq, f));
  });
  let qT;
  $('#q').addEventListener('input', () => {
    clearTimeout(qT);
    qT = setTimeout(() => {
      cardN = 48;
      rGrid();
    }, 150);
  });
  for (const id of ['fPos', 'fNat', 'fTm', 'fTier', 'fMin', 'fMax', 'fSex', 'fSort', 'fOk'])
    $('#' + id).addEventListener(id === 'fMin' || id === 'fMax' ? 'input' : 'change', () => {
      cardN = 48;
      rGrid();
    });
  $('#fLg').addEventListener('change', () => {
    fillClubs();
    cardN = 48;
    rGrid();
  });
  $('#more').addEventListener('click', () => {
    cardN += 48;
    rGrid();
  });
  $('#fClr').addEventListener('click', () => {
    for (const id of ['q', 'fMin', 'fMax']) $('#' + id).value = '';
    for (const id of ['fPos', 'fNat', 'fLg', 'fTier', 'fSex']) $('#' + id).value = '';
    $('#fSort').value = 'o';
    $('#fOk').checked = false;
    if (DB.d) {
      fillClubs();
      $('#fTm').value = '';
    }
    cardN = 48;
    rGrid();
  });
  $('#fFav').addEventListener('change', () => {
    cardN = 48;
    rGrid();
  });
  // ----- Favoritas y comparador -----
  // Favoritas: con cuenta se guardan en la nube (private/{jugador}/prefs/main); si no, en este navegador.
  const favsOf = () => {
    const p = fbOn() ? myP() : null;
    return p != null ? S.acct.fav || [] : S.favs;
  };
  async function toggleFav(id) {
    const cur = favsOf(),
      on = cur.includes(id);
    if (!on && cur.length >= FMAX) {
      toast(`Ya tienes ${FMAX} favoritas: quita alguna antes.`);
      return;
    }
    const L = on ? cur.filter((x) => x !== id) : [...cur, id],
      p = fbOn() ? myP() : null,
      c = DB.byId.get(id),
      nm = c ? c.n : 'La carta';
    if (p != null) {
      S.acct.fav = L;
      rGrid();
      if (
        !(await fbTry(() => FB.fs.setDoc(R('private', P[p], 'prefs', 'main'), { fav: L, t: Date.now() })))
      ) {
        S.acct.fav = cur;
        rGrid();
        return;
      }
    } else {
      S.favs = L;
      try {
        localStorage.setItem(FVL, JSON.stringify(L));
      } catch (e) {}
      rGrid();
    }
    toast(on ? `${nm} ya no está en favoritas.` : `${nm} guardada en favoritas.`);
  }
  function toggleCmp(id) {
    const i = S.cmp.indexOf(id);
    if (i >= 0) S.cmp.splice(i, 1);
    else {
      if (S.cmp.length >= 3) {
        toast('Puedes comparar hasta 3 cartas: quita alguna.');
        return;
      }
      S.cmp.push(id);
    }
    rGrid();
    rCmpBar();
    if ($('#cmpd').open) {
      if (S.cmp.length) rCmp();
      else $('#cmpd').close();
    }
  }
  function rCmpBar() {
    const on = view() === 'fichajes' && DB.st === 'ok' && S.cmp.length > 0,
      b = $('#cmpBar');
    b.hidden = !on;
    document.body.classList.toggle('cmpon', on);
    if (!on) return;
    const n = S.cmp
      .map((id) => DB.byId.get(id))
      .filter(Boolean)
      .map((c) => c.n);
    $('#cmpN').textContent = n.length < 2 ? `${n[0]}: elige otra carta para comparar` : `Comparar ${lst(n)}`;
    $('#cmpGo').disabled = n.length < 2;
  }
  // Tabla de comparación: se marca en verde el mejor valor de cada fila.
  function rCmp() {
    const L = S.cmp.map((id) => DB.byId.get(id)).filter(Boolean),
      I = fichInfo();
    if (!L.length) return;
    const gk = L.map((c) => c.p === 'POR'),
      allG = gk.every(Boolean),
      noG = !gk.some(Boolean),
      T = DB.d.tm,
      N = DB.d.nat;
    const row = (lab, vals, shown, best) => {
      let bi = [];
      if (best && L.length > 1) {
        const b = best === 'min' ? Math.min(...vals) : Math.max(...vals);
        if (vals.filter((v) => v === b).length < L.length) bi = vals.map((v) => v === b);
      }
      return `<tr><th scope="row">${lab}</th>${L.map((_, i) => `<td${bi[i] ? ' class="best"' : ''}>${shown[i]}</td>`).join('')}</tr>`;
    };
    const st = (k) => L.map((c) => c.st[k]),
      star = (v) => (v ? `${v} ★` : '—');
    let rows =
      row(
        'Media',
        L.map((c) => c.o),
        L.map((c) => c.o),
        'max',
      ) +
      row(
        'Precio',
        L.map((c) => price(c.o)),
        L.map((c) => cn(price(c.o))),
        'min',
      ) +
      row(
        'Posición',
        [],
        L.map((c) => esc(c.p + (c.alt.length ? ' · ' + c.alt.join(', ') : ''))),
      ) +
      row(
        'Club',
        [],
        L.map((c) => esc((T[c.tm] || {}).l || '—')),
      ) +
      row(
        'Liga',
        [],
        L.map((c) => esc(DB.d.lg[(T[c.tm] || {}).lg] || '—')),
      ) +
      row(
        'País',
        [],
        L.map((c) => esc((N[c.nat] || {}).l || '—')),
      );
    for (let k = 0; k < 6; k++)
      rows += row(allG ? GKL[k] : noG ? STL[k] : `${STL[k]} / ${GKL[k]}`, st(k), st(k), 'max');
    const sum = L.map((c) => c.st.reduce((a, b) => a + b, 0));
    rows +=
      row('Suma de estadísticas', sum, sum, 'max') +
      row(
        'Filigranas',
        L.map((c) => c.sk || 0),
        L.map((c) => star(c.sk)),
        'max',
      ) +
      row(
        'Pierna mala',
        L.map((c) => c.wf || 0),
        L.map((c) => star(c.wf)),
        'max',
      );
    const head = L.map(
      (c) =>
        `<td><img class="fo" src="${esc(c.img || cardImg(c.id))}" alt="" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='icons/player.svg'"><b>${esc(c.n)}</b><span class="o ${tier(c.o)}">${c.o}</span></td>`,
    ).join('');
    const foot = L.map((c) => {
      const own = I && I.sq.some((x) => x.id === c.id),
        w = I && !own ? why(c, I) : '';
      return `<td><div class="row" style="justify-content:center">${I ? (own ? `<button type="button" class="btn" data-sell="${c.id}">Vender</button>` : w ? `<span class="why">${esc(w)}</span>` : `<button type="button" class="btn pri" data-buy="${c.id}">Fichar</button>`) : ''}<button type="button" class="btn" data-cmp="${c.id}">Quitar</button></div></td>`;
    }).join('');
    $('#cmpS').textContent = pl(L.length, 'carta', 'cartas');
    $('#cmpB').innerHTML =
      `<div class="scroll"><table class="cmt"><thead><tr><th></th>${head}</tr></thead><tbody>${rows}</tbody><tfoot><tr><th></th>${foot}</tr></tfoot></table></div>`;
  }
  $('#cmpGo').addEventListener('click', () => {
    rCmp();
    $('#cmpd').showModal();
  });
  $('#cmpNo').addEventListener('click', () => $('#cmpd').close());
  const cmpClear = () => {
    S.cmp = [];
    if ($('#cmpd').open) $('#cmpd').close();
    rGrid();
    rCmpBar();
  };
  $('#cmpClr').addEventListener('click', cmpClear);
  $('#cmpClr2').addEventListener('click', cmpClear);
  // ===== Apuestas: cuotas automáticas con un modelo de Poisson a partir de los goles de cada jugador =====
  function betsLoad() {
    try {
      const j = JSON.parse(localStorage.getItem(BTL) || '{}'),
        o = {};
      P.forEach((_, i) => {
        o[i] = Array.isArray(j[i]) ? j[i].map((b) => cleanBet(b, b && b.id)).filter(Boolean) : [];
      });
      return o;
    } catch (e) {
      return {};
    }
  }
  function betsSave() {
    try {
      localStorage.setItem(BTL, JSON.stringify(S.bets));
    } catch (e) {}
  }
  const betsOf = (p) => (fbOn() ? (myP() === p ? S.acct.bets : []) : S.bets[p] || []);
  const sfmt = (k, v) => (SKM[k].dec ? String(v).replace('.', ',') : String(v));
  const dsg = (v) => (v > 0.05 ? '+' : v < -0.05 ? '−' : '') + dec(Math.abs(v));
  function statsLoad() {
    try {
      const j = JSON.parse(localStorage.getItem(STK) || '{}'),
        o = {};
      for (const [k, v] of Object.entries(j || {})) {
        const c = cleanStat(k, v);
        if (c) o[k] = c;
      }
      return o;
    } catch (e) {
      return {};
    }
  }
  function statsSave() {
    try {
      localStorage.setItem(STK, JSON.stringify(S.stats));
    } catch (e) {}
  }
  // Suma por jugador de los partidos jugados con estadísticas: lo suyo (f), lo del rival (c) y en cuántos partidos hay cada dato (k).
  function bCard(x, I) {
    const { h, a, pr, r } = x,
      fb = fbOn();
    const nm = (p, c) =>
      `<span class="who${c}">${p == null ? '<span class="mut">Por decidir</span>' : `${av(p)}<span>${P[p]}</span>`}</span>`;
    const state =
      x.closed === 'played'
        ? 'Jugado'
        : x.closed === 'wait'
          ? 'Todavía no se puede apostar'
          : x.closed === 'lock'
            ? 'Apuestas cerradas'
            : S.eco.betMax
              ? '<span class="op">Apuestas abiertas</span>'
              : 'Sin apuestas';
    let body = '',
      foot = '';
    if (pr && S.eco.betMax) {
      const mine = new Set((I ? I.bets : []).filter((b) => b.m === x.id).map((b) => b.k + '|' + b.s));
      const ob = (k, [s, l, q]) => {
        const w = bWhy(x, k, s, I);
        return `<button type="button" class="ob${w ? ' off' : ''}${mine.has(k + '|' + s) ? ' mine' : ''}" data-bet="${x.id}|${k}|${s}" aria-label="${esc(l)}, cuota ${odf(odd(q))}${w ? '. ' + esc(w) : ''}"${w ? ` title="${esc(w)}"` : ''}><small>${esc(l)}</small><b>${odf(odd(q))}</b></button>`;
      };
      const [main, ...more] = markets(x),
        seg = (c, q) => `<i class="${c}" style="flex:${q.toFixed(3)}">${q >= 0.12 ? pct(q) : ''}</i>`;
      body =
        (x.po
          ? ''
          : `<div class="split">${seg('kh', pr.pH)}${seg('kd', pr.pD)}${seg('ka', pr.pA)}</div><div class="keys"><span><i class="kh"></i>${P[h]} ${pct(pr.pH)}</span><span><i class="kd"></i>Empate ${pct(pr.pD)}</span><span><i class="ka"></i>${P[a]} ${pct(pr.pA)}</span></div>`) +
        `<div class="ods${main.opts.length === 2 ? ' c2' : ''}">${main.opts.map((o) => ob(main.k, o)).join('')}</div>` +
        (more.length
          ? `<details class="bmore"><summary>${more.some((m) => SMK.includes(m.k)) ? 'Más apuestas: goles, resultado exacto y estadísticas' : 'Más apuestas: goles, ambos marcan y resultado exacto'}</summary>${more.map((m) => `<h4>${esc(m.t)}</h4><div class="ods${m.opts.length === 2 ? ' c2' : ''}">${m.opts.map((o) => ob(m.k, o)).join('')}</div>`).join('')}</details>`
          : '');
      foot = `<span>Marcador esperado: ${dec(pr.lh)} – ${dec(pr.la)}</span>`;
    }
    if (r && r.ph != null) foot = `<span>Penaltis: ${r.ph}-${r.pa}</span>`;
    const sx = r && !x.po ? S.stats[x.id] : null,
      SA = S.C && S.C.sa;
    if (sx && sx.n) foot += '<span>Sin estadísticas: sus apuestas de estadísticas se anularon</span>';
    else if (sx) {
      const s = sx.s,
        q = [
          ['tap', 'a puerta'],
          ['cor', 'córners'],
          ['pos', 'posesión'],
        ]
          .filter(([k]) => s[k])
          .map(([k, l]) => `${l} ${s[k][0]}-${s[k][1]}`),
        tc = cards(s);
      if (tc) q.push(`tarjetas ${tc[0]}-${tc[1]}`);
      if (q.length) foot += `<span>Estadísticas: ${q.join(' · ')}</span>`;
    } else if (r && !x.po && SA && r.t > SA.first && (!fb || S.acct.admin))
      foot += `<button type="button" class="lnk" data-snone="${x.id}">No habrá estadísticas: anular sus apuestas de estadísticas</button>`;
    if (fb && !x.closed && x.pr && (S.acct.admin || [x.h, x.a].includes(myP())))
      foot += `<button type="button" class="lnk" data-block="${x.id}">Cerrar apuestas (vamos a jugar)</button>`;
    if (fb && !club.pending[x.id] && x.closed === 'lock' && !S.res[x.id] && S.acct.admin)
      foot += `<button type="button" class="lnk" data-bopen="${x.id}">Volver a abrir las apuestas</button>`;
    return `<article class="bm${r ? ' cl' : ''}"><div class="bmh"><span>${x.label} · ${x.sub}</span>${state}</div><div class="bmt">${nm(h, '')}<span class="vs">${r ? `${r.h}–${r.a}` : 'vs'}</span>${nm(a, ' r')}</div>${body}${foot ? `<div class="bmf">${foot}</div>` : ''}</article>`;
  }
  function rBets() {
    const C = S.C;
    if (!C) return;
    const fb = fbOn(),
      st = acctSt(),
      I = S.mode === 'loading' ? null : betInfo(C);
    let hd = '';
    if (S.mode === 'loading') hd = '<div class="empty">Conectando con la liga…</div>';
    else if (!I)
      hd =
        st === 'out'
          ? lockBox(
              'Tus apuestas',
              'Entra con tu cuenta para apostar tus monedas. Las cuotas se pueden ver sin entrar.',
            )
          : st === 'checking'
            ? '<div class="empty">Comprobando tu cuenta…</div>'
            : toPerfil('Tus apuestas', acctMsg('apostar'));
    let L = [];
    if (I) {
      L = I.bets.map((b) => ({ b, r: settle(b, C) }));
      const pend = L.filter((x) => x.r.st === 'pend'),
        done = L.filter((x) => x.r.st === 'won' || x.r.st === 'lost'),
        won = done.filter((x) => x.r.st === 'won');
      const net = won.reduce((s, x) => s + payout(x.b), 0) - done.reduce((s, x) => s + x.b.st, 0);
      hd =
        (fb
          ? ''
          : `<div class="pick">${P.map((n, i) => `<button type="button" class="pk" data-pick="${i}" aria-pressed="${i === I.p}">${av(i)}<span>${n}</span></button>`).join('')}</div>`) +
        `<div class="sqh"><div class="fg"><small>${fb ? 'Tus monedas' : 'Monedas de ' + P[I.p]}</small><b>${cn(I.bal)}</b></div><div class="fg"><small>En juego</small><b>${cn(pend.reduce((s, x) => s + x.b.st, 0))}</b><small>${pl(pend.length, 'apuesta pendiente', 'apuestas pendientes')}</small></div>` +
        `<div class="fg"><small>Aciertos</small><b>${won.length}<span>/${done.length}</span></b></div><div class="fg"><small>Ganado con apuestas</small><b class="${net < 0 ? 'neg' : net > 0 ? 'pos' : ''}">${sgc(net)}</b></div></div>`;
    }
    $('#bHead').innerHTML = hd;
    const sel = S.bj ?? (C.nextR ? String(C.nextR) : 'po');
    $('#bChips').innerHTML =
      Array.from({ length: 10 }, (_, i) => {
        const r = i + 1,
          k = M.filter((m) => m.r === r && S.res[m.id]).length;
        return `<button type="button" class="chip${k === 3 ? ' full' : k ? ' part' : ''}" data-bj="${r}" aria-pressed="${sel === String(r)}" aria-label="Jornada ${r}">J${r}</button>`;
      }).join('') +
      `<button type="button" class="chip" data-bj="po" aria-pressed="${sel === 'po'}">Playoff</button>`;
    const B = model(C),
      ids = sel === 'po' ? ['sf1', 'sf2', 'final'] : M.filter((m) => m.r === +sel).map((m) => m.id);
    $('#bList').innerHTML = ids.map((id) => bCard(bMatch(id, C, B), I)).join('');
    $('#bMineT').hidden = $('#bMine').hidden = !I;
    if (I) {
      const ord = { pend: 0, won: 1, lost: 1, void: 1 };
      $('#bMine').innerHTML = L.length
        ? L.sort((x, y) => ord[x.r.st] - ord[y.r.st] || y.b.t - x.b.t)
            .map(({ b, r }) => {
              const tag =
                r.st === 'won'
                  ? `<span class="tag won">Ganada +${cn(payout(b))}</span>`
                  : r.st === 'lost'
                    ? '<span class="tag lost">Perdida</span>'
                    : r.st === 'void'
                      ? '<span class="tag">Anulada</span>'
                      : `<span class="tag">${r.why === 'stats' ? 'Esperando estadísticas' : 'Pendiente'}</span>`;
              return `<div class="bt"><div><b>${esc(bDesc(b))}</b><small>${mName(b.m)} · ${cn(b.st)} a cuota ${odf(b.o)} · si acierta cobra ${cn(payout(b))}${b.t ? ' · ' + fd(b.t) : ''}</small></div>${tag}${r.st === 'pend' && isOpen(b.m) ? `<button type="button" class="btn" data-bcancel="${esc(b.id)}">Cancelar</button>` : ''}</div>`;
            })
            .join('')
        : '<div class="empty">Todavía no hay apuestas. Elige un partido arriba y toca una cuota.</div>';
    }
    const E = S.eco;
    $('#bRules').innerHTML =
      `<p><b>Cómo se calculan las cuotas.</b> La página estima cuántos goles marcará cada jugador según los goles que marca y encaja por partido (los partidos recientes cuentan más; si hay estadísticas, cuentan también sus goles esperados, xG) y los cara a cara entre los dos, y de ahí saca la probabilidad de cada resultado. Al empezar la liga, sin partidos, todos parten igual. La cuota es lo que cobras por cada moneda: con cuota 2,50, 1.000 monedas se convierten en 2.500. Como en cualquier casa de apuestas, las cuotas pagan un ${Math.round(MARGIN * 100)}% menos de lo justo.</p>` +
      `<p><b>Reglas.</b> ${E.betMax ? `Entre ${cn(BMIN)} y ${cn(E.betMax)} monedas por partido. En tu propio partido ${E.betOwn ? 'solo puedes apostar a que ganas tú' : 'no puedes apostar'}.` : 'Ahora mismo el organizador tiene las apuestas desactivadas.'} Las apuestas se cierran al apuntar el resultado${fb ? ' o cuando alguien pulsa «Cerrar apuestas» antes de empezar a jugar (solo el organizador puede volver a abrirlas)' : ''}. Hasta entonces puedes cancelar una apuesta y recuperar las monedas. Se cobra al apuntar el resultado; si se corrige, se recalcula. En el playoff, si el cruce cambia, la apuesta se anula y se devuelven las monedas. Monedas de la liga, sin dinero real.</p>` +
      `<p><b>Apuestas de estadísticas.</b> En cuanto la liga tiene estadísticas de algún partido, se abren apuestas de tiros a puerta, córners y tarjetas (más o menos de una cifra, sumando los dos) y de quién tendrá más posesión, con cuotas sacadas de las medias de cada jugador. Se cobran cuando se guardan las estadísticas de ese partido; hasta entonces quedan «esperando estadísticas». Si ${fb ? 'el organizador marca' : 'se marca'} que el partido no tendrá estadísticas, si falta ese dato o si la posesión queda igualada, la apuesta se anula y se devuelven las monedas.</p>`;
  }
  let slip = null;
  const bdlg = $('#bdlg');
  function slipUpd() {
    if (!slip) return;
    const v = Number($('#bAmt').value);
    $('#bO').textContent = odf(slip.o);
    $('#bWin').textContent =
      Number.isInteger(v) && v > 0 ? `${cn(Math.floor((v * slip.o) / 100))} monedas` : '—';
  }
  function openBet(key) {
    const [id, k, s] = key.split('|');
    if (needLogin()) {
      ask(
        'Para apostar entra con tu cuenta. Si todavía no tienes, créala en un momento con el código de la liga.',
        'Entrar',
      ).then((ok) => {
        if (ok) location.hash = 'entrar';
      });
      return;
    }
    if (fbOn() && S.user && acctSt() === 'checking') {
      toast('Un momento: comprobando tu cuenta.');
      return;
    }
    if (fbOn() && myP() == null) {
      ask(acctMsg('apostar'), 'Ir a Mi perfil').then((ok) => {
        if (ok) location.hash = 'perfil';
      });
      return;
    }
    const C = S.C,
      I = betInfo(C);
    if (!I) return;
    const x = bMatch(id, C, model(C)),
      o = markets(x)
        .find((m) => m.k === k)
        ?.opts.find((q) => q[0] === s);
    if (!o) {
      toast('Esa apuesta ya no está disponible.');
      return;
    }
    const w = bWhy(x, k, s, I);
    if (w) {
      toast(w);
      return;
    }
    const used = I.bets.filter((b) => b.m === id).reduce((t, b) => t + b.st, 0),
      max = Math.min(S.eco.betMax - used, I.bal);
    slip = { id, k, s, o: odd(o[2]), max, p: I.p };
    const b = { m: id, k, s, h: P[x.h], a: P[x.a] };
    $('#bS').textContent = `${x.label} · ${x.sub}`;
    $('#bP').textContent = bDesc(b);
    $('#bM').textContent = `${P[x.h]} contra ${P[x.a]}${fbOn() ? '' : ' · apuesta de ' + P[I.p]}`;
    $('#bAmt').value = Math.min(max, 1000);
    $('#bAmt').max = max;
    $('#bLim').textContent =
      `Entre ${cn(BMIN)} y ${cn(max)} monedas. Tienes ${cn(I.bal)}${used ? ` y ya llevas ${cn(used)} apostadas en este partido` : ''}; el máximo por partido es ${cn(S.eco.betMax)}.`;
    $('#bErr').textContent = '';
    slipUpd();
    bdlg.showModal();
  }
  async function placeBet() {
    if (!slip) return;
    const err = (m) => {
      $('#bErr').textContent = m;
    };
    const v = Number($('#bAmt').value);
    const C = S.C,
      I = betInfo(C);
    if (!I || I.p !== slip.p) {
      bdlg.close();
      return;
    }
    const x = bMatch(slip.id, C, model(C)),
      o = markets(x)
        .find((m) => m.k === slip.k)
        ?.opts.find((q) => q[0] === slip.s);
    const w = o ? bWhy(x, slip.k, slip.s, I) : 'Esa apuesta ya no está disponible.';
    if (w) return err(w);
    const used = I.bets.filter((b) => b.m === slip.id).reduce((t, b) => t + b.st, 0),
      max = Math.min(S.eco.betMax - used, I.bal);
    if (!Number.isInteger(v) || v < BMIN || v > max)
      return err(`Escribe un número entero de monedas entre ${cn(BMIN)} y ${cn(max)}.`);
    const now = odd(o[2]);
    if (now !== slip.o) {
      slip.o = now;
      slipUpd();
      return err(
        `La cuota ha cambiado a ${odf(now)} porque se ha apuntado otro resultado. Pulsa Apostar otra vez para aceptarla.`,
      );
    }
    const b = { m: slip.id, k: slip.k, s: slip.s, o: now, st: v, h: P[x.h], a: P[x.a] },
      p = slip.p;
    bdlg.close();
    if (await saveBet(p, b))
      toast(`Apuesta hecha: ${cn(v)} monedas a ${odf(now)}. Si aciertas cobras ${cn(payout(b))}.`);
  }
  async function saveBet(p, b) {
    if (fbOn() && club.secure) return command('bet', { bet: b });
    if (fbOn()) {
      if (myP() !== p) return false;
      return fbTry(() =>
        FB.fs.addDoc(FB.fs.collection(FB.fdb, 'private', P[p], 'bets'), { ...b, t: FB.fs.serverTimestamp() }),
      );
    }
    S.bets[p] = [
      ...(S.bets[p] || []),
      { ...b, id: 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: Date.now() },
    ];
    betsSave();
    render();
    return true;
  }
  async function cancelBet(id) {
    const I = betInfo(S.C),
      b = I && I.bets.find((x) => x.id === id);
    if (!b) return;
    if (!isOpen(b.m)) {
      toast('Ese partido ya está cerrado: la apuesta no se puede cancelar.');
      return;
    }
    if (
      !(await ask(
        `¿Cancelar la apuesta «${bDesc(b)}»? Recuperas las ${cn(b.st)} monedas.`,
        'Cancelar apuesta',
      ))
    )
      return;
    if (fbOn() && club.secure) return command('cancelBet', { id }, 'Apuesta cancelada.');
    if (fbOn())
      fbTry(() => FB.fs.deleteDoc(R('private', P[I.p], 'bets', id)), 'Apuesta cancelada: monedas devueltas.');
    else {
      S.bets[I.p] = (S.bets[I.p] || []).filter((x) => x.id !== id);
      betsSave();
      render();
      toast('Apuesta cancelada: monedas devueltas.');
    }
  }
  async function lockBets(id, on) {
    if (!fbOn() || !FB) return;
    const x = bMatch(id, S.C, model(S.C)),
      nm = x.h != null ? `${P[x.h]} – ${P[x.a]}` : mName(id);
    if (on) {
      if (
        !(await ask(
          `¿Cerrar las apuestas de ${nm}? Hazlo justo antes de empezar a jugar. Solo el organizador puede volver a abrirlas.`,
          'Cerrar apuestas',
        ))
      )
        return;
      if (club.secure && !S.acct.admin) return command('lock', { id }, 'Apuestas cerradas.');
      fbTry(() => FB.fs.setDoc(R('locks', id), { t: Date.now() }), `Apuestas cerradas: ${nm}.`);
    } else fbTry(() => FB.fs.deleteDoc(R('locks', id)), `Apuestas abiertas otra vez: ${nm}.`);
  }
  $('#bOk').addEventListener('click', placeBet);
  $('#bNo').addEventListener('click', () => bdlg.close());
  $('#bAmt').addEventListener('input', slipUpd);
  bdlg.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.id === 'bAmt') {
      e.preventDefault();
      placeBet();
    }
  });
  bdlg.addEventListener('close', () => {
    slip = null;
  });
  bdlg.addEventListener('click', (e) => {
    if (e.target === bdlg) bdlg.close();
  });

  function pm(t, label, sub) {
    const r = t.r,
      ed = t.ready && t.h != null && canTry();
    const row = (p, seed, side) => {
      if (p == null)
        return `<div class="pr"><span class="sd"></span><span class="av gh" aria-hidden="true">?</span><span class="n mut">Ganador semifinal ${side === 'h' ? 1 : 2}</span><span class="sc"></span></div>`;
      const w = t.w === side,
        l = t.w && !w,
        g = r ? (side === 'h' ? r.h : r.a) : '',
        pen = r && r.ph != null ? `<small>(${side === 'h' ? r.ph : r.pa})</small>` : '';
      return `<div class="pr${w ? ' w' : ''}${l ? ' l' : ''}"><span class="sd">${seed}º</span>${av(p)}<span class="n">${P[p]}</span><span class="sc">${g}${pen}</span></div>`;
    };
    const foot = !t.ready
      ? t.h == null
        ? 'Esperando a las semifinales'
        : 'Provisional: se fija al acabar la jornada 10'
      : !r
        ? ed
          ? 'Toca para apuntar el resultado'
          : 'Pendiente de jugar'
        : r.ph != null
          ? `Prórroga y penaltis: ${r.ph}-${r.pa}`
          : r.et
            ? 'Decidido en la prórroga'
            : 'Decidido en el tiempo reglamentario';
    return `<div class="pm"><div class="pmh"><span>${label}</span><span>${sub}</span></div><button type="button" class="pmb" ${ed ? `data-m="${t.id}"` : 'disabled'} aria-label="${label}">${row(t.h, t.hs, 'h')}${row(t.a, t.as, 'a')}</button><div class="pmf">${foot}</div></div>`;
  }
  function rPO(C) {
    $('#champPO').innerHTML = C.champ != null ? champHTML(C) : '';
    const left = 30 - C.played.length;
    $('#poS').textContent = !C.done
      ? `Faltan ${pl(left, 'partido', 'partidos')} de la fase regular. Los cruces de abajo son provisionales y se fijan al terminar la jornada 10.`
      : C.champ != null
        ? 'Temporada terminada. ¡Enhorabuena al campeón!'
        : C.sf1.w && C.sf2.w
          ? 'Semifinales jugadas: solo queda la final.'
          : 'Fase regular terminada: ya se pueden jugar las semifinales.';
    const cup =
      C.champ != null
        ? `<div class="cupc"><svg viewBox="0 0 120 140" aria-hidden="true"><use href="#cup"/></svg><small>Campeón</small><b>${P[C.champ]}</b></div>`
        : `<div class="cupc off"><svg viewBox="0 0 120 140" aria-hidden="true"><use href="#cup"/></svg><small>Campeón</small><b>Por decidir</b></div>`;
    $('#bk').innerHTML =
      `<div class="sfc">${pm(C.sf1, 'Semifinal 1', '1º contra 4º')}${pm(C.sf2, 'Semifinal 2', '2º contra 3º')}</div><div class="fc">${pm(C.fin, 'Final', 'Partido único')}</div>${cup}`;
    const st = [C.sf1, C.sf2, C.fin].filter((t) => t.stale);
    $('#stale').innerHTML =
      st.length && manager()
        ? `<div class="warnbox"><span>${lst(st.map((t) => PO[t.id]))}: hay un resultado guardado que ya no encaja con los cruces actuales (cambió la clasificación o una semifinal), así que no cuenta.</span><span class="row">${st.map((t) => `<button type="button" class="btn" data-del="${t.id}">Borrar ${PO[t.id].toLowerCase()}</button>`).join('')}</span></div>`
        : '';
  }
  function setStatus() {
    let t, c, info;
    if (S.mode === 'loading') {
      t = S.slow ? 'Sin conexión' : 'Conectando…';
      c = '#ffd21f';
      info = 'Conectando con los resultados guardados…';
    } else if (S.mode === 'shared' && S.backend === 'fb') {
      const st = acctSt(),
        p = myP(),
        em = S.user && S.user.email,
        nm = p != null && uname(p) ? '@' + uname(p) : em;
      t = S.slow
        ? 'Puede no estar al día'
        : !S.user
          ? 'Compartido'
          : st === 'checking'
            ? 'Comprobando…'
            : S.canWrite
              ? 'Puedes editar'
              : 'Solo lectura';
      c = S.dbErr ? '#ff7b7b' : '#4fd38a';
      info =
        'Los resultados se guardan en la nube y todos veis la misma liga al momento. ' +
        (!S.user
          ? 'Para apuntar resultados y ver tu perfil, entra con tu cuenta.'
          : st === 'checking'
            ? `Has entrado como ${em}.`
            : p != null
              ? `Has entrado como ${nm} (${P[p]}${S.acct.admin ? ', organizador' : ''}).`
              : S.acct.admin
                ? `Has entrado como ${em} (organizador).`
                : st === 'old'
                  ? S.canWrite
                    ? `Has entrado como ${em}.`
                    : `La cuenta ${em} no tiene permiso para editar: pídeselo al organizador.`
                  : `Has entrado como ${em}. Para apuntar resultados, termina de crear tu cuenta en Mi perfil.`);
    } else if (S.mode === 'shared') {
      t = !S.canWrite ? 'Solo lectura' : S.slow ? 'Puede no estar al día' : 'Compartido';
      c = S.dbErr ? '#ff7b7b' : '#4fd38a';
      info = S.canWrite
        ? 'Los resultados se guardan con la página: todos los que la abren ven la misma liga y los cambios aparecen al momento.'
        : 'Puedes ver la liga, pero solo el organizador y los colaboradores pueden apuntar resultados.';
    } else {
      t = 'En este navegador';
      c = '#9fb0a5';
      info =
        'Los resultados se guardan en este navegador y siguen ahí al recargar o cerrar la página. Usa la copia de seguridad para pasarlos a otro dispositivo.';
    }
    const el = $('#status');
    el.innerHTML = `<span>${t}</span>`;
    el.title = t;
    el.style.setProperty('--dot', c);
    $('#saveInfo').textContent = info;
    for (const id of ['bkLoad', 'reset']) $('#' + id).disabled = !manager();
    const fb = S.backend === 'fb' && S.mode === 'shared',
      ab = $('#authBtn');
    $('.top').classList.toggle('fb', fb);
    ab.hidden = !fb;
    if (fb) {
      ab.innerHTML = S.user
        ? '<span class="l">Cerrar sesión</span><span class="s">Salir</span>'
        : '<span class="l">Entrar</span><span class="s">Entrar</span>';
      ab.title = S.user
        ? `Sesión iniciada: ${S.user.email}`
        : 'Entra con tu cuenta (o créala) para ver tu perfil y apuntar resultados';
    }
  }
  function render() {
    const C = (S.C = compute());
    C.sa = statAgg(C);
    rHome(C);
    rTable(C);
    rJor(C);
    rRes(C);
    rStats(C);
    rPO(C);
    rPerfil(C);
    rAcc();
    rAdmin();
    rFich();
    rBets();
    rJug(C);
    rCmpBar();
    if ($('#cmpd').open) rCmp();
    setStatus();
    drawEvo();
    renderClub();
    if (C.champ != null && !S.partied && ['inicio', 'playoff'].includes(view())) {
      S.partied = true;
      setTimeout(party, 350);
    }
  }

  const evo = $('#evo');
  function drawEvo() {
    const C = S.C,
      W = evo.clientWidth,
      H = evo.clientHeight;
    if (!C || !W || !H) return;
    const last = C.played.reduce((m, x) => Math.max(m, x.r), 0);
    if (!last) {
      evo.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle">La gráfica aparecerá con el primer resultado.</text>`;
      return;
    }
    const ser = C.st.map((s) => {
      const a = [0];
      let c = 0;
      for (let r = 1; r <= last; r++) {
        for (const q of s.seq) if (q.m.r === r) c += q.k === 'v' ? 3 : q.k === 'e' ? 1 : 0;
        a.push(c);
      }
      return a;
    });
    const mx = Math.max(3, ...ser.map((a) => a[last])),
      step = mx <= 12 ? 3 : 6,
      topV = Math.ceil(mx / step) * step;
    const sm = W < 520,
      l = 30,
      rr = sm ? 70 : 104,
      t = 12,
      b = 28;
    const X = (r) => l + ((W - l - rr) * r) / last,
      Y = (p) => t + (H - t - b) * (1 - p / topV);
    let g = '';
    for (let p = 0; p <= topV; p += step)
      g += `<line class="gl" x1="${l}" x2="${W - rr + 6}" y1="${Y(p)}" y2="${Y(p)}"/><text x="${l - 8}" y="${Y(p) + 4}" text-anchor="end">${p}</text>`;
    for (let r = 1; r <= last; r++)
      if (!sm || last <= 6 || r % 2 === 1 || r === last)
        g += `<text x="${X(r)}" y="${H - 8}" text-anchor="middle">J${r}</text>`;
    const sel = myP() ?? S.pick ?? C.rk[0].i;
    for (const i of P.map((_, k) => k)
      .filter((k) => k !== sel)
      .concat(sel)) {
      const a = ser[i],
        d = a.map((v, r) => `${r ? 'L' : 'M'}${X(r).toFixed(1)},${Y(v).toFixed(1)}`).join('');
      g += `<path d="${d}" fill="none" stroke="${COL[i]}" stroke-width="${i === sel ? 4 : 2.5}" stroke-linejoin="round" stroke-linecap="round" opacity="${i === sel ? 1 : 0.5}"/><circle cx="${X(last)}" cy="${Y(a[last])}" r="${i === sel ? 5 : 3.5}" fill="${COL[i]}"/>`;
    }
    const labs = P.map((_, i) => ({ i, y: Y(ser[i][last]) + 5 })).sort((a, b) => a.y - b.y);
    for (let k = 1; k < labs.length; k++) if (labs[k].y - labs[k - 1].y < 17) labs[k].y = labs[k - 1].y + 17;
    const over = labs[labs.length - 1].y - (H - b + 2);
    if (over > 0) labs.forEach((o) => (o.y -= over));
    for (const o of labs)
      g += `<rect x="${X(last) + 10}" y="${o.y - 10}" width="9" height="9" rx="2" fill="${COL[o.i]}"/><text class="lb" x="${X(last) + 24}" y="${o.y}"${o.i === sel ? ' font-weight="800"' : ''}>${sm ? AB[o.i] : P[o.i]} ${ser[o.i][last]}</text>`;
    evo.innerHTML = g;
  }
  const evoObs = new ResizeObserver(() => drawEvo());
  evoObs.observe(evo);

  function party() {
    if (reduce()) return;
    const cv = $('#cf'),
      x = cv.getContext('2d'),
      dpr = Math.min(2, devicePixelRatio || 1),
      W = innerWidth,
      H = innerHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    x.scale(dpr, dpr);
    const cols = ['#e2a91b', '#ffd21f', '#ffffff', '#0f6a3a', '#4fd38a', '#f8dc7e'];
    let sd = (Date.now() % 2147483646) + 1;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const ps = Array.from({ length: 170 }, () => ({
      x: W * rnd(),
      y: -20 - H * 0.6 * rnd(),
      vx: (rnd() - 0.5) * 3,
      vy: 2 + rnd() * 4,
      r: rnd() * 6.3,
      vr: (rnd() - 0.5) * 0.3,
      w: 6 + rnd() * 7,
      h: 4 + rnd() * 5,
      c: cols[Math.floor(rnd() * cols.length)],
    }));
    const t0 = performance.now();
    cancelAnimationFrame(S.raf);
    const step = (now) => {
      const age = now - t0;
      x.clearRect(0, 0, W, H);
      x.globalAlpha = Math.max(0, 1 - Math.max(0, age - 3000) / 900);
      for (const p of ps) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.r += p.vr;
        x.save();
        x.translate(p.x, p.y);
        x.rotate(p.r);
        x.fillStyle = p.c;
        x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        x.restore();
      }
      if (age < 3900) S.raf = requestAnimationFrame(step);
      else x.clearRect(0, 0, W, H);
    };
    S.raf = requestAnimationFrame(step);
  }

  let tt;
  function toast(msg, undo) {
    const t = $('#toast');
    t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button type="button">Deshacer</button>' : ''}`;
    if (undo)
      t.querySelector('button').onclick = () => {
        t.classList.remove('on');
        undo();
      };
    t.classList.add('on');
    clearTimeout(tt);
    tt = setTimeout(() => t.classList.remove('on'), undo ? 6500 : 3800);
  }

  let chain = Promise.resolve();
  function write(id, val) {
    if (!manager()) return Promise.resolve(false);
    const prev = S.res[id];
    if (val) S.res[id] = val;
    else delete S.res[id];
    render();
    if (S.mode !== 'shared' || !(db || FB)) {
      lsSave();
      return Promise.resolve(true);
    }
    const job = chain.then(async () => {
      let go;
      if (db) {
        const ref = db.doc('matches/' + id);
        go = () => (val ? ref.set(val) : ref.delete());
      } else {
        const ref = FB.fs.doc(FB.fdb, 'matches', id);
        go = () => (val ? FB.fs.setDoc(ref, val) : FB.fs.deleteDoc(ref));
      }
      try {
        await go();
        return true;
      } catch (e) {
        let err = e;
        if (e && e.code === 'unavailable') {
          await new Promise((r) => setTimeout(r, 500 + Math.random() * 700));
          try {
            await go();
            return true;
          } catch (e2) {
            err = e2;
          }
        }
        if (prev) S.res[id] = prev;
        else delete S.res[id];
        if (err && (err.code === 'invalid_argument' || err.code === 'permission-denied')) S.canWrite = false;
        render();
        toast(
          err && (err.code === 'quota_exceeded' || err.code === 'resource-exhausted')
            ? 'No se pudo guardar: el almacenamiento de la liga está lleno.'
            : S.canWrite
              ? 'No se pudo guardar el resultado. Inténtalo de nuevo.'
              : 'Tu cuenta no tiene permiso para apuntar resultados en esta liga.',
        );
        return false;
      }
    });
    chain = job.catch(() => {});
    return job;
  }
  // Guarda (o borra, con null) las estadísticas de un partido: en la nube si la liga es compartida, si no en este dispositivo.
  function writeStat(id, val) {
    if (!manager()) return Promise.resolve(false);
    const prev = S.stats[id],
      doc =
        val &&
        (val.n
          ? { h: val.h, a: val.a, n: true, t: val.t || Date.now() }
          : { h: val.h, a: val.a, s: val.s, ia: !!val.ia, t: val.t || Date.now() });
    const c = doc && cleanStat(id, doc);
    if (c) S.stats[id] = c;
    else delete S.stats[id];
    render();
    if (!fbOn()) {
      statsSave();
      return Promise.resolve(true);
    }
    const job = chain.then(async () => {
      const ref = R('stats', id);
      try {
        if (c) await FB.fs.setDoc(ref, doc);
        else await FB.fs.deleteDoc(ref);
        return true;
      } catch (e) {
        if (prev) S.stats[id] = prev;
        else delete S.stats[id];
        render();
        toast(
          e && e.code === 'permission-denied'
            ? 'Firebase no ha dejado guardar las estadísticas: revisa que las reglas nuevas estén publicadas.'
            : 'No se pudieron guardar las estadísticas. Inténtalo de nuevo.',
        );
        return false;
      }
    });
    chain = job.catch(() => {});
    return job;
  }
  const dlg = $('#dlg');
  let cur = null;
  const num = (v) => {
    v = String(v).trim();
    if (v === '') return null;
    const n = Number(v);
    return okInt(n) ? n : null;
  };
  function syncPen() {
    if (!cur) return;
    const tie = cur.po && num($('#gh').value) != null && num($('#gh').value) === num($('#ga').value);
    $('#penRow').hidden = !tie;
    const et = $('#et');
    et.disabled = tie;
    et.checked = tie || cur.et;
  }
  $('#et').addEventListener('change', () => {
    if (cur && !$('#et').disabled) cur.et = $('#et').checked;
  });
  function openM(id) {
    if (needLogin()) {
      ask(
        'Para apuntar resultados entra con tu cuenta. Si todavía no tienes, créala en un momento con el código de la liga.',
        'Entrar',
      ).then((ok) => {
        if (ok) location.hash = 'entrar';
      });
      return;
    }
    if (fbOn() && S.user && acctSt() === 'checking') {
      toast('Un momento: comprobando tu cuenta.');
      return;
    }
    if (needLink()) {
      ask(acctMsg('apuntar resultados'), 'Ir a Mi perfil').then((ok) => {
        if (ok) location.hash = 'perfil';
      });
      return;
    }
    if (!canEdit()) {
      toast(
        S.mode === 'loading'
          ? 'Un momento: conectando con los resultados guardados.'
          : 'Solo lectura: no puedes apuntar resultados.',
      );
      return;
    }
    const C = S.C;
    let h,
      a,
      title,
      sub,
      po = false,
      r,
      lh = 'Local',
      la = 'Visitante';
    if (MB[id]) {
      const m = MB[id];
      h = m.h;
      a = m.a;
      r = S.res[id];
      title = `Jornada ${m.r}`;
      sub = `${m.r <= 5 ? 'Ida' : 'Vuelta'} · partido ${m.n} de 3`;
    } else {
      const t = id === 'final' ? C.fin : C[id];
      if (!t || !t.ready || t.h == null) {
        toast('Este partido todavía no se puede jugar.');
        return;
      }
      h = t.h;
      a = t.a;
      r = t.r;
      po = true;
      title = PO[id];
      sub = 'Partido único';
      lh = `${t.hs}º de la liga · local`;
      la = `${t.as}º de la liga · visitante`;
    }
    if (fbOn() && !S.acct.admin && (r || ![h, a].includes(myP())))
      return toast(
        r
          ? 'Solo el organizador puede corregir resultados confirmados.'
          : 'Solo puedes proponer tus partidos.',
      );

    if (fbOn() && club.pending[id]) {
      location.hash = 'club/avisos';
      return;
    }
    $('#dOk').textContent =
      fbOn() && club.secure && [h, a].includes(myP()) && !r ? 'Enviar al rival' : 'Guardar';
    cur = { id, h, a, po, prev: r || null, et: !!(r && r.et && r.ph == null) };
    $('#dT').textContent = title;
    $('#dS').textContent = sub;
    $('#dH').innerHTML = `${av(h, 'lg')}<b>${P[h]}</b><small>${lh}</small>`;
    $('#dA').innerHTML = `${av(a, 'lg')}<b>${P[a]}</b><small>${la}</small>`;
    $('#gh').setAttribute('aria-label', `Goles de ${P[h]}`);
    $('#ga').setAttribute('aria-label', `Goles de ${P[a]}`);
    $('#gh').value = r ? r.h : 0;
    $('#ga').value = r ? r.a : 0;
    $('#etRow').hidden = !po;
    $('#ph').value = r && r.ph != null ? r.ph : '';
    $('#pa').value = r && r.pa != null ? r.pa : '';
    $('#dWarn').textContent =
      !po && C.anyPO ? 'El playoff ya ha empezado: cambiar este resultado puede alterar los cruces.' : '';
    if (fbOn() && !club.secure)
      $('#dWarn').textContent =
        'Reglas anteriores activas. Se guarda directamente, sin confirmación del rival.';
    $('#dDel').hidden = !r;
    $('#dErr').textContent = '';
    stOpen(id, h, a);
    syncPen();
    dlg.showModal();
  }
  function save() {
    if (!cur) return;
    const err = (m) => {
      $('#dErr').textContent = m;
    };
    const h = num($('#gh').value),
      a = num($('#ga').value);
    if (h == null || a == null) return err('Escribe los goles de los dos jugadores (de 0 a 99).');
    const { id, po, prev } = cur,
      hp = cur.h,
      ap = cur.a;
    const v = { h, a, t: Date.now() };
    if (po) {
      v.home = P[hp];
      v.away = P[ap];
      v.et = $('#et').checked || h === a;
      if (h === a) {
        const ph = num($('#ph').value),
          pa = num($('#pa').value);
        if (ph == null || pa == null) return err('Hay empate: apunta cómo acabó la tanda de penaltis.');
        if (ph === pa) return err('La tanda de penaltis no puede terminar en empate.');
        v.ph = ph;
        v.pa = pa;
      }
    }
    const sr = readStats();
    if (sr.err) {
      $('#dSt').open = true;
      return err(sr.err);
    }
    const ps = S.stats[id],
      sv = Object.keys(sr.s).length ? { h: P[hp], a: P[ap], s: sr.s, ia: !!cur.ia, t: Date.now() } : null;
    // Compatibility while the organizer migrates the league. New rules reject direct writes.
    if (fbOn() && !club.secure && !S.acct.admin) {
      if (prev || ![hp, ap].includes(myP())) return;
      dlg.close();
      fbTry(
        () =>
          FB.fs
            .runTransaction(FB.fdb, async (tx) => {
              const ref = R('matches', id);
              if ((await tx.get(ref)).exists()) throw new Error('Partido ya jugado');
              tx.set(ref, v);
            })
            .then(async () => {
              if (sv) await FB.fs.setDoc(R('stats', id), sv);
            }),
        'Resultado registrado con las reglas anteriores.',
      );
      return;
    }
    if (fbOn() && !prev && [hp, ap].includes(myP()) && club.secure) {
      dlg.close();
      command('propose', { id, result: v, stat: sv }, 'Propuesta enviada al rival.');
      return;
    }
    const stCh = sv
      ? !(ps && !ps.n && ps.h === sv.h && ps.a === sv.a && JSON.stringify(ps.s) === JSON.stringify(sv.s))
      : !!(ps && !ps.n);
    dlg.close();
    if (
      prev &&
      prev.h === v.h &&
      prev.a === v.a &&
      !!prev.et === !!v.et &&
      prev.ph === v.ph &&
      prev.pa === v.pa
    ) {
      if (stCh)
        writeStat(id, sv).then(
          (ok) => ok && toast(sv ? 'Estadísticas guardadas.' : 'Estadísticas borradas.'),
        );
      return;
    }
    write(id, v).then((ok) => {
      if (!ok) return;
      toast(`Guardado: ${P[hp]} ${h}-${a} ${P[ap]}${sv && stCh ? ' con sus estadísticas' : ''}`, () =>
        write(id, prev),
      );
      if (stCh) writeStat(id, sv);
    });
  }
  $('#dOk').addEventListener('click', save);
  $('#dNo').addEventListener('click', () => dlg.close());
  $('#dDel').addEventListener('click', () => {
    if (!cur) return;
    const { id, prev, h, a } = cur,
      pst = S.stats[id];
    dlg.close();
    write(id, null).then((ok) => {
      if (!ok) return;
      if (pst) writeStat(id, null);
      toast(`Resultado borrado: ${P[h]} - ${P[a]}`, () =>
        write(id, prev).then((k) => {
          if (k && pst) writeStat(id, pst);
        }),
      );
    });
  });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type === 'number') {
      e.preventDefault();
      save();
    }
  });
  dlg.addEventListener('input', () => {
    syncPen();
    stUpd();
  });
  dlg.addEventListener('close', () => {
    cur = null;
  });
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });

  // ---- Estadísticas en la ventana del resultado: foto leída con IA (servidor de Render) o números a mano ----
  const canPhoto = () =>
    fbOn() && !!LECTOR && !!S.user && !!cur && (S.acct.admin || myP() === cur.h || myP() === cur.a);
  // El servidor gratuito de Render se duerme si no se usa: al abrir la ventana se le despierta para que la foto tarde menos.
  let wakeT = 0;
  function wakeLector() {
    if (Date.now() - wakeT < 6e5) return;
    wakeT = Date.now();
    fetch(LECTOR + '/salud').catch(() => {});
  }
  function stOpen(id, h, a) {
    const st = S.stats[id],
      ok = st && !st.n && st.h === P[h] && st.a === P[a] ? st : null;
    cur.ia = !!(ok && ok.ia);
    cur.fromPhoto = false;
    $('#dStG').innerHTML =
      `<span></span><span class="hd">${P[h]}</span><span class="hd">${P[a]}</span>` +
      SK.map(([k, l, u]) => {
        const v = ok && ok.s[k],
          at = `type="text" inputmode="${SKM[k].dec ? 'decimal' : 'numeric'}" autocomplete="off" maxlength="5"`;
        return `<label for="s-h-${k}">${l}${u ? ' <small>(%)</small>' : ''}</label><input id="s-h-${k}" ${at} aria-label="${l}: ${P[h]}" value="${v ? sfmt(k, v[0]) : ''}"><input id="s-a-${k}" ${at} aria-label="${l}: ${P[a]}" value="${v ? sfmt(k, v[1]) : ''}">`;
      }).join('');
    const ph = canPhoto();
    $('#dFotoR').hidden = !ph;
    $('#dFotoB').disabled = false;
    $('#dFotoM').textContent = '';
    $('#dStN').textContent = ph
      ? 'Con «Leer foto de las estadísticas» la IA rellena estos números desde una captura o foto de la pantalla de estadísticas del final del partido; revísalos antes de guardar.'
      : fbOn() && LECTOR && S.user
        ? 'Solo los dos jugadores del partido y el organizador pueden leer la foto con IA. Puedes apuntar los números a mano.'
        : 'Apunta los números de la pantalla de estadísticas del juego. Todos son opcionales.';
    $('#dSt').open = !!ok;
    stUpd();
    if (ph) wakeLector();
  }
  function stUpd() {
    if (!cur) return;
    let n = 0;
    for (const [k] of SK) if ($('#s-h-' + k).value.trim() !== '' || $('#s-a-' + k).value.trim() !== '') n++;
    $('#dStS').textContent = n ? `${pl(n, 'dato', 'datos')}${cur.ia ? ' · de una foto' : ''}` : 'Opcional';
  }
  function readStats() {
    const s = {};
    for (const [k, l] of SK) {
      const m = SKM[k],
        vh = $('#s-h-' + k).value.trim(),
        va = $('#s-a-' + k).value.trim();
      if (vh === '' && va === '') continue;
      if (vh === '' || va === '') return { err: `Estadísticas: falta un número en «${l}».` };
      const p = (v) => {
        const n = Number(v.replace(',', '.'));
        return Number.isFinite(n) && n >= 0 && n <= m.max && (m.dec || Number.isInteger(n))
          ? Math.round(n * 10) / 10
          : null;
      };
      const x = p(vh),
        y = p(va);
      if (x == null || y == null)
        return {
          err: `Estadísticas: «${l}» tiene un número que no vale${m.dec ? '' : ' (tiene que ser entero)'}${m.u ? ' (de 0 a 100)' : ''}.`,
        };
      s[k] = [x, y];
    }
    if (s.pos && Math.abs(s.pos[0] + s.pos[1] - 100) > 2)
      return { err: 'Estadísticas: la posesión de los dos tiene que sumar 100 %.' };
    if (s.tap && s.tiros && (s.tap[0] > s.tiros[0] || s.tap[1] > s.tiros[1]))
      return { err: 'Estadísticas: no puede haber más tiros a puerta que tiros.' };
    return { s };
  }
  // Reduce la foto (lado largo de 2.000 píxeles como mucho) y la pasa a JPG: sube antes y la IA la lee igual de bien.
  async function photoB64(file) {
    let src,
      done = () => {};
    try {
      src = await createImageBitmap(file);
      done = () => src.close && src.close();
    } catch (e) {
      const u = URL.createObjectURL(file);
      src = new Image();
      src.src = u;
      done = () => URL.revokeObjectURL(u);
      try {
        await src.decode();
      } catch (e2) {
        done();
        throw new Error('No se puede abrir esa imagen. Prueba con una captura en JPG o PNG.');
      }
    }
    const W = src.naturalWidth || src.width,
      H = src.naturalHeight || src.height,
      k = Math.min(1, 2000 / Math.max(W, H)),
      c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(W * k));
    c.height = Math.max(1, Math.round(H * k));
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    done();
    return c.toDataURL('image/jpeg', 0.88).split(',')[1];
  }
  async function readPhoto(file) {
    if (!cur) return;
    const id = cur.id,
      b = $('#dFotoB'),
      msg = (t) => {
        if (cur && cur.id === id) $('#dFotoM').textContent = t;
      };
    b.disabled = true;
    msg('Preparando la foto…');
    const slow = setTimeout(
      () => msg('Leyendo… Si el lector estaba dormido, la primera foto puede tardar hasta un minuto.'),
      8000,
    );
    try {
      const img = await photoB64(file);
      msg('Leyendo las estadísticas con IA…');
      const u = FB && FB.auth.currentUser;
      if (!u) throw new Error('Vuelve a entrar con tu cuenta de Google.');
      const r = await fetch(LECTOR + '/leer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (await u.getIdToken()) },
        body: JSON.stringify({ imagen: img, tipo: 'image/jpeg' }),
        signal: AbortSignal.timeout(150000),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.error || 'El lector no ha respondido bien. Inténtalo de nuevo.');
      if (cur && cur.id === id) applyReading(j.lectura);
    } catch (e) {
      msg(
        e && e.name === 'TimeoutError'
          ? 'El lector ha tardado demasiado. Inténtalo de nuevo.'
          : e && e.name === 'TypeError'
            ? 'No se pudo conectar con el lector. Revisa la conexión o inténtalo dentro de un minuto.'
            : (e && e.message) || 'No se pudo leer la foto.',
      );
    } finally {
      clearTimeout(slow);
      b.disabled = false;
      $('#dFoto').value = '';
    }
  }
  function applyReading(L) {
    const m = $('#dFotoM'),
      S2 = (L && L.stats) || {};
    if (!L || !L.es_pantalla) {
      m.textContent = 'Esa imagen no parece la pantalla de estadísticas de un partido. Prueba con otra foto.';
      return;
    }
    const got = SK.filter(([k]) => Array.isArray(S2[k])).length;
    if (!got && !S2.goles) {
      m.textContent =
        'No se ha podido leer ningún número. Prueba con una foto más nítida y tomada de frente.';
      return;
    }
    for (const [k] of SK) {
      const v = S2[k];
      $('#s-h-' + k).value = Array.isArray(v) ? sfmt(k, v[0]) : '';
      $('#s-a-' + k).value = Array.isArray(v) ? sfmt(k, v[1]) : '';
    }
    cur.ia = true;
    cur.fromPhoto = false;
    const g = S2.goles;
    let sc = '';
    if (Array.isArray(g) && okInt(g[0]) && okInt(g[1])) {
      $('#gh').value = g[0];
      $('#ga').value = g[1];
      cur.fromPhoto = true;
      syncPen();
      sc = ` Marcador: ${g[0]}-${g[1]}.`;
    }
    const side =
      L.equipo_izq || L.equipo_der
        ? ` ${L.equipo_izq || 'El equipo de la izquierda'} se ha puesto como ${P[cur.h]} y ${L.equipo_der || 'el de la derecha'} como ${P[cur.a]}: si es al revés, pulsa «Cambiar lados».`
        : ` La columna izquierda de la foto se ha puesto como ${P[cur.h]}: si es al revés, pulsa «Cambiar lados».`;
    m.textContent = `Leídos ${pl(got, 'dato', 'datos')}.${sc}${side} Revisa los números antes de guardar.${L.avisos ? ' Aviso del lector: ' + L.avisos : ''}`;
    $('#dSt').open = true;
    stUpd();
  }
  $('#dFotoB').addEventListener('click', () => $('#dFoto').click());
  $('#dFoto').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) readPhoto(f);
  });
  $('#dSwap').addEventListener('click', () => {
    if (!cur) return;
    for (const [k] of SK) {
      const x = $('#s-h-' + k),
        y = $('#s-a-' + k);
      [x.value, y.value] = [y.value, x.value];
    }
    if (cur.fromPhoto) {
      const x = $('#gh'),
        y = $('#ga');
      [x.value, y.value] = [y.value, x.value];
      syncPen();
    }
    $('#dFotoM').textContent =
      `Lados cambiados${cur.fromPhoto ? ', también el marcador' : ''}. Revisa los números antes de guardar.`;
    stUpd();
  });
  $('#dStClr').addEventListener('click', () => {
    if (!cur) return;
    for (const [k] of SK) $('#s-h-' + k).value = $('#s-a-' + k).value = '';
    cur.ia = false;
    cur.fromPhoto = false;
    $('#dFotoM').textContent = '';
    stUpd();
  });
  async function noStats(id) {
    const m = MB[id];
    if (!m || S.stats[id]) return;
    if (
      !(await ask(
        `¿Confirmas que el partido ${P[m.h]} - ${P[m.a]} (${mName(id)}) no tendrá estadísticas? Sus apuestas de estadísticas se anularán y se devolverán las monedas. Si más tarde alguien guarda las estadísticas, se cobrarán con ellas.`,
        'Anular',
      ))
    )
      return;
    writeStat(id, { h: P[m.h], a: P[m.a], n: true, t: Date.now() }).then(
      (ok) => ok && toast('Apuestas de estadísticas anuladas.'),
    );
  }

  // ---- Página de estadísticas: medias de cada jugador y comparación partido a partido ----
  const d1 = (v) => (v == null ? '—' : dec(v)),
    pcs = (v) => (v == null ? '—' : Math.round(v) + ' %');
  function rMS(C) {
    const A = C.sa,
      L = A.L;
    $('#msNote').textContent = L.length
      ? `Con ${pl(L.length, 'partido', 'partidos')} que tienen estadísticas, leídas de la foto de la pantalla de estadísticas o apuntadas a mano. Son medias por partido de cada jugador.`
      : 'Todavía no hay estadísticas de ningún partido. Al apuntar un resultado, abre «Estadísticas del partido» y sube una foto o captura de la pantalla de estadísticas del final del partido (o apunta los números a mano). Aquí saldrán tiros, posesión, goles esperados (xG), faltas y más.';
    $('#msBody').hidden = !L.length;
    if (!L.length) return;
    const Q = A.P,
      act = P.map((_, i) => i).filter((i) => Q[i].n);
    const per = (i, k) => (Q[i].k[k] ? Q[i].f[k] / Q[i].k[k] : null),
      fin = (i) => (Q[i].nx ? Q[i].g - Q[i].xg : null);
    const top = (fn) => {
      const v = act.map(fn),
        ok = v.filter((x) => x != null);
      if (!ok.length) return null;
      const b = Math.max(...ok);
      return { v: b, n: lst(act.filter((_, j) => v[j] === b).map((i) => P[i])) };
    };
    const card = (t, x, f) =>
      `<div class="lc"><small>${t}</small><b>${x ? x.n : '—'}</b><span>${x ? f(x.v) : 'Sin datos todavía'}</span></div>`;
    $('#msLead').innerHTML =
      card(
        'Más peligroso',
        top((i) => per(i, 'xg')),
        (v) => `${dec(v)} goles esperados (xG) por partido`,
      ) +
      card('Mejor definición', top(fin), (v) => `${dsg(v)} goles respecto a sus xG`) +
      card(
        'Más posesión',
        top((i) => per(i, 'pos')),
        (v) => `${Math.round(v)} % de media`,
      ) +
      card(
        'Más tiros a puerta',
        top((i) => per(i, 'tap')),
        (v) => `${dec(v)} por partido`,
      ) +
      card(
        'Mejor pase',
        top((i) => per(i, 'ppas')),
        (v) => `${Math.round(v)} % de pases buenos`,
      ) +
      card(
        'El más duro',
        top((i) => per(i, 'faltas')),
        (v) => `${dec(v)} faltas por partido`,
      );
    const cols = [
      ['PJ', 'Partidos con estadísticas', (i) => Q[i].n],
      ['Posesión', 'Posesión media', (i) => pcs(per(i, 'pos'))],
      ['Tiros', 'Tiros por partido', (i) => d1(per(i, 'tiros'))],
      ['A puerta', 'Tiros a puerta por partido', (i) => d1(per(i, 'tap'))],
      ['xG', 'Goles esperados por partido', (i) => d1(per(i, 'xg'))],
      [
        'Goles − xG',
        'Goles marcados menos goles esperados, en total: si es positivo, marca más de lo que dicen sus ocasiones',
        (i) => (fin(i) == null ? '—' : dsg(fin(i))),
      ],
      ['Pases', 'Pases por partido', (i) => d1(per(i, 'pases'))],
      ['Precisión', 'Precisión de pases media', (i) => pcs(per(i, 'ppas'))],
      ['Faltas', 'Faltas por partido', (i) => d1(per(i, 'faltas'))],
      ['Amarillas', 'Tarjetas amarillas en total', (i) => (Q[i].k.ama ? Q[i].f.ama : '—')],
      ['Rojas', 'Tarjetas rojas en total', (i) => (Q[i].k.roj ? Q[i].f.roj : '—')],
      ['Córners', 'Córners por partido', (i) => d1(per(i, 'cor'))],
      ['Paradas', 'Paradas por partido', (i) => d1(per(i, 'par'))],
    ];
    const ord = act.slice().sort((x, y) => (per(y, 'xg') ?? -1) - (per(x, 'xg') ?? -1) || Q[y].n - Q[x].n);
    $('#msTbl').innerHTML =
      `<thead><tr><th class="l">Jugador</th>${cols.map(([t, d]) => `<th title="${d}">${t}</th>`).join('')}</tr></thead><tbody>${ord.map((i) => `<tr><td class="l"><span class="who">${av(i)}${P[i]}</span></td>${cols.map(([, , f]) => `<td>${f(i)}</td>`).join('')}</tr>`).join('')}</tbody>`;
    if (!S.msU || !L.some((x) => x.id === S.ms)) S.ms = L[0].id;
    $('#msSel').innerHTML = L.map(
      (x) =>
        `<option value="${x.id}"${x.id === S.ms ? ' selected' : ''}>${mName(x.id)} · ${P[x.h]} ${x.r.h}-${x.r.a} ${P[x.a]}</option>`,
    ).join('');
    $('#msCmp').innerHTML = cmpHTML(L.find((x) => x.id === S.ms));
  }
  function cmpHTML(x) {
    const { h, a, r, st } = x;
    return (
      `<div class="cmh">${av(h)}<span>${P[h]} ${r.h}–${r.a} ${P[a]}</span>${av(a)}</div><p class="note cmn">${st.ia ? 'Leídas de la foto de la pantalla de estadísticas' : 'Apuntadas a mano'}</p><div class="cmp">` +
      SK.filter(([k]) => st.s[k])
        .map(([k, l, u]) => {
          const [p, q] = st.s[k],
            z = !p && !q,
            f = (v) => sfmt(k, v) + (u ? ' %' : '');
          return `<div class="cr"><small>${l}</small><b>${f(p)}</b><div class="bar" aria-hidden="true"><i${z ? ' class="z"' : ''} style="flex:${z ? 1 : p};--c:${COL[h]}"></i><i${z ? ' class="z"' : ''} style="flex:${z ? 1 : q};--c:${COL[a]}"></i></div><b class="r">${f(q)}</b></div>`;
        })
        .join('') +
      '</div>'
    );
  }
  function msProf(C, p) {
    const x = C.sa.P[p];
    if (!x.n)
      return '<div class="empty">Todavía no hay estadísticas de tus partidos. Se suman cuando, al apuntar un resultado, se guardan las de la pantalla de estadísticas (leídas de una foto o a mano).</div>';
    const per = (k) => (x.k[k] ? x.f[k] / x.k[k] : null);
    const kv = [
      ['Partidos con datos', x.n],
      ['Posesión media', pcs(per('pos'))],
      ['Tiros por partido', d1(per('tiros'))],
      ['A puerta por partido', d1(per('tap'))],
      ['xG por partido', d1(per('xg'))],
      ['Goles − xG', x.nx ? dsg(x.g - x.xg) : '—'],
      ['Precisión de pases', pcs(per('ppas'))],
      ['Faltas por partido', d1(per('faltas'))],
      [
        'Tarjetas',
        x.k.ama || x.k.roj ? `${x.f.ama || 0}<span> am.</span> ${x.f.roj || 0}<span> roj.</span>` : '—',
      ],
      ['Córners por partido', d1(per('cor'))],
      ['Paradas por partido', d1(per('par'))],
    ];
    return `<div class="kv">${kv.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>`;
  }
  $('#msSel').addEventListener('change', () => {
    S.ms = $('#msSel').value;
    S.msU = true;
    if (S.C) rMS(S.C);
  });

  function ask(msg, okLabel) {
    return new Promise((res) => {
      const d = $('#cfm');
      $('#cMsg').textContent = msg;
      $('#cOk').textContent = okLabel;
      let v = false;
      $('#cOk').onclick = () => {
        v = true;
        d.close();
      };
      $('#cNo').onclick = () => d.close();
      d.addEventListener('close', () => res(v), { once: true });
      d.showModal();
    });
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest(
      '[data-m],[data-jump],[data-pick],[data-party],[data-del],[data-st],[data-act],[data-buy],[data-sell],[data-bet],[data-bj],[data-bq],[data-bcancel],[data-block],[data-bopen],[data-snone],[data-am],[data-slot],[data-lu],[data-fav],[data-cmp],[data-ph]',
    );
    if (!t) return;
    const ds = t.dataset;
    if (ds.am) {
      S.am = ds.am;
      rAcc();
    } else if (ds.fav) toggleFav(Number(ds.fav));
    else if (ds.cmp) toggleCmp(Number(ds.cmp));
    else if (ds.ph === 'up') $('#pfFile').click();
    else if (ds.ph === 'del') {
      const p = profP();
      if (p != null && S.prof[p]) {
        const o = { ...S.prof[p] };
        delete o.ph;
        saveProf(p, o).then((ok) => {
          if (ok) toast('Foto quitada.');
        });
      }
    } else if (ds.slot) openPk(ds.slot);
    else if (ds.lu === 'auto') luAuto();
    else if (ds.act) act(ds.act, t);
    else if (ds.buy) buy(Number(ds.buy));
    else if (ds.sell) sell(Number(ds.sell));
    else if (ds.bet) openBet(ds.bet);
    else if (ds.bj) {
      S.bj = ds.bj;
      rBets();
    } else if (ds.bq) {
      if (slip) {
        $('#bAmt').value = ds.bq === 'max' ? slip.max : Math.min(slip.max, Number(ds.bq));
        slipUpd();
      }
    } else if (ds.bcancel) cancelBet(ds.bcancel);
    else if (ds.block) lockBets(ds.block, true);
    else if (ds.bopen) lockBets(ds.bopen, false);
    else if (ds.snone) noStats(ds.snone);
    else if (ds.st) {
      const inp = $('#' + ds.st);
      inp.value = Math.max(0, Math.min(99, (parseInt(inp.value, 10) || 0) + Number(ds.d)));
      syncPen();
    } else if (ds.m) openM(ds.m);
    else if (ds.jump) {
      const el = $('#jc-' + ds.jump);
      if (el) el.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'start' });
    } else if (ds.pick) {
      S.pick = Number(ds.pick);
      render();
    } else if (ds.del) {
      const id = ds.del;
      write(id, null);
    } else if ('party' in ds) party();
  });

  const opts =
    '<option value="-1">Todos los jugadores</option>' +
    P.map((n, i) => `<option value="${i}">${n}</option>`).join('');
  for (const sel of [$('#fil'), $('#fil2')]) {
    sel.innerHTML = opts;
    sel.addEventListener('change', () => {
      S.filter = Number(sel.value);
      $('#fil').value = $('#fil2').value = String(S.filter);
      render();
    });
  }

  const { club, manager, watchClub, renderClub, command, setupBackups } = leagueUI({
    S,
    $,
    esc,
    fbOn,
    myP,
    canEdit,
    toast,
    ask,
    render,
    view,
    openMatch: openM,
    db: () => FB,
    api: LECTOR,
    R: (...a) => R(...a),
    form,
    tbl,
    squadOf,
    wallet,
    compute,
    lsSave,
    statsSave,
    ECOL,
  });
  setupBackups();

  function view() {
    const v = location.hash.slice(1).split('/')[0];
    return VIEWS.includes(v) ? v : 'inicio';
  }
  let lastV = null;
  function route() {
    const v = view(),
      cv = v === 'entrar' || v === 'admin' ? 'perfil' : v;
    if (v === 'entrar' && lastV && lastV !== 'entrar') S.back = lastV;
    if (lastV === 'entrar' && v !== 'entrar') {
      S.am = 'login';
      rAcc();
    }
    lastV = v;
    for (const x of VIEWS) $('#v-' + x).hidden = x !== v;
    document
      .querySelectorAll('.tabs a,.hpf')
      .forEach((a) =>
        a.dataset.v === cv ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'),
      );
    window.scrollTo(0, 0);
    renderClub();
    if (v === 'fichajes') rFich();
    if (v === 'jugador') {
      if (DB.st === 'idle') loadCards();
      if (S.C) rJug(S.C);
    }
    if (v === 'perfil' && S.C) rProfEd();
    rCmpBar();
    if (S.C && S.C.champ != null && !S.partied && (v === 'inicio' || v === 'playoff')) {
      S.partied = true;
      setTimeout(party, 350);
    }
  }
  addEventListener('hashchange', route);
  addEventListener('storage', (e) => {
    if (e.key === KEY && S.mode === 'local') {
      S.res = lsLoad();
      render();
    }
    if (e.key === ECOL && !fbOn()) {
      S.eco = ecoLoad();
      render();
    }
    if (e.key === SQL && !fbOn()) {
      S.squads = squadsLoad();
      render();
    }
    if (e.key === BTL && !fbOn()) {
      S.bets = betsLoad();
      render();
    }
    if (e.key === STK && !fbOn()) {
      S.stats = statsLoad();
      render();
    }
    if (e.key === LUL && !fbOn()) {
      S.lus = lusLoad();
      render();
    }
    if (e.key === PRL && !fbOn()) {
      S.prof = profsLoad();
      render();
    }
    if (e.key === HSL && !fbOn()) {
      S.hist = histLoad();
      render();
    }
    if (e.key === FVL) {
      S.favs = favLoad();
      rGrid();
    }
  });

  async function connectFirebase(cfg) {
    S.mode = 'loading';
    S.backend = 'fb';
    S.canWrite = false;
    render();
    const timer = setTimeout(() => {
      S.slow = true;
      setStatus();
    }, 10000);
    try {
      const base = `https://www.gstatic.com/firebasejs/${FBV}/`;
      const [app, fs, au] = await Promise.all(
        ['app', 'firestore', 'auth'].map((n) => import(`${base}firebase-${n}.js`)),
      );
      // FIFA_EMU solo existe en las pruebas locales con los emuladores de Firebase; en la web real no se usa.
      const EMU = window.FIFA_EMU;
      const fa = app.initializeApp(EMU ? { ...cfg, projectId: EMU.project } : cfg);
      FB = { fs, au, fdb: fs.getFirestore(fa), auth: au.getAuth(fa) };
      if (EMU) {
        fs.connectFirestoreEmulator(FB.fdb, EMU.host, EMU.fs);
        au.connectAuthEmulator(FB.auth, `http://${EMU.host}:${EMU.auth}`, { disableWarnings: true });
        window.__fifa = { FB, S };
      }
      watchClub(fs);
      S.eco = { ...ECO0 };
      FB.auth.languageCode = 'es';
      au.onAuthStateChanged(FB.auth, (u) => {
        S.user = u
          ? {
              email: u.email || 'tu cuenta',
              uid: u.uid,
              name: u.displayName || '',
              pw: u.providerData.some((x) => x && x.providerId === 'password'),
            }
          : null;
        watchAcct(u);
      });
      // Dueño y nombre de usuario de cada jugador: es público y sirve para saber qué jugadores están libres.
      fs.onSnapshot(
        fs.collection(FB.fdb, 'claims'),
        (s) => {
          const o = {};
          s.forEach((d) => {
            const p = P.indexOf(d.id),
              v = d.data();
            if (p >= 0 && v && typeof v.u === 'string')
              o[p] = { u: v.u, n: typeof v.n === 'string' ? v.n.slice(0, 20) : '', t: Number(v.t) || 0 };
          });
          S.claims = o;
          S.claimsErr = false;
          updAcct();
        },
        () => {
          S.claimsErr = true;
          updAcct();
        },
      );
      // Fase 6: perfiles públicos y plantillas de todos (con las reglas antiguas no se pueden leer: se avisa en Jugadores).
      S.prof = {};
      fs.onSnapshot(
        fs.collection(FB.fdb, 'profiles'),
        (s) => {
          const o = {};
          s.forEach((d) => {
            const p = P.indexOf(d.id),
              v = cleanProf(d.data());
            if (p >= 0 && v) o[p] = v;
          });
          S.prof = o;
          S.profErr = false;
          render();
        },
        () => {
          S.profErr = true;
          render();
        },
      );
      P.forEach((n, i) =>
        fs.onSnapshot(
          R('private', n, 'squad', 'main'),
          (s) => {
            const d = s.exists() ? s.data() : null;
            S.pub[i] = {
              sq: cleanSquad(d && d.cards),
              lu: d && d.f ? { f: d.f, xi: d.xi, bn: d.bn } : null,
              h: cleanHist(d && d.h),
            };
            S.pubErr = false;
            render();
          },
          () => {
            S.pubErr = true;
            render();
          },
        ),
      );
      fs.onSnapshot(
        R('config', 'economy'),
        (s) => {
          S.eco = cleanEco(s.exists() ? s.data() : null);
          render();
        },
        () => {},
      );
      fs.onSnapshot(
        fs.collection(FB.fdb, 'locks'),
        (s) => {
          S.locks = new Set(s.docs.map((d) => d.id));
          render();
        },
        () => {},
      );
      fs.onSnapshot(
        fs.collection(FB.fdb, 'stats'),
        (s) => {
          const o = {};
          s.forEach((d) => {
            const v = cleanStat(d.id, d.data());
            if (v) o[d.id] = v;
          });
          S.stats = o;
          render();
        },
        () => {},
      );
      fs.onSnapshot(
        fs.collection(FB.fdb, 'matches'),
        (snap) => {
          const r = {};
          snap.forEach((d) => {
            const v = clean(d.id, d.data());
            if (v) r[d.id] = v;
          });
          if (!snap.metadata.fromCache && !snap.metadata.hasPendingWrites)
            try {
              localStorage.setItem('public-results-' + cfg.projectId, JSON.stringify(r));
            } catch {}
          if (snap.metadata.fromCache && !Object.keys(r).length && !navigator.onLine)
            try {
              Object.assign(r, JSON.parse(localStorage.getItem('public-results-' + cfg.projectId) || '{}'));
              S.slow = true;
            } catch {}
          S.res = r;
          S.mode = 'shared';
          if (!snap.metadata.fromCache) {
            clearTimeout(timer);
            S.slow = false;
          }
          render();
        },
        (err) => {
          clearTimeout(timer);
          S.slow = false;
          S.dbErr = true;
          if (S.mode === 'loading') {
            S.mode = 'local';
            S.backend = 'local';
            S.canWrite = true;
            S.res = lsLoad();
            S.eco = ecoLoad();
            S.prof = profsLoad();
          }
          render();
          toast(
            err && err.code === 'permission-denied'
              ? 'La base de datos no deja leer los resultados: revisa las reglas de Firestore.'
              : 'Se perdió la conexión con los resultados compartidos. Recarga la página más tarde.',
          );
        },
      );
    } catch (e) {
      clearTimeout(timer);
      S.slow = false;
      S.mode = 'local';
      S.backend = 'local';
      S.canWrite = true;
      S.res = lsLoad();
      S.eco = ecoLoad();
      S.prof = profsLoad();
      render();
      toast('No se pudo conectar con la liga compartida: de momento se guarda en este dispositivo.');
    }
  }
  const R = (...a) => FB.fs.doc(FB.fdb, ...a);
  // Al entrar: ¿es el organizador? y ¿qué jugador tiene la cuenta? (members/{uid}; claims dice si sigue siendo suyo).
  let unA = [],
    unMv = null,
    mvP = null;
  function stopAcct() {
    unA.forEach((f) => f());
    unA = [];
    if (unMv) unMv();
    unMv = null;
    mvP = null;
  }
  async function watchAcct(u) {
    stopAcct();
    S.acct = A0();
    updAcct();
    if (!u) return;
    const fs = FB.fs;
    let admin = false;
    try {
      await fs.getDoc(R('admin', 'check'));
      admin = true;
    } catch (e) {}
    if (FB.auth.currentUser !== u) return;
    const a = S.acct;
    a.admin = admin;
    unA.push(
      fs.onSnapshot(
        R('members', u.uid),
        (s) => {
          a.mem = s.exists() ? cleanMem(s.data()) : null;
          a.old = false;
          updAcct();
        },
        (e) => {
          if (e && e.code === 'permission-denied') a.old = true;
          else a.mem = null;
          updAcct();
        },
      ),
    );
    if (admin) {
      unA.push(
        fs.onSnapshot(
          fs.collection(FB.fdb, 'members'),
          (s) => {
            a.mems = s.docs
              .map((d) => {
                const m = cleanMem(d.data());
                return m && { ...m, uid: d.id };
              })
              .filter(Boolean);
            updAcct();
          },
          () => {},
        ),
      );
      unA.push(
        fs.onSnapshot(
          R('secret', 'code'),
          (s) => {
            const c = s.exists() ? s.data().c : '';
            a.code = typeof c === 'string' ? c : '';
            updAcct();
          },
          () => {
            a.code = null;
            updAcct();
          },
        ),
      );
    }
  }
  function updAcct() {
    const a = S.acct,
      p = acctSt() === 'linked' ? a.mem.p : null;
    if (p !== mvP) {
      if (unMv) unMv();
      unMv = null;
      a.moves = [];
      a.squad = [];
      a.lu = null;
      a.bets = [];
      a.hist = [];
      a.fav = null;
      mvP = p;
      if (p != null) {
        const u1 = FB.fs.onSnapshot(
          FB.fs.collection(FB.fdb, 'private', P[p], 'moves'),
          (s) => {
            a.moves = s.docs.map((d) => cleanMove(d.data())).filter(Boolean);
            render();
          },
          () => {},
        );
        const u2 = FB.fs.onSnapshot(
          R('private', P[p], 'squad', 'main'),
          (s) => {
            const d = s.exists() ? s.data() : null;
            a.squad = cleanSquad(d && d.cards);
            a.lu = d && d.f ? { f: d.f, xi: d.xi, bn: d.bn } : null;
            a.hist = cleanHist(d && d.h);
            render();
          },
          () => {},
        );
        const u4 = FB.fs.onSnapshot(
          R('private', P[p], 'prefs', 'main'),
          (s) => {
            a.fav = cleanFav(s.exists() ? s.data().fav : []);
            render();
          },
          () => {
            a.fav = a.fav || [];
          },
        );
        const u3 = FB.fs.onSnapshot(
          FB.fs.collection(FB.fdb, 'private', P[p], 'bets'),
          (s) => {
            a.bets = s.docs
              .map((d) => cleanBet(d.data({ serverTimestamps: 'estimate' }), d.id))
              .filter(Boolean);
            render();
          },
          () => {},
        );
        unMv = () => {
          u1();
          u2();
          u3();
          u4();
        };
      }
    }
    S.canWrite = !!S.user && (a.admin || p != null || a.old);
    render();
  }
  async function fbTry(fn, ok) {
    try {
      await fn();
      if (ok) toast(ok);
      return true;
    } catch (e) {
      toast(
        e && e.code === 'permission-denied'
          ? 'Firebase no lo ha permitido: revisa que las reglas nuevas estén publicadas.'
          : 'No se pudo guardar. Revisa la conexión e inténtalo de nuevo.',
      );
      return false;
    }
  }
  async function act(k, el) {
    if (k === 'google') {
      if ((await signIn()) && view() === 'entrar') location.hash = backTo();
      return;
    }
    if (!FB || !S.user) return;
    if (k === 'logout') {
      logout();
      return;
    }
    const a = S.acct,
      fs = FB.fs;
    if (k === 'unphoto' && a.admin) {
      const i = Number(el.dataset.p);
      if (!S.prof[i] || !S.prof[i].ph) return;
      if (
        !(await ask(
          `¿Quitar la foto de perfil de ${P[i]}? Podrá subir otra cuando quiera.`,
          'Quitar la foto',
        ))
      )
        return;
      const o = { ...S.prof[i] };
      delete o.ph;
      saveProf(i, o).then((ok) => {
        if (ok) toast(`Foto de ${P[i]} quitada.`);
      });
      return;
    }
    if (k === 'release' && a.admin) {
      const i = Number(el.dataset.p),
        c = S.claims && S.claims[i],
        ms = a.mems.filter((m) => m.p === i);
      if (
        !(await ask(
          `¿Liberar a ${P[i]}${c ? ` (@${c.n})` : ''}? Esa cuenta dejará de ser ${P[i]}: no verá su perfil ni podrá apuntar resultados hasta que vuelva a elegir jugador con el código de la liga. Las monedas, los fichajes y las apuestas se quedan con ${P[i]}.`,
          'Liberar',
        ))
      )
        return;
      const b = fs.writeBatch(FB.fdb);
      if (c) {
        b.delete(R('claims', P[i]));
        if (c.n) b.delete(R('names', c.n.toLowerCase()));
      }
      for (const m of ms) b.delete(R('members', m.uid));
      fbTry(() => b.commit(), `${P[i]} está libre: ya se puede crear su cuenta.`);
    }
  }
  async function logout() {
    if (!FB || !S.user) return;
    const p = myP(),
      n = p != null && uname(p) ? '@' + uname(p) : S.user.email;
    if (
      await ask(
        `¿Cerrar la sesión de ${n}? Seguirás viendo la liga, pero no tu perfil, y no podrás apuntar resultados.`,
        'Cerrar sesión',
      )
    )
      FB.au.signOut(FB.auth);
  }
  // ----- Cuentas propias: correo y contraseña (o Google), con el código de la liga y sin que nadie tenga que confirmarlas -----
  const backTo = () => {
    const b = S.back;
    S.back = null;
    return b && !['inicio', 'entrar'].includes(b) ? b : 'perfil';
  };
  async function persist(rem) {
    try {
      localStorage.setItem(REM, rem ? '1' : '0');
    } catch (e) {}
    if (FB)
      try {
        await FB.au.setPersistence(
          FB.auth,
          rem ? FB.au.browserLocalPersistence : FB.au.browserSessionPersistence,
        );
      } catch (e) {}
  }
  function authErr(e) {
    const c = (e && e.code) || '';
    return (
      {
        'auth/email-already-in-use':
          'Ya hay una cuenta con ese correo. Entra con ella o recupera la contraseña.',
        'auth/invalid-email': 'Ese correo no es válido.',
        'auth/missing-email': 'Escribe tu correo.',
        'auth/missing-password': 'Escribe la contraseña.',
        'auth/weak-password': 'La contraseña es demasiado débil: usa 8 caracteres o más.',
        'auth/operation-not-allowed':
          'Las cuentas con correo y contraseña todavía no están activadas: el organizador tiene que activarlas en Firebase.',
        'auth/too-many-requests': 'Demasiados intentos seguidos. Espera unos minutos y vuelve a probar.',
        'auth/invalid-credential': 'El correo o la contraseña no son correctos.',
        'auth/wrong-password': 'El correo o la contraseña no son correctos.',
        'auth/user-not-found': 'El correo o la contraseña no son correctos.',
        'auth/user-disabled': 'Esta cuenta está desactivada. Habla con el organizador.',
        'auth/network-request-failed': 'Sin conexión. Revisa internet e inténtalo de nuevo.',
        'auth/requires-recent-login':
          'Por seguridad, cierra la sesión y vuelve a entrar antes de hacer este cambio.',
      }[c] || 'No se pudo completar. Inténtalo de nuevo.'
    );
  }
  async function nameFree(n) {
    try {
      return !(await FB.fs.getDoc(R('names', n.toLowerCase()))).exists();
    } catch (e) {
      return true;
    }
  }
  // Crea a la vez la cuenta de jugador (members), el dueño del jugador (claims) y el nombre de usuario (names).
  function claimBatch(u, p, n, code) {
    const b = FB.fs.writeBatch(FB.fdb),
      t = Date.now();
    b.set(R('members', u.uid), { p: P[p], email: u.email || '', c: String(code || ''), t });
    b.set(R('claims', P[p]), { u: u.uid, n, t });
    b.set(R('names', n.toLowerCase()), { u: u.uid, p: P[p], t });
    return b.commit();
  }
  // Explica por qué Firebase no dejó crear la cuenta.
  async function claimFail(e, p, n, code = true) {
    if (!e || e.code !== 'permission-denied')
      return 'No se pudo guardar. Revisa la conexión e inténtalo de nuevo.';
    if (S.claimsErr) return RULESMSG;
    try {
      if ((await FB.fs.getDoc(R('claims', P[p]))).exists())
        return `${P[p]} ya tiene cuenta. Si es la tuya, entra con ella; si no, habla con el organizador.`;
    } catch (x) {
      return RULESMSG;
    }
    if (!(await nameFree(n))) return 'Ese nombre de usuario ya está cogido: elige otro.';
    return code
      ? 'El código de la liga no es correcto (o el organizador todavía no lo ha guardado). Pídeselo otra vez al organizador.'
      : 'Firebase no lo ha permitido. Habla con el organizador.';
  }
  const ACCS = {
    async login(v, fail, f) {
      const em = v('email'),
        pw = v('pass');
      if (!EMRX.test(em)) return fail('Escribe el correo de tu cuenta.');
      if (!pw) return fail('Escribe tu contraseña.');
      await persist(v('rem'));
      try {
        await FB.au.signInWithEmailAndPassword(FB.auth, em, pw);
      } catch (e) {
        return fail(authErr(e));
      }
      f.reset();
      location.hash = backTo();
    },
    async signup(v, fail, f) {
      const n = v('user'),
        em = v('email'),
        pw = v('pass'),
        code = v('code'),
        p = v('p') === '' ? -1 : Number(v('p'));
      if (!NRX.test(n)) return fail(NMSG);
      if (!EMRX.test(em)) return fail('Escribe un correo válido: sirve para recuperar la contraseña.');
      if (pw.length < 8) return fail('La contraseña tiene que tener 8 caracteres como mínimo.');
      if (pw !== v('pass2')) return fail('Las dos contraseñas no coinciden.');
      if (!code) return fail('Escribe el código de la liga: te lo pasa el organizador.');
      if (p < 0) return fail('Elige qué jugador eres.');
      if (S.claimsErr) return fail(RULESMSG);
      if (S.claims && S.claims[p])
        return fail(
          `${P[p]} ya tiene cuenta. Si es la tuya, entra con ella; si no, habla con el organizador.`,
        );
      if (!(await nameFree(n))) return fail('Ese nombre de usuario ya está cogido: elige otro.');
      S.reg = true;
      updAcct();
      try {
        await persist(v('rem'));
        let cred;
        try {
          cred = await FB.au.createUserWithEmailAndPassword(FB.auth, em, pw);
        } catch (e) {
          return fail(authErr(e));
        }
        try {
          await claimBatch(cred.user, p, n, code);
        } catch (e) {
          const m = await claimFail(e, p, n);
          try {
            await FB.au.deleteUser(cred.user);
          } catch (x) {
            try {
              await FB.au.signOut(FB.auth);
            } catch (y) {}
          }
          return fail(m);
        }
        try {
          await FB.au.updateProfile(cred.user, { displayName: n });
        } catch (e) {}
        f.reset();
        location.hash = 'perfil';
        toast(`¡Cuenta creada! Ya eres ${P[p]} en la liga.`);
      } finally {
        S.reg = false;
        updAcct();
      }
    },
    async complete(v, fail) {
      const u = FB.auth.currentUser;
      if (!u) return;
      const n = v('user'),
        code = v('code'),
        p = v('p') === '' ? -1 : Number(v('p'));
      if (!NRX.test(n)) return fail(NMSG);
      if (!S.acct.admin && !code) return fail('Escribe el código de la liga: te lo pasa el organizador.');
      if (p < 0) return fail('Elige qué jugador eres.');
      if (S.claimsErr) return fail(RULESMSG);
      if (S.claims && S.claims[p])
        return fail(`${P[p]} ya tiene cuenta. Si es un error, habla con el organizador.`);
      if (!(await nameFree(n))) return fail('Ese nombre de usuario ya está cogido: elige otro.');
      try {
        await claimBatch(u, p, n, code);
      } catch (e) {
        return fail(await claimFail(e, p, n));
      }
      try {
        await FB.au.updateProfile(u, { displayName: n });
      } catch (e) {}
      toast(`¡Listo! Ya eres ${P[p]} en la liga.`);
    },
    async name0(v, fail) {
      const u = FB.auth.currentUser,
        p = S.acct.mem && S.acct.mem.p;
      if (!u || p == null) return;
      const n = v('user');
      if (!NRX.test(n)) return fail(NMSG);
      if (!(await nameFree(n))) return fail('Ese nombre de usuario ya está cogido: elige otro.');
      const b = FB.fs.writeBatch(FB.fdb),
        t = Date.now();
      b.set(R('claims', P[p]), { u: u.uid, n, t });
      b.set(R('names', n.toLowerCase()), { u: u.uid, p: P[p], t });
      try {
        await b.commit();
      } catch (e) {
        return fail(await claimFail(e, p, n, false));
      }
      toast(`¡Hecho! Ahora eres @${n}.`);
    },
    async rename(v, fail) {
      const u = FB.auth.currentUser,
        p = myP(),
        c = p != null && S.claims && S.claims[p];
      if (!u || !c) return;
      const n = v('user');
      if (!NRX.test(n)) return fail(NMSG);
      if (n === c.n) return fail('Ese ya es tu nombre de usuario.');
      const lo = n.toLowerCase(),
        old = c.n.toLowerCase(),
        b = FB.fs.writeBatch(FB.fdb),
        t = Date.now();
      if (lo !== old) {
        if (!(await nameFree(n))) return fail('Ese nombre de usuario ya está cogido: elige otro.');
        b.set(R('names', lo), { u: u.uid, p: P[p], t });
        b.delete(R('names', old));
      }
      b.set(R('claims', P[p]), { u: u.uid, n, t });
      try {
        await b.commit();
      } catch (e) {
        return fail(
          e && e.code === 'permission-denied'
            ? 'No se pudo cambiar: puede que alguien acabe de coger ese nombre. Prueba con otro.'
            : 'No se pudo guardar. Revisa la conexión e inténtalo de nuevo.',
        );
      }
      try {
        await FB.au.updateProfile(u, { displayName: n });
      } catch (e) {}
      toast(`Hecho: ahora eres @${n}.`);
    },
    async pass(v, fail, f) {
      const u = FB.auth.currentUser;
      if (!u) return;
      const cur = v('cur'),
        pw = v('pass');
      if (!cur) return fail('Escribe tu contraseña actual.');
      if (pw.length < 8) return fail('La contraseña nueva tiene que tener 8 caracteres como mínimo.');
      if (pw !== v('pass2')) return fail('Las dos contraseñas nuevas no coinciden.');
      try {
        await FB.au.reauthenticateWithCredential(u, FB.au.EmailAuthProvider.credential(u.email, cur));
      } catch (e) {
        const c = e && e.code;
        return fail(
          c === 'auth/invalid-credential' || c === 'auth/wrong-password'
            ? 'La contraseña actual no es correcta.'
            : authErr(e),
        );
      }
      try {
        await FB.au.updatePassword(u, pw);
      } catch (e) {
        return fail(authErr(e));
      }
      f.reset();
      const d = f.closest('details');
      if (d) d.open = false;
      toast('Contraseña cambiada.');
    },
    async reset(v, fail, f, okE) {
      const em = v('email');
      if (!EMRX.test(em)) return fail('Escribe el correo de tu cuenta.');
      try {
        await FB.au.sendPasswordResetEmail(FB.auth, em);
      } catch (e) {
        if (!e || e.code !== 'auth/user-not-found') return fail(authErr(e));
      }
      okE.textContent = `Si hay una cuenta con ${em}, te llegará un correo con un enlace para poner una contraseña nueva. Mira también en la carpeta de spam.`;
    },
    async code(v, fail) {
      if (!S.acct.admin) return;
      const c = v('code');
      if (c.length < 4 || c.length > 40) return fail('El código tiene que tener de 4 a 40 caracteres.');
      await fbTry(
        () => FB.fs.setDoc(R('secret', 'code'), { c, t: Date.now() }),
        'Código guardado. Pásaselo a los jugadores para que creen su cuenta.',
      );
    },
  };
  document.addEventListener('submit', (e) => {
    const f = e.target.closest && e.target.closest('form[data-f]');
    if (!f || !ACCS[f.dataset.f]) return;
    e.preventDefault();
    accSubmit(f);
  });
  async function accSubmit(f) {
    const err = f.querySelector('[data-err]'),
      okE = f.querySelector('[data-ok]'),
      btn = f.querySelector('button:not([type=button])');
    const v = (n) => {
      const el = f.elements[n];
      return !el
        ? ''
        : el.type === 'checkbox'
          ? el.checked
          : el.type === 'password'
            ? el.value
            : String(el.value || '').trim();
    };
    const fail = (m) => {
      err.textContent = m;
      return false;
    };
    err.textContent = '';
    if (okE) okE.textContent = '';
    if (!FB) {
      fail('Un momento: conectando con la liga.');
      return;
    }
    if (btn.disabled) return;
    btn.disabled = true;
    try {
      await ACCS[f.dataset.f](v, fail, f, okE);
    } catch (e) {
      fail('No se pudo completar. Inténtalo de nuevo.');
    } finally {
      btn.disabled = false;
    }
  }
  document.addEventListener('change', (e) => {
    if (e.target.id === 'remT')
      persist(e.target.checked).then(() =>
        toast(
          e.target.checked
            ? 'Se recordará la sesión en este dispositivo.'
            : 'La sesión se cerrará al cerrar el navegador.',
        ),
      );
  });
  $('#ecoF').innerHTML = ECOK.map(
    ([k, l, mn, mx]) =>
      `<label${k === 'cap' ? ' class="wide"' : ''}>${l}<input id="eco-${k}" type="number" inputmode="numeric" min="${mn}" max="${mx}" step="${mx > 1000 ? 500 : 1}"></label>`,
  ).join('');
  $('#ecoF').addEventListener('input', () => {
    ecoDirty = true;
  });
  $('#adjP').innerHTML = P.map((n, i) => `<option value="${i}">${n}</option>`).join('');
  $('#ecoSave').addEventListener('click', async () => {
    const o = {};
    for (const [k, l, mn, mx] of ECOK) {
      const v = Number($('#eco-' + k).value);
      if ($('#eco-' + k).value.trim() === '' || !Number.isInteger(v) || v < mn || v > mx) {
        toast(`${l}: escribe un número entero entre ${cn(mn)} y ${cn(mx)}.`);
        return;
      }
      o[k] = v;
    }
    if (!fbOn()) {
      S.eco = o;
      try {
        localStorage.setItem(ECOL, JSON.stringify(o));
      } catch (e) {}
      ecoDirty = false;
      render();
      toast('Recompensas guardadas.');
      return;
    }
    if (
      await fbTry(
        () => FB.fs.setDoc(R('config', 'economy'), { ...o, t: Date.now() }),
        'Guardado: las monedas y las reglas de todos se han actualizado.',
      )
    ) {
      ecoDirty = false;
      fillEco();
    }
  });
  $('#adjSave').addEventListener('click', async () => {
    if (!fbOn() || !S.acct.admin) return;
    const i = Number($('#adjP').value),
      n = Number($('#adjN').value),
      note = $('#adjT').value.trim().slice(0, 80);
    if (!Number.isInteger(n) || !n || Math.abs(n) > 1e7) {
      toast('Escribe cuántas monedas: un número entero, en negativo para quitar.');
      return;
    }
    if (
      !(await ask(
        `${n > 0 ? 'Dar' : 'Quitar'} ${cn(Math.abs(n))} monedas a ${P[i]}${note ? ` («${note}»)` : ''}. Solo lo verá ${P[i]} en su perfil y no se puede borrar (para corregirlo, aplica la cantidad contraria).`,
        n > 0 ? 'Dar monedas' : 'Quitar monedas',
      ))
    )
      return;
    if (
      await fbTry(
        () =>
          FB.fs.addDoc(FB.fs.collection(FB.fdb, 'private', P[i], 'moves'), {
            amount: n,
            note,
            t: Date.now(),
          }),
        `${sgc(n)} monedas para ${P[i]}.`,
      )
    ) {
      $('#adjN').value = '';
      $('#adjT').value = '';
    }
  });
  async function signIn() {
    if (!FB) return false;
    const r = document.querySelector('#acc input[name=rem]'),
      rem = r ? r.checked : remPref();
    try {
      await FB.au.signInWithPopup(FB.auth, new FB.au.GoogleAuthProvider());
    } catch (e) {
      const c = (e && e.code) || '';
      if (c !== 'auth/popup-closed-by-user' && c !== 'auth/cancelled-popup-request')
        toast(
          c === 'auth/unauthorized-domain'
            ? 'Este dominio no está autorizado en Firebase (Authentication › Configuración › Dominios autorizados).'
            : c === 'auth/popup-blocked'
              ? 'El navegador bloqueó la ventana de inicio de sesión. Permite las ventanas emergentes e inténtalo otra vez.'
              : 'No se pudo iniciar sesión. Inténtalo de nuevo.',
        );
      return false;
    }
    await persist(rem);
    return true;
  }
  $('#authBtn').addEventListener('click', () => {
    if (!FB) return;
    if (!S.user) {
      location.hash = 'entrar';
      return;
    }
    logout();
  });
  let installEvt = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function instUI() {
    const web = !window.claude && /^https?:$/.test(location.protocol) && !standalone();
    $('#instBtn').hidden = !installEvt;
    $('#iosHint').hidden = !!installEvt || !isIOS;
    $('#heroInst').hidden = !(web && (installEvt || isIOS));
  }
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installEvt = e;
    instUI();
  });
  addEventListener('appinstalled', () => {
    installEvt = null;
    instUI();
    toast('¡App instalada! Ya la tienes con tus aplicaciones.');
  });
  $('#instBtn').addEventListener('click', async () => {
    if (!installEvt) return;
    const e = installEvt;
    installEvt = null;
    try {
      await e.prompt();
      await e.userChoice;
    } catch (err) {}
    instUI();
  });
  instUI();
  if ('serviceWorker' in navigator && !window.claude && /^https?:$/.test(location.protocol))
    navigator.serviceWorker.register('sw.js').catch(() => {});

  async function connect() {
    const c = window.claude;
    if (window.FIFA_FIREBASE?.projectId && !navigator.onLine) {
      S.mode = 'shared';
      S.backend = 'fb';
      S.canWrite = false;
      S.slow = true;
      try {
        S.res = JSON.parse(localStorage.getItem('public-results-' + window.FIFA_FIREBASE.projectId) || '{}');
      } catch {}
      S.stats = {};
      S.prof = {};
      render();
      toast('Sin conexión. Últimos resultados guardados en este dispositivo.');
      addEventListener('online', () => location.reload(), { once: true });
      return;
    }
    if (!c || typeof c.use !== 'function') {
      const cfg = window.FIFA_FIREBASE;
      if (cfg && typeof cfg === 'object' && cfg.projectId && cfg.apiKey) {
        await connectFirebase(cfg);
        return;
      }
      S.mode = 'local';
      S.res = lsLoad();
      render();
      return;
    }
    S.mode = 'loading';
    render();
    const timer = setTimeout(() => {
      S.slow = true;
      setStatus();
    }, 10000);
    let d = null;
    try {
      d = await c.use('db');
    } catch (e) {
      d = null;
    }
    if (!d) {
      clearTimeout(timer);
      S.slow = false;
      S.mode = 'local';
      S.res = lsLoad();
      render();
      return;
    }
    db = d;
    db.collection('matches').onSnapshot(
      (snap) => {
        const r = {};
        for (const doc of snap.docs) {
          const v = clean(doc.id, doc.data());
          if (v) r[doc.id] = v;
        }
        S.res = r;
        S.mode = 'shared';
        if (!snap.metadata.fromCache) {
          clearTimeout(timer);
          S.slow = false;
        }
        render();
      },
      () => {
        clearTimeout(timer);
        S.slow = false;
        S.dbErr = true;
        if (S.mode === 'loading') S.mode = 'shared';
        render();
        toast('Se perdió la conexión con los resultados compartidos. Recarga la página más tarde.');
      },
    );
    try {
      const u = await c.use('user');
      if (u && typeof u.can === 'function') {
        const w = await u.can('data.write');
        if (w === false) {
          S.canWrite = false;
          render();
        }
      }
    } catch (e) {}
  }

  /*CLUB*/
  S.eco = ecoLoad();
  S.squads = squadsLoad();
  S.bets = betsLoad();
  S.stats = statsLoad();
  S.lus = lusLoad();
  S.prof = profsLoad();
  S.hist = histLoad();
  S.favs = favLoad();
  render();
  route();
  connect();
}
