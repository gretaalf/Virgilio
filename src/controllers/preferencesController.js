const preferencesService = require('../services/preferencesService');

function getUserId(req) {
  return req.loggedUser && req.loggedUser.userId;
}

async function getPreferences(req, res) {
  const userId = getUserId(req);
  if (!userId) {
    return res.status(401).json({ error: 'Token JWT non valido' });
  }

  try {
    const preferenze = await preferencesService.getByUserId(userId);
    return res.status(200).json(preferenze);
  } catch (err) {
    if (err.status === 400) {
      return res.status(400).json({ error: err.message });
    }
    return res.status(500).json({ error: 'Errore interno del server' });
  }
}

async function updatePreferences(req, res) {
  const userId = getUserId(req);
  if (!userId) {
    return res.status(401).json({ error: 'Token JWT non valido' });
  }

  try {
    const preferenze = await preferencesService.updateByUserId(userId, req.body || {});
    return res.status(200).json(preferenze);
  } catch (err) {
    if (err.status === 400) {
      return res.status(400).json({ error: err.message });
    }
    return res.status(500).json({ error: 'Errore interno del server' });
  }
}

module.exports = { getPreferences, updatePreferences };
