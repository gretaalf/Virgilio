const login = (body) => request(app).post('/auth/login').send(body);

const JWT = /^[\w-]+\.[\w-]+\.[\w-]+$/;


const natoDa = (anni, giorni = 0) => {
  const d = new Date();
  d.setUTCFullYear(d.getUTCFullYear() - anni);
  d.setUTCDate(d.getUTCDate() + giorni);
  return d.toISOString().slice(0, 10);
};

const payload = (extra = {}) => ({
  codiceFiscale: 'RSSMRA50A01L378X',
  nome: 'Mario',
  cognome: 'Rossi',
  dataNascita: natoDa(70),
  comuneResidenza: 'Trento',
  email: 'mario.rossi@example.com',
  telefono: '+393331234567',
  ...extra,
});



beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI_TEST);
  await User.init();
});

beforeEach(() => User.deleteMany({}));

afterAll(() => mongoose.disconnect());



test('AC-US01-01: login utente registrato', async () => {
  await User.create(payload({ ruolo: 'Utente', stato: 'Attivo' }));
  const res = await login(payload());
  expect(res.status).toBe(200);
  expect(res.body.token).toMatch(JWT);
  expect(res.body.user.ruolo).toBe('Utente');
  expect(await User.countDocuments()).toBe(1);
});


test('AC-US01-02: registrazione over 65 di Trento', async () => {
  const res = await login(payload());
  expect(res.status).toBe(201);
  expect(res.body.token).toMatch(JWT);
  const salvato = await User.findOne({ codiceFiscale: payload().codiceFiscale });
  expect(salvato).toMatchObject({ ruolo: 'Utente', stato: 'Attivo' });
});


test.each([
  ['età 60', { dataNascita: natoDa(60) }], 
  ['65 anni domani', { dataNascita: natoDa(65, 1) }], 
  ['residenza Rovereto', { comuneResidenza: 'Rovereto' }], 
])('AC-US01-03: rifiuto per %s', async (_, extra) => {
  const res = await login(payload(extra));
  expect(res.status).toBe(403);
  expect(res.body.message).toEqual(expect.any(String));
  expect(res.body.token).toBeUndefined();
  expect(await User.countDocuments()).toBe(0);
});


test('AC-US01-04: login addetto', async () => {
  const addetto = payload({ dataNascita: natoDa(40), comuneResidenza: 'Rovereto' });
  await User.create({ ...addetto, ruolo: 'Addetto', stato: 'Attivo' });
  const res = await login(addetto);
  expect(res.status).toBe(200);
  expect(res.body.token).toMatch(JWT);
  expect(res.body.user.ruolo).toBe('Addetto');
});


test.each(['Sospeso', 'Disattivato'])('AC-US01-05: blocco account %s', async (stato) => {
  await User.create(payload({ ruolo: 'Utente', stato }));
  const res = await login(payload());
  expect(res.status).toBe(403);
  expect(res.body.message).toEqual(expect.any(String));
  expect(res.body.token).toBeUndefined();
});


test.each(['email', 'telefono'])('AC-US01-06: %s duplicato', async (campo) => {
  await User.create(payload());
  const altro = payload({
    codiceFiscale: 'VRDLGI50A01L378Y',
    email: 'luigi.verdi@example.com',
    telefono: '+393337654321',
    [campo]: payload()[campo],
  });
  const res = await login(altro);
  expect(res.status).toBe(409);
  expect(res.body.field).toBe(campo);
  expect(await User.countDocuments()).toBe(1);
});