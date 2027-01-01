/**
 * Route US-02 — /api/v1/users/me/profile
 * Solo mount: middleware di autenticazione + controller. Nessuna logica qui.
 */
const express = require('express');

const { tokenChecker } = require('../middleware/jwtAuth');
const profileController = require('../controllers/profileController');

const router = express.Router();

router.get('/me/profile', tokenChecker(['utente']), profileController.getProfile);
router.put('/me/profile', tokenChecker(['utente']), profileController.updateProfile);

module.exports = router;
