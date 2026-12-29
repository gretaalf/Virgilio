const ENDPOINT = '/api/v1/auth/spid-cie-login';
const JWT_FORMAT = /^[\w-]+\.[\w-]+\.[\w-]+$/;


function birthDate(years, extraDays = 0) {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear() - years, d.getUTCMonth(), d.getUTCDate() + extraDays)).toISOString().slice(0, 10);
}


const anziano = (overrides = {}) => ({
  codiceFiscale: 'RSSMRA50A01L378X',
  nome: 'Mario',
  cognome: 'Rossi',
  dataNascita: birthDate(75),
  comuneResidenza: 'Trento',
  email: 'mario.rossi@example.com',
  ...overrides,
});

const addetto = (overrides = {}) => anziano({
  codiceFiscale: 'VRDLGU85B02H612Y',
  nome: 'Luigi',
  cognome: 'Verdi',
  dataNascita: birthDate(40),
  comuneResidenza: 'Rovereto',
  email: 'luigi.verdi@example.com',
  ...overrides,
});


const login = (payload) => request(app).post(ENDPOINT).send(payload);



beforeAll(async () => {
  const uri = process.env.MONGO_URI_TEST;
  if (!uri || !new URL(uri).pathname.includes('test')) {
    throw new Error('MONGO_URI_TEST deve puntare a un database di test');
  }
  await mongoose.connect(uri);
  await User.init();
});
beforeEach(async () => { await User.deleteMany({}); });
afterAll(async () => { await mongoose.disconnect(); });



test('AC-US01-01: login di un utente già registrato → 200', async () => {
  await User.create({ ...anziano(), ruolo: 'Utente', stato: { type: String, enum: ['attivo', 'sospeso', 'disattivato'] } });

  const res = await login(anziano());

  expect(res.status).toBe(200);
  expect(res.body.token).toMatch(JWT_FORMAT);
  expect(res.body.user).toMatchObject({
    codiceFiscale: anziano().codiceFiscale,
    ruolo: 'Utente',
  });
  expect(await User.countDocuments()).toBe(1);
});


test.each([ ['75 anni', birthDate(75)], ['65 anni compiuti oggi', birthDate(65)], ])('AC-US01-02: prima registrazione (%s) → 201', async (_, dataNascita) => {
  const payload = anziano({ dataNascita });

  const res = await login({ ...payload, consensoPrivacy: true });

  expect(res.status).toBe(201);
  expect(res.body.token).toMatch(JWT_FORMAT);
  const saved = await User.findOne({ codiceFiscale: payload.codiceFiscale });
  expect(saved).toMatchObject({ ruolo: 'Utente', stato: { type: String, enum: ['attivo', 'sospeso', 'disattivato'] } });
});


test.each([ ['65 anni da compiere domani', { dataNascita: birthDate(65, 1) }], ['residenza fuori Trento', { comuneResidenza: 'Rovereto' }], ])('AC-US01-03: rifiuto registrazione, %s → 403', async (_, overrides) => {
  const res = await login({ ...anziano(overrides), consensoPrivacy: true });

  expect(res.status).toBe(403);
  expect(res.body.message).toEqual(expect.any(String));
  expect(res.body.token).toBeUndefined();
  expect(await User.countDocuments()).toBe(0);
});


test('AC-US01-04: login di un addetto abilitato → 200', async () => {
  await User.create({ ...addetto(), ruolo: 'Addetto', stato: { type: String, enum: ['attivo', 'sospeso', 'disattivato'] } });

  const res = await login(addetto());

  expect(res.status).toBe(200);
  expect(res.body.token).toMatch(JWT_FORMAT);
  expect(res.body.user.ruolo).toBe('Addetto');
});


test('AC-US01-05: addetto non abilitato → 403', async () => {
  await User.create({ ...addetto(), ruolo: 'Addetto', stato: { type: String, enum: ['attivo', 'sospeso', 'disattivato'] } });

  const res = await login(addetto());

  expect(res.status).toBe(403);
  expect(res.body.message).toEqual(expect.any(String));
  expect(res.body.token).toBeUndefined();
});


test.each([ ['email', { codiceFiscale: 'BNCNNA48C41L378Z' }], ['codiceFiscale', { email: 'altra@example.com' }], ])('AC-US01-06: %S duplicato → 409', async (field, overrides) => {
  await User.create({ ...anziano(), ruolo: 'Utente', stato: { type: String, enum: ['attivo', 'sospeso', 'disattivato'] } });

  const res = await login({ ...anziano(overrides), consensoPrivacy: true });

  expect(res.status).toBe(409);
  expect(res.body.field).toBe(field);
  expect(await User.countDocuments()).toBe(1);
});