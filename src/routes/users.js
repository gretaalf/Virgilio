/**
 * Route US-02 + US-03 — /api/v1/users
 * Solo mount: middleware + controller. Nessuna logica qui.
 * - US-02 (/me/profile): tokenChecker da ../middleware/jwtAuth
 * - US-03 (/me/preferences): tokenChecker + requireRole da ../middleware/auth
 */
const express = require('express');

const { tokenChecker } = require('../middleware/jwtAuth');
const profileController = require('../controllers/profileController');

const { tokenChecker: tokenCheckerAuth, requireRole } = require('../middleware/auth');
const { getPreferences, updatePreferences } = require('../controllers/preferencesController');

const router = express.Router();

// US-02 — profilo
router.get('/me/profile', tokenChecker(['utente']), profileController.getProfile);
router.put('/me/profile', tokenChecker(['utente']), profileController.updateProfile);

// US-03 — preferenze
router.get('/me/preferences', tokenCheckerAuth, requireRole('utente'), getPreferences);
router.put('/me/preferences', tokenCheckerAuth, requireRole('utente'), updatePreferences);

module.exports = router;
