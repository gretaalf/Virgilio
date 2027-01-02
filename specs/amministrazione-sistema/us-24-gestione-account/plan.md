# 📋 Piano di Implementazione — US-24 Gestione Account & Audit

## 📌 1. Panoramica dei Task

Il piano di implementazione per la **US-24 (Gestione account di utenti e addetti e tracciamento operazioni)** prevede la realizzazione del backend (modelli Mongoose, middleware di autorizzazione admin, controller e rotte API protette), dei test automatici TDD, e di una nuova interfaccia frontend basata su **Vue.js 3**, **Vite** e **vue-router** nella cartella `frontend/`.

---

## 🛠️ 2. Sequenza dei Task e Dipendenze

| ID Task | Descrizione Task | File Coinvolti | Dipendenze | AC Verificati |
| :--- | :--- | :--- | :--- | :--- |
| **TASK-1** | Scrittura Test automatici TDD (`admin-account.test.js`) | `app/tests/admin-account.test.js` | TASK-1, TASK-2 | AC-US24-01, AC-US24-02, AC-US24-03, AC-US24-04, AC-US24-05, AC-US24-06 |
| **TASK-2** | Creazione Modelli Mongoose (`User` e `AuditLog`) | `src/models/user.model.js`, `src/models/auditLog.model.js` | Nessuna | AC-US24-01, AC-US24-06 |
| **TASK-3** | Sviluppo Middleware di Autenticazione Admin (`adminAuth`) | `src/middleware/adminAuth.middleware.js` | TASK-1 | AC-US24-01, AC-US24-03, AC-US24-06 |
| **TASK-4** | Implementazione Controller e Rotte Admin Backend | `src/controllers/admin.controller.js`, `src/routes/admin.routes.js`, `src/app.js` | TASK-1, TASK-2, TASK-3 | AC-US24-01, AC-US24-02, AC-US24-03, AC-US24-04, AC-US24-05, AC-US24-06 |
| **TASK-5** | Sviluppo Componenti e Viste Admin Vue.js | `frontend/src/App.vue`, `frontend/src/router/index.js`, `frontend/src/views/AdminDashboard.vue`, `frontend/src/views/AuditLogs.vue` | TASK-4, TASK-5 | AC-US24-01, AC-US24-03, AC-US24-06 |

---

## 🧪 3. Specifiche dei Test da Scrivere Prima dell'Implementazione

I test definiti in `app/tests/admin-account.test.js` (TASK-3) verificheranno rigorosamente:
1. **TC-01 (`AC-US24-01`)**: Creazione di un account addetto (`/api/v1/admin/staff`) da parte dell'admin restituisce HTTP 201 e crea un log di audit di tipo `CREATE_STAFF`.
2. **TC-02 (`AC-US24-02`)**: Aggiornamento / sospensione account addetto (`/api/v1/admin/staff/{id}`) restituisce HTTP 200 e log di audit `UPDATE_STAFF`.
3. **TC-03 (`AC-US24-03`)**: Consultazione e ricerca utenti (`/api/v1/admin/users`) restituisce HTTP 200 con la lista filtrata.
4. **TC-04 (`AC-US24-04`)**: Modifica recapiti utente (`/api/v1/admin/users/{id}`) restituisce HTTP 200 e log di audit `UPDATE_USER_CONTACTS`.
5. **TC-05 (`AC-US24-04`)**: Richiesta da parte di utente non admin restituisce HTTP 403 Forbidden.
6. **TC-06 (`AC-US24-05`)**: Eliminazione utente GDPR (`/api/v1/admin/users/{id}`) rimuove i dati personali e registra l'evento.
7. **TC-07 (`AC-US24-06`)**: Consultazione registro audit (`/api/v1/admin/audit-logs`) restituisce HTTP 200 con l'elenco cronologico.

---

## 💻 4. Struttura dei File Frontend (Vue.js 3)

La nuova interfaccia frontend risiederà nella directory `frontend/` con la seguente struttura:
- `frontend/package.json`: dipendenze (`vue@3`, `vue-router@4`, `vite`, `@vitejs/plugin-vue`).
- `frontend/vite.config.js`: configurazione build Vite con supporto Vue 3.
- `frontend/src/main.js`: punto d'ingresso Vue.
- `frontend/src/router/index.js`: routing SPA (`/admin`, `/admin/staff`, `/admin/users`, `/admin/audit`).
- `frontend/src/views/AdminDashboard.vue`: pannello di controllo unificato per la gestione di addetti, utenti e visualizzazione audit log.
