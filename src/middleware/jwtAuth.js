/**
 * jwtAuth — middleware di autenticazione/autorizzazione US-01/US-02
 *
 * tokenChecker(allowedRoles) restituisce un middleware che:
 * - 401 se il token manca, non e' in formato "Bearer <token>", e' malformato
 *   o la firma non verifica contro process.env.SUPER_SECRET;
 * - 403 se il token e' valido ma il ruolo (ruolo, fallback role) non e'
 *   nell'elenco allowedRoles;
 * - in caso di successo popola req.loggedUser = { userId, ruolo } e chiama
 *   next(). Il userId proviene ESCLUSIVAMENTE dal payload del token.
 *
 * Payload atteso (contratto US-01): { userId, ruolo, role }.
 */
const jwt = require('jsonwebtoken');

function estraiBearerToken(req) {
  const header = req.headers && req.headers.authorization;
  if (typeof header !== 'string') return null;
  const parti = header.trim().split(/\s+/);
  if (parti.length !== 2 || parti[0].toLowerCase() !== 'bearer' || parti[1].length === 0) {
    return null;
  }
  return parti[1];
}

function tokenChecker(allowedRoles) {
  const ruoliConsentiti = Array.isArray(allowedRoles) ? allowedRoles : [];

  return function controllaToken(req, res, next) {
    const token = estraiBearerToken(req);
    if (!token) {
      return res.status(401).json({ error: 'Token di autenticazione mancante o malformato' });
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.SUPER_SECRET);
    } catch (err) {
      return res.status(401).json({ error: 'Token di autenticazione non valido' });
    }

    if (!payload || typeof payload !== 'object') {
      return res.status(401).json({ error: 'Token di autenticazione non valido' });
    }

    if (typeof payload.userId !== 'string' || payload.userId.length === 0) {
      return res.status(401).json({ error: 'Identita non presente nel token' });
    }

    // Ruolo: campo "ruolo" con fallback su "role" (contratto US-01).
    const ruolo = typeof payload.ruolo === 'string' && payload.ruolo.length > 0
      ? payload.ruolo
      : (typeof payload.role === 'string' && payload.role.length > 0 ? payload.role : null);

    // Confronto case-insensitive: US-01 firma il ruolo maiuscolo ('Utente'),
    // gli enumeratore us-02/us-03 usano il minuscolo ('utente').
    const consentitiLower = ruoliConsentiti.map((r) => String(r).toLowerCase());
    if (ruolo === null || !consentitiLower.includes(String(ruolo).toLowerCase())) {
      return res.status(403).json({ error: 'Ruolo non autorizzato per questa risorsa' });
    }

    req.loggedUser = { userId: payload.userId, ruolo };
    return next();
  };
}

module.exports = { tokenChecker };
