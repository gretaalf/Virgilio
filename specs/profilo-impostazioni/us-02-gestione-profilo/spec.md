Ecco il file `spec.md` completo per la **US-02**, strutturato esattamente secondo il modello della US-03 e integrato con tutti i requisiti (`RF2.1`, `UC-02`, `AC-US02-01`, `AC-US02-02` e `MU-Fig.15`).

---

```markdown
# 📋 Spec: US-02 – Consultazione e modifica del profilo utente

## 📌 1. Metadati della Feature
- **ID Feature / User Story:** US-02 (RF2.1, UC-02)
- **Titolo Feature:** Consultazione e modifica del profilo utente
- **Autore / Studente:** [Nome Cognome / Matricola / Gruppo]
- **Sprint di Riferimento:** Sprint 1
- **Data di Redazione Specifica:** 27/12/2026
- **Stato Specifica:** [x] DRAFT | [ ] IN REVIEW | [ ] APPROVED

---

## 🎯 2. Requisiti & User Story

### 2.1 Formulazione della User Story
Come utente autenticato, voglio consultare e modificare le informazioni del mio profilo in modo da mantenere i miei dati personali aggiornati.

### 2.2 Criteri di Accettazione (Formato Gherkin / Given-When-Then)

```gherkin
Scenario: AC-US02-01 - Visualizzazione profilo utente (Happy Path)
  Given un utente autenticato con ruolo "utente" e un token JWT valido
  When accede alla pagina del profilo e invia GET /api/v1/users/me/profile
  Then il sistema risponde 200 OK
    And restituisce i dati anagrafici ottenuti dai servizi statali (nome, cognome, codice fiscale, residenza) contrassegnati in sola lettura
    And restituisce i recapiti personali modificabili (numero di telefono, indirizzo e-mail)

Scenario: AC-US02-02 - Modifica non consentita dei dati anagrafici statali (Estensione 1)
  Given un utente autenticato che invia PUT /api/v1/users/me/profile
  When il payload contiene tentativi di modifica ai campi statali (es. nome, cognome, codiceFiscale, residenza)
  Then il sistema ignora o rifiuta (400 Bad Request) la modifica dei dati anagrafici statali
    And i dati anagrafici provenienti da SPID/CIE nel database restano invariati

Scenario: Aggiornamento confermato dei recapiti modificabili (Happy Path)
  Given un utente autenticato che ha modificato telefono e/o e-mail con valori validi e univoci
  When preme "Salva Modifiche Profilo", visualizza il riepilogo e conferma l'operazione inviando PUT /api/v1/users/me/profile
  Then il sistema risponde 200 OK
    And salva le modifiche nel database aggiornando il profilo dell'utente

Scenario: Modifiche non confermate (Estensione 2)
  Given un utente autenticato che modifica i campi in "Recapiti Modificabili" nell'interfaccia
  When non conferma esplicitamente l'operazione dal riepilogo dopo aver premuto "Salva Modifiche Profilo"
  Then nessuna richiesta PUT viene inviata al server
    And i dati salvati nel database restano invariati

Scenario: Violazione vincolo di unicità (e-mail o telefono già in uso)
  Given un utente autenticato che invia PUT /api/v1/users/me/profile
  When l'indirizzo e-mail o il numero di telefono risulta già associato a un altro utente nel sistema
  Then il sistema risponde 409 Conflict
    And restituisce un messaggio di errore esplicativo
    And il profilo dell'utente resta invariato

Scenario: Validazione input non valido
  Given un utente autenticato che invia PUT /api/v1/users/me/profile
  When il payload contiene formati non validi (es. e-mail malformata o numero di telefono non valido)
  Then il sistema risponde 400 Bad Request
    And restituisce un messaggio di errore esplicativo
    And i dati precedenti restano invariati

Scenario: Accesso non autorizzato o non autenticato
  Given una richiesta a GET o PUT /api/v1/users/me/profile senza token JWT valido oppure con ruolo diverso da "utente"
  When viene inviata al server
  Then il sistema risponde 401 Unauthorized (token mancante/invalido) o 403 Forbidden (ruolo non autorizzato)
    And nessuna modifica viene applicata al database
```

---

## 📐 3. Architettura, Classi & Modello Dati

### 3.1 Impatto sul diagramma dei componenti (Architettura)
- **Componente Profilo e Impostazioni**, sottomodulo profilo utente, esposto tramite le interfacce `/api/v1/users/me/profile`.
- Utilizza il middleware di autenticazione JWT esistente (`tokenChecker` / `verifyJwt`) per verificare il token e il ruolo utente.
- Il frontend aggiunge la vista `ProfileView` (rif. **MU-Fig.15**), che mostra:
  - Un riquadro in evidenza in sola lettura con *nome*, *cognome*, *codice fiscale* e *residenza* (da SPID/CIE).
  - Un riquadro *"Recapiti Modificabili"* con *numero di telefono* e *indirizzo e-mail*.
  - Il pulsante *"Salva Modifiche Profilo"* che mostra un riepilogo delle modifiche e richiede la conferma esplicita prima dell'invio.

### 3.2 Diagramma Entità / Relazioni e Classi (Mermaid)

```mermaid
classDiagram
    class User {
        +ObjectId _id
        +String nome [readOnly]
        +String cognome [readOnly]
        +String codiceFiscale [readOnly, unique]
        +String residenza [readOnly]
        +String email [unique]
        +String telefono [unique]
        +String ruolo
    }

    class ProfileController {
        +getProfile(req, res)
        +updateProfile(req, res)
    }

    class ProfileService {
        +findProfileByUserId(userId)
        +updateContactInfo(userId, payload)
    }

    ProfileController --> ProfileService
    ProfileService --> User
```
*Nota: `ProfileController` e `ProfileService` non sono persistiti nel database.*

### 3.3 Specifiche di Validazione dei Campi (Collezione `Users`)

| Campo | Tipo | Obbligatorio? | Modificabile? | Vincoli / Regole di Validazione | Origine |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` (`_id`) | `ObjectId` | Sì | No | Chiave primaria | Sistema |
| `nome` | `String` | Sì | **No (Read-Only)** | Stringa non vuota | SPID / CIE |
| `cognome` | `String` | Sì | **No (Read-Only)** | Stringa non vuota | SPID / CIE |
| `codiceFiscale` | `String` | Sì | **No (Read-Only)** | Formato CF valido (16 caratteri), indice unico | SPID / CIE |
| `residenza` | `String` | Sì | **No (Read-Only)** | Stringa non vuota | SPID / CIE |
| `email` | `String` | Sì | **Sì** | Formato e-mail valido, **indice unico** | Utente |
| `telefono` | `String` | Sì | **Sì** | Formato numerico/telefonico valido, **indice unico** | Utente |

---

## 🌐 4. Contratto API (OpenAPI 3.0 / REST Contract)

### 4.1 Dettagli Endpoint
- **Metodi HTTP:** `GET`, `PUT`
- **Path:** `/users/me/profile`
- **Autenticazione:** Bearer JWT (`tokenChecker`)
- **Ruoli ammessi:** `utente`

### 4.2 Specifica OAS3 (Estratto YAML)

```yaml
paths:
  /users/me/profile:
    get:
      summary: "Restituisce i dati del profilo dell'utente autenticato"
      security:
        - bearerAuth: []
      responses:
        '200':
          description: Profilo recuperato con successo
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/UserProfileResponse'
        '401':
          description: Token JWT mancante o non valido
        '403':
          description: Ruolo non autorizzato (richiesto ruolo utente)
    put:
      summary: "Aggiorna i recapiti modificabili (telefono ed e-mail) del profilo utente"
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/UserProfileUpdateRequest'
      responses:
        '200':
          description: Profilo aggiornato con successo
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/UserProfileResponse'
        '400':
          description: Dati di input non validi o tentativo di modifica di campi in sola lettura
        '401':
          description: Token JWT mancante o non valido
        '403':
          description: Ruolo non autorizzato (richiesto ruolo utente)
        '409':
          description: Conflitto di unicità (e-mail o telefono già in uso da un altro utente)

components:
  schemas:
    UserProfileResponse:
      type: object
      properties:
        anagraficaStatale:
          type: object
          description: Dati in sola lettura provenienti da SPID/CIE
          properties:
            nome:
              type: string
            cognome:
              type: string
            codiceFiscale:
              type: string
            residenza:
              type: string
        recapiti:
          type: object
          description: Dati modificabili dall'utente
          properties:
            email:
              type: string
              format: email
            telefono:
              type: string
    UserProfileUpdateRequest:
      type: object
      additionalProperties: false
      properties:
        email:
          type: string
          format: email
        telefono:
          type: string
```

---

## 🔒 5. Invarianti di Business e Sicurezza
- **Immutabilità Dati Statali:** I campi `nome`, `cognome`, `codiceFiscale` e `residenza` provengono dai servizi statali (SPID/CIE) e non devono mai essere sovrascritti dall'API `PUT /users/me/profile` (AC-US02-02).
- **Vincolo di Unicità:** Anche in fase di modifica, `email` e `telefono` devono rimanere univoci all'interno della collezione `Users` (RF2.1).
- **Autorizzazione:** Un utente può leggere e modificare esclusivamente il proprio profilo (`userId` estratto dal payload del token JWT, mai dal body della richiesta).
- **Conferma Esplicita:** Il frontend non deve inviare richieste `PUT` automatiche alla digitazione; il salvataggio avviene esclusivamente alla pressione di *"Salva Modifiche Profilo"* e successiva conferma del riepilogo (Estensione 2).

---

## 🧪 6. Specifiche dei Test (Test-Driven Specification)

### 6.1 Casi di Test di Unità / Integrazione (`tests/profilo-impostazioni/us-02.test.js`)
- [ ] **TC-01 (AC-US02-01):** `GET /api/v1/users/me/profile` con token utente valido → `200 OK` con struttura completa di dati statali (read-only) e recapiti modificabili.
- [ ] **TC-02 (Happy Path - Update):** `PUT /api/v1/users/me/profile` con `email` e `telefono` validi e univoci → `200 OK` e stato DB effettivamente aggiornato.
- [ ] **TC-03 (AC-US02-02 - Read-Only Protection):** `PUT /api/v1/users/me/profile` includendo campi statali (es. `codiceFiscale`, `nome`) → `400 Bad Request` (o campi ignorati) e dati anagrafici statali invariati nel DB.
- [ ] **TC-04 (Unicità):** `PUT` con `email` o `telefono` già registrato da un altro utente → `409 Conflict` e DB invariato.
- [ ] **TC-05 (Validazione):** `PUT` con `email` malformata o `telefono` non valido → `400 Bad Request` e DB invariato.
- [ ] **TC-06 (Missing Auth):** `GET`/`PUT` senza token → `401 Unauthorized`.
- [ ] **TC-07 (Wrong Role):** `GET`/`PUT` con token di un ruolo non utente (es. `addetto`) → `403 Forbidden`.

---

## 🤖 7. Istruzioni per l'Agente AI (Prompting Guide)

### 🎯 CONTESTO & OBIETTIVO
Stai implementando la feature definita nella specifica: **"Consultazione e modifica del profilo utente" (ID: US-02)**.

### 📄 SPECIFICHE VINCOLANTI
- Rispetta fedelmente il contratto OpenAPI definito nella sezione 4.
- Rispetta il modello dati e le validazioni descritte nella sezione 3.
- Rispetta rigorosamente le invarianti di business descritte nella sezione 5 (soprattutto immutabilità dei dati SPID/CIE e unicità di email/telefono).
- Implementa prima i test automatici descritti nella sezione 6 in `tests/profilo-impostazioni/us-02.test.js`.

### 🛑 VINCOLI NON FUNZIONALI
- Stack: Node.js (ES Modules), Express, Mongoose, Jest + Supertest, Vue.js.
- Non introdurre dipendenze non autorizzate nel `package.json`.
- Non rimuovere controlli di sicurezza o middleware di autenticazione.

### 🔄 WORKFLOW RICHIESTO
1. Proponi prima un Piano di Implementazione dettagliato (`plan.md`).
2. Attendi l'approvazione umana del piano.
3. Implementa i test (fallimento iniziale).
4. Implementa il codice applicativo (service, controller, rotte, `ProfileView` rif. MU-Fig.15).
5. Esegui la suite `npm test` e verifica che tutti i test passino senza regressioni.

---

## ✅ 8. Checklist di Revisione Umana (Human-in-the-Loop Gate)
- [ ] I test automatici coprono tutti i criteri di accettazione Gherkin (`AC-US02-01`, `AC-US02-02`) e i vincoli di unicità?
- [ ] I contratti API in `docs/openapi3.yaml` corrispondono esattamente all'implementazione?
- [ ] La schermata `ProfileView` rispetta il mockup `MU-Fig.15` (riquadro SPID/CIE in sola lettura, recapiti modificabili, pulsante "Salva Modifiche Profilo" con riepilogo)?
- [ ] L'agente ha introdotto codice non necessario, ridondante o vulnerabile?
- [ ] La pipeline CI di GitHub Actions è completamente verde?
- [ ] La documentazione Swagger UI `/api-docs` è navigabile e aggiornata?
```
