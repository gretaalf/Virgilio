/**
 * ProfileController — US-02 (Consultazione e modifica del profilo utente)
 *
 * Il userId viene letto ESCLUSIVAMENTE da req.loggedUser.userId, cioe' dal
 * payload del JWT verificato dal middleware di autenticazione (mai dal body),
 * come richiesto dalle invarianti di sicurezza di spec §5.
 *
 * Mappatura errori -> HTTP (contratto OAS3 di spec §4.2):
 * - successo            -> 200 con UserProfileResponse
 * - ValidationError     -> 400 { error: <stringa non vuota> }
 * - ConflictError       -> 409 { error: <stringa non vuota> }
 * - NotFoundError       -> 404 { error: <stringa non vuota> }
 * - altro               -> 500 { error: <stringa non vuota> }
 * (401/403 sono di competenza del middleware JWT, non del controller.)
 */
const profileService = require('../services/profileService');

const { ValidationError, ConflictError, NotFoundError } = profileService;

function userIdDaToken(req) {
  const loggedUser = req.loggedUser;
  if (!loggedUser || typeof loggedUser.userId !== 'string' || loggedUser.userId.length === 0) {
    return null;
  }
  return loggedUser.userId;
}

function gestisciErrore(res, err) {
  if (err instanceof ValidationError) {
    return res.status(400).json({ error: err.message || 'Dati di input non validi' });
  }
  if (err instanceof ConflictError) {
    return res.status(409).json({ error: err.message || 'Email o telefono gia in uso' });
  }
  if (err instanceof NotFoundError) {
    return res.status(404).json({ error: err.message || 'Utente non trovato' });
  }
  // Errore inatteso: messaggio generico, senza dettagli interni.
  return res.status(500).json({ error: 'Errore interno del server' });
}

/** GET /api/v1/users/me/profile */
async function getProfile(req, res) {
  const userId = userIdDaToken(req);
  if (!userId) {
    return res.status(401).json({ error: 'Identita dell utente non disponibile nel token' });
  }
  try {
    const profilo = await profileService.findProfileByUserId(userId);
    return res.status(200).json(profilo);
  } catch (err) {
    return gestisciErrore(res, err);
  }
}

/** PUT /api/v1/users/me/profile */
async function updateProfile(req, res) {
  const userId = userIdDaToken(req);
  if (!userId) {
    return res.status(401).json({ error: 'Identita dell utente non disponibile nel token' });
  }
  try {
    const profilo = await profileService.updateContactInfo(userId, req.body);
    return res.status(200).json(profilo);
  } catch (err) {
    return gestisciErrore(res, err);
  }
}

module.exports = {
  getProfile,
  updateProfile,
};
