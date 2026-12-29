const mongoose = require('mongoose');

const userPreferencesSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Users',
      required: true,
      unique: true,
    },
    promemoria: {
      attivo: {
        type: Boolean,
        required: true,
        default: true,
      },
      categorie: {
        pasti: {
          type: Boolean,
          required: true,
          default: true,
        },
        segnalazioni: {
          type: Boolean,
          required: true,
          default: true,
        },
      },
      anticipoMinuti: {
        type: Number,
        required: true,
        default: 30,
        min: [0, 'anticipoMinuti deve essere un intero maggiore o uguale a 0'],
        validate: {
          validator: Number.isInteger,
          message: 'anticipoMinuti deve essere un numero intero',
        },
      },
      numeroPromemoria: {
        type: Number,
        required: true,
        default: 1,
        min: [1, 'numeroPromemoria deve essere un intero maggiore o uguale a 1'],
        validate: {
          validator: Number.isInteger,
          message: 'numeroPromemoria deve essere un numero intero',
        },
      },
    },
    reportGiornaliero: {
      attivo: {
        type: Boolean,
        required: true,
        default: true,
      },
      campi: {
        calendario: {
          type: Boolean,
          required: true,
          default: true,
        },
        bacheca: {
          type: Boolean,
          required: true,
          default: true,
        },
        sondaggi: {
          type: Boolean,
          required: true,
          default: true,
        },
        menuPasti: {
          type: Boolean,
          required: true,
          default: true,
        },
      },
    },
  },
  {
    timestamps: true,
  }
);

const UserPreferences = mongoose.model('UserPreferences', userPreferencesSchema);

module.exports = UserPreferences;
