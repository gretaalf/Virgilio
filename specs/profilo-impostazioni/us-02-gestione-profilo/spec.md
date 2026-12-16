# US-02 – Consultazione e modifica del profilo utente
## User story
Come utente autenticato, voglio consultare e modificare le informazioni del mio profilo in modo da mantenere i miei dati personali aggiornati.

## Criteri di accettazione
- AC-US02-01: L'utente autenticato può visualizzare i dati anagrafici ottenuti dai servizi statali e gli altri dati personali associati al proprio profilo.
- AC-US02-02: I dati anagrafici ottenuti dai servizi statali sono di sola lettura e non possono essere modificati.
- AC-US02-03: L'utente può modificare i soli dati per cui è prevista la possibilità di aggiornamento.
- AC-US02-04: Le modifiche vengono salvate solo dopo la conferma dell'utente; se l'utente non conferma, il profilo non viene modificato.
- AC-US02-05: Il sistema rispetta i vincoli di unicità anche in fase di modifica e, in caso di violazione, fornisce un messaggio di errore adeguato.

## Architettura (impatto sul diagramma dei componenti)
- Componente <NomeComponente>, sottomodulo <nome-sottomodulo>, con le interfacce <interfaccia/endpoint/evento>.
- Integrazioni o servizi coinvolti (es. mailer, storage, servizio esterno, middleware): <dettaglio>.
- Frontend (se coinvolto): <NomeView / componente UI>.
- *(Oppure scrivere esplicitamente: "Nessun impatto sui componenti del sistema.")*

## Classi (impatto sul diagramma delle classi)
- <NomeClasseEntity>: <attributo1>, <attributo2>, <attributo3>.
- <NomeController>: <metodo1(params)>, <metodo2(params)>.
- <NomeService>: <metodo1(params)>, <metodo2(params)>.
- <AltraClasse/Helper>: <metodo(params)>.
- *(Oppure scrivere esplicitamente: "Nessun impatto sul diagramma delle classi.")*

## API endpoint
- <METODO> /api/v1/<risorsa>: <codice successo> <dettaglio payload/risposta>; <codice errore 1> <condizione>; <codice errore 2> <condizione>.
- *(Oppure indicare esplicitamente se non espone nuovi endpoint HTTP.)*

## Schema DB
- <NomeTabella/Collezione>: <campo1> (<vincolo/tipo>), <campo2> (<vincolo/tipo>), <stato/enum>.
- Differenza rispetto alle classi: <classi/servizi/controller/utility non persistiti o campi derivati>.
- *(Oppure indicare esplicitamente se non modifica lo schema DB.)*