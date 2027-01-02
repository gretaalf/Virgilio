const request = require("supertest");
const mongoose = require('mongoose');
require('dotenv').config();
const app = require('../../../src/app');
const User = require('../../../src/models/user.model');
const AuditLog = require('../../../src/models/auditLog.model');

beforeAll(async () => {
  const mongoUri = process.env.DB_URL || process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017/virgilio_test';
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(mongoUri, { directConnection: true, serverSelectionTimeoutMS: 2000 });
  }
  await User.init();
}, 10000);

beforeEach(async () => {
  if (mongoose.connection.readyState !== 0) {
    await User.deleteMany({});
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});

test("TC-01: Create Staff Happy Path -> Creazione di un account addetto (/api/v1/admin/staff) da parte dell'admin restituisce HTTP 201 e crea un log di audit di tipo CREATE_STAFF", async () => {
  const res = await request(app)
    .post("/api/v1/admin/staff")
    .send({
      codiceFiscale: "RSSMRA80A01H501U",
      email: "mario.rossi@comune.trento.it",
      nome: "Mario",
      cognome: "Rossi",
      role: "staff"
    });
  expect(res.statusCode).toBe(201);
  expect(logs.body).toEqual(expect.arrayContaining([expect.objectContaining({ action: "CREATE_STAFF" })]));
});

test("TC-02: Update User Contacts -> Aggiornamento / sospensione account addetto (/api/v1/admin/staff/{id}) restituisce HTTP 200 e log di audit UPDATE_STAFF", async () => {
  const res = await request(app)
    .patch("/api/v1/admin/staff/1234567890abcdef12345678")
    .send({
      active: true
    });
  expect(res.statusCode).toBe(200);
  expect(logs.body).toEqual(expect.arrayContaining([expect.objectContaining({ action: "UPDATE_STAFF" })]));
});

test("TC-02: Update User Contacts -> Aggiornamento / sospensione account addetto (/api/v1/admin/staff/{id}) restituisce HTTP 200 e log di audit UPDATE_STAFF", async () => {
  const res = await request(app)
    .patch("/api/v1/admin/staff/1234567890abcdef12345678")
    .send({
      active: false
    });
  expect(res.statusCode).toBe(200);
  expect(logs.body).toEqual(expect.arrayContaining([expect.objectContaining({ action: "DISABLE_STAFF" })]));
});

test("TC-03: Search User Contacts -> Consultazione e ricerca utenti (/api/v1/admin/users) restituisce HTTP 200 con la lista filtrata", async () => {
  const res = await request(app)
    .get("/api/v1/admin/users")
    .query({ role: "citizen" });
  expect(res.statusCode).toBe(200);
});

test("TC-04: Update User Contacts -> Modifica recapiti utente (/api/v1/admin/users/{id}) restituisce HTTP 200 e log di audit UPDATE_USER_CONTACTS", async () => {
  const res = await request(app)
    .patch("/api/v1/admin/users/1234567890abcdef12345678")
    .send({
      email: "newemail@example.com",
      telefono: "+390461123456"
    });
  expect(res.statusCode).toBe(200);
  expect(logs.body).toEqual(expect.arrayContaining([expect.objectContaining({ action: "UPDATE_USER_CONTACTS" })]));
});

test("TC-05: Unauthorized Admin Access -> Richiesta da parte di utente non admin restituisce HTTP 403 Forbidden", async () => {
  const res = await request(app)
    .get("/api/v1/admin/audit-logs")
    .set("Authorization", "Bearer invalid-or-non-admin-token");
  expect(res.statusCode).toBe(403);
});

test("TC-06: Delete User GDPR -> Eliminazione utente GDPR (/api/v1/admin/users/{id}) rimuove i dati personali e registra l'evento", async () => {
  const res = await request(app)
    .delete("/api/v1/admin/users/1234567890abcdef12345678");
  expect(res.statusCode).toBe(200);
  expect(logs.body).toEqual(expect.arrayContaining([expect.objectContaining({ action: "DELETE_USER" })]));
});

test("TC-07: Audit Logs Retrieval -> Consultazione registro audit (/api/v1/admin/audit-logs) restituisce HTTP 200 con l'elenco cronologico", async () => {
  const res = await request(app)
    .get("/api/v1/admin/audit-logs");
  expect(res.statusCode).toBe(200);
  expect(res.body).toEqual(expect.arrayContaining([expect.objectContaining({actionType: "UPDATE_USER_CONTACTS", targetAccountId: userId, timestamp: expect.any(String)})]));
});


