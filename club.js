function leagueUI({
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
  openMatch,
  db,
  api,
  R,
  form,
  tbl,
  squadOf,
  wallet,
  compute,
  lsSave,
  statsSave,
  ECOL,
}) {
  const { P, M, PO, MB, clean, cleanEco, cleanStat, cn, SKM } = leagueEngine(S);
  const club = { secure: false, pending: {}, seasons: {}, offers: {}, sanctions: {}, backups: {} };
  const manager = () => canEdit() && (S.mode === 'local' || (fbOn() && S.acct.admin));
  const values = (o) => Object.entries(o).sort((a, b) => b[1].t - a[1].t);
  const options = (selected, except) =>
    P.map((n, i) =>
      i === except ? '' : `<option value="${i}" ${i === selected ? 'selected' : ''}>${n}</option>`,
    ).join('');
  const btn = (op, label, id = '') =>
    `<button class="btn" type="button" data-op="${op}" data-id="${esc(id)}">${label}</button>`;
  const date = (t) => new Date(t).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
  let busy = false,
    readyAt = Date.now(),
    sim = {},
    left = 0,
    right = 1,
    selected = 0,
    lastUser = '',
    lastNext = '',
    lastEvent = '',
    channel;
  const tabs = {
    avisos: 'Avisos',
    mercado: 'Traspasos',
    sim: 'Simulador',
    duelo: 'Cara a cara',
    premios: 'Premios',
    archivo: 'Histórico',
    disciplina: 'Sanciones',
  };
  const links = (active) =>
    Object.entries(tabs)
      .map(([k, l]) => `<a href="#club/${k}" class="${active === k ? 'active' : ''}">${l}</a>`)
      .join('');
  async function command(op, body = {}, success = '') {
    if (!club.secure || !fbOn()) {
      toast('El organizador debe activar la nueva versión en Firebase y Render.');
      return false;
    }
    if (busy) {
      toast('Hay una operación en curso.');
      return false;
    }
    busy = true;
    const timer = setTimeout(() => toast('Conectando con el servidor…'), 1200);
    try {
      const token = await db().auth.currentUser.getIdToken();
      const r = await fetch(api + '/liga', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ op, ...body }),
        signal: AbortSignal.timeout(90000),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        toast(j.error || 'No se pudo completar.');
        return false;
      }
      if (success) toast(success);
      return true;
    } catch {
      toast('Sin respuesta del servidor. Comprueba el estado antes de repetir.');
      return false;
    } finally {
      clearTimeout(timer);
      busy = false;
    }
  }
  function watchClub(fs) {
    const listen = (k) =>
      fs.onSnapshot(
        fs.collection(db().fdb, k),
        (s) => {
          club[k] = Object.fromEntries(s.docs.map((d) => [d.id, d.data()]));
          renderClub();
        },
        () => {
          club[k] = {};
          renderClub();
        },
      );
    fs.onSnapshot(
      R('config', 'version'),
      (snap) => {
        if (!snap.metadata.fromCache) {
          club.secure = true;
          renderClub();
        }
      },
      () => {
        club.secure = false;
        renderClub();
      },
    );
    listen('seasons');
    channel = listen;
  }
  function awards(C) {
    const winners = (rows, score) =>
      rows
        .filter((r) => score(r) === Math.max(...rows.map(score)))
        .map((r) => P[r.i])
        .join(' · ');
    const rounds = Array.from({ length: 10 }, (_, i) => {
      const rows = C.st.flatMap((s) => s.seq.filter((q) => q.m.r === i + 1).map((q) => ({ ...q, i: s.i })));
      return `<div class="line"><span>Jornada ${i + 1}</span><b>${rows.length === 6 ? winners(rows, (q) => (q.k === 'v' ? 2 : q.k === 'e' ? 1 : 0) * 100000 + (q.f - q.c) * 100 + q.f) : 'En juego'}</b></div>`;
    }).join('');
    return `<h2>Premios de liga</h2>${C.done ? `<p>Campeón de liga · <b>${P[C.rk[0].i]}</b><br>Máximo goleador · <b>${winners(C.st, (r) => r.gf)}</b><br>Mejor defensa · <b>${winners(C.st, (r) => -r.gc)}</b><br>Campeón del playoff · <b>${P[C.champ] || 'Por decidir'}</b></p>` : '<p>Los premios se entregan al terminar la fase regular.</p>'}<h3>MVP por jornada</h3><p>Se valora el resultado, después la diferencia de goles y por último los goles a favor. Si persiste el empate, se comparte el premio.</p>${rounds}`;
  }
  function history() {
    const rows = P.map((name, i) => ({ name, i, pts: 0, titles: 0, gf: 0 }));
    const archive = values(club.seasons)
      .map(([, s]) => {
        for (const r of s.table) {
          rows[r.i].pts += r.pts;
          rows[r.i].gf += r.gf;
        }
        rows[s.champ].titles++;
        return `<details><summary>${date(s.t)} · Campeón del playoff · ${P[s.champ]}</summary>${tbl(compute(s.results), true)}</details>`;
      })
      .join('');
    return (
      '<h2>Clasificación histórica</h2><p>Puntos acumulados en temporadas cerradas. Desempate por goles a favor.</p>' +
      rows
        .sort((a, b) => b.pts - a.pts || b.gf - a.gf)
        .map(
          (r) =>
            `<div class="line"><b>${r.name}</b><span>${r.pts} pts · ${r.gf} goles · ${r.titles} títulos de playoff</span></div>`,
        )
        .join('') +
      '<h3>Temporadas</h3>' +
      (archive || 'Todavía no hay temporadas cerradas.')
    );
  }
  function comparison(C) {
    const a = C.st[left],
      b = C.st[right],
      v = a.vs[right];
    return `<h2>Cara a cara</h2><div class="row"><select aria-label="Primero" id="vsA">${options(left)}</select> vs <select aria-label="Segundo" id="vsB">${options(right, left)}</select></div>
  <div class="duel"><b>${P[left]}</b> <span>${v.v} – ${v.d}</span> <b>${P[right]}</b></div>
  <p>Victorias en liga · ${v.e} empates · Goles ${v.gf} – ${v.gc}</p>
  ${[
    ['Puntos', 'pts'],
    ['Victorias', 'v'],
    ['Goles a favor', 'gf'],
    ['Goles en contra', 'gc'],
    ['Porterías a cero', 'cs'],
  ]
    .map(([l, k]) => `<div class="line"><b>${a[k]}</b>${l}<b>${b[k]}</b></div>`)
    .join('')}
  <div class="line">${form(a)} Forma ${form(b)}</div><h3>Partidos de liga</h3>${M.filter(
    (m) => [left, right].includes(m.h) && [left, right].includes(m.a),
  )
    .map((m) => `<p>J${m.r} · ${P[m.h]} ${score(S.res[m.id])} ${P[m.a]}</p>`)
    .join('')}`;
  }
  function projection() {
    const predicted = {};
    for (const [id, r] of Object.entries(sim))
      if (r.h !== '' && r.a !== '' && r.h != null && r.a != null) {
        const v = clean(id, { h: +r.h, a: +r.a });
        if (v) predicted[id] = v;
      }
    const C = compute({ ...predicted, ...S.res }),
      p = myP() ?? selected,
      s = C.st[p];
    return (
      tbl(C, true) +
      `<p><b>${P[p]} · ${s.pos}º</b> · ${s.pos <= 4 ? 'En zona de playoff' : 'A ' + (C.rk[3].pts - s.pts) + ' puntos del cuarto'} · ${10 - s.pj} por jugar. ${C.done ? 'Cruces finales' : 'Cruces provisionales'} · ${P[C.sf1.h]} vs ${P[C.sf1.a]} y ${P[C.sf2.h]} vs ${P[C.sf2.a]}.</p>`
    );
  }
  function simulator() {
    return `<h2>Simulador de playoff</h2><p>Prueba marcadores sin cambiar la liga. Deja ambos campos vacíos para omitir un partido.</p>
  <div class="row">${myP() == null ? `<select id="simP" aria-label="Mi jugador">${options(selected)}</select>` : ''}${btn('clear', 'Borrar pronósticos')}</div>
  <div class="simgrid"><div id="predicted">${projection()}</div><div>${
    M.filter((m) => !S.res[m.id])
      .map(
        (m) =>
          `<div class="fixture"><small>J${m.r}</small>${P[m.h]}${['h', 'a'].map((k) => `<input type="number" inputmode="numeric" min="0" max="99" data-sim="${m.id}" data-side="${k}" aria-label="J${m.r} ${P[m[k]]}" value="${esc(sim[m.id]?.[k] ?? '')}">`).join('')}${P[m.a]}</div>`,
      )
      .join('') || 'Fase regular terminada.'
  }</div></div>`;
  }
  const score = (r) =>
    r
      ? `${r.h} – ${r.a}${r.ph != null ? ' (pen. ' + r.ph + ' – ' + r.pa + ')' : r.et ? ' (pr.)' : ''}`
      : 'vs';
  const mine = (p, o) => [o.buyer, o.seller].includes(p);
  function market(p) {
    if (p == null) return '<h2>Traspasos</h2><a href="#entrar">Entra con tu cuenta de jugador.</a>';
    const listings = values(club.offers)
      .filter(([, o]) => mine(p, o))
      .map(([id, o]) => {
        const open = o.status === 'open',
          turn = open && o.turn === p;
        return `<div class="line"><span><b>${esc(o.name)}</b> · ${cn(o.amount)} monedas<br>${P[o.seller]} → ${P[o.buyer]} · ${open ? (turn ? 'Te toca responder' : 'Esperando respuesta') : o.status === 'accepted' ? 'Aceptada' : 'Cerrada'}</span><div class="row">${turn ? btn('accept', 'Aceptar', id) + btn('counter', 'Contraoferta', id) : ''}${open ? btn('decline', turn ? 'Rechazar' : 'Retirar', id) : ''}</div></div>`;
      })
      .join('');
    const choices = P.flatMap((name, i) =>
      i === p
        ? []
        : squadOf(i)
            .filter((c) => !squadOf(p).some((x) => x.id === c.id))
            .map((c) => `<option value="${i}:${c.id}">${name} · ${esc(c.n)} (${c.o})</option>`),
    ).join('');
    return `<h2>Traspasos</h2><p>Saldo · <b>${cn(wallet(S.C, p).total)}</b> monedas. El precio pactado cuenta para el límite salarial. Los jugadores de la liga pueden ver las ofertas.</p>
  ${choices ? `<form id="offerForm" class="row"><select aria-label="Carta" name="card">${choices}</select><input name="amount" type="number" min="1" max="10000000" placeholder="Monedas" required><button class="btn pri">Enviar oferta</button></form>` : 'No hay cartas disponibles de otros jugadores.'}<h3>Mis negociaciones</h3>${listings || 'Ninguna oferta.'}`;
  }
  function feed(p, next) {
    const items = [];
    for (const [id, q] of values(club.pending)) {
      if (![q.h, q.a].includes(p)) continue;
      const reply = q.from !== p;
      items.push([
        q.t,
        `${P[q.h]} ${score(q.result)} ${P[q.a]} · ${reply ? 'Confirma el resultado' : 'Esperando al rival'}`,
        `<div>${Object.entries(q.stat?.s || {})
          .map(([k, v]) => esc(SKM[k].l + ' ' + v.join(' – ')))
          .join(
            ' · ',
          )}</div>${reply ? btn('approve', 'Confirmar', id) : ''}${btn('reject', reply ? 'Rechazar' : 'Retirar', id)}`,
      ]);
    }
    for (const [, o] of values(club.offers))
      if (mine(p, o))
        items.push([
          o.t,
          `${o.status === 'open' ? (o.turn === p ? 'Oferta recibida' : 'Oferta enviada') : o.status === 'accepted' ? 'Traspaso confirmado' : 'Oferta cerrada'} · ${o.name} · ${cn(o.amount)} monedas`,
          '<a href="#club/mercado">Ver traspasos</a>',
        ]);
    for (const [id, r] of Object.entries(S.res))
      items.push([r.t, `${r.home || P[MB[id]?.h]} ${score(r)} ${r.away || P[MB[id]?.a]}`, '']);
    items.sort((a, b) => b[0] - a[0]);
    if (next)
      items.unshift([
        0,
        `Próximo partido · ${P[next.h]} vs ${P[next.a]}`,
        btn('match', 'Ver partido', next.id),
      ]);
    return items;
  }
  function admin() {
    if (!fbOn() || !manager()) return '';
    return `<h2>Gestión de temporada</h2>${!club.secure ? '<p>Configura la cuenta del servidor en Render y publica las reglas nuevas para habilitar las operaciones.</p>' : ''}
   <div class="row">${btn('backup', 'Guardar copia integral')}${btn('season', 'Cerrar temporada')}</div>
   <p>La copia integral privada incluye resultados, estadísticas, economía, saldos, apuestas, perfiles, plantillas, sanciones, ofertas e histórico. Se conservan las cuentas y el código actual.</p>
   <details><summary>Restaurar una copia integral</summary>${
     values(club.backups)
       .map(
         ([id, b]) =>
           `<div class="line">${date(b.t)} · ${b.count} registros ${btn('restore', 'Restaurar', id)}</div>`,
       )
       .join('') || 'Sin copias'
   }</details>
   <h3>Sancionar a un jugador</h3><form id="fineForm" class="row"><select name="player" aria-label="Jugador">${options(0)}</select><input name="reason" placeholder="Motivo público" maxlength="60" required><input type="number" name="amount" min="0" max="10000000" value="0" aria-label="Multa en monedas" required><button class="btn dan">Aplicar sanción</button></form><p>Usa 0 para un aviso sin multa. La sanción se publica en la liga.</p>`;
  }
  function renderClub() {
    if (!S.C) return;
    const p = myP(),
      C = S.C;
    const user = (S.user?.uid || '') + ':' + p + ':' + S.acct.admin;
    if (user !== lastUser) {
      club.pendingStop?.();
      club.sanctionStop?.();
      club.pending = {};
      club.sanctions = {};
      club.offStop?.();
      club.bkStop?.();
      club.offers = {};
      club.backups = {};
      lastUser = user;
      readyAt = Date.now();
      lastEvent = '';
      lastNext = '';
      if (channel && (p != null || S.acct.admin)) {
        club.pendingStop = channel('pending');
        club.sanctionStop = channel('sanctions');
      }
      if (channel && p != null) club.offStop = channel('offers');
      if (channel && S.acct.admin) club.bkStop = channel('backups');
    }
    const next =
      p == null
        ? null
        : [...M, C.sf1, C.sf2, C.fin].find(
            (x) => (MB[x.id] || x.ready) && !S.res[x.id] && [x.h, x.a].includes(p),
          );
    const items = feed(p, next),
      pending =
        Object.values(club.pending).filter((q) => [q.h, q.a].includes(p) && q.from !== p).length +
        Object.values(club.offers).filter((o) => o.turn === p && o.status === 'open').length;
    const latest = items.find((a) => a[0]);
    const alert =
      latest && latest[0] > Math.max(lastEvent || 0, readyAt)
        ? latest[1]
        : next && lastNext && lastNext !== next.id
          ? items[0][1]
          : '';
    if (alert && p != null) {
      toast(alert);
      if (
        document.hidden &&
        window.Notification?.permission === 'granted' &&
        localStorage.getItem('league-alerts') === 'yes'
      )
        navigator.serviceWorker
          ?.getRegistration()
          .then((r) => r?.showNotification('FIFA League', { body: alert }))
          .catch(() => {});
    }
    if (latest) lastEvent = latest[0];
    lastNext = next?.id;
    $('#matchday').innerHTML =
      `<div class="in"><div class="clubhead"><a href="#club/avisos">Centro de liga · Avisos ${pending ? '(' + pending + ')' : ''}</a>${
        p != null
          ? `<span>${P[p]} · ${C.st[p].pos}º · ${cn(wallet(C, p).total)} monedas</span><span>${next ? 'Siguiente · ' + P[next.h] + ' vs ' + P[next.a] : 'Sin partidos pendientes'}</span><span>${C.st[
              p
            ].seq
              .slice(-3)
              .map((q) => q.f + '–' + q.c + ' ' + P[q.o])
              .join(' · ')}</span>`
          : ''
      }</div><nav class="clubnav">${links('')}</nav></div>`;
    if (!manager() || !$('#leagueAdmin').contains(document.activeElement))
      setBlock($('#leagueAdmin'), admin());
    if (view() !== 'club') return;
    const section = location.hash.split('/')[1],
      k = Object.hasOwn(tabs, section) ? section : 'avisos';
    const pages = {
      mercado: () => market(p),
      premios: () => awards(C),
      archivo: history,
      sim: simulator,
      duelo: () => comparison(C),
      disciplina: () =>
        '<h2>Sanciones</h2>' +
        (values(club.sanctions)
          .map(
            ([, s]) =>
              `<p>${date(s.t)} · ${P[s.player]} · ${esc(s.reason)} · ${s.amount ? cn(s.amount) + ' monedas' : 'Aviso'}</p>`,
          )
          .join('') ||
          (p == null && !manager()
            ? 'Inicia sesión con tu jugador para ver las sanciones.'
            : 'No hay sanciones.')),
      avisos: () =>
        `<h2>Actividad</h2>${window.Notification && p != null ? btn('notify', 'Avisos del navegador') + '<p>Funcionan con la página abierta, incluso en segundo plano.</p>' : ''}${items.map(([t, l, actions]) => `<div class="line"><span>${esc(l)} <small>${t ? date(t) : ''}</small></span><div class="row">${actions}</div></div>`).join('') || 'Aún no se han jugado partidos.'}`,
    };
    setBlock($('#club'), `<nav class="clubnav">${links(k)}</nav><div class="panelx">${pages[k]()}</div>`);
  }
  function setBlock(el, html) {
    if (el._markup !== html) {
      el.innerHTML = html;
      el._markup = html;
    }
  }
  document.addEventListener('input', (e) => {
    const { sim: id, side } = e.target.dataset;
    if (id) {
      (sim[id] ??= {})[side] = e.target.value;
      $('#predicted').innerHTML = projection();
    }
  });
  document.addEventListener('change', (e) => {
    const i = +e.target.value;
    if (e.target.id === 'vsA') {
      left = i;
      if (left === right) right = (left + 1) % P.length;
    } else if (e.target.id === 'vsB') right = i;
    else if (e.target.id === 'simP') selected = i;
    else return;
    renderClub();
  });
  document.addEventListener('submit', async (e) => {
    const f = e.target;
    if (!['fineForm', 'offerForm'].includes(f.id)) return;
    e.preventDefault();
    const v = Object.fromEntries(new FormData(f)),
      amount = +v.amount;
    if (v.card) {
      const [seller, id] = v.card.split(':').map(Number);
      await command('offer', { seller, id, amount }, 'Oferta enviada.');
    } else if (
      await ask(`¿Sancionar a ${P[v.player]} con ${cn(amount)} monedas por «${v.reason}»?`, 'Aplicar')
    )
      await command('fine', { player: +v.player, amount, reason: v.reason }, 'Sanción registrada.');
  });
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-op]');
    if (!b) return;
    const { op, id } = b.dataset;
    if (op === 'clear') {
      sim = {};
      $('#club')._markup = null;
      renderClub();
      return;
    }
    if (op === 'match') {
      if (club.pending[id]) toast('Resultado pendiente de confirmación.');
      else openMatch(id);
      return;
    }
    if (op === 'notify') {
      if (localStorage.getItem('league-alerts') === 'yes') {
        localStorage.removeItem('league-alerts');
        toast('Avisos desactivados.');
        return;
      }
      if ((await Notification.requestPermission()) === 'granted') {
        localStorage.setItem('league-alerts', 'yes');
        toast('Avisos activados.');
      } else toast('El navegador ha bloqueado los avisos.');
      return;
    }
    const data = { id, version: (club.offers[id] || club.pending[id])?.t };
    if (op === 'counter') {
      const v = prompt('Nueva cantidad de monedas', club.offers[id].amount);
      if (!v) return;
      data.amount = Number(v);
    }
    const warning = {
      season:
        '¿Archivar el campeón y la clasificación e iniciar otra temporada? Se reinician resultados, apuestas, sanciones, monedas y plantillas. Se guarda una copia integral.',
      restore: '¿Sustituir toda la liga por esta copia? Se guardará una copia previa.',
      accept: '¿Aceptar el traspaso y mover la carta y las monedas?',
      approve: '¿Confirmas el marcador y las estadísticas?',
      reject: '¿Descartar la propuesta? Las apuestas seguirán cerradas.',
    };
    if (warning[op] && !(await ask(warning[op], b.textContent))) return;
    await command(op, data, 'Operación completada.');
  });
  function setupBackups() {
    $('#bkCopy').onclick = async () => {
      const txt = JSON.stringify({ liga: 'FIFA LEAGUE', v: 2, results: S.res, stats: S.stats, eco: S.eco });
      try {
        await navigator.clipboard.writeText(txt);
        toast('Copia de liga en el portapapeles.');
      } catch {
        $('#bkText').value = txt;
        $('#bkText').select();
      }
    };
    $('#bkLoad').onclick = async () => {
      if (!manager()) return;
      let d;
      try {
        d = JSON.parse($('#bkText').value);
      } catch {
        return toast('JSON no válido.');
      }
      const results = d?.results || d,
        stats = d?.stats || {};
      if (
        !results ||
        (!Object.keys(results).length && d.v !== 2) ||
        Object.keys(results).some(
          (k) => (!Object.hasOwn(MB, k) && !Object.hasOwn(PO, k)) || !clean(k, results[k]),
        ) ||
        Object.keys(stats).some((k) => !results[k] || !cleanStat(k, stats[k]))
      )
        return toast('Copia no válida.');
      if (
        !(await ask(
          '¿Reemplazar resultados y estadísticas? Se borran propuestas y cierres. Las copias antiguas no contienen estadísticas.',
          'Restaurar',
        ))
      )
        return;
      const eco = cleanEco(d.eco || S.eco);
      if (fbOn()) return command('import', { data: { results, stats, eco } }, 'Liga restaurada.');
      S.res = Object.fromEntries(Object.entries(results).map(([k, r]) => [k, clean(k, r)]));
      S.stats = Object.fromEntries(Object.entries(stats).map(([k, r]) => [k, cleanStat(k, r)]));
      S.eco = eco;
      lsSave();
      statsSave();
      localStorage.setItem(ECOL, JSON.stringify(eco));
      render();
      toast('Liga restaurada.');
    };
    $('#reset').onclick = async () => {
      if (
        !manager() ||
        !(await ask(
          fbOn()
            ? '¿Reiniciar partidos, plantillas, sanciones, monedas y apuestas? Se guarda una copia integral previa.'
            : '¿Borrar los resultados y estadísticas de este navegador?',
          'Reiniciar',
        ))
      )
        return;
      if (fbOn()) return command('reset', {}, 'Liga reiniciada.');
      S.res = {};
      S.stats = {};
      lsSave();
      statsSave();
      render();
    };
  }

  return { club, manager, watchClub, renderClub, command, setupBackups };
}
