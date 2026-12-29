# Product Backlog 

- **Capacità stimata del team**: 20 SP
- **Totale**: 25 User Story (128 SP)

| US | User Story | Epica | RF | UC | Dipende da | Issue | SP | Sprint | Stato |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| **US-01** | Registrarsi e accedere con SPID o CIE, con verifica di idoneità (età ≥ 65 anni, residenza a Trento) | `autenticazione` | RF1 | UC-01 | - | 1 | 8 | Sprint 1 | TODO |
| **US-02** | Consultare e modificare il profilo (dati anagrafici in sola lettura) | `profilo-impostazioni` | RF2.1 | UC-02 | US-01 | 2 | 3 | Sprint 1 | TODO |
| **US-03** | Gestire le preferenze su promemoria e report giornaliero | `profilo-impostazioni` | RF2.2 | UC-02 | US-01 | 3 | 3 | Sprint 1 | IN REVIEW |
| **US-24** | Gestire gli account di utenti e addetti del Comune (amministratore) | `amministrazione-sistema` | RF15 | UC-15 | US-01 | 24 | 5 | Sprint 1 | TODO |
| **US-04** | Dialogare con l'assistente virtuale a voce o per testo | `assistente-virtuale` | RF3 | UC-03 | US-01 | 4 | 8 | Sprint 2 | TODO |
| **US-05** | Consultare gli eventi del calendario per periodo | `calendario` | RF4.1 | UC-04 | US-01 | 5 | 3 | Sprint 2 | TODO |
| **US-12** | Segnalare una situazione di disagio a voce o con modulo | `segnalazioni-disagio` | RF7 | UC-07 | US-01 | 12 | 5 | Sprint 2 | TODO |
| **US-06** | Aggiungere un evento al calendario | `calendario` | RF4.2 | UC-04 | US-05 | 6 | 5 | Sprint 3 | TODO |
| **US-07** | Modificare ed eliminare gli eventi del calendario | `calendario` | RF4.3 | UC-04 | US-06 | 7 | 5 | Sprint 3 | TODO |
| **US-14** | Consultare con filtri comunicazioni ed eventi di Spazio Argento | `bacheca-eventi` | RF9.1 | UC-09 | US-01 | 14 | 5 | Sprint 3 | TODO |
| **US-15** | Aggiungere un evento della bacheca al calendario con promemoria | `bacheca-eventi` | RF9.2 | UC-09 | US-06, US-14 | 15 | 3 | Sprint 3 | TODO |
| **US-08** | Accedere e ascoltare il report giornaliero | `report-promemoria` | RF5 | UC-05 | US-03, US-05 | 8 | 5 | Sprint 4 | TODO |
| **US-09** | Personalizzare i campi del report giornaliero per privacy | `report-promemoria` | RF5 | UC-05 | US-03, US-08 | 9 | 3 | Sprint 4 | TODO |
| **US-10** | Ricevere i promemoria per eventi e servizi | `report-promemoria` | RF6.1 | UC-06 | US-03, US-06 | 10 | 8 | Sprint 4 | TODO |
| **US-11** | Gestire globalmente i promemoria (attivazione, anticipo) | `report-promemoria` | RF6.2 | UC-06 | US-03, US-10 | 11 | 3 | Sprint 4 | TODO |
| **US-13** | Chiedere all'assistente come svolgere una procedura comunale | `assistente-virtuale` | RF8 | UC-08 | US-04 | 13 | 5 | Sprint 5 | TODO |
| **US-16** | Compilare un sondaggio del Comune | `sondaggi-statistiche` | RF10.1 | UC-10 | US-18 | 16 | 5 | Sprint 5 | TODO |
| **US-18** | Creare e gestire i sondaggi (addetto) | `sondaggi-statistiche` | RF11 | UC-11 | US-01 | 18 | 8 | Sprint 5 | TODO |
| **US-17** | Consultare i risultati dei sondaggi chiusi | `sondaggi-statistiche` | RF10.2 | UC-10 | US-16, US-18 | 17 | 3 | Sprint 6 | TODO |
| **US-19** | Consultare ed esportare statistiche e risultati anonimizzati (addetto) | `sondaggi-statistiche` | RF12 | UC-12 | US-18 | 19 | 8 | Sprint 6 | TODO |
| **US-20** | Abilitare e disabilitare gli iscritti al servizio pasti (addetto) | `servizio-pasti` | RF13.1 | UC-13 | US-01 | 20 | 3 | Sprint 6 | TODO |
| **US-21** | Gestire giorni di consegna e sospensioni dei pasti (addetto) | `servizio-pasti` | RF13.2 | UC-13 | US-05, US-20 | 21 | 5 | Sprint 6 | TODO |
| **US-22** | Inserire il menù settimanale (addetto) | `servizio-pasti` | RF13.3 | UC-13 | US-08, US-20 | 22 | 3 | Sprint 7 | TODO |
| **US-23** | Prendere in carico e gestire le segnalazioni di disagio fino alla chiusura (addetto) | `segnalazioni-disagio` | RF14 | UC-14 | US-12 | 23 | 8 | Sprint 7 | TODO |
| **US-25** | Monitorare lo stato del sistema e i costi del LLM (amministratore) | `amministrazione-sistema` | RF16 | UC-16 | US-04, US-24 | 25 | 8 | Sprint 7 | TODO |