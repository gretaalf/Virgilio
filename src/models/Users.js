const mongoose = require('mongoose');

const usersSchema = new mongoose.Schema({
  nome:          { type: String, required: true },
  cognome:       { type: String, required: true },
  // Formato CF: 16 caratteri alfanumerici (vincolo di formato, tab. spec 3.3)
  codiceFiscale: { type: String, required: true, unique: true, match: /^[A-Za-z0-9]{16}$/ },
  residenza:     { type: String, required: true },
  email:         { type: String, required: true, unique: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  // Telefono italiano: mobile 3XX XXXXXXX o fisso 0XX XXXXXXX, prefisso +39 opzionale
  // NB: sparse allineato a user.model.js (US-01) per evitare conflitto di
  // opzioni sull'indice telefono_1 (qui il campo e' comunque required).
  telefono:      { type: String, required: true, unique: true, sparse: true, match: /^(\+39[\s.-]?)?(3[0-9]{2}[\s.-]?[0-9]{3}[\s.-]?[0-9]{3,4}|0[0-9]{1,3}[\s.-]?[0-9]{3}[\s.-]?[0-9]{4})$/ },
  ruolo:         { type: String, enum: ['utente', 'addetto', 'amministratore'], default: 'utente' },
});

// Il nome logico 'User' e' gia' registrato da US-01 (src/models/user.model.js):
// questo modello usa un nome proprio sulla stessa collezione 'users'.
module.exports = mongoose.models.Users || mongoose.model('Users', usersSchema, 'users');
