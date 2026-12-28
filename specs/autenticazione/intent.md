<<<<<<< Updated upstream
# File Intent per RF1.1
Intent: Registrazione e login per utenti (SPID/CIE)
Autore: . Stato: bozza.
## Problema
Gli utenti anziani spesso hanno poca familiarità con la creazione e la gestione di account e password. Tuttavia, la piattaforma deve verificare con certezza che chi si registra sia effettivamente una persona di età pari o superiore a 65 anni e residente nel Comune di Trento, raccogliendo al contempo solo i recapiti strettamente necessari e il consenso esplicito al trattamento dei dati.
Risultato atteso
L'utente anonimo effettua l'accesso scegliendo tra SPID o CIE. Se l'identità statale è già associata a un account attivo, viene reindirizzato alle funzionalità utente (RF2–RF10). Se non è ancora registrata e rispetta i requisiti di idoneità (età $\ge$ 65 anni e residenza a Trento), visualizza la schermata di completamento della registrazione con i dati anagrafici precompilati in sola lettura, dove può inserire l'email, un numero di telefono facoltativo e accettare l'informativa sulla privacy. Se non rispetta i requisiti, risulta sospeso o si verifica un errore di connessione, il sistema blocca l'accesso e mostra un messaggio chiaro con le opzioni di recupero o ritorno al login.
## Attori
Utente anonimo / Utente anziano (principale); Servizi statali SPID/CIE (attore esterno).
## Riferimenti
RF1.1, RF2.1, RNF2, RNF3, RNF5, RNF8, RNF11, UC-01, US-01 (AC-US01-01…04), MU-Fig.1, MU-Fig.2, MU-Fig.3, MU-Fig.4, MU-Fig.5.
## Vincoli
Sia la registrazione sia il login devono avvenire esclusivamente tramite credenziali di livello statale (SPID o CIE), senza memorizzazione di password locali (RF1.1, RNF2, RNF3).
I requisiti di idoneità (età pari o superiore a 65 anni e residenza nel Comune di Trento) sono verificati automaticamente tramite i dati ricevuti dai servizi statali; in mancanza anche di uno solo di essi, la registrazione deve essere impedita (RF1.1).
I dati anagrafici recuperati dai servizi statali (nome, cognome, codice fiscale, indirizzo di residenza) sono precompilati e non modificabili dall'utente.
In fase di registrazione devono essere rispettati i vincoli di unicità nel database per codice fiscale, indirizzo e-mail e numero di telefono (se inserito) (RF1.1).
È obbligatorio raccogliere il consenso esplicito dell'utente al trattamento dei dati (informativa privacy) prima di completare la creazione del profilo (RF1.1, RNF5).
Le schermate di errore di idoneità (MU-Fig.3) e di registrazione (MU-Fig.2) devono includere un piccolo pulsante «Per gli addetti comunali» per informare eventuali dipendenti non abilitati a contattare l'amministratore (UC-01).
## Domande aperte
In caso di mancato rispetto dei requisiti di idoneità, l'utente può segnalare eventuali errori nei dati ricevuti da SPID/CIE o deve rivolgersi direttamente agli uffici comunali?
È prevista una verifica dell'indirizzo email (es. tramite link di conferma) al momento del completamento della registrazione oppure l'account è attivo immediatamente dopo l'accettazione della privacy?
=======
what: intent specifications for autenticazione epic (US-01)
id: INTENT-AUT-01

## overview
- epic: autenticazione
- scope: US-01 (Registrazione e Login con SPID/CIE, verifica automatica requisiti over 65 e residenza a Trento, gestione ruoli e errori).
- primary_actors: Utente anonimo, Utente (anziano), Addetto del Comune, Amministratore.

## objectives
1. Consentire l'accesso sicuro e standardizzato tramite SPID o CIE per tutti gli attori della piattaforma.
2. Gestire il flusso di prima registrazione per i cittadini over 65 residenti nel Comune di Trento, verificando automaticamente i requisiti anagrafici.
3. Garantire il blocco delle funzionalità riservate agli utenti non autenticati o non abilitati (es. addetti non ancora autorizzati dall'amministratore).
4. Isolare l'accesso amministrativo tramite interfaccia dedicata lato server.

## out_of_scope
- Gestione di password locali (non previste per conformità SPID/CIE).
- Modifica dei dati anagrafici statali post-registrazione (gestiti in sola lettura o tramite sistemi esterni).

## key_constraints
- RNF3: Cifratura dei dati sensibili e assenza di password locali.
- RNF5: Rispetto del GDPR (consenso privacy alla prima registrazione, minimizzazione dati).
- RNF11: Supporto multilingua (IT, EN, DE) selezionabile anche nella schermata di login.
>>>>>>> Stashed changes
