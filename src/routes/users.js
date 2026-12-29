const express = require('express');
const { tokenChecker, requireRole } = require('../middleware/auth');
const { getPreferences, updatePreferences } = require('../controllers/preferencesController');

const router = express.Router();

router.get('/me/preferences', tokenChecker, requireRole('utente'), getPreferences);
router.put('/me/preferences', tokenChecker, requireRole('utente'), updatePreferences);

module.exports = router;
