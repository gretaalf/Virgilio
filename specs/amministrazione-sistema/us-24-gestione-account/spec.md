<<<<<<< Updated upstream
# US-24 – Gestione degli account da parte degli amministratori

## User story
Come amministratore, voglio poter monitorare e gestire gli account degli iscritti e degli addetti comunali alla piattaforma e visualizzare il registro delle operazioni, per garantire la sicurezza e il controllo degli accessi.

## Criteri di accettazione
- AC-US24-01: Given un amministratore autenticato, When consulta o modifica i dati non anagrafici (e-mail, numero di telefono) di un utente regolare, Then il sistema applica le modifiche rispettando i vincoli di unicità (200) o risponde 409 in caso di duplicato; i dati anagrafici restano di sola lettura.
- AC-US24-02: Given un amministratore autenticato, When sospende, riattiva o elimina (previa conferma) un account utente regolare, Then lo stato dell'account viene aggiornato o i dati personali vengono rimossi (200/204).
- AC-US24-03: Given un amministratore autenticato, When crea (associando codice fiscale e ruolo/funzionalità), modifica, sospende, riattiva o elimina un account di un addetto comunale, Then il sistema esegue l'operazione (201/200/204) impedendo codici fiscali duplicati (409).
- AC-US24-04: Given una qualsiasi operazione di creazione, modifica, sospensione, riattivazione o eliminazione eseguita da un amministratore, When viene completata, Then il sistema registra un'entry immutabile nel log (autore, data/ora, tipo operazione, account coinvolto) consultabile tramite endpoint dedicato (200).
- AC-US24-05: Given una richiesta alle API amministrative proveniente dalla rete pubblica o senza ruolo `amministratore`, When viene inviata, Then il sistema nega l'accesso (403).

## Architettura (impatto sul diagramma dei componenti)


## Classi (impatto sul diagramma delle classi)


## API endpoint


## Schema DB


## Aree di concern

=======
# 📋 Spec — US-24 Gestione Account (SDD)

## 📌 1. Metadati della Feature

- **ID Feature / User Story**: `US-24 / Gestione Account`
- **Titolo Feature**: `Gestione degli account da parte degli amministratori.`
- **Autore / Studente**: `Gioele Bellani / 06`
- **Sprint di Riferimento**: `Sprint 1`
- **Data di Redazione Specifica**: `[2026-12-28]`
- **Stato Specifica**: `IN REVIEW`

---

## 🎯 2. Requisiti & User Story

### 2.1 Formulazione della User Story
```text
Come amministratore di sistema,
Voglio gestire gli account degli utenti anziani e degli addetti del Comune (creazione, abilitazione, sospensione, modifica recapiti, eliminazione GDPR) e consultare il registro delle operazioni,
Per garantire la sicurezza degli accessi, il rispetto della privacy e la tracciabilità delle azioni amministrative.
```

### 2.2 Criteri di Accettazione (Formato Gherkin / Given-When-Then)

```gherkin
Scenario: AC-US24-01 - Creazione account addetto comunale da parte dell'amministratore
  Given l'amministratore è autenticato tramite l'interfaccia lato server
    And intende registrare un nuovo addetto fornendo codice fiscale, nome, cognome e ruolo/permessi
  When invia una richiesta POST a "/api/v1/admin/staff" con i dati anagrafici e fiscali dell'addetto
  Then il sistema crea l'account dell'addetto associando il codice fiscale per il futuro accesso SPID/CIE con stato abilitato
    And risponde con HTTP 201 Created e i dettagli dell'account creato
    And registra l'operazione nel registro di audit (collezione audit_logs) con autore, timestamp, tipo "CREATE_STAFF" e account coinvolto

Scenario: AC-US24-02 - Modifica o sospensione/riattivazione account addetto comunale
  Given l'amministratore è autenticato e l'account dell'addetto esiste nel sistema
  When invia una richiesta PATCH a "/api/v1/admin/staff/{id}" per aggiornare il ruolo o sospendere/riattivare l'account
  Then lo stato dell'account o i permessi vengono aggiornati correttamente nel database
    And risponde con HTTP 200 OK con l'account aggiornato
    And viene creato un record di audit corrispondente (es. "UPDATE_STAFF" o "SUSPEND_STAFF")

Scenario: AC-US24-03 - Consultazione e ricerca account utenti anziani
  Given l'amministratore è autenticato nell'area amministrativa
  When invia una richiesta GET a "/api/v1/admin/users" con eventuali filtri di ricerca (es. email, codice fiscale, stato)
  Then il sistema restituisce la lista paginata e filtrata degli utenti registrati senza esporre dati sensibili non necessari
    And risponde con HTTP 200 OK

Scenario: AC-US24-04 - Modifica recapiti non anagrafici di un utente
  Given l'amministratore visualizza un account utente esistente
  When invia una richiesta PATCH a "/api/v1/admin/users/{id}" modificando esclusivamente email o numero di telefono
  Then i recapiti vengono aggiornati rispettando i vincoli di unicità (email/telefono)
    And risponde con HTTP 200 OK
    And registra l'azione nel registro di audit con tipo "UPDATE_USER_CONTACTS"

Scenario: AC-US24-05 - Eliminazione account utente (Conformità GDPR)
  Given l'amministratore richiede la cancellazione di un account utente specifico
  When invia una richiesta DELETE a "/api/v1/admin/users/{id}" con conferma esplicita
  Then il sistema rimuove i dati personali e anagrafici dell'utente in conformità al GDPR
    And risponde con HTTP 200 OK o HTTP 204 No Content
    And registra l'operazione nel registro di audit conservando traccia anonimizzata o di sistema a fini di conformità

Scenario: AC-US24-06 - Consultazione del registro delle operazioni (Audit Log)
  Given l'amministratore desidera verificare lo storico delle operazioni amministrative eseguite sugli account
  When invia una richiesta GET a "/api/v1/admin/audit-logs"
  Then il sistema restituisce l'elenco cronologico delle operazioni registrate (autore, timestamp, tipo operazione, account coinvolto)
    And risponde con HTTP 200 OK
```

---

## 📐 3. Modello Dati & Schemi di Dominio

### 3.1 Diagramma Entità / Relazioni (Mermaid)
```mermaid
classDiagram
    class User {
        +ObjectId _id
        +String codiceFiscale
        +String email
        +String telefono
        +String role
        +Boolean active
        +Date createdAt
    }
    class AuditLog {
        +ObjectId _id
        +ObjectId adminId
        +String actionType
        +String targetAccountType
        +ObjectId targetAccountId
        +Date timestamp
        +String details
    }
    AuditLog --> User : targets
```

### 3.2 Specifiche di Validazione dei Campi
| Campo | Tipo | Obbligatorio? | Vincoli / Regole di Validazione | Valore di Default |
|---|---|:---:|---|---|
| `codiceFiscale` | `String` | Sì | Univoco, formato valido codice fiscale italiano (16 caratteri) | `null` |
| `email` | `String` | Sì | Univoco, formato email valido | `null` |
| `telefono` | `String` | No | Univoco se presente, formato telefonico valido | `null` |
| `role` | `String` | Sì | Enum: `['citizen', 'staff', 'admin']` | `'citizen'` |
| `active` | `Boolean` | Sì | Stato di attivazione dell'account | `true` |
| `actionType` | `String` | Sì | Enum per audit: `['CREATE_STAFF', 'UPDATE_STAFF', 'SUSPEND_STAFF', 'UPDATE_USER_CONTACTS', 'DELETE_USER', 'ACTIVATE_USER']` | `null` |

---

## 🌐 4. Contratto API (OpenAPI 3.0 / REST Contract)

### 4.1 Dettagli Endpoint
- **Base Path Admin**: `/api/v1/admin`
- **Autenticazione**: Bearer JWT (con ruolo `admin` e accesso lato server)
- **Codici di risposta comuni**: 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict

### 4.2 Specifica OAS3 (Estratto YAML)
```yaml
paths:
  /api/v1/admin/staff:
    post:
      summary: "Creazione account addetto comunale (RF15.1)"
      security:
        - BearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - codiceFiscale
                - email
                - nome
                - cognome
              properties:
                codiceFiscale:
                  type: string
                email:
                  type: string
                nome:
                  type: string
                cognome:
                  type: string
                role:
                  type: string
                  default: "staff"
      responses:
        '201':
          description: Addetto creato con successo
        '400':
          description: Dati non validi o mancanti
        '409':
          description: Conflitto (es. codice fiscale o email già esistenti)

  /api/v1/admin/users/{id}:
    patch:
      summary: "Modifica recapiti non anagrafici o stato utente (RF15.2)"
      security:
        - BearerAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                email:
                  type: string
                telefono:
                  type: string
                active:
                  type: boolean
      responses:
        '200':
          description: Account utente aggiornato
        '404':
          description: Utente non trovato

    delete:
      summary: "Eliminazione account utente con conformità GDPR (RF15.2)"
      security:
        - BearerAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        '200':
          description: Account eliminato e dati personali rimossi
        '404':
          description: Utente non trovato

  /api/v1/admin/audit-logs:
    get:
      summary: "Consultazione registro delle operazioni amministrative (RF15.3)"
      security:
        - BearerAuth: []
      responses:
        '200':
          description: Elenco dei log di audit recuperato con successo
          content:
            application/json:
              schema:
                type: array
                items:
                  type: object
                  properties:
                    _id:
                      type: string
                    adminId:
                      type: string
                    actionType:
                      type: string
                    targetAccountId:
                      type: string
                    timestamp:
                      type: string
                      format: date-time
                    details:
                      type: string
```

---

## 🔒 5. Invarianti di Business e Sicurezza

1. **Invariante 1 (Isolamento Ruolo Admin)**: Tutte le rotte sotto `/api/v1/admin/*` devono essere protette da middleware che verificano rigorosamente il ruolo `admin` e l'origine server-side dedicata.
2. **Invariante 2 (Immutabilità Anagrafica SPID)**: L'amministratore **non** può modificare i dati anagrafici primari (nome, cognome, data di nascita derivati da SPID/CIE) degli utenti finali (RF15.2), ma solo i recapiti di contatto (email e telefono) rispettando i vincoli di unicità.
3. **Invariante 3 (Tracciabilità Obbligatoria Audit)**: Ogni operazione amministrativa mutativa (creazione, sospensione, modifica recapiti, eliminazione account) deve generare atomicamente o transazionalmente un record immutabile nella collezione `audit_logs`.

---

## 🧪 6. Specifiche dei Test (Test-Driven Specification)

### 6.1 Casi di Test di Unità / Controller (`app/tests/admin-account.test.js`)
- [ ] **TC-01 (Create Staff Happy Path)**: Creazione account addetto valido $\to$ HTTP 201 e log di audit generato.
- [ ] **TC-02 (Update User Contacts)**: Modifica email/telefono utente $\to$ HTTP 200 e log di audit generato.
- [ ] **TC-03 (Delete User GDPR)**: Eliminazione account utente $\to$ HTTP 200/204 e rimozione dati personali.
- [ ] **TC-04 (Unauthorized Admin Access)**: Chiamata API admin senza token o con ruolo utente/addetto $\to$ HTTP 403 Forbidden.
- [ ] **TC-05 (Audit Logs Retrieval)**: Consultazione registro audit da parte dell'admin $\to$ HTTP 200 con array di log.

---

## ⚠️ 7. Aree di Concern e Punti Ambigui
1. **Accesso lato server dedicato (RF1.3 / RF15)**: La specifica prevede che l'interfaccia admin non sia esposta su internet ma gestita via interfaccia lato server separata. Nei test automatici e nell'architettura REST corrente, è necessario stabilire se l'endpoint sia protetto da porta dedicata, token amministrativo speciale o middleware di whitelist IP, pur mantenendo la compatibilità con i test di integrazione standard via Supertest.
2. **Conservazione Audit Log (RNF5)**: I log amministrativi devono essere conservati per $12$ mesi secondo le direttive GDPR/RNF5. Va implementata una politica di pulizia o archiviazione periodica dei record in `audit_logs` superiori a 12 mesi.
>>>>>>> Stashed changes
