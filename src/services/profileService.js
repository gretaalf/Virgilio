/**
 * ProfileService — US-02 (Consultazione e modifica del profilo utente)
 *
 * Logica di business del profilo: lettura del profilo completo e
 * aggiornamento dei soli recapiti modificabili (email, telefono).
 *
 * Vincoli (spec §5):
 * - anagrafica statale (nome, cognome, codiceFiscale, residenza) read-only;
 * - univocita' di email e telefono (RF2.1);
 * - userId sempre dal JWT, mai dal body (gestito dal controller).
 *
 * Errori tipificati (sottoclassi di Error) mappati dal controller:
 * - ValidationError  -> 400 (campi non consentiti o formati non validi)
 * - ConflictError    -> 409 (email/telefono gia' in uso)
 * - NotFoundError    -> 404 (utente inesistente)
 */
const User = require('../models/Users');

const CODICE_INVALID_FIELDS = 'INVALID_FIELDS';
const CODICE_CONFLICT = 'CONFLICT';

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
    this.code = CODICE_INVALID_FIELDS;
  }
}

class ConflictError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConflictError';
    this.code = CODICE_CONFLICT;
  }
}

class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotFoundError';
  }
}

// Regole di formato allineate allo schema Mongoose di User (spec §3.3).
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TELEFONO_REGEX =
  /^(\+39[\s.-]?)?(3[0-9]{2}[\s.-]?[0-9]{3}[\s.-]?[0-9]{3,4}|0[0-9]{1,3}[\s.-]?[0-9]{3}[\s.-]?[0-9]{4})$/;

// Whitelist stretta del PUT (OAS additionalProperties: false): sono ammessi
// SOLO email e telefono. Ogni altra chiave (nome, cognome, codiceFiscale,
// residenza, extra) provoca il rifiuto dell'intera richiesta (TC-03).
const CAMPI_CONSENTITI = ['email', 'telefono'];
const CAMPI_READ_ONLY = ['nome', 'cognome', 'codiceFiscale', 'residenza'];

function mappaProfilo(utente) {
  return {
    anagraficaStatale: {
      nome: utente.nome,
      cognome: utente.cognome,
      codiceFiscale: utente.codiceFiscale,
      // Fallback di sola lettura: i documenti creati dal modello us-01
      // (user.model.js) salvano 'comuneResidenza', non 'residenza'.
      // I due schemi restano separati (unificazione rimandata al team).
      residenza: utente.residenza ?? utente.comuneResidenza,
    },
    recapiti: {
      email: utente.email,
      telefono: utente.telefono,
    },
  };
}

async function trovaUtente(userId) {
  let utente;
  try {
    utente = await User.findById(userId).lean();
  } catch (err) {
    if (err && err.name === 'CastError') {
      throw new NotFoundError('Utente non trovato');
    }
    throw err;
  }
  if (!utente) {
    throw new NotFoundError('Utente non trovato');
  }
  return utente;
}

/**
 * Restituisce il profilo dell'utente nel formato OAS3 UserProfileResponse:
 * { anagraficaStatale: {nome, cognome, codiceFiscale, residenza},
 *   recapiti: {email, telefono} }
 */
async function findProfileByUserId(userId) {
  const utente = await trovaUtente(userId);
  return mappaProfilo(utente);
}

/**
 * Applica la whitelist stretta: solo chiavi email/telefono, gia' validate
 * nel formato prima di ogni accesso al database.
 */
function validaPayloadAggiornamento(payload) {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ValidationError('Corpo della richiesta non valido');
  }

  const chiavi = Object.keys(payload);
  const nonConsentite = chiavi.filter((chiave) => !CAMPI_CONSENTITI.includes(chiave));
  if (nonConsentite.length > 0) {
    const diStatali = nonConsentite.filter((chiave) => CAMPI_READ_ONLY.includes(chiave));
    const motivazione =
      diStatali.length > 0
        ? `I dati anagrafici di origine statale (${diStatali.join(', ')}) non sono modificabili`
        : `Campi non consentiti: ${nonConsentite.join(', ')}`;
    throw new ValidationError(`${motivazione}: sono ammessi solo email e telefono`);
  }

  if (payload.email !== undefined) {
    if (typeof payload.email !== 'string' || !EMAIL_REGEX.test(payload.email)) {
      throw new ValidationError('Formato dell indirizzo email non valido');
    }
  }
  if (payload.telefono !== undefined) {
    if (typeof payload.telefono !== 'string' || !TELEFONO_REGEX.test(payload.telefono)) {
      throw new ValidationError('Formato del numero di telefono non valido');
    }
  }
}

/**
 * Aggiorna i recapiti (email e/o telefono) dell'utente.
 * Tutto-o-niente: la richiesta viene Validata integralmente PRIMA di
 * toccare il DB e la scrittura e' un singolo findOneAndUpdate atomico,
 * quindi un rifiuto non lascia modifiche parzialmente applicate (TC-03).
 * Conflitti di univocita': pre-check esplicito + intercettazione
 * dell'errore Mongo 11000 => ConflictError (TC-04).
 */
async function updateContactInfo(userId, payload) {
  // 1. Whitelist e formati: nessun accesso al DB prima di qui.
  validaPayloadAggiornamento(payload);

  // 2. L'utente deve esistere (userId proviene solo dal token).
  await trovaUtente(userId);

  // 3. Pre-check di unicita' contro gli ALTRI utenti.
  for (const campo of CAMPI_CONSENTITI) {
    if (payload[campo] === undefined) continue;
    const occupante = await User.findOne({ [campo]: payload[campo], _id: { $ne: userId } })
      .select('_id')
      .lean();
    if (occupante) {
      throw new ConflictError(
        campo === 'email'
          ? 'Indirizzo email gia associato a un altro utente'
          : 'Numero di telefono gia associato a un altro utente'
      );
    }
  }

  // 4. Scrittura atomica (un solo documento).
  const aggiornamenti = {};
  for (const campo of CAMPI_CONSENTITI) {
    if (payload[campo] !== undefined) aggiornamenti[campo] = payload[campo];
  }

  let utenteAggiornato;
  try {
    utenteAggiornato = await User.findOneAndUpdate(
      { _id: userId },
      { $set: aggiornamenti },
      { returnDocument: 'after', runValidators: true }
    ).lean();
  } catch (err) {
    // Vincolo di unicita' corso fra il pre-check e la scrittura.
    if (err && (err.code === 11000 || (err.writeErrors && err.writeErrors[0] && err.writeErrors[0].code === 11000))) {
      throw new ConflictError('Email o telefono gia associato a un altro utente');
    }
    if (err && err.name === 'ValidationError') {
      throw new ValidationError('Dati non validi');
    }
    throw err;
  }

  if (!utenteAggiornato) {
    throw new NotFoundError('Utente non trovato');
  }
  return mappaProfilo(utenteAggiornato);
}

module.exports = {
  findProfileByUserId,
  updateContactInfo,
  ValidationError,
  ConflictError,
  NotFoundError,
  CODICE_INVALID_FIELDS,
  CODICE_CONFLICT,
};
