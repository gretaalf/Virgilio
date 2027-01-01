const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

const calculateAge = (birthDate) => {
  const today = new Date();
  const bDate = new Date(birthDate);
  let age = today.getFullYear() - bDate.getFullYear();
  const m = today.getMonth() - bDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < bDate.getDate())) {
    age--;
  }
  return age;
};

const loginOrRegister = async (req, res) => {
  try {
    const { codiceFiscale, nome, cognome, dataNascita, comuneResidenza, email, telefono } = req.body;

    if (!codiceFiscale || !nome || !cognome || !dataNascita || !comuneResidenza || !email) {
      return res.status(400).json({ message: 'Campi obbligatori mancanti' });
    }

    let user = await User.findOne({ codiceFiscale });

    if (user) {
      if (user.stato !== 'Attivo') {
        return res.status(403).json({ message: 'Account non attivo (sospeso o disattivato)' });
      }

      const secret = process.env.SUPER_SECRET || 'fallback_secret';
      const token = jwt.sign(
        { userId: user._id, codiceFiscale: user.codiceFiscale, ruolo: user.ruolo },
        secret,
        { expiresIn: '1h' }
      );

      return res.status(200).json({
        token,
        user: {
          id: user._id,
          codiceFiscale: user.codiceFiscale,
          nome: user.nome,
          cognome: user.cognome,
          ruolo: user.ruolo,
          stato: user.stato,
        },
      });
    } else {
      const age = calculateAge(dataNascita);
      const isTrento = comuneResidenza.trim().toLowerCase() === 'trento';

      if (age < 65 || !isTrento) {
        return res.status(403).json({ message: 'Requisiti non soddisfatti per la registrazione' });
      }

      try {
        user = await User.create({
          codiceFiscale,
          nome,
          cognome,
          dataNascita,
          comuneResidenza,
          email,
          telefono: telefono || undefined,
          ruolo: 'Utente',
          stato: 'Attivo',
        });
      } catch (err) {
        if (err.code === 11000) {
          const duplicateField = Object.keys(err.keyPattern || err.keyValue || {})[0] || (err.message.includes('email') ? 'email' : 'telefono');
          return res.status(409).json({ field: duplicateField, message: 'Dato duplicato' });
        }
        throw err;
      }

      const secret = process.env.SUPER_SECRET || 'fallback_secret';
      const token = jwt.sign(
        { userId: user._id, codiceFiscale: user.codiceFiscale, ruolo: user.ruolo },
        secret,
        { expiresIn: '1h' }
      );

      return res.status(201).json({
        token,
        user: {
          id: user._id,
          codiceFiscale: user.codiceFiscale,
          nome: user.nome,
          cognome: user.cognome,
          ruolo: user.ruolo,
          stato: user.stato,
        },
      });
    }
  } catch (err) {
    if (err.code === 11000) {
      const duplicateField = Object.keys(err.keyPattern || err.keyValue || {})[0] || (err.message.includes('email') ? 'email' : 'telefono');
      return res.status(409).json({ field: duplicateField, message: 'Dato duplicato' });
    }
    return res.status(500).json({ message: err.message });
  }
};

module.exports = {
  loginOrRegister,
};
