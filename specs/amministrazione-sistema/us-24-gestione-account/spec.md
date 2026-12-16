# US-24 – Gestione degli account da parte degli amministratori

## User story
Come amministratore, voglio poter monitorare e gestire gli account degli iscritti e degli addetti comunali alla piattaforma e visualizzare il registro delle operazioni, per garantire la sicurezza e il controllo degli accessi.

## Criteri di accettazione
- AC-US24-01: Given un amministratore autenticato, When consulta o modifica i dati non anagrafici (e-mail, numero di telefono) di un utente regolare, Then il sistema applica le modifiche rispettando i vincoli di unicità (200) o risponde 409 in caso di duplicato; i dati anagrafici restano di sola lettura.
- AC-US24-02: Given un amministratore autenticato, When sospende, riattiva o elimina (previa conferma) un account utente regolare, Then lo stato dell'account viene aggiornato o i dati personali vengono rimossi (200/204).
- AC-US24-03: Given un amministratore autenticato, When crea (associando codice fiscale e ruolo/funzionalità), modifica, sospende, riattiva o elimina un account di un addetto comunale, Then il sistema esegue l'operazione (201/200/204) impedendo codici fiscali duplicati (409).
- AC-US24-04: Given una qualsiasi operazione di creazione, modifica, sospensione, riattivazione o eliminazione eseguita da un amministratore, When viene completata, Then il sistema registra un'entry immutabile nel log (autore, data/ora, tipo operazione, account coinvolto) consultabile tramite endpoint dedicato (200).
- AC-US24-05: Given una richiesta alle API amministrative proveniente dalla rete pubblica o senza ruolo `amministratore`, When viene inviata, Then il sistema nega l'accesso (403).

## Architettura (impatto sul diagramma dei componenti)


## Classi (impatto sul diagramma delle classi)


## API endpoint


## Schema DB


## Aree di concern

