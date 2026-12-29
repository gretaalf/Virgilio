const UserPreferences = require('../models/UserPreferences');

const BOOLEAN_FIELDS = [
  'promemoria.attivo',
  'promemoria.categorie.pasti',
  'promemoria.categorie.segnalazioni',
  'reportGiornaliero.attivo',
  'reportGiornaliero.campi.calendario',
  'reportGiornaliero.campi.bacheca',
  'reportGiornaliero.campi.sondaggi',
  'reportGiornaliero.campi.menuPasti',
];

const NUMERIC_FIELDS = [
  'promemoria.anticipoMinuti',
  'promemoria.numeroPromemoria',
];

const ALLOWED_FIELDS = [...BOOLEAN_FIELDS, ...NUMERIC_FIELDS];

function erroreValidazione(messaggio) {
  const err = new Error(messaggio);
  err.status = 400;
  return err;
}

function leggiCampo(oggetto, percorso) {
  return percorso.split('.').reduce((valore, chiave) => {
    if (valore === null || valore === undefined) return undefined;
    return valore[chiave];
  }, oggetto);
}

function validaDati(dati) {
  const anticipoMinuti = leggiCampo(dati, 'promemoria.anticipoMinuti');
  if (anticipoMinuti !== undefined && (!Number.isInteger(anticipoMinuti) || anticipoMinuti < 0)) {
    throw erroreValidazione('anticipoMinuti deve essere un intero maggiore o uguale a 0');
  }

  const numeroPromemoria = leggiCampo(dati, 'promemoria.numeroPromemoria');
  if (numeroPromemoria !== undefined && (!Number.isInteger(numeroPromemoria) || numeroPromemoria < 1)) {
    throw erroreValidazione('numeroPromemoria deve essere un intero maggiore o uguale a 1');
  }

  for (const campo of BOOLEAN_FIELDS) {
    const valore = leggiCampo(dati, campo);
    if (valore !== undefined && typeof valore !== 'boolean') {
      throw erroreValidazione(`${campo} deve essere un booleano`);
    }
  }
}

function costruisciSet(dati) {
  const set = {};
  for (const campo of ALLOWED_FIELDS) {
    const valore = leggiCampo(dati, campo);
    if (valore !== undefined) {
      set[campo] = valore;
    }
  }
  return set;
}

async function getByUserId(userId) {
  return UserPreferences.findOneAndUpdate(
    { userId },
    { $setOnInsert: { userId } },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );
}

async function updateByUserId(userId, dati) {
  validaDati(dati || {});
  const set = costruisciSet(dati || {});

  const aggiornamento = Object.keys(set).length > 0
    ? { $set: set, $setOnInsert: { userId } }
    : { $setOnInsert: { userId } };

  try {
    return await UserPreferences.findOneAndUpdate(
      { userId },
      aggiornamento,
      { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true }
    );
  } catch (err) {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      throw erroreValidazione(err.message);
    }
    throw err;
  }
}

module.exports = { getByUserId, updateByUserId };
