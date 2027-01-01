const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const express = require('express');
require('dotenv').config();

const appModule = require('../../../src/app');
const app = typeof appModule === 'function' ? appModule : express().use(express.json());
const UserPreferences = require('../../../src/models/UserPreferences');

const ENDPOINT = '/api/v1/users/me/preferences';

const DEFAULT_PREFERENCES = {
  promemoria: {
    attivo: true,
    categorie: { pasti: true, segnalazioni: true },
    anticipoMinuti: 30,
    numeroPromemoria: 1,
  },
  reportGiornaliero: {
    attivo: true,
    campi: { calendario: true, bacheca: true, sondaggi: true, menuPasti: true },
  },
};

const NUOVE_PREFERENZE = {
  promemoria: {
    attivo: false,
    categorie: { pasti: false, segnalazioni: true },
    anticipoMinuti: 45,
    numeroPromemoria: 3,
  },
  reportGiornaliero: {
    attivo: false,
    campi: { calendario: true, bacheca: false, sondaggi: false, menuPasti: true },
  },
};

const idUtentiSabbia = [];

function generaToken(userId, ruolo, secret = process.env.SUPER_SECRET) {
  return jwt.sign(
    { userId: userId.toString(), ruolo, role: ruolo },
    secret,
    { expiresIn: '1h' }
  );
}

async function creaUtente(ruolo = 'utente') {
  const userId = new mongoose.Types.ObjectId();
  await mongoose.connection.collection('Users').insertOne({ _id: userId, ruolo });
  idUtentiSabbia.push(userId);
  return userId;
}

async function pulisciSabbia() {
  const ids = idUtentiSabbia.splice(0);
  if (ids.length === 0) return;
  await UserPreferences.deleteMany({ userId: { $in: ids } });
  await mongoose.connection.collection('Users').deleteMany({ _id: { $in: ids } });
}

beforeAll(async () => {
  if (!process.env.DB_URL || !process.env.SUPER_SECRET) {
    throw new Error('DB_URL e SUPER_SECRET sono obbligatorie per i test US-03');
  }
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.DB_URL);
  }
});

afterEach(async () => {
  await pulisciSabbia();
});

afterAll(async () => {
  await pulisciSabbia();
  await mongoose.disconnect();
});

describe('US-03 - Preferenze su promemoria e report giornaliero', () => {
  test('TC-01 (AC-US03-01, AC-US03-02): GET con token utente valido restituisce 200 con struttura completa e valori di default', async () => {
    const userId = await creaUtente();
    const token = generaToken(userId, 'utente');

    const res = await request(app)
      .get(ENDPOINT)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(expect.objectContaining(DEFAULT_PREFERENCES));
  });

  test('TC-02 (AC-US03-03): PUT con payload valido restituisce 200 e persiste le preferenze su MongoDB', async () => {
    const userId = await creaUtente();
    const iniziali = await UserPreferences.create({ userId, ...DEFAULT_PREFERENCES });
    const token = generaToken(userId, 'utente');

    const res = await request(app)
      .put(ENDPOINT)
      .set('Authorization', `Bearer ${token}`)
      .send(NUOVE_PREFERENZE);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(expect.objectContaining(NUOVE_PREFERENZE));

    const salvate = await UserPreferences.findOne({ userId });
    expect(salvate).not.toBeNull();
    expect(salvate._id).toEqual(iniziali._id);
    expect(salvate.toObject()).toEqual(expect.objectContaining(NUOVE_PREFERENZE));
  });

  describe('TC-03 (Validazione): payload non valido', () => {
    test.each([
      ['anticipoMinuti: -5', { anticipoMinuti: -5 }],
      ['numeroPromemoria: 0', { numeroPromemoria: 0 }],
    ])('TC-03 (Validazione): PUT con %s restituisce 400 e lascia il DB invariato', async (_caso, campoInvalido) => {
      const userId = await creaUtente();
      const preferenzeIniziali = {
        ...DEFAULT_PREFERENCES,
        promemoria: { ...DEFAULT_PREFERENCES.promemoria, anticipoMinuti: 15, numeroPromemoria: 2 },
      };
      await UserPreferences.create({ userId, ...preferenzeIniziali });
      const token = generaToken(userId, 'utente');

      const res = await request(app)
        .put(ENDPOINT)
        .set('Authorization', `Bearer ${token}`)
        .send({
          promemoria: { ...preferenzeIniziali.promemoria, ...campoInvalido },
          reportGiornaliero: preferenzeIniziali.reportGiornaliero,
        });

      expect(res.status).toBe(400);
      const messaggio = res.body.error || res.body.message || res.body.errore;
      expect(typeof messaggio).toBe('string');
      expect(messaggio.length).toBeGreaterThan(0);

      const dopo = await UserPreferences.findOne({ userId });
      expect(dopo).not.toBeNull();
      expect(dopo.toObject()).toEqual(expect.objectContaining(preferenzeIniziali));
    });
  });

  test('TC-04 (AC-US03-05): GET e PUT senza token JWT valido restituiscono 401 Unauthorized', async () => {
    const userId = await creaUtente();

    const getRes = await request(app).get(ENDPOINT);
    expect(getRes.status).toBe(401);

    const putRes = await request(app).put(ENDPOINT).send(NUOVE_PREFERENZE);
    expect(putRes.status).toBe(401);

    const tokenInvalido = generaToken(userId, 'utente', 'segreto-errato');
    const getInvalido = await request(app)
      .get(ENDPOINT)
      .set('Authorization', `Bearer ${tokenInvalido}`);
    expect(getInvalido.status).toBe(401);

    expect(await UserPreferences.findOne({ userId })).toBeNull();
  });

  test('TC-05 (AC-US03-05): GET e PUT con ruolo diverso da utente (addetto) restituiscono 403 Forbidden', async () => {
    const userId = await creaUtente('addetto');
    const token = generaToken(userId, 'addetto');

    const getRes = await request(app)
      .get(ENDPOINT)
      .set('Authorization', `Bearer ${token}`);
    expect(getRes.status).toBe(403);

    const putRes = await request(app)
      .put(ENDPOINT)
      .set('Authorization', `Bearer ${token}`)
      .send(NUOVE_PREFERENZE);
    expect(putRes.status).toBe(403);

    expect(await UserPreferences.findOne({ userId })).toBeNull();
  });
});
