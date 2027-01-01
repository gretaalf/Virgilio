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
