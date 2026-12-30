# Piano – US-02 Consultazione e modifica del profilo utente

- **Riferimenti**: RF2.1 · UC-02 · epica `profilo-impostazioni`
- **Specifica di riferimento**: `specs/profilo-impostazioni/us-02-gestione-profilo/spec.md`
- **Stato**: DRAFT (in attesa di approvazione umana)

## Task

1. **Modello `Users` (verifica/aggiornamento)** – `src/models/Users.js`
   - Verificare e consolidare lo schema Mongoose `Users` distinguendo:
     - **Dati anagrafici di sola lettura (SPID/CIE)**: `nome`, `cognome`, `codiceFiscale` (indice unico), `residenza`.
     - **Recapiti modificabili**: `telefono`, `email` (indice unico, validazione formato).
   - Assicurare che i vincoli di unicità (`email`, `codiceFiscale`) siano rispettati a livello di database anche in fase di aggiornamento (`RF2.1`).
   - Dipende da: —

2. **Test di accettazione (TDD – fase red)** – `tests/profilo-impostazioni/us-02-gestione-profilo/us-02.test.js`
   - Scrivere i test unitari e di integrazione (Jest + Supertest) prima del codice di logica e rotte, verificando:
     - **TC-01** (`AC-US02-01`): `GET /api/v1/users/me/profile` con token `utente` valido → `200 OK` con dati anagrafici SPID/CIE e recapiti personali.
     - **TC-02** (`AC-US02-01`): `PUT /api/v1/users/me/profile` con `email` e/o `telefono` validi → `200 OK` e persistenza su DB.
     - **TC-03** (`AC-US02-02`): `PUT /api/v1/users/me/profile` contenente campi anagrafici di sola lettura (`nome`, `cognome`, `codiceFiscale`, `residenza`) → i campi anagrafici restano invariati su DB (ignorati o rifiutati con `400 Bad Request` in base al contratto API).
     - **TC-04** (Vincolo unicità `RF2.1`): `PUT` con un'e-mail già associata ad un altro utente → `409 Conflict` e DB invariato.
     - **TC-05** (Validazione): `PUT` con formato `email` o `telefono` non valido → `400 Bad Request` e DB invariato.
     - **TC-06** (Sicurezza): `GET`/`PUT` senza token JWT → `401 Unauthorized`.
     - **TC-07** (Sicurezza): `GET`/`PUT` con ruolo non autorizzato → `403 Forbidden`.
   - Dipende da: 1

3. **Service `ProfileService`** – `src/services/profileService.js`
   - Implementare `getProfileByUserId(userId)` (ritorna il profilo completo escludendo eventuali campi sensibili di sistema/autenticazione).
   - Implementare `updateProfileByUserId(userId, dati)`:
     - Applicare una **whitelist stretta** accettando esclusivamente `telefono` ed `email` (scartando o bloccando qualsiasi modifica a `nome`, `cognome`, `codiceFiscale`, `residenza`).
     - Validare formato e-mail e numero di telefono.
     - Gestire il vincolo di unicità dell'e-mail (es. intercettando l'errore duplicato di MongoDB `11000` o verificando prima dell'update) restituendo un errore di conflitto (`409 Conflict`).
   - Dipende da: 1, 2

4. **Controller `ProfileController`** – `src/controllers/profileController.js`
   - Implementare `getProfile(req, res)` e `updateProfile(req, res)` estraendo sempre `userId` dal payload del JWT (`req.loggedUser`), mai dal body della richiesta.
   - Gestire e mappare correttamente i codici HTTP `200`, `400`, `401`, `403`, `409`.
   - Dipende da: 3

5. **Route `/api/v1/users/me/profile`** – `src/routes/users.js` (e registrazione in `src/app.js` se necessario)
   - Esporre `GET /api/v1/users/me/profile` e `PUT /api/v1/users/me/profile` protette da middleware JWT (`tokenChecker` / `verifyJwt`) e controllo ruolo.
   - Eseguire `npm test` per portare i test TC-01 … TC-07 in stato **green**.
   - Dipende da: 4

6. **Frontend `ProfileView`** – `frontend/src/views/ProfileView.vue` (e router Vue)
   - Implementare la vista conforme a `MU-Fig.15` ("Il mio profilo"):
     - **Riquadro in evidenza (sola lettura)**: visualizzazione di nome, cognome, codice fiscale e residenza provenienti da SPID/CIE (`AC-US02-02`), con input disabilitati/non editabili o testo statico.
     - **Riquadro "Recapiti Modificabili"**: campi input editabili per numero di telefono e indirizzo e-mail.
   - Caricare i dati iniziali tramite `GET /api/v1/users/me/profile`.
   - Mantenere le modifiche solo localmente fino alla pressione esplicita del pulsante **"Salva Modifiche Profilo"**, che mostra un **riepilogo delle modifiche** e richiede conferma prima di inviare la `PUT /api/v1/users/me/profile` (`UC-02`, estensione 2). Se l'utente annulla, non viene applicata alcuna modifica.
   - Gestire visualizzazione di errori di validazione (`400`), conflitto di unicità e-mail (`409`) e messaggio di conferma salvataggio.
   - Dipende da: 5

7. **Verifica finale e allineamento artefatti** – `docs/openapi3.yaml`, `docs/backlog.md`, `specs/profilo-impostazioni/us-02-gestione-profilo/plan.md`
   - Verificare che tutti i test passino senza regressioni (`npm test`).
   - Confermare la coerenza di `docs/openapi3.yaml` con le route `/api/v1/users/me/profile` e verificare l'interfaccia Swagger `/api-docs`.
   - Annotare in questa sezione eventuali differenze emerse tra piano ed esecuzione.
   - Dipende da: 6

## Decisioni
- **Immutabilità dei dati statali (SPID/CIE) su più livelli**: la sola lettura è garantita sia lato UI (riquadro bloccato conforme a `MU-Fig.15`) sia lato backend tramite whitelist stretta nel service, così da impedire manomissioni tramite chiamate API dirette (`AC-US02-02`).
- **Doppio passaggio di conferma lato client**: come previsto da `MU-Fig.15` e dall'estensione 2 di `UC-02`, la pressione di "Salva Modifiche Profilo" mostra un riepilogo delle modifiche e invia la `PUT` solo dopo conferma esplicita; in caso di annullamento, lo stato su DB resta invariato.
- **Gestione conflitti di unicità (`409 Conflict`)**: il tentativo di impostare un'e-mail già in uso da un altro utente restituisce `409` anziché un generico errore `500`, consentendo al frontend di mostrare un feedback chiaro all'utente (`RF2.1`).
- **TDD**: i test di accettazione in `tests/profilo-impostazioni/us-02-gestione-profilo/us-02.test.js` vengono scritti prima di service, controller e route, così da guidare l'implementazione e verificare subito ogni criterio di accettazione e vincolo di sicurezza.

## Differenze tra piano ed esecuzione
- **Modulo sistema (ESM vs CommonJS)**: la spec §7 prescrive "Node.js (ES Modules)", ma il repository è CommonJS (`"type": "commonjs"` in `package.json`) e il codice esistente usa `require`/`module.exports`. Service, controller, route e middleware sono stati scritti in CommonJS, d'intesa con il team, senza discostarsi dallo stack già in uso.
- **Nomi dei metodi del service**: il Task 3 elencava `getProfileByUserId` / `updateProfileByUserId`; l'implementazione ha adottato i nomi del diagramma delle classi della spec §3.2, cioè `findProfileByUserId` / `updateContactInfo`.
- **Middleware JWT**: la spec §3.1 dà per esistente il middleware di US-01 (`tokenChecker` / `verifyJwt`), che su questo branch non era ancora disponibile. È stato implementato in `src/middleware/jwtAuth.js` rispettando il payload concordato con US-01 (`{ userId, ruolo, role }`, firma con `SUPER_SECRET`, fallback `role` su `ruolo`).
- **TC-03 (campi statali nel PUT)**: il piano ammetteva indistintamente "ignorati o rifiutati con 400". È stata scelta la strada più restrittiva: qualsiasi chiave fuori whitelist (campi statali ma anche chiavi extra qualsiasi) provoca `400` e nessuna scrittura, coerente con `additionalProperties: false` del contratto OAS3 e con la verifica di DB invariato del test.
- **Mongoose 9**: per l'update atomico è usata l'opzione `returnDocument: 'after'` al posto della `new: true`, deprecata in Mongoose 9 (avvisi di deprecation a ogni run dei test).
- **Gestione 404 non prevista dal contratto**: il controller mappa un `NotFoundError` a `404` quando il token è sintatticamente valido ma l'utente non esiste più in DB; il caso non è coperto né dai TC né dalle responses OAS3 di spec §4.2 (scelta di robustezza, non Contratto API ufficiale).
- **Frontend e MU-Fig.15**: il file immagine del mockup MU-Fig.15 non esiste nel repository; `ProfileView.vue` è stata costruita sulla base della descrizione del layout in spec §3.1 (riquadro anagrafica in sola lettura, riquadro "Recapiti Modificabili", pulsante "Salva Modifiche Profilo" con riepilogo e conferma esplicita prima della PUT).
- **Documentazione API**: `docs/openapi3.yaml` è stato allineato esattamente all'estratto di spec §4.2 (path `/users/me/profile` + schemi `UserProfileResponse` e `UserProfileUpdateRequest`); la voce `/users/me/preferences` di US-03 è rimasta invariata.
- **CI**: in `.github/workflows/ci.yml` lo step `npm test` è commentato, quindi la pipeline risulta verde "per omissione" e non valida questa implementazione. Segnalato come gap noto; decommentarlo non fa parte di questa PR.
