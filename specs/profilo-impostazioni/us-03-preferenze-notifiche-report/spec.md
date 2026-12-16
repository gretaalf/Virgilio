# US-03 – Gestione delle preferenze su promemoria e report giornaliero

## User story
Come utente autenticato, voglio accedere a una pagina dedicata alle preferenze per configurare i promemoria e il report giornaliero secondo le mie esigenze e la mia privacy.

## Criteri di accettazione
- AC-US03-01: Given un utente autenticato, When accede alla pagina delle preferenze, Then il sistema risponde 200 e restituisce le impostazioni attuali.
- AC-US03-02: Given la pagina delle preferenze, When viene caricata, Then mostra lo stato di attivazione, le categorie di avvisi e il tempo di anticipo dei promemoria (RF6.2), oltre all'attivazione e ai singoli campi includibili nel report giornaliero (RF5).
- AC-US03-03: Given nuove preferenze valide selezionate dall'utente, When l'utente conferma il salvataggio, Then il sistema risponde 200, aggiorna le preferenze e le applica alle future generazioni del report e invii di notifiche.
- AC-US03-04: Given modifiche non confermate dall'utente, When non viene inviata conferma esplicita, Then le preferenze salvate sul server restano invariate.
- AC-US03-05: Given una richiesta alle API delle preferenze senza token valido o con ruolo non utente, When viene inviata, Then il sistema risponde 401 o 403.

## Architettura (impatto sul diagramma dei componenti)


## Classi (impatto sul diagramma delle classi)


## API endpoint


## Schema DB
