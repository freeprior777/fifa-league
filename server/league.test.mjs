import { technicalDb } from './technical.mjs';
import { createMockUserToken } from '@firebase/util';
import test from 'node:test';
import assert from 'node:assert/strict';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { execute, Denied } from './league.mjs';

const { P, M, compute } = leagueEngine({});
test('La simulación conserva la liga y fija el playoff al terminar 30 partidos', () => {
  const r = Object.fromEntries(M.map((x) => [x.id, { h: 2, a: 1, t: 1 }]));
  assert.equal(compute(r).done, true);
  assert.equal(compute(r).rk[0].pts, 15);
  assert.equal(compute({}).sf1.ready, false);
});
test(
  'Confirmación, apuestas, mercado, sanciones y copias',
  { skip: !process.env.FIRESTORE_EMULATOR_HOST },
  async () => {
    const projectId = 'demo-league';
    const base = 'http://' + process.env.FIRESTORE_EMULATOR_HOST;
    assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
    const db = getFirestore(initializeApp({ projectId }));
    await fetch(base + '/emulator/v1/projects/' + projectId + '/databases/(default)/documents', {
      method: 'DELETE',
    });
    const cards = (id) => ({ id, n: 'Carta ' + id, o: 70, pr: 1000, pos: 'DC' });
    // These identities exist only in the local emulator with the repository's rules.
    const client = (sub) =>
      technicalDb(projectId, base, async () =>
        createMockUserToken(
          {
            sub,
            firebase: { sign_in_provider: 'password', identities: {} },
            email: sub + '@example.invalid',
            email_verified: false,
          },
          projectId,
        ),
      );
    const api = client('UID_TECNICO_PENDIENTE');
    const player = client('u0');
    const denied = (e) => e.code === 'PERMISSION_DENIED';
    await assert.rejects(
      api.runTransaction((tx) => tx.get(api.doc('secret/code'))),
      denied,
    );
    await assert.rejects(
      api.runTransaction((tx) => tx.set(api.doc('claims/Pablo'), { u: 'u0' })),
      denied,
    );
    await assert.rejects(
      player.runTransaction((tx) => tx.get(player.doc('snapshots/x'))),
      denied,
    );
    await assert.rejects(
      player.runTransaction((tx) => tx.delete(player.doc('matches/j01-1'))),
      denied,
    );
    await api.runTransaction((tx) => tx.get(api.doc('backups/connection-check')));
    const send = (i, op, body = {}) =>
      execute({ db: api, uid: 'u' + i, admin: i === 9 }, { op, ...body }, cards);
    const read = async (path) => (await db.doc(path).get()).data();
    for (const [i, p] of P.entries()) {
      await db.doc('members/u' + i).set({ p });
      await db.doc('claims/' + p).set({ u: 'u' + i });
    }
    const id = 'j01-1',
      result = { h: 3, a: 2 },
      stat = { h: P[0], a: P[5], s: { pos: [55, 45] } };
    await assert.rejects(send(1, 'propose', { id, result }), Denied);
    const S = { res: {}, stats: {}, locks: new Set() },
      engine = leagueEngine(S),
      C = engine.compute();
    const x = engine.bMatch(id, C, engine.model(C));
    const bet = {
      m: id,
      h: P[0],
      a: P[5],
      o: engine.odd(engine.markets(x)[0].opts[0][2]),
      k: 'w',
      s: 'h',
      st: 500,
    };
    await assert.rejects(send(1, 'bet', { bet: { ...bet, o: 5000 } }), Denied);
    await send(1, 'bet', { bet });
    await send(0, 'propose', { id, result, stat });
    await assert.rejects(send(1, 'bet', { bet }), Denied);
    const version = (await read('pending/' + id)).t;
    await assert.rejects(send(0, 'approve', { id, version }), Denied);
    await send(5, 'approve', { id, version });
    assert.equal((await read('matches/' + id)).h, 3);
    assert.deepEqual((await read('stats/' + id)).s.pos, [55, 45]);
    await assert.rejects(send(0, 'reset'), Denied);
    await assert.rejects(send(0, 'buy', { id: 11, price: 0 }), Denied);
    await send(0, 'buy', { id: 11, price: 1000 });
    await send(1, 'offer', { seller: 0, id: 11, amount: 1500 });
    const offer = '1-0-11',
      v = async () => ({ id: offer, version: (await read('offers/' + offer)).t });
    await send(0, 'counter', { ...(await v()), amount: 2000 });
    const accepted = await v();
    const out = await Promise.allSettled([send(1, 'accept', accepted), send(1, 'accept', accepted)]);
    assert.equal(out.filter((o) => o.status === 'fulfilled').length, 1);
    assert.equal((await read('private/Jorge/squad/main')).cards.length, 0);
    assert.equal((await read('private/Galera/squad/main')).cards[0].pr, 2000);
    await send(9, 'fine', { player: 0, amount: 300, reason: 'Prueba' });
    const { key } = await send(9, 'backup');
    await send(9, 'reset');
    assert.equal(await read('matches/' + id), undefined);
    await send(9, 'restore', { id: key });
    assert.equal((await read('matches/' + id)).a, 2);
    await assert.rejects(send(9, 'season'), Denied);
    const results = Object.fromEntries(M.map((x) => [x.id, { h: 1, a: 0, t: 1 }]));
    for (const k of ['sf1', 'sf2', 'final']) {
      const c = compute(results),
        f = k === 'final' ? c.fin : c[k];
      results[k] = { home: P[f.h], away: P[f.a], h: 1, a: 0, t: 1 };
    }
    await send(9, 'import', { data: { results } });
    await send(9, 'season');
    assert.equal((await db.collection('seasons').get()).size, 1);
    assert.equal((await db.collection('matches').get()).size, 0);
    assert.ok(await read('members/u0'));
    await db.terminate();
  },
);
