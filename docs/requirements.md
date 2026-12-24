## Attori
- **Utente anonimo**: cittadino non ancora autenticato che avvia l'accesso o la registrazione tramite SPID/CIE.
- **Utente (anziano)**: cittadino residente nel Comune di Trento con età $\ge 65$ anni registrato e autenticato nella piattaforma.
- **Addetto del Comune**: operatore comunale abilitato dall'amministratore alla gestione di sondaggi, statistiche, servizio pasti e segnalazioni di disagio.
- **Amministratore**: operatore tecnico con accesso esclusivo lato server per la gestione degli account, la consultazione dei log e il monitoraggio di sistema e costi LLM.
- **Sistemi esterni**: Servizi statali di identità digitale (SPID/CIE), Server LLM (assistente virtuale), Fonti istituzionali (es. bacheca Spazio Argento).


## Requisiti funzionali

### Utente anonimo
- **RF1 Registrazione e Login**: autenticazione tramite SPID/CIE e gestione dei permessi per ruolo (Utente, Addetto, Amministratore); blocco delle funzionalità riservate (RF2–RF16) agli utenti non autenticati e gestione degli errori di accesso.
  - **RF1.1 Registrazione e login per utenti**: accesso con SPID/CIE; se l'identità non è registrata, verifica automatica dell'idoneità (età $\ge 65$ anni e residenza nel Comune di Trento), completamento registrazione con email, telefono facoltativo e consenso privacy; vincoli di unicità su email, numero di telefono e codice fiscale.
  - **RF1.2 Login per addetti del Comune**: accesso con SPID/CIE previa abilitazione del codice fiscale e del ruolo da parte dell'amministratore (RF15.1); nessuna autoregistrazione consentita; blocco per account non abilitati, sospesi o disattivati.
  - **RF1.3 Login per amministratori (lato server)**: accesso esclusivo tramite interfaccia lato server separata e non esposta su internet.

### Utente (anziano)
- **RF2 Gestione del profilo e delle impostazioni**: consultazione e aggiornamento dei propri dati e preferenze.
  - **RF2.1 Gestione del profilo**: visualizzazione del profilo; i dati anagrafici provenienti da SPID/CIE sono di sola lettura; modifica dei recapiti modificabili nel rispetto dei vincoli di unicità.
  - **RF2.2 Impostazioni**: configurazione e salvataggio delle preferenze sul report giornaliero (RF5) e sui promemoria (RF6.2), rispettate in ogni generazione/invio.
- **RF3 Interazione con l'Assistente Virtuale**: accesso vocale e testuale all'assistente integrato (Virgilio), punto d'ingresso per calendario, report, promemoria, segnalazioni, guide alle procedure, bacheca eventi e sondaggi (RF2.2, RF4–RF10); gestione e notifica all'utente in caso di server LLM non raggiungibile.
- **RF4 Consultare il calendario**: gestione degli eventi personali, da bacheca (RF9.2) e da consegna pasti (RF13) tramite voce o interfaccia manuale.
  - **RF4.1 Consultare eventi preesistenti**: visualizzazione o ascolto degli eventi per periodo (giorno, settimana, mese o periodo richiesto a voce) e consultazione dei dettagli.
  - **RF4.2 Aggiungere eventi**: inserimento manuale o vocale con titolo, data, orario e campi opzionali (luogo, descrizione, promemoria RF6.1), salvato previa conferma dell'utente.
  - **RF4.3 Modificare o eliminare eventi**: modifica o rimozione degli eventi personali con aggiornamento/rimozione dei promemoria associati (RF6.1); gli eventi aggiunti da Spazio Argento (RF9.2) possono essere solo eliminati dal calendario; gli eventi inseriti dal Comune per i pasti (RF13) non sono né modificabili né eliminabili dall'utente.
- **RF5 Report Giornaliero**: riepilogo generato dall'assistente (ascoltabile a voce o leggibile in pagina dedicata) contenente, in base alle preferenze privacy configurate in RF2.2: eventi del calendario (RF4), eventi rilevanti di Spazio Argento (RF9.2), sondaggi attivi (RF10.1) e menù della settimana successiva se iscritto ai pasti (RF13).
- **RF6 Notifiche promemoria**: gestione e invio dei promemoria.
  - **RF6.1 Invio dei promemoria**: notifiche per eventi del calendario, eventi da bacheca salvati, disponibilità report giornaliero, consegne pasti ed esito segnalazioni di disagio; invio con anticipo configurabile per gli eventi; nessun invio per categorie disattivate.
  - **RF6.2 Impostazioni dei promemoria**: attivazione, disattivazione o modifica globale (tempo di anticipo e numero di avvisi per attività) tramite assistente o pagina impostazioni (RF2.2).
- **RF7 Segnalazione disagio**: invio di segnalazioni di disagio tramite dialogo vocale con Virgilio (con eventuali domande di chiarimento) oppure tramite modulo manuale, sempre previa conferma del riepilogo da parte dell'utente.
- **RF8 Guida alle procedure comunali**: consultazione delle guide alle procedure comunali tramite ricerca/lista manuale o richiesta vocale a Virgilio (con richiesta di ulteriori dettagli se la domanda è ambigua).
- **RF9 Lettura di bacheche ed eventi**: aggregazione automatica di eventi e comunicazioni da fonti istituzionali (in particolare Spazio Argento).
  - **RF9.1 Consultazione e filtri**: visualizzazione (vocale o testuale) di titolo, data, orario, luogo, costo e contatti, con possibilità di filtrare i risultati.
  - **RF9.2 Integrazione con calendario, promemoria e report**: aggiunta di un evento della bacheca al calendario personale (RF4.2) con eventuale promemoria (RF6.1) e inclusione degli eventi rilevanti nel report giornaliero (RF5).
- **RF10 Sondaggi e Statistiche**: partecipazione ai sondaggi comunali e consultazione dei risultati.
  - **RF10.1 Compilazione e conferma**: compilazione vocale o manuale dei sondaggi attivi (domande a scelta singola tra più opzioni o a risposta libera) con riepilogo e conferma; massimo una risposta per utente per sondaggio.
  - **RF10.2 Segnalazione e risultati**: consultazione (vocale o manuale) dei risultati dei soli sondaggi chiusi per cui il Comune ha abilitato la pubblicazione (RF11).

### Addetto del Comune
- **RF11 Creazione e gestione dei sondaggi**: creazione di sondaggi con titolo, domande (a scelta singola tra più opzioni o risposta libera), date di apertura/chiusura e visibilità dei risultati; gestione degli stati (`programmato`, `attivo`, `sospeso`, `chiuso`); modifica ed eliminazione consentite solo se il sondaggio non è chiuso e non ha ancora ricevuto risposte.
- **RF12 Visualizzazione di statistiche e risultati**: consultazione ed esportazione in file scaricabile delle statistiche d'uso (utenti, accessi, interazioni assistente per funzionalità e tempo, eventi salvati, segnalazioni) filtrabili per periodo e servizio, e dei risultati dei sondaggi filtrabili per stato; tutti i dati sono esposti esclusivamente in forma aggregata o anonimizzata.
- **RF13 Gestione pasti**: gestione del servizio di consegna pasti a domicilio per gli aventi diritto.
  - **RF13.1 Gestione degli iscritti**: elenco utenti con indirizzo di residenza e stato, ricerca per nome, abilitazione o disabilitazione (la disabilitazione rimuove le consegne future dal calendario e annulla le sospensioni individuali; la riabilitazione richiede nuova configurazione dei giorni).
  - **RF13.2 Gestione delle consegne**: impostazione dei giorni settimanali di consegna per utente; sospensione o ripristino per singole date (individuale o globale, dove il ripristino globale annulla anche le sospensioni individuali); aggiornamento automatico dei calendari utente (eventi non modificabili RF4.3) e dei relativi promemoria.
  - **RF13.3 Gestione del menù**: inserimento e modifica del menù della settimana successiva per i giorni con consegne attive, visibile in sola lettura agli utenti iscritti nel Report Giornaliero (RF5).
- **RF14 Gestione delle segnalazioni di disagio**: ricezione, filtro (intervallo date, stato, priorità) e ordinamento (data, priorità) delle segnalazioni; presa in carico esclusiva (blocco verso altri addetti), assegnazione priorità (`Alta`, `Media`, `Bassa`), note interne, avanzamento di stato (`ricevuta` $\rightarrow$ `in carico` $\rightarrow$ `risolta` $\rightarrow$ `chiusa` oppure rilascio a `ricevuta`), storico immutabile sulle segnalazioni chiuse e notifica dell'esito all'utente.

### Amministratore
- **RF15 Gestione account utenti e impiegati**: amministrazione degli account con rispetto dei vincoli di unicità (RF1.1).
  - **RF15.1 Gestione account impiegati comunali**: creazione (associando il codice fiscale per accesso SPID/CIE), modifica ruoli/permessi, sospensione, riattivazione ed eliminazione degli account degli addetti.
  - **RF15.2 Gestione account utenti**: consultazione, ricerca, sospensione, riattivazione, eliminazione (previa conferma, con rimozione dati personali GDPR) e modifica dei soli recapiti non anagrafici (email e telefono); nessuna creazione o modifica dei dati anagrafici statali.
  - **RF15.3 Tracciamento delle operazioni**: registro delle operazioni di gestione account (autore, data/ora, tipo operazione, account coinvolto) consultabile solo dagli amministratori.
- **RF16 Controllo funzionamento, connessioni e costi LLM**: monitoraggio tecnico ed economico tramite pagina dedicata con selettore lingua.
  - **RF16.1 Stato del sistema e delle connessioni**: verifica stato di applicazione, database, servizi SPID/CIE e server LLM, tempi medi di risposta e ripristino in caso di errore.
  - **RF16.2 Monitoraggio dei costi del LLM**: visualizzazione consumi (richieste, token) e costi aggregati per periodo e funzionalità (RF4–RF8) senza esporre il contenuto delle conversazioni; esportazione in PDF.
  - **RF16.3 Soglie e segnalazioni**: configurazione di soglie massime di consumo/costo con avviso e sospensione automatica dell'assistente al superamento; segnalazione tempestiva di malfunzionamenti del server LLM.


## Requisiti non funzionali
- **RNF1 Prestazioni**: feedback visivo entro $1\text{s}$ per le azioni utente (incluso indicatore di elaborazione LLM); caricamento pagine utente $< 2\text{s}$ e pagine addetti $\le 3\text{s}$; supporto ad almeno $200$ utenti simultanei.
- **RNF2 Estensibilità e interoperabilità**: aggiunta di nuove fonti eventi, servizi, guide e tipologie di sondaggio tramite configurazione; standard SPID/CIE; fornitore LLM sostituibile senza impattare le funzionalità utente; codice modulare coperto da test automatici.
- **RNF3 Sicurezza dei dati e degli accessi**: cifratura dei dati sensibili (anagrafici, segnalazioni, richieste LLM); nessuna memorizzazione di password locali (solo SPID/CIE); controllo accessi basato sui ruoli (RBAC) e interfaccia amministrativa isolata; log amministrativi privi del contenuto delle conversazioni.
- **RNF4 Sicurezza e affidabilità dell'assistente**: protezione da prompt injection su input utente e fonti esterne; risposte su procedure ed eventi basate esclusivamente su fonti istituzionali verificate, dichiarando esplicitamente l'eventuale assenza di dati.
- **RNF5 GDPR**: minimizzazione dei dati, consenso esplicito, diritto di accesso e cancellazione; eliminazione automatica previa notifica dopo $24$ mesi di inattività account; conservazione segnalazioni chiuse per $24$ mesi e log amministrativi per $12$ mesi; divieto di usare dati/conversazioni per addestrare modelli AI; cancellazione immediata dell'audio dopo la trascrizione; anonimizzazione di statistiche e sondaggi.
- **RNF6 Disponibilità e backup**: disponibilità $\ge 99,5\%$; continuità operativa delle funzioni manuali (calendario, promemoria, eventi) in caso di indisponibilità del server LLM; backup cifrato locale giornaliero e remoto settimanale con ripristino testato.
- **RNF7 Affidabilità delle notifiche e delle segnalazioni**: consegna promemoria e report entro $1\text{ minuto}$ dall'orario programmato nel $99\%$ dei casi con meccanismo di retry; nessuna perdita delle segnalazioni confermate e visualizzazione nell'interfaccia comunale entro $30\text{ secondi}$.
- **RNF8 Facilità d'uso e accessibilità**: completamento dei flussi critici $< 3\text{ minuti}$ al primo utilizzo senza documentazione; conferma esplicita per azioni irreversibili; testo ridimensionabile fino al $140\%$ (pulsante `A+`), alto contrasto, aree interattive $\ge 44\times44\text{ px}$ e compatibilità screen reader.
- **RNF9 Usabilità vocale**: riconoscimento vocale in italiano con $\text{WER} \le 15\%$ anche con pronuncia lenta e rumore domestico; sintesi vocale regolabile nella velocità; possibilità di interrompere l'assistente o passare al testo in qualsiasi momento.
- **RNF10 Compatibilità browser e dispositivi**: funzionamento coerente su ultime versioni di Chrome, Firefox, Edge e Safari (desktop, smartphone, tablet), con fallback completo alla modalità testuale se il browser non supporta riconoscimento vocale o microfono.
- **RNF11 Multilingua**: interfaccia disponibile in Italiano, Inglese e Tedesco (`IT | EN | DE`) per tutti i ruoli, selezionabile in ogni momento inclusa la schermata di login; riconoscimento vocale attivo esclusivamente in italiano.
- **RNF12 Controllo dei costi**: monitoraggio e limiti giornalieri/periodici configurabili per il consumo LLM; al superamento delle soglie, sospensione del solo assistente mantenendo attive tutte le funzionalità manuali.


## Use Case

| ID | Use Case | Attore principale | RF |
| :--- | :--- | :--- | :--- |
| UC-01 | Registrazione e Login (utenti, addetti, amministratore) | Utente anonimo | RF1 (RF1.1, RF1.2, RF1.3) |
| UC-02 | Gestione del profilo e delle impostazioni | Utente | RF2 (RF2.1, RF2.2) |
| UC-03 | Interazione con l'Assistente Virtuale | Utente | RF3 |
| UC-04 | Consultare e gestire il calendario (lettura, aggiunta, modifica/eliminazione) | Utente | RF4 (RF4.1, RF4.2, RF4.3) |
| UC-05 | Report Giornaliero | Utente | RF5 |
| UC-06 | Notifiche promemoria (invio e impostazioni) | Utente | RF6 (RF6.1, RF6.2) |
| UC-07 | Segnalazione disagio | Utente | RF7 |
| UC-08 | Guida alle procedure comunali | Utente | RF8 |
| UC-09 | Lettura di bacheche ed eventi (consultazione, filtri, aggiunta a calendario) | Utente | RF9 (RF9.1, RF9.2) |
| UC-10 | Sondaggi e Statistiche (compilazione e consultazione risultati) | Utente | RF10 (RF10.1, RF10.2) |
| UC-11 | Creazione e gestione dei sondaggi | Addetto del Comune | RF11 |
| UC-12 | Visualizzazione di statistiche e risultati | Addetto del Comune | RF12 |
| UC-13 | Gestione pasti (UC-13.1 iscritti, UC-13.2 consegne, UC-13.3 menù) | Addetto del Comune | RF13 (RF13.1, RF13.2, RF13.3) |
| UC-14 | Gestione delle segnalazioni di disagio | Addetto del Comune | RF14 |
| UC-15 | Gestione account utenti e impiegati (e registro operazioni) | Amministratore | RF15 (RF15.1, RF15.2, RF15.3) |
| UC-16 | Controllo funzionamento, connessioni e costi LLM | Amministratore | RF16 (RF16.1, RF16.2, RF16.3) |


## Product Backlog

### Epica: `autenticazione`
- **US-01** (Issue `#1`, Sprint 1, 8 SP): Registrarsi e accedere con SPID o CIE, con verifica di idoneità (età $\ge 65$ anni, residenza a Trento) — `RF1`, `UC-01`

### Epica: `profilo-impostazioni`
- **US-02** (Issue `#2`, Sprint 1, 3 SP): Consultare e modificare il profilo (dati anagrafici in sola lettura) — `RF2.1`, `UC-02`
- **US-03** (Issue `#3`, Sprint 1, 3 SP): Gestire le preferenze su promemoria e report giornaliero — `RF2.2`, `UC-02`

### Epica: `amministrazione-sistema`
- **US-24** (Issue `#24`, Sprint 1, 5 SP): Gestire gli account di utenti e addetti del Comune (amministratore) — `RF15`, `UC-15`
- **US-25** (Issue `#25`, Sprint 7, 8 SP): Monitorare lo stato del sistema e i costi del LLM (amministratore) — `RF16`, `UC-16`

### Epica: `assistente-virtuale`
- **US-04** (Issue `#4`, Sprint 2, 8 SP): Dialogare con l'assistente virtuale a voce o per testo — `RF3`, `UC-03`
- **US-13** (Issue `#13`, Sprint 5, 5 SP): Chiedere all'assistente come svolgere una procedura comunale — `RF8`, `UC-08`

### Epica: `calendario`
- **US-05** (Issue `#5`, Sprint 2, 3 SP): Consultare gli eventi del calendario per periodo — `RF4.1`, `UC-04`
- **US-06** (Issue `#6`, Sprint 3, 5 SP): Aggiungere un evento al calendario — `RF4.2`, `UC-04`
- **US-07** (Issue `#7`, Sprint 3, 5 SP): Modificare ed eliminare gli eventi del calendario — `RF4.3`, `UC-04`

### Epica: `segnalazioni-disagio`
- **US-12** (Issue `#12`, Sprint 2, 5 SP): Segnalare una situazione di disagio a voce o con modulo — `RF7`, `UC-07`
- **US-23** (Issue `#23`, Sprint 7, 8 SP): Prendere in carico e gestire le segnalazioni di disagio fino alla chiusura (addetto) — `RF14`, `UC-14`

### Epica: `bacheca-eventi`
- **US-14** (Issue `#14`, Sprint 3, 5 SP): Consultare con filtri comunicazioni ed eventi di Spazio Argento — `RF9.1`, `UC-09`
- **US-15** (Issue `#15`, Sprint 3, 3 SP): Aggiungere un evento della bacheca al calendario con promemoria — `RF9.2`, `UC-09`

### Epica: `report-promemoria`
- **US-08** (Issue `#8`, Sprint 4, 5 SP): Accedere e ascoltare il report giornaliero — `RF5`, `UC-05`
- **US-09** (Issue `#9`, Sprint 4, 3 SP): Personalizzare i campi del report giornaliero per privacy — `RF5`, `UC-05`
- **US-10** (Issue `#10`, Sprint 4, 8 SP): Ricevere i promemoria per eventi e servizi — `RF6.1`, `UC-06`
- **US-11** (Issue `#11`, Sprint 4, 3 SP): Gestire globalmente i promemoria (attivazione, anticipo) — `RF6.2`, `UC-06`

### Epica: `sondaggi-statistiche`
- **US-16** (Issue `#16`, Sprint 5, 5 SP): Compilare un sondaggio del Comune — `RF10.1`, `UC-10`
- **US-17** (Issue `#17`, Sprint 6, 3 SP): Consultare i risultati dei sondaggi chiusi — `RF10.2`, `UC-10`
- **US-18** (Issue `#18`, Sprint 5, 8 SP): Creare e gestire i sondaggi (addetto) — `RF11`, `UC-11`
- **US-19** (Issue `#19`, Sprint 6, 8 SP): Consultare ed esportare statistiche e risultati anonimizzati (addetto) — `RF12`, `UC-12`

### Epica: `servizio-pasti`
- **US-20** (Issue `#20`, Sprint 6, 3 SP): Abilitare e disabilitare gli iscritti al servizio pasti (addetto) — `RF13.1`, `UC-13`
- **US-21** (Issue `#21`, Sprint 6, 5 SP): Gestire giorni di consegna e sospensioni dei pasti (addetto) — `RF13.2`, `UC-13`
- **US-22** (Issue `#22`, Sprint 7, 3 SP): Inserire il menù settimanale (addetto) — `RF13.3`, `UC-13`