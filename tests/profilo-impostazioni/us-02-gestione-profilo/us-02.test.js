/**
 * Test di accettazione US-02 — Consultazione e modifica del profilo utente
 * Epica: profilo-impostazioni · Issue: #2
 * Fase TDD: RED — devono FALLIRE tutti prima di implementare service/controller/route.
 */
const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const app = require('../../../src/app');
const User = require('../../../src/models/Users');

// Il primo connect di mongoose nel worker Jest puo' essere piu' lento del default di 5s
jest.setTimeout(30000);

const ENDPOINT = '/api/v1/users/me/profile';
const JWT_SECRET = process.env.JWT_SECRET || process.env.SUPER_SECRET;

const ANAGRAFICA = {
  nome: 'Mario',
  cognome: 'Rossi',
  codiceFiscale: 'RSSMRA50A01L378X',
  residenza: 'Trento',
};

const createUser = (overrides = {}) =>
  User.create({
    ...ANAGRAFICA,
    email: 'mario.rossi@example.com',
    telefono: '3331112223',
    ruolo: 'utente',
    ...overrides,
  });

// NOTA: il payload del token deve coincidere con quello generato da verifyJwt di US-01 (coordinarsi col team)
const tokenFor = (user, ruolo = 'utente') =>
  jwt.sign({ id: user._id.toString(), ruolo }, JWT_SECRET, { expiresIn: '1h' });

const get = (token) =>
  request(app).get(ENDPOINT).set('Authorization', `Bearer ${token}`);
const put = (token, payload) =>
  request(app).put(ENDPOINT).set('Authorization', `Bearer ${token}`).send(payload);

beforeAll(async () => {
  const uri = process.env.MONGO_URI_TEST;
  if (!uri || !new URL(uri).pathname.includes('test')) {
    throw new Error('MONGO_URI_TEST deve puntare a un database di test');
  }
  await mongoose.connect(uri, {
    // Jest's CJS sandbox breaks mongodb 7's dynamic import('os') used for handshake metadata
    runtimeAdapters: { os: require('os') },
  });
  await User.init();
});
beforeEach(async () => { await User.deleteMany({}); });
afterAll(async () => { await mongoose.disconnect(); });

describe('US-02 GET /api/v1/users/me/profile', () => {
  // TC-01 (AC-US02-01)
  test('AC-US02-01: GET con token utente valido → 200 con anagrafica read-only e recapiti', async () => {
    const u = await createUser();

    const res = await get(tokenFor(u));

    expect(res.status).toBe(200);
    expect(res.body.anagraficaStatale).toMatchObject(ANAGRAFICA);
    expect(res.body.recapiti).toMatchObject({ email: u.email, telefono: u.telefono });
  });

  // TC-06 (GET)
  test.each([
    ['senza token', undefined],
    ['token firmato con secret errato', jwt.sign({ id: 'x', ruolo: 'utente' }, 'secret-sbagliato')],
  ])('TC-06: GET %s → 401', async (_, token) => {
    await createUser();

    const res = await get(token);

    expect(res.status).toBe(401);
  });

  // TC-07 (GET)
  test('TC-07: GET con ruolo non utente (addetto) → 403', async () => {
    const u = await createUser({ ruolo: 'addetto' });

    const res = await get(tokenFor(u, 'addetto'));

    expect(res.status).toBe(403);
  });
});

describe('US-02 PUT /api/v1/users/me/profile', () => {
  // TC-02 (happy path update)
  test('TC-02 (AC-US02-01): PUT recapiti validi e univoci → 200 e DB aggiornato', async () => {
    const u = await createUser();

    const res = await put(tokenFor(u), { email: 'nuovo@example.com', telefono: '3479998887' });

    expect(res.status).toBe(200);
    expect(res.body.recapiti).toMatchObject({ email: 'nuovo@example.com', telefono: '3479998887' });
    const saved = await User.findById(u._id);
    expect(saved.email).toBe('nuovo@example.com');
    expect(saved.telefono).toBe('3479998887');
  });

  // TC-03 (AC-US02-02) — il contratto OAS3 della spec prevede 400 sui campi statali
  test('AC-US02-02 / TC-03: PUT con campi anagrafici statali (nome, codiceFiscale) → 400 e anagrafica invariata', async () => {
    const u = await createUser();

    const res = await put(tokenFor(u), {
      nome: 'Giovanni',
      cognome: ' Bianchi',
      codiceFiscale: 'VRDMMR80A01H612Z',
      residenza: 'Roma',
      telefono: '3470000001',
    });

    expect(res.status).toBe(400);
    const saved = await User.findById(u._id);
    expect(saved).toMatchObject(ANAGRAFICA);
  });

  // TC-04 — vincolo di unicità RF2.1
  test.each([
    ['email', { email: 'occupato@example.com' }],
    ['telefono', { telefono: '3390000000' }],
  ])('TC-04: PUT con %s già in uso ad altro utente → 409 e profilo invariato', async (field, payload) => {
    await createUser({ email: 'occupato@example.com', telefono: '3390000000', codiceFiscale: 'VRDMMR80A01H612Z' });
    const u = await createUser();

    const res = await put(tokenFor(u), payload);

    expect(res.status).toBe(409);
    expect(res.body.message).toEqual(expect.any(String));
    const saved = await User.findById(u._id);
    expect(saved.email).toBe('mario.rossi@example.com');
    expect(saved.telefono).toBe('3331112223');
  });

  // TC-05 — validazione formati
  test.each([
    ['email malformata', { email: 'non-sono-una-email' }],
    ['telefono non valido', { telefono: 'abc-123' }],
  ])('TC-05: PUT con %s → 400 e DB invariato', async (_, payload) => {
    const u = await createUser();

    const res = await put(tokenFor(u), payload);

    expect(res.status).toBe(400);
    expect(res.body.message).toEqual(expect.any(String));
    const saved = await User.findById(u._id);
    expect(saved.email).toBe('mario.rossi@example.com');
    expect(saved.telefono).toBe('3331112223');
  });

  // TC-06 (PUT)
  test('TC-06: PUT senza token JWT valido → 401 e nessuna modifica', async () => {
    const u = await createUser();

    const res = await request(app).put(ENDPOINT).send({ telefono: '3470000009' });

    expect(res.status).toBe(401);
    const saved = await User.findById(u._id);
    expect(saved.telefono).toBe('3331112223');
  });

  // TC-07 (PUT)
  test('TC-07: PUT con ruolo non utente (addetto) → 403', async () => {
    const u = await createUser({ ruolo: 'addetto' });

    const res = await put(tokenFor(u, 'addetto'), { telefono: '3470000009' });

    expect(res.status).toBe(403);
    const saved = await User.findById(u._id);
    expect(saved.telefono).toBe('3331112223');
  });
});
