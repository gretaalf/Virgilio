# Intent: Amministrazione-Sistema

## Panoramica dell'Epica
L'epica **Amministrazione-Sistema** gestisce le funzionalità riservate agli amministratori tecnici della piattaforma Virgilio. Comprende la gestione degli account degli utenti (anziani) e degli addetti del Comune (creazione, abilitazione, sospensione, modifica recapiti, eliminazione e conformità GDPR), il tracciamento delle operazioni amministrative (audit log) e il monitoraggio tecnico ed economico del sistema e dei costi LLM.

## Requisiti di Riferimento
- **RF15**: Gestione account utenti e impiegati (RF15.1, RF15.2, RF15.3).
- **RF16**: Controllo funzionamento, connessioni e costi LLM (RF16.1, RF16.2, RF16.3).
- **UC-015**: Gestione account utenti e impiegati (e registro operazioni).
- **UC-016**: Controllo funzionamento, connessioni e costi LLM.
- **Backlog**: US-24 (Gestione account) e US-25 (Monitoraggio sistema e costi LLM).

## Obiettivi e Scope
1. **Gestione Account Addetti**: Permettere all'amministratore di abilitare il codice fiscale per l'accesso SPID/CIE degli addetti comunali, gestirne i ruoli, sospendere o riattivare gli account.
2. **Gestione Account Utenti**: Consultare, ricercare, sospendere, riattivare o eliminare gli account degli utenti anziani (con rimozione dati GDPR) e modificare i recapiti non anagrafici (email, telefono).
3. **Tracciamento Operazioni (Audit Log)**: Mantenere un registro immutabile su collezione dedicata nel database e consultabile esclusivamente dagli amministratori di tutte le operazioni di gestione account (autore, timestamp, tipo operazione, account coinvolto).
4. **Monitoraggio e Costi LLM**: Monitorare lo stato di salute dei servizi (DB, SPID/CIE, server LLM), i consumi/costi delle richieste LLM e configurare le soglie di sicurezza/sospensione automatica.
