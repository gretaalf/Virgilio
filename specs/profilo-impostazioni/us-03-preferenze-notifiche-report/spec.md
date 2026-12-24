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
- Componente `Profilo e Impostazioni`, sottomodulo preferenze, esposto tramite le interfacce `/users/me/preferences`.
- Utilizza il middleware di autenticazione JWT esistente per verificare che la richiesta provenga da un utente autenticato con ruolo `utente`.
- Il frontend aggiunge la vista `PreferencesView` (rif. MU-Fig.14), accessibile dalla sezione "Servizi e Impostazioni" e dal link "Scegli cosa includere nel Report" del Report Giornaliero.

## Classi (impatto sul diagramma delle classi)
- `UserPreferences` (sotto-documento o entità collegata a `User`): promemoriaAttivi, categoriePromemoria, anticipoDefaultMinuti, numeroPromemoria, reportAttivo, campiReportInclusi.
- `PreferencesController`: getPreferences(req), updatePreferences(req).
- `PreferencesService`: getByUserId(userId), updateByUserId(userId, dati).

## API endpoint
- `GET /api/v1/users/me/preferences` (auth: JWT ruolo `utente`): 200 con le preferenze attuali; 401 senza token valido; 403 se ruolo non `utente`.
- `PUT /api/v1/users/me/preferences` (auth: JWT ruolo `utente`): 200 con le preferenze aggiornate; 400 se i valori non sono validi (es. anticipo negativo o campi sconosciuti); 401 senza token valido; 403 se ruolo non `utente`.

## Schema DB
- Collezione `UserPreferences` (oppure sotto-documento embedded in `Users`):
  - `userId` (ObjectId, ref `Users`, unico)
  - `promemoria`: `{ attivo: Boolean (default true), categorie: { pasti: Boolean, segnalazioni: Boolean }, anticipoMinuti: Number (default 30), numeroPromemoria: Number (default 1) }`
  - `reportGiornaliero`: `{ attivo: Boolean (default true), campi: { calendario: Boolean, bacheca: Boolean, sondaggi: Boolean, menuPasti: Boolean } }`
- Differenza rispetto alle classi: `PreferencesController` e `PreferencesService` non sono persistiti.
