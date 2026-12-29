# Virgilio

Piattaforma web full-stack con assistente virtuale vocale e testuale progettata per supportare le persone anziane (over 65) residenti nel Comune di Trento nella gestione della vita quotidiana e nell'accesso ai servizi comunali. Virgilio previene il rischio di esclusione dai servizi e isolamento sociale, offrendo un'interfaccia accessibile guidata da un assistente virtuale basato su LLM.


**Team di sviluppo:**
* Sonia Brunelli
* Greta La Ferla
* Gioele Bellani

---

## 📐 Architettura e Modelli UML

### Stack Tecnologico
* **Backend:** API RESTful stateless basata su **Node.js (ES Modules)** e **Express 5**, con persistenza su **MongoDB** tramite **Mongoose ODM**.
  * Integrazione **Gemini API** per conversazione con l'assistente virtuale.
  * Autenticazione basata su **JSON Web Token (JWT)**
* **Frontend:** Single Page Application (SPA) reattiva realizzata con **Vue 3** (Composition/Options API), **Vite**, e **Vue Router**.
* **Test:** Test di unità e di integrazione con **Jest** e **Supertest**.
* **Specifica API:** Documentazione automatica ed interattiva con **OpenAPI 3.0** (oas3.yaml).

### Diagrammi UML
I diagrammi dei componenti e delle classi vengono aggiornati al termine di ogni sprint e salvati nella cartella [`docs/diagrams/`](docs/diagrams)

---

## 📋 Product Backlog & 🔄 Sprint

Il progetto è articolato in **10 epiche** e **25 User Story** (per un totale di **128 Story Point**), pianificate su **7 sprint** con una capacità del team stimata in **20 SP per sprint**:

| Sprint | Epiche coinvolte | User Story pianificate | SP totali |
| :--- | :--- | :--- | :---: |
| **Sprint 1** | `autenticazione`, `profilo-impostazioni`, `amministrazione-sistema` | US-01, US-02, US-03, US-24 | 19 |
| **Sprint 2** | `assistente-virtuale`, `calendario`, `segnalazioni-disagio` | US-04, US-05, US-12 | 16 |
| **Sprint 3** | `calendario`, `bacheca-eventi` | US-06, US-07, US-14, US-15 | 18 |
| **Sprint 4** | `report-promemoria` | US-08, US-09, US-10, US-11 | 19 |
| **Sprint 5** | `assistente-virtuale`, `sondaggi-statistiche` | US-13, US-16, US-18 | 18 |
| **Sprint 6** | `sondaggi-statistiche`, `servizio-pasti` | US-17, US-19, US-20, US-21 | 19 |
| **Sprint 7** | `servizio-pasti`, `segnalazioni-disagio`, `amministrazione-sistema` | US-22, US-23, US-25 | 19 |

Il dettaglio completo e lo stato di avanzamento sono mantenuti in [`docs/backlog.md`](docs/backlog.md).

---

## 🌿 Git Workflow & Convenzioni di Progetto

* **Branching (GitFlow):**
  * `main`: Ramo di produzione stabile; ogni merge attiva la pipeline CI/CD.
  * `develop`: Ramo di integrazione degli sprint.
  * `feature/us-NN-slug`: Ramo dedicato a ciascuna User Story, aperto da `develop` e reintegrato tramite Pull Request con code review obbligatoria di almeno un altro membro del team.

* **Specification Driven Development & TDD:**
  * Ogni epica ha un file `specs/<epica>/intent.md`; ogni User Story ha `spec.md` e `plan.md` approvati prima dello sviluppo.
  * I test di accettazione (`tests/<epica>/us-NN.test.js`) vengono scritti prima del codice citando esplicitamente gli ID `AC-USXX-YY`.
  * **Conventional Commits:** Tutti i commit seguono il formato `<tipo>: <descrizione>` (es. `feat:`, `fix:`, `test:`, `docs:`, `chore:`), aggiungendo il riferimento `(#issue)` quando il commit è legato a una User Story o a una modifica tracciata su GitHub.

---

## 🚀 Guida all'Installazione, Configurazione ed Esecuzione
