/**
 * Test di accettazione US-02 — Consultazione e modifica del profilo utente
 * Epica: profilo-impostazioni · Issue: #2
 * Fase TDD: RED — devono FALLIRE tutti prima di implementare service/controller/route.
 */
const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const express = require('express');
require('dotenv').config();

const appModule = require('../../../src/app');
const app = typeof appModule === 'function' ? appModule : express().use(express.json());
const User = require('../../../src/models/Users');

// Il primo connect di mongoose nel worker Jest puo' essere piu' lento del default di 5s
jest.setTimeout(30000);

const ENDPOINT = '/api/v1/users/me/profile';

const ANAGRAFICA = {
  nome: 'Mario',
  cognome: 'Rossi',
  codiceFiscale: 'RSSMRA50A01L378X',
  residenza: 'Trento',
};

const NUOVI_RECAPITI = {
  email: 'nuovo@example.com',
  telefono: '3479998887',
};

const idUtentiSabbia = [];
let contatoreUtenti = 0;

// NOTA: il payload del token deve coincidere con quello generato da verifyJwt di US-01 (coordinarsi col team)
function generaToken(userId, ruolo = 'utente', secret = process.env.SUPER_SECRET) {
  return jwt.sign(
    { userId: userId.toString(), ruolo, role: ruolo },
    secret,
    { expiresIn: '1h' }
  );
}

// Crea un utente con recapiti univoci (email/telefono/codice fiscale) per non collidere
// coi vincoli di univocita' del modello User.
async function creaUtente(overrides = {}) {
  contatoreUtenti += 1;
  const utente = await User.create({
    ...ANAGRAFICA,
    codiceFiscale: `${ANAGRAFICA.codiceFiscale.slice(0, 15)}${String.fromCharCode(65 + (contatoreUtenti % 26))}`,
    email: `mario.rossi.${contatoreUtenti}@example.com`,
    telefono: String(3330000000 + contatoreUtenti),
    ruolo: 'utente',
    ...overrides,
  });
  idUtentiSabbia.push(utente._id);
  return utente;
}

async function pulisciSabbia() {
  const ids = idUtentiSabbia.splice(0);
  if (ids.length === 0) return;
  await User.deleteMany({ _id: { $in: ids } });
}

beforeAll(async () => {
  if (!process.env.DB_URL || !process.env.SUPER_SECRET) {
    throw new Error('DB_URL e SUPER_SECRET sono obbligatorie per i test US-02');
  }
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.DB_URL, {
      // Jest's CJS sandbox breaks mongodb 7's dynamic import('os') used for handshake metadata
      runtimeAdapters: { os: require('os') },
    });
  }
  await User.init();
});

afterEach(async () => {
  await pulisciSabbia();
});

afterAll(async () => {
  await pulisciSabbia();
  await mongoose.disconnect();
});

function anagraficaDi(utente) {
  return {
    nome: utente.nome,
    cognome: utente.cognome,
    codiceFiscale: utente.codiceFiscale,
    residenza: utente.residenza,
  };
}

describe('US-02 - Consultazione e modifica del profilo utente', () => {
  test('TC-01 (AC-US02-01): GET con token utente valido restituisce 200 con anagrafica read-only e recapiti', async () => {
    const utente = await creaUtente();
    const token = generaToken(utente._id, 'utente');

    const res = await request(app)
      .get(ENDPOINT)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.anagraficaStatale).toEqual(expect.objectContaining(anagraficaDi(utente)));
    expect(res.body.recapiti).toEqual(expect.objectContaining({ email: utente.email, telefono: utente.telefono }));
  });

  test('TC-02 (AC-US02-01): PUT con recapiti validi e univoci restituisce 200 e persiste le modifiche su MongoDB', async () => {
    const utente = await creaUtente();
    const token = generaToken(utente._id, 'utente');

    const res = await request(app)
      .put(ENDPOINT)
      .set('Authorization', `Bearer ${token}`)
      .send(NUOVI_RECAPITI);

    expect(res.status).toBe(200);
    expect(res.body.recapiti).toEqual(expect.objectContaining(NUOVI_RECAPITI));

    const salvato = await User.findById(utente._id);
    expect(salvato).not.toBeNull();
    expect(salvato.email).toBe(NUOVI_RECAPITI.email);
    expect(salvato.telefono).toBe(NUOVI_RECAPITI.telefono);
  });

  describe('TC-03 (AC-US02-02): tentativo di modificare i campi anagrafici statali', () => {
    test.each([
      ['nome', { nome: 'Giovanni' }],
      ['codiceFiscale', { codiceFiscale: 'VRDMMR80A01H612Z' }],
    ])('TC-03 (AC-US02-02): PUT con modifica di %s restituisce 400 (contratto OAS3) e anagrafica invariata', async (_campo, campoStatale) => {
      const utente = await creaUtente();
      const anagraficaIniziale = anagraficaDi(utente);
      const token = generaToken(utente._id, 'utente');

      const res = await request(app)
        .put(ENDPOINT)
        .set('Authorization', `Bearer ${token}`)
        .send({ ...campoStatale, residenza: 'Roma', telefono: '3470000001' });

      expect(res.status).toBe(400);
      const messaggio = res.body.error || res.body.message || res.body.errore;
      expect(typeof messaggio).toBe('string');
      expect(messaggio.length).toBeGreaterThan(0);

      const salvato = await User.findById(utente._id);
      expect(salvato).not.toBeNull();
      expect(anagraficaDi(salvato)).toEqual(anagraficaIniziale);
      expect(salvato.telefono).toBe(utente.telefono);
    });
  });

  describe('TC-04 (RF2.1): violazione vincolo di unicita', () => {
    test.each([
      ['email già in uso ad altro utente', 'email', { email: 'occupato@example.com' }],
      ['telefono già in uso ad altro utente', 'telefono', { telefono: '3390000000' }],
    ])('TC-04 (RF2.1): PUT con %s restituisce 409 con messaggio e profilo invariato', async (_caso, _campo, payload) => {
      const occupante = await creaUtente({
        email: 'occupato@example.com',
        telefono: '3390000000',
        codiceFiscale: 'VRDMMR80A01H612Z',
      });
      const utente = await creaUtente();
      const token = generaToken(utente._id, 'utente');

      const res = await request(app)
        .put(ENDPOINT)
        .set('Authorization', `Bearer ${token}`)
        .send(payload);

      expect(res.status).toBe(409);
      const messaggio = res.body.error || res.body.message || res.body.errore;
      expect(typeof messaggio).toBe('string');
      expect(messaggio.length).toBeGreaterThan(0);

      const salvato = await User.findById(utente._id);
      expect(salvato).not.toBeNull();
      expect(salvato.email).toBe(utente.email);
      expect(salvato.telefono).toBe(utente.telefono);
      // L'utente occupante non deve essere stato toccato
      const salvatoOccupante = await User.findById(occupante._id);
      expect(salvatoOccupante.email).toBe('occupato@example.com');
      expect(salvatoOccupante.telefono).toBe('3390000000');
    });
  });

  describe('TC-05 (Validazione): formati non validi', () => {
    test.each([
      ['email malformata', { email: 'non-sono-una-email' }],
      ['telefono non valido', { telefono: 'abc-123' }],
    ])('TC-05 (Validazione): PUT con %s restituisce 400 con messaggio e DB invariato', async (_caso, payload) => {
      const utente = await creaUtente();
      const token = generaToken(utente._id, 'utente');

      const res = await request(app)
        .put(ENDPOINT)
        .set('Authorization', `Bearer ${token}`)
        .send(payload);

      expect(res.status).toBe(400);
      const messaggio = res.body.error || res.body.message || res.body.errore;
      expect(typeof messaggio).toBe('string');
      expect(messaggio.length).toBeGreaterThan(0);

      const salvato = await User.findById(utente._id);
      expect(salvato).not.toBeNull();
      expect(salvato.email).toBe(utente.email);
      expect(salvato.telefono).toBe(utente.telefono);
    });
  });

  test('TC-06 (Sicurezza): GET e PUT senza token JWT valido restituiscono 401 e nessuna modifica', async () => {
    const utente = await creaUtente();

    const getSenzaToken = await request(app).get(ENDPOINT);
    expect(getSenzaToken.status).toBe(401);

    const putSenzaToken = await request(app)
      .put(ENDPOINT)
      .send({ telefono: '3470000009' });
    expect(putSenzaToken.status).toBe(401);

    const tokenInvalido = generaToken(utente._id, 'utente', 'segreto-errato');
    const getInvalido = await request(app)
      .get(ENDPOINT)
      .set('Authorization', `Bearer ${tokenInvalido}`);
    expect(getInvalido.status).toBe(401);

    const salvato = await User.findById(utente._id);
    expect(salvato).not.toBeNull();
    expect(salvato.telefono).toBe(utente.telefono);
    expect(salvato.email).toBe(utente.email);
  });

  test('TC-07 (Sicurezza): GET e PUT con ruolo diverso da utente (addetto) restituiscono 403', async () => {
    const utente = await creaUtente({ ruolo: 'addetto' });
    const token = generaToken(utente._id, 'addetto');

    const getRes = await request(app)
      .get(ENDPOINT)
      .set('Authorization', `Bearer ${token}`);
    expect(getRes.status).toBe(403);

    const putRes = await request(app)
      .put(ENDPOINT)
      .set('Authorization', `Bearer ${token}`)
      .send({ telefono: '3470000009' });
    expect(putRes.status).toBe(403);

    const salvato = await User.findById(utente._id);
    expect(salvato).not.toBeNull();
    expect(salvato.telefono).toBe(utente.telefono);
  });
});
