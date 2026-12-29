# Piano – US-03 Gestione delle preferenze su promemoria e report giornaliero

- **Riferimenti**: RF2.2 · RF5 · RF6.2 · UC-02 · 3 SP · epica `profilo-impostazioni`
- **Specifica di riferimento**: `specs/profilo-impostazioni/us-03-preferenze-notifiche-report/spec.md`
- **Stato**: COMPLETATO (in attesa di revisione umana)

## Task

1. [x] **Modello `UserPreferences`** – `src/models/UserPreferences.js`
   - Definire lo schema Mongoose con `userId` (ref `Users`, indice unico), `promemoria` (`attivo`, `categorie.pasti`, `categorie.segnalazioni`, `anticipoMinuti >= 0`, `numeroPromemoria >= 1`) e `reportGiornaliero` (`attivo`, `campi.calendario`, `campi.bacheca`, `campi.sondaggi`, `campi.menuPasti`), con tutti i valori di default previsti in `spec.md`.
   - Dipende da: —

2. [x] **Test di accettazione (TDD – fase red)** – `tests/profilo-impostazioni/us-03-preferenze-notifiche-report/us-03.test.js`
   - Scrivere i test unitari e di integrazione (Jest + Supertest) prima del codice di logica e rotte, verificando:
     - **TC-01** (`AC-US03-01`, `AC-US03-02`): `GET /api/v1/users/me/preferences` con token `utente` valido → `200 OK` con struttura completa di promemoria e report.
     - **TC-02** (`AC-US03-03`): `PUT /api/v1/users/me/preferences` con payload valido → `200 OK` e persistenza su DB.
     - **TC-03** (Validazione): `PUT` con `anticipoMinuti: -5` o `numeroPromemoria: 0` → `400 Bad Request` e DB invariato.
     - **TC-04** (`AC-US03-05`): `GET`/`PUT` senza token JWT → `401 Unauthorized`.
     - **TC-05** (`AC-US03-05`): `GET`/`PUT` con ruolo diverso da `utente` (es. `addetto`) → `403 Forbidden`.
   - Dipende da: 1

3. [x] **Service `PreferencesService`** – `src/services/preferencesService.js`
   - Implementare `getByUserId(userId)` (ritorna il documento esistente o crea/ritorna la configurazione di default se assente) e `updateByUserId(userId, dati)` (con validazione di dominio su interi `anticipoMinuti >= 0` e `numeroPromemoria >= 1` e aggiornamento atomico).
   - Dipende da: 1, 2

4. [x] **Controller `PreferencesController`** – `src/controllers/preferencesController.js`
   - Implementare `getPreferences(req, res)` e `updatePreferences(req, res)` estraendo sempre `userId` dal payload del JWT (`req.loggedUser`), mai dal body della richiesta, e gestendo i codici `200`, `400`, `401`, `403`.
   - Dipende da: 3

5. [x] **Route `/api/v1/users/me/preferences`** – `src/routes/users.js`, `src/middleware/auth.js`, `src/app.js`
   - Esporre `GET /api/v1/users/me/preferences` e `PUT /api/v1/users/me/preferences` protette da middleware JWT (`tokenChecker` / `verifyJwt`) e controllo ruolo `requireRole('utente')`.
   - Eseguire `npm test` per portare i test TC-01 … TC-05 in stato **green**.
   - Dipende da: 4

6. [x] **Frontend `PreferencesView`** – `frontend/src/views/PreferencesView.vue`, `frontend/src/router/index.js`, `frontend/src/App.vue`
   - Implementare la vista conforme a `MU-Fig.14`, collegata da "Servizi e Impostazioni" e dal link "Scegli cosa includere nel Report" nel Report Giornaliero.
   - Caricare i valori iniziali con `GET /api/v1/users/me/preferences`.
   - Mantenere lo stato modificato solo localmente: inviare `PUT /api/v1/users/me/preferences` **solo** alla pressione esplicita del pulsante di conferma (`AC-US03-04`).
   - Gestire visualizzazione di errori di validazione (`400`) e stato di salvataggio confermato.
   - Dipende da: 5

7. [x] **Verifica finale e allineamento artefatti** – `docs/openapi3.yaml`, `docs/backlog.md`, `specs/profilo-impostazioni/us-03-preferenze-notifiche-report/plan.md`
   - Verificare che tutti i test passino senza regressioni (`npm test`): 6/6 test verdi (TC-01 … TC-05, con TC-03 in due casi).
   - Confermare la coerenza di `docs/openapi3.yaml` con le route implementate e verificare l'interfaccia Swagger `/api-docs`.
   - Annotare in questa sezione eventuali differenze emerse tra piano ed esecuzione.
   - Dipende da: 6

## Decisioni
- **Collezione dedicata `UserPreferences`**: preferita rispetto all'embedding in `Users` per mantenere separati i dati di identità/autenticazione dalle preferenze di notifica e privacy, garantendo il vincolo 1:1 tramite indice unico su `userId`.
- **Creazione lazy dei default**: se un utente non ha ancora salvato preferenze, la `GET` restituisce (o crea) la configurazione di default senza errori `404`.
- **Salvataggio esplicito lato client**: nessun auto-save sui toggle; il salvataggio tramite `PUT` parte solo al click di conferma (`AC-US03-04`).
- **TDD**: i test di accettazione in `tests/profilo-impostazioni/us-03-preferenze-notifiche-report/us-03.test.js` vengono scritti prima di service, controller e route, così da guidare l'implementazione e verificare subito ogni AC.

## Differenze tra piano ed esecuzione
- Utilizzato CommonJS (`require` / `module.exports`) invece di ES Modules per allinearsi alla configurazione esistente in `package.json` e `jest.config.js`.
- Spostato il file di test in `tests/profilo-impostazioni/us-03-preferenze-notifiche-report/us-03.test.js` per coerenza con la struttura a sottocartelle del repository (una cartella per ogni User Story).
- Middleware JWT e controllo ruolo creati in `src/middleware/auth.js` (`tokenChecker`, `requireRole`), assenti nel repository prima del Task 5.
- Frontend inizialmente vuoto: creati `frontend/src/router/index.js` (rotta lazy-loaded `/preferenze`) e `frontend/src/App.vue` con `RouterLink` "Preferenze"; i link da "Servizi e Impostazioni" e dal Report Giornaliero saranno aggiunti quando verranno implementate quelle viste.
- Swagger UI `/api-docs` non ancora configurato nell'applicazione: `docs/openapi3.yaml` è comunque allineato alle route implementate.
```