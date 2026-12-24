# 📋 Spec: US-03 – Gestione delle preferenze su promemoria e report giornaliero

---

## 📌 1. Metadati della Feature

- **ID Feature / User Story**: `US-03` (RF2.2, RF5, RF6.2, UC-02)
- **Titolo Feature**: Gestione delle preferenze su promemoria e report giornaliero
- **Autore / Studente**: `[Il tuo Nome e Cognome] `
- **Sprint di Riferimento**: Sprint 1
- **Data di Redazione Specifica**: 16/12/2026
- **Stato Specifica**: `[ ] DRAFT | [x] IN REVIEW | [ ] APPROVED`

---

## 🎯 2. Requisiti & User Story

### 2.1 Formulazione della User Story
```text
Come utente autenticato, voglio accedere a una pagina dedicata alle preferenze, per configurare i promemoria e il report giornaliero secondo le mie esigenze e la mia privacy.
```

### 2.2 Criteri di Accettazione (Formato Gherkin / Given-When-Then)

```gherkin
Scenario: AC-US03-01 & AC-US03-02 - Visualizzazione preferenze attuali (Happy Path)
  Given un utente autenticato con ruolo "utente" e un token JWT valido
  When accede alla pagina delle preferenze e invia GET /api/v1/users/me/preferences
  Then il sistema risponde 200 OK
    And restituisce lo stato di attivazione, le categorie di avvisi, il tempo di anticipo e il numero di promemoria (RF6.2)
    And restituisce lo stato di attivazione e i singoli campi includibili nel report giornaliero (RF5)

Scenario: AC-US03-03 - Aggiornamento confermato delle preferenze (Happy Path)
  Given un utente autenticato che ha selezionato nuove preferenze valide
  When conferma esplicitamente il salvataggio inviando PUT /api/v1/users/me/preferences
  Then il sistema risponde 200 OK
    And aggiorna le preferenze dell'utente nel database
    And tali preferenze saranno applicate alle future generazioni del report e agli invii di notifiche

Scenario: AC-US03-04 - Modifiche non confermate
  Given un utente autenticato che modifica le opzioni nell'interfaccia
  When non invia conferma esplicita (non preme il pulsante di salvataggio)
  Then nessuna richiesta PUT viene inviata al server
    And le preferenze salvate nel database restano invariate

Scenario: AC-US03-05 - Accesso non autorizzato o non autenticato
  Given una richiesta a GET o PUT /api/v1/users/me/preferences senza token JWT valido oppure con ruolo diverso da "utente"
  When viene inviata al server
  Then il sistema risponde 401 Unauthorized (token mancante/invalido) o 403 Forbidden (ruolo non autorizzato)
    And nessuna modifica viene applicata al database

Scenario: Validazione input non valido
  Given un utente autenticato che invia PUT /api/v1/users/me/preferences
  When il payload contiene valori non validi (es. anticipoMinuti negativo o numeroPromemoria < 1)
  Then il sistema risponde 400 Bad Request
    And restituisce un messaggio di errore esplicativo
    And le preferenze precedenti restano invariate
```

---

## 📐 3. Architettura, Classi & Modello Dati

### 3.1 Impatto sul diagramma dei componenti (Architettura)
- Componente **`Profilo e Impostazioni`**, sottomodulo preferenze, esposto tramite le interfacce `/api/v1/users/me/preferences`.
- Utilizza il middleware di autenticazione JWT esistente (`tokenChecker` / `verifyJwt`) per verificare il token e il ruolo `utente`.
- Il frontend aggiunge la vista **`PreferencesView`** (rif. `MU-Fig.14`), accessibile dalla sezione "Servizi e Impostazioni" e dal link "Scegli cosa includere nel Report" del Report Giornaliero.

### 3.2 Diagramma Entità / Relazioni e Classi (Mermaid)
```mermaid
classDiagram
    class User {
        +ObjectId _id
    }
    class UserPreferences {
        +ObjectId _id
        +ObjectId userId
        +Boolean promemoriaAttivo
        +Object categoriePromemoria
        +Number anticipoMinuti
        +Number numeroPromemoria
        +Boolean reportAttivo
        +Object campiReport
    }
    class PreferencesController {
        +getPreferences(req, res)
        +updatePreferences(req, res)
    }
    class PreferencesService {
        +getByUserId(userId)
        +updateByUserId(userId, dati)
    }
    User "1" --> "1" UserPreferences : possiede
    PreferencesController --> PreferencesService : usa
    PreferencesService --> UserPreferences : legge/aggiorna
```
*Nota: `PreferencesController` e `PreferencesService` non sono persistiti nel database.*

### 3.3 Specifiche di Validazione dei Campi (Collezione `UserPreferences`)
| Campo | Tipo | Obbligatorio? | Vincoli / Regole di Validazione | Valore di Default |
|---|---|:---:|---|---|
| `userId` | `ObjectId` | Sì | Ref `Users`, indice **unico** | — |
| `promemoria.attivo` | `Boolean` | Sì | Booleano | `true` |
| `promemoria.categorie.pasti` | `Boolean` | Sì | Booleano | `true` |
| `promemoria.categorie.segnalazioni` | `Boolean` | Sì | Booleano | `true` |
| `promemoria.anticipoMinuti` | `Number` | Sì | Intero `>= 0` | `30` |
| `promemoria.numeroPromemoria` | `Number` | Sì | Intero `>= 1` | `1` |
| `reportGiornaliero.attivo` | `Boolean` | Sì | Booleano | `true` |
| `reportGiornaliero.campi.calendario` | `Boolean` | Sì | Booleano | `true` |
| `reportGiornaliero.campi.bacheca` | `Boolean` | Sì | Booleano | `true` |
| `reportGiornaliero.campi.sondaggi` | `Boolean` | Sì | Booleano | `true` |
| `reportGiornaliero.campi.menuPasti` | `Boolean` | Sì | Booleano | `true` |

---

## 🌐 4. Contratto API (OpenAPI 3.0 / REST Contract)

### 4.1 Dettagli Endpoint
- **Metodi HTTP**: `GET`, `PUT`
- **Path**: `/api/v1/users/me/preferences`
- **Autenticazione**: Bearer JWT (`tokenChecker`)
- **Ruoli ammessi**: `utente`

### 4.2 Specifica OAS3 (Estratto YAML)
```yaml
paths:
  /api/v1/users/me/preferences:
    get:
      summary: "Restituisce le preferenze attuali dell'utente autenticato"
      security:
        - bearerAuth: []
      responses:
        '200':
          description: Preferenze recuperate con successo
        '401':
          description: Token JWT mancante o non valido
        '403':
          description: Ruolo non autorizzato (richiesto ruolo utente)
    put:
      summary: "Aggiorna le preferenze su promemoria e report giornaliero"
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                promemoria:
                  type: object
                  properties:
                    attivo:
                      type: boolean
                    categorie:
                      type: object
                      properties:
                        pasti:
                          type: boolean
                        segnalazioni:
                          type: boolean
                    anticipoMinuti:
                      type: integer
                      minimum: 0
                    numeroPromemoria:
                      type: integer
                      minimum: 1
                reportGiornaliero:
                  type: object
                  properties:
                    attivo:
                      type: boolean
                    campi:
                      type: object
                      properties:
                        calendario:
                          type: boolean
                        bacheca:
                          type: boolean
                        sondaggi:
                          type: boolean
                        menuPasti:
                          type: boolean
      responses:
        '200':
          description: Preferenze aggiornate con successo
        '400':
          description: Dati di input non validi
        '401':
          description: Token JWT mancante o non valido
        '403':
          description: Ruolo non autorizzato (richiesto ruolo utente)
```

---

## 🔒 5. Invarianti di Business e Sicurezza

1. **Integrità Dati**: Ogni utente possiede un solo documento `UserPreferences` (vincolo di unicità su `userId`). Se un utente non ha ancora modificato le preferenze, la `GET` restituisce (o crea) la configurazione di default.
2. **Autorizzazione**: Un utente può leggere e modificare esclusivamente le proprie preferenze (`userId` estratto dal payload del token JWT, mai dal body della richiesta).
3. **Conferma Esplicita**: Il frontend non deve inviare richieste `PUT` automatiche al cambio dei toggle; il salvataggio avviene esclusivamente alla pressione del pulsante di conferma.

---

## 🧪 6. Specifiche dei Test (Test-Driven Specification)

### 6.1 Casi di Test di Unità / Integrazione (`tests/profilo-impostazioni/us-03.test.js`)
- [ ] **TC-01 (AC-US03-01, AC-US03-02)**: `GET /api/v1/users/me/preferences` con token `utente` valido → `200 OK` con struttura completa di promemoria e report.
- [ ] **TC-02 (AC-US03-03)**: `PUT /api/v1/users/me/preferences` con payload valido → `200 OK` e stato DB effettivamente aggiornato.
- [ ] **TC-03 (Validazione)**: `PUT` con `anticipoMinuti: -5` o `numeroPromemoria: 0` → `400 Bad Request` e DB invariato.
- [ ] **TC-04 (AC-US03-05 - Missing Auth)**: `GET`/`PUT` senza token → `401 Unauthorized`.
- [ ] **TC-05 (AC-US03-05 - Wrong Role)**: `GET`/`PUT` con token di un ruolo non `utente` (es. `addetto`) → `403 Forbidden`.

---

## 🤖 7. Istruzioni per l'Agente AI (Prompting Guide)

```markdown
### 🎯 CONTESTO & OBIETTIVO
Stai implementando la feature definita nella specifica: "Gestione delle preferenze su promemoria e report giornaliero" (ID: US-03).

### 📄 SPECIFICHE VINCOLANTI
- Rispetta fedelmente il contratto OpenAPI definito nella sezione 4.
- Rispetta il modello dati e le validazioni descritte nella sezione 3.
- Rispetta rigorosamente le invarianti di business descritte nella sezione 5.
- Implementa prima i test automatici descritti nella sezione 6 in `tests/profilo-impostazioni/us-03.test.js`.

### 🛑 VINCOLI NON FUNZIONALI
- Stack: Node.js (ES Modules), Express, Mongoose, Jest + Supertest, Vue.js.
- Non introdurre dipendenze non autorizzate nel `package.json`.
- Non rimuovere controlli di sicurezza o middleware di autenticazione.

### 🔄 WORKFLOW RICHIESTO
1. Proponi prima un Piano di Implementazione dettagliato (`plan.md`).
2. Attendi l'approvazione umana del piano.
3. Implementa i test (fallimento iniziale).
4. Implementa il codice applicativo (modello, service, controller, rotte, view).
5. Esegui la suite `npm test` e verifica che tutti i test passino senza regressioni.
```

---

## ✅ 8. Checklist di Revisione Umana (*Human-in-the-Loop Gate*)

- [ ] I test automatici coprono tutti i criteri di accettazione Gherkin?
- [ ] I contratti API in `docs/openapi3.yaml` corrispondono esattamente all'implementazione?
- [ ] L'agente ha introdotto codice non necessario, ridondante o vulnerabile?
- [ ] La pipeline CI di GitHub Actions è completamente verde?
- [ ] La documentazione Swagger UI `/api-docs` è navigabile e aggiornata?
