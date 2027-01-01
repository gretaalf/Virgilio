// Bootstrap del server Virgilio (US-02: espone /api/v1/users/me/profile).
// src/app.js resta senza listen() perché viene importato da supertest nei test.
require('dotenv').config();

const mongoose = require('mongoose');
const app = require('./app');

const PORT = process.env.PORT || 3000;

async function main() {
  // Stessa connessione dei test (nessun dbName: il database è quello
  // associato all'utente nel connection string di Atlas).
  await mongoose.connect(process.env.DB_URL);
  app.listen(PORT, () => {
    console.log(`API Virgilio in ascolto su http://localhost:${PORT}/api/v1`);
  });
}

main().catch((err) => {
  console.error('Avvio del server fallito:', err);
  process.exit(1);
});
