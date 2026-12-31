const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    codiceFiscale: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    nome: {
      type: String,
      required: true,
      trim: true,
    },
    cognome: {
      type: String,
      required: true,
      trim: true,
    },
    dataNascita: {
      type: Date,
      required: true,
    },
    comuneResidenza: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    telefono: {
      type: String,
      required: false,
      unique: true,
      sparse: true,
      trim: true,
    },
    ruolo: {
      type: String,
      required: true,
      enum: ['Utente', 'Addetto'],
      default: 'Utente',
    },
    stato: {
      type: String,
      required: true,
      enum: ['Attivo', 'Sospeso', 'Disattivato'],
      default: 'Attivo',
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.models.User || mongoose.model('User', userSchema);

module.exports = User;
