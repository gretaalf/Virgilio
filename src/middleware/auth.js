const jwt = require('jsonwebtoken');

function tokenChecker(req, res, next) {
  const header = req.headers.authorization;
  const match = typeof header === 'string' ? header.match(/^Bearer\s+(.+)$/i) : null;

  if (!match || !process.env.SUPER_SECRET) {
    return res.status(401).json({ error: 'Token JWT mancante o non valido' });
  }

  try {
    req.loggedUser = jwt.verify(match[1].trim(), process.env.SUPER_SECRET);
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Token JWT mancante o non valido' });
  }
}

function requireRole(ruoloRichiesto) {
  return (req, res, next) => {
    const utente = req.loggedUser || {};
    // Confronto case-insensitive: US-01 firma 'Utente', guard usa 'utente'.
    const corrente = String(utente.ruolo ?? utente.role ?? '').toLowerCase();
    if (corrente !== String(ruoloRichiesto).toLowerCase()) {
      return res.status(403).json({ error: 'Ruolo non autorizzato' });
    }
    return next();
  };
}

module.exports = { tokenChecker, verifyJwt: tokenChecker, requireRole };
