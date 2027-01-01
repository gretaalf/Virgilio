const request = require('supertest');
const mongoose = require('mongoose');
require('dotenv').config();
const jwt = require('jsonwebtoken');
const app = require('../../../src/app');
const User = require('../../../src/models/user.model');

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
  const mongoUri = process.env.DB_URL || process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017/virgilio_test';
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(mongoUri, { directConnection: true, serverSelectionTimeoutMS: 2000 });
  }
  await User.init();
}, 10000);

beforeEach(async () => {
  if (mongoose.connection.readyState !== 0) {
    await User.deleteMany({});
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});

test('TC-01: Happy Path Login Utente (verifica AC-US01-01)', async () => {
  await User.create(payload({ ruolo: 'Utente', stato: 'Attivo' }));
  const res = await login(payload());
  expect(res.status).toBe(200);
  expect(res.body.token).toMatch(JWT);
  expect(res.body.user.ruolo).toBe('Utente');
  expect(await User.countDocuments()).toBe(1);
});

test('TC-02: Happy Path Registrazione (verifica AC-US01-02)', async () => {
  const res = await login(payload());
  expect(res.status).toBe(201);
  expect(res.body.token).toMatch(JWT);
  const salvato = await User.findOne({ codiceFiscale: payload().codiceFiscale });
  expect(salvato).toMatchObject({ ruolo: 'Utente', stato: 'Attivo' });
});

test.each([
  ['età 60', { dataNascita: natoDa(60) }],
  ['65 anni domani', { dataNascita: natoDa(65, 1) }],
])('TC-03: Requisito Età Non Rispettato (verifica AC-US01-03) - %s', async (_, extra) => {
  const res = await login(payload(extra));
  expect(res.status).toBe(403);
  expect(res.body.message).toEqual(expect.any(String));
  expect(res.body.token).toBeUndefined();
  expect(await User.countDocuments()).toBe(0);
});

test('TC-04: Rifiuto Residenza Non Valida (verifica AC-US01-03)', async () => {
  const res = await login(payload({ comuneResidenza: 'Rovereto' }));
  expect(res.status).toBe(403);
  expect(res.body.message).toEqual(expect.any(String));
  expect(res.body.token).toBeUndefined();
  expect(await User.countDocuments()).toBe(0);
});

test('TC-05: Happy Path Login Addetto (verifica AC-US01-04)', async () => {
  const addetto = payload({ dataNascita: natoDa(40), comuneResidenza: 'Rovereto' });
  await User.create({ ...addetto, ruolo: 'Addetto', stato: 'Attivo' });
  const res = await login(addetto);
  expect(res.status).toBe(200);
  expect(res.body.token).toMatch(JWT);
  expect(res.body.user.ruolo).toBe('Addetto');
});

test('TC-06: Account Sospeso (verifica AC-US01-05)', async () => {
  await User.create(payload({ ruolo: 'Utente', stato: 'Sospeso' }));
  const res = await login(payload());
  expect(res.status).toBe(403);
  expect(res.body.message).toEqual(expect.any(String));
  expect(res.body.token).toBeUndefined();
});

test('TC-07: Account Disattivato (verifica AC-US01-05)', async () => {
  await User.create(payload({ ruolo: 'Utente', stato: 'Disattivato' }));
  const res = await login(payload());
  expect(res.status).toBe(403);
  expect(res.body.message).toEqual(expect.any(String));
  expect(res.body.token).toBeUndefined();
});

test.each(['email', 'telefono'])('TC-08: Conflitto Unicità (verifica AC-US01-06) - %s duplicato', async (campo) => {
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
