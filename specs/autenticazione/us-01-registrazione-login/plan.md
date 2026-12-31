what: implementation plan for US-01 (Registrazione e Login SPID/CIE)
id: PLAN-AUT-US01

## tasks
1. task_id: 1
   description: Scrittura dei test automatici per US-01 in tests/autenticazione/us-01.test.js
   files_to_create:
     - tests/autenticazione/us-01.test.js
   files_to_modify: []
   dependencies: []
   associated_acs:
     - AC-US01-01
     - AC-US01-02
     - AC-US01-03
     - AC-US01-04
     - AC-US01-05
     - AC-US01-06

2. task_id: 2
   description: Implementazione del modello Mongoose User con validazioni e indici di unicità
   files_to_create:
     - src/models/user.model.js
   files_to_modify: []
   dependencies: [1]
   associated_acs:
     - AC-US01-02
     - AC-US01-06

3. task_id: 3
   description: Implementazione della logica di autenticazione e registrazione nel controller e rotte auth
   files_to_create:
     - src/controllers/auth.controller.js
     - src/routes/auth.routes.js
   files_to_modify:
     - src/app.js
   dependencies: [2]
   associated_acs:
     - AC-US01-01
     - AC-US01-02
     - AC-US01-03
     - AC-US01-04
     - AC-US01-05
     - AC-US01-06

4. task_id: 4
   description: Aggiornamento del contratto OpenAPI in docs/openapi3.yaml
   files_to_create: []
   files_to_modify:
     - docs/openapi3.yaml
   dependencies: [3]
   associated_acs:
     - AC-US01-01
     - AC-US01-02
     - AC-US01-03
     - AC-US01-04
     - AC-US01-05
     - AC-US01-06

## test_specification
- Test file: `tests/autenticazione/us-01.test.js`
- Framework: Jest + Supertest
- Test cases:
  - TC-01: Happy Path Login Utente (verifica AC-US01-01) -> HTTP 200 con JWT e ruolo 'Utente'.
  - TC-02: Happy Path Registrazione (verifica AC-US01-02) -> HTTP 201 con JWT per over 65 residente a Trento.
  - TC-03: Requisito Età Non Rispettato (verifica AC-US01-03) -> HTTP 403 per età < 65.
  - TC-04: Rifiuto Residenza Non Valida (verifica AC-US01-03) -> HTTP 403 per comune diverso da Trento.
  - TC-05: Happy Path Login Addetto (verifica AC-US01-04) -> HTTP 200 con JWT e ruolo 'Addetto'.
  - TC-06: Account Sospeso (verifica AC-US01-05) -> HTTP 403 per `stato == 'Sospeso`.
  - TC-07: Account Disattivato (verifica AC-US01-05) -> HTTP 403 per `stato == 'Disattivato`.
  - TC-08: Conflitto Unicità (verifica AC-US01-06) -> HTTP 409 per email o numero di telefono duplicato.