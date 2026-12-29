const mongoose = require('mongoose');

const usersSchema = new mongoose.Schema({
  nome:          { type: String, required: true },
  cognome:       { type: String, required: true },
  codiceFiscale: { type: String, required: true, unique: true },
  residenza:     { type: String, required: true },
  email:         { type: String, required: true, unique: true },
  telefono:      { type: String, required: true, unique: true },
  ruolo:         { type: String, enum: ['utente', 'addetto', 'amministratore'], default: 'utente' },
});

module.exports = mongoose.model('User', usersSchema);
