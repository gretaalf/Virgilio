---
name: User Story
about: Template per creare una nuova User Story del backlog
title: "[US-XX] Titolo breve della User Story"
labels: user-story
assignees: ''
---

## User Story
**Come** <tipo di utente/attore>,
**voglio** <funzionalità desiderata>,
**per** <beneficio/obiettivo di business>.

## Riferimenti
* **Epica:** <Nome Epica>
* **Requisito/i:** FR-XX
* **Cartella Spec:** `specs/<epica>/us-xx-nome/`

## Criteri di Accettazione (Acceptance Criteria)
- [ ] **Dato** <contesto iniziale>, **quando** <azione eseguita>, **allora** <risultato atteso>.
- [ ] **Dato** <caso di errore>, **quando** <azione non valida>, **allora** <messaggio/stato di errore>.

## Task Tecnici
- [ ] Scrivere `spec.md` e `plan.md`
- [ ] Aggiornare contratto API in `docs/openapi3.yaml`
- [ ] Implementare endpoint/logica in `src/`
- [ ] Scrivere test unitari e di integrazione in `tests/`

## Definition of Done (DoD)
- [ ] Tutti i criteri di accettazione sono soddisfatti
- [ ] Test unitari e di integrazione scritti e passati (`npm test`)
- [ ] Documentazione (`spec.md`, `plan.md`, `openapi3.yaml`) aggiornata
- [ ] Pull Request revisionata e approvata su `develop`