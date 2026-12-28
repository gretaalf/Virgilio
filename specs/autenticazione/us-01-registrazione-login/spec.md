<<<<<<< Updated upstream
# US-01 – Scelta tra credenziali SPID o CIE per utenti regolari e comunali
## User story
Come utente, voglio ricevere notifiche promemoria prima degli eventi e per i servizi che mi riguardano in modo da non perdere nessun appuntamento.
## Criteri di accettazione
- AC-US01-01: Given un utente anonimo sulla schermata di accesso (MU-Fig.1), When visualizza le opzioni di autenticazione, Then può scegliere tra il pulsante "Accedi con SPID" o "Accedi con CIE" (oltre a poter impostare lingua e dimensione del testo).
- AC-US01-02: Given un utente regolare o un addetto comunale con account attivo e abilitato, When completa con successo l'autenticazione tramite SPID o CIE, Then il sistema restituisce 200 OK (o redirect 302 con token di sessione/JWT) e lo reindirizza alla dashboard corrispondente al suo ruolo (MU-Fig.6 per utente, MU-Fig.16 per addetto).
- AC-US01-03: Given un errore di comunicazione o fallimento durante l'autenticazione con i servizi statali (SPID/CIE), When il callback di autenticazione viene elaborato, Then il sistema restituisce 502 Bad Gateway / 401 Unauthorized e mostra la schermata di errore (MU-Fig.4) con istruzioni e opzione per riprovare.
- AC-US01-04: Given una persona non ancora registrata che si autentica con SPID/CIE, When i dati anagrafici ricevuti rispettano i requisiti di idoneità (età >= 65 anni e residenza nel Comune di Trento), Then il sistema propone la schermata di completamento registrazione (MU-Fig.2) con dati anagrafici precompilati e salva il nuovo account (201 Created) solo previa accettazione della privacy e rispetto dei vincoli di unicità (409 Conflict se email/telefono duplicati). In caso di mancanza dei requisiti di idoneità, restituisce 403 Forbidden e mostra la schermata MU-Fig.3.
- AC-US01-05: Given un addetto comunale non ancora abilitato dall'amministratore, When tenta l'accesso con SPID o CIE e il sistema mostra di default la schermata di registrazione (MU-Fig.2) o di errore di idoneità (MU-Fig.3), Then il sistema impedisce l'accesso come addetto (403 Forbidden) e fornisce il pulsante informativo "Per gli addetti comunali…" che apre un popup invitando a contattare l'amministratore.
- AC-US01-06: Given un utente regolare o un addetto comunale il cui account risulta sospeso o disattivato, When completa l'autenticazione tramite SPID o CIE, Then il sistema nega l'accesso (403 Forbidden) e mostra la schermata di blocco (MU-Fig.5) con i contatti del Comune e/o dell'amministratore.
=======
# 📋 Spec Feature — US-01: Registrazione e Login SPID/CIE

---

## 📌 1. Metadati della Feature

- **ID Feature / User Story**: `US-01 / Login-SPID-CIE`
- **Titolo Feature**: `Scelta tra credenziali SPID o CIE per utenti regolari e comunali.`
- **Autore / Studente**: `Gioele Bellani / 06`
- **Sprint di Riferimento**: `Sprint 1`
- **Data di Redazione Specifica**: `[2026-12-28]`
- **Stato Specifica**: `IN REVIEW`

---

## 🎯 2. Requisiti & User Story

### 2.1 Formulazione della User Story
```text
Come Utente anonimo,
Voglio registrarmi e accedere alla piattaforma tramite SPID o CIE,
Per usufruire dei servizi dedicati ai residenti over 65 del Comune di Trento in modo sicuro e verificato.
```

### 2.2 Criteri di Accettazione (Formato Gherkin / Given-When-Then)

```gherkin
Scenario: AC-US01-01 - Login con successo Utente Anziano già registrato
  Given L'utente possiede un'identità SPID/CIE valida
    And L'utente è già registrato nel sistema con ruolo "Utente" e account attivo
  When L'utente effettua l'autenticazione tramite il mock SPID/CIE
  Then Il sistema verifica l'identità e restituisce un token di sessione valido (JWT)
    And Lo stato di risposta HTTP è 200 OK con i dati del profilo e il ruolo "Utente"

Scenario: AC-US01-02 - Prima registrazione Utente Anziano idoneo
  Given L'utente non è ancora registrato nel sistema
    And L'attributo SPID/CIE indica età >= 65 anni e residenza nel Comune di Trento
  When L'utente avvia la registrazione tramite SPID/CIE e compila i dati obbligatori (email, consenso privacy)
  Then Il sistema crea un nuovo account con ruolo "Utente"
    And Lo stato di risposta HTTP è 201 Created con il token di sessione JWT

Scenario: AC-US01-03 - Rifiuto registrazione per requisiti non soddisfatti (Età < 65 o residenza diversa)
  Given L'utente non è registrato nel sistema
    And L'attributo SPID/CIE indica età < 65 anni oppure residenza fuori dal Comune di Trento
  When L'utente tenta la registrazione tramite SPID/CIE
  Then Il sistema rifiuta la registrazione per mancata idoneità
    And Lo stato di risposta HTTP è 403 Forbidden con un messaggio esplicito di errore

Scenario: AC-US01-04 - Login Addetto del Comune abilitato
  Given L'addetto possiede un codice fiscale abilitato dall'amministratore (RF15.1)
  When L'addetto effettua l'accesso tramite SPID/CIE
  Then Il sistema riconosce il ruolo "Addetto" e concede l'accesso alle funzionalità comunali
    And Lo stato di risposta HTTP è 200 OK con token JWT e permessi di addetto

Scenario: AC-US01-05 - Rifiuto Login Addetto non abilitato o sospeso
  Given L'addetto tenta l'accesso ma il suo account risulta non abilitato, sospeso o disattivato
  When L'addetto effettua l'autenticazione SPID/CIE
  Then Il sistema blocca l'accesso
    And Lo stato di risposta HTTP è 403 Forbidden con errore di account non autorizzato

Scenario: AC-US01-06 - Unicità dei dati di contatto (email / telefono / codice fiscale)
  Given Esiste già un utente registrato con una determinata email o codice fiscale
  When Un nuovo utente tenta di completare la registrazione inserendo la stessa email o lo stesso codice fiscale
  Then Il sistema rileva il conflitto
    And Lo stato di risposta HTTP è 409 Conflict con dettaglio del campo duplicato
```

---

## 📐 3. Modello Dati & Schemi di Dominio

### 3.1 Diagramma Entità / Relazioni (Mermaid)
```mermaid
classDiagram
    class User {
        +ObjectId _id
        +String codiceFiscale
        +String nome
        +String cognome
        +Date dataNascita
        +String comuneResidenza
        +String email
        +String telefono
        +String ruolo
        +Boolean abilitato
        +Date createdAt
        +Date updatedAt
    }
```

### 3.2 Specifiche di Validazione dei Campi
| Campo | Tipo | Obbligatorio? | Vincoli / Regole di Validazione | Valore di Default |
|---|---|:---:|---|---|
| `codiceFiscale` | `String` | Sì | Univoco, formato valido CF italiano | `null` |
| `nome` | `String` | Sì | Sola lettura (proveniente da SPID/CIE) | `null` |
| `cognome` | `String` | Sì | Sola lettura (proveniente da SPID/CIE) | `null` |
| `dataNascita` | `Date` | Sì | Calcolo età >= 65 anni | `null` |
| `comuneResidenza` | `String` | Sì | Deve essere "Trento" | `null` |
| `email` | `String` | Sì | Univoca, formato email valido | `null` |
| `telefono` | `String` | No | Univoco se presente, formato telefonico | `null` |
| `ruolo` | `String` | Sì | Enum: `['Utente', 'Addetto', 'Amministratore']` | `'Utente'` |
| `abilitato` | `Boolean` | Sì | Per Addetti richiede `true` (impostato da Admin) | `true` per Utenti, `false` di default per Addetti prima di abilitazione |

---

## 🌐 4. Contratto API (OpenAPI 3.0 / REST Contract)

### 4.1 Dettagli Endpoint
- **Metodo HTTP**: `POST`
- **Path**: `/api/v1/auth/spid-cie-login`
- **Autenticazione**: Nessuna (Pubblico)
- **Ruoli ammessi**: `[Utente anonimo]`

### 4.2 Specifica OAS3 (Estratto YAML)
```yaml
paths:
  /api/v1/auth/spid-cie-login:
    post:
      summary: "Autenticazione o registrazione tramite mock SPID/CIE"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - codiceFiscale
                - nome
                - cognome
                - dataNascita
                - comuneResidenza
                - email
              properties:
                codiceFiscale:
                  type: string
                nome:
                  type: string
                cognome:
                  type: string
                dataNascita:
                  type: string
                  format: date
                comuneResidenza:
                  type: string
                email:
                  type: string
                  format: email
                telefono:
                  type: string
      responses:
        '200':
          description: Login effettuato con successo
          content:
            application/json:
              schema:
                type: object
                properties:
                  token:
                    type: string
                  user:
                    type: object
        '201':
          description: Registrazione completata con successo
          content:
            application/json:
              schema:
                type: object
                properties:
                  token:
                    type: string
                  user:
                    type: object
        '403':
          description: Requisiti non soddisfatti (es. età < 65, residenza non a Trento, account addetto non abilitato)
        '409':
          description: Conflitto per unicità (email o codice fiscale già esistenti)
```

---

## 🔒 5. Invarianti di Business e Sicurezza

1. **Invariante 1 (Requisiti Anagrafici Rigidi)**: Un utente con ruolo `Utente` può essere registrato solo se possiede un'età $\ge 65$ anni e risulta residente nel Comune di Trento.
2. **Invariante 2 (Controllo Abilitazione Addetti)**: Gli account con ruolo `Addetto` non possono eseguire il login se il flag `abilitato` è `false` o se l'account è sospeso/disattivato dall'amministratore.
3. **Invariante 3 (Assenza di Password Locali)**: Il sistema non deve memorizzare o richiedere password locali, affidando l'identificazione interamente agli attributi SPID/CIE simulati.

---

## 🧪 6. Specifiche dei Test (Test-Driven Specification)

### 6.1 Casi di Test di Unità / Controller (`app/tests/auth.test.js`)
- [ ] **TC-01 (Happy Path Login)**: Accesso con credenziali SPID di utente esistente $\to$ HTTP 200 con token JWT.
- [ ] **TC-02 (Happy Path Registrazione)**: Nuova registrazione utente over 65 residente a Trento $\to$ HTTP 201 con token JWT.
- [ ] **TC-03 (Requisito Età Non Rispettato)**: Tentativo di registrazione con età $< 65$ $\to$ HTTP 403 Forbidden.
- [ ] **TC-04 (Residenza Non Valida)**: Tentativo di registrazione con residenza diversa da Trento $\to$ HTTP 403 Forbidden.
- [ ] **TC-05 (Addetto Non Abilitato)**: Tentativo di login addetto con `abilitato: false` $\to$ HTTP 403 Forbidden.
- [ ] **TC-06 (Conflitto Unicità)**: Tentativo di registrazione con email o codice fiscale duplicato $\to$ HTTP 409 Conflict.

---

## ⚠️ 7. Aree di Concern & Punti Ambigui
1. **Modalità di Test Mock SPID/CIE**: Poiché viene utilizzato un mock interattivo, si stabilisce che il payload inviato dal client simuli i parametri restituiti da un Identity Provider (SPID/CIE), includendo codice fiscale, data di nascita e comune di residenza.
2. **Separazione Accesso Admin**: Come da RF1.3, l'accesso amministrativo è isolato su un'interfaccia lato server dedicata e non fa parte del flusso pubblico SPID/CIE gestito in questa US.

---

## 🤖 8. Istruzioni per l'Agente AI (Prompting Guide)

```markdown
### 🎯 CONTESTO & OBIETTIVO
Stai implementando la feature definita nella specifica: "Registrazione e accesso con SPID o CIE e verifica requisiti" (ID: US-01).

### 📄 SPECIFICHE VINCOLANTI
- Rispetta fedelmente il contratto OpenAPI definito nella sezione 4.
- Rispetta il modello dati e le validazioni descritte nella sezione 3.
- Rispetta rigorosamente le invarianti di business descritte nella sezione 5.
- Implementa o aggiorna prima i test automatici descritti nella sezione 6 in `app/tests/auth.test.js`.

### 🛑 VINCOLI NON FUNZIONALI
- Stack: Node.js 22 (ES Modules), Express 5, Mongoose 8, Jest + Supertest.
- Non introdurre dipendenze non autorizzate nel `package.json`.
- Non rimuovere controlli di sicurezza o middleware di autenticazione.

### 🔄 WORKFLOW RICHIESTO
1. Proponi prima un Piano di Implementazione dettagliato (`implementation_plan.md`).
2. Attendi l'approvazione umana del piano.
3. Implementa i test (fallimento iniziale).
4. Implementa il codice applicativo (rotte, controller, modelli).
5. Esegui la suite `npm test` e verifica che tutti i test passino senza regressioni.
```

---

## ✅ 9. Checklist di Revisione Umana (*Human-in-the-Loop Gate*)

- [ ] I test automatici coprono tutti i criteri di accettazione Gherkin?
- [ ] I contratti API in `oas3.yaml` corrispondono esattamente all'implementazione?
- [ ] L'agente ha introdotto codice non necessario, ridondante o vulnerabile?
- [ ] La pipeline CI di GitHub Actions è completamente verde?
- [ ] La documentazione Swagger UI `/api-docs` è navigabile e aggiornata?
>>>>>>> Stashed changes
