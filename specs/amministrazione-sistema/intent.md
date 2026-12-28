<<<<<<< Updated upstream
# Intent: Amministrazione del sistema
Autore: Greta La Ferla. Stato: approvato.

## Problema
La piattaforma necessita di un'area amministrativa isolata e protetta per abilitare gli addetti comunali (che non possono registrarsi autonomamente), gestire o sospendere gli account degli utenti e degli impiegati, tracciare tutte le operazioni sensibili per conformità normativa e monitorare in futuro lo stato dei componenti e i costi del server LLM.

## Risultato atteso
L'amministratore, accedendo dall'interfaccia locale del server, crea, modifica, sospende, riattiva o elimina gli account degli addetti comunali (associandone codice fiscale, ruolo e funzionalità) e gestisce gli account degli utenti regolari (modifica dei soli recapiti non anagrafici, sospensione, riattivazione ed eliminazione con rimozione dei dati personali). Ogni operazione viene registrata in un log immutabile consultabile dall'amministratore. Il monitoraggio dello stato del sistema e dei costi LLM verrà completato nello Sprint 7 (US-25).

## Attori
Amministratore di sistema (principale).

## Riferimenti
RF1.3, RF15 (RF15.1, RF15.2, RF15.3), RF16, RNF3, RNF5, RNF11, UC-15, UC-16, US-24, US-25.

## Vincoli
- L'interfaccia amministrativa deve essere isolata, raggiungibile esclusivamente dalla macchina locale del server e non esposta su internet (RF1.3, RNF3).
- Gli addetti comunali non possono auto-registrarsi: l'accesso tramite SPID/CIE è consentito solo previa creazione e abilitazione dell'account da parte dell'amministratore tramite codice fiscale (RF1.2, RF15.1).
- L'amministratore non può creare né modificare i dati anagrafici degli utenti regolari provenienti dai servizi statali, ma solo email, telefono o stato dell'account (RF15.2).
- L'eliminazione di un account utente richiede conferma esplicita (RNF8) e comporta la cancellazione dei dati personali nel rispetto del GDPR (RNF5), mantenendo nel registro di audit il solo riferimento tecnico anonimizzato per 12 mesi (RF15.3, RNF5).
- Il monitoraggio dello stato dei componenti, dei consumi/costi del LLM e delle relative soglie (RF16 / US-25) è fuori scope per lo Sprint 1 ed è pianificato per lo Sprint 7.

## Domande aperte
- Come viene gestita tecnicamente l'autenticazione locale dell'amministratore sulla macchina del server (RF1.3), dato che l'accesso non passa da internet né dal flusso SPID/CIE pubblico?
- I tempi di conservazione di 12 mesi per i log delle operazioni amministrative (RNF5) sono definitivi o soggetti a modifica da parte del Comune?
=======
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
>>>>>>> Stashed changes
