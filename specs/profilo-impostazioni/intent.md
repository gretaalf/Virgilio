# Intent: Profilo e impostazioni
Autore: Greta La Ferla. Stato: approvato.

## Problema
Gli utenti anziani registrati tramite SPID/CIE devono poter verificare i propri dati anagrafici, mantenere aggiornati i recapiti modificabili (email e numero di telefono) e controllare quali notifiche promemoria o informazioni personali includere nel report giornaliero, evitando sovraccarichi informativi e tutelando la propria privacy.

## Risultato atteso
L'utente autenticato consulta il proprio profilo (con i dati anagrafici ottenuti dai servizi statali in sola lettura) e aggiorna i propri recapiti nel rispetto dei vincoli di unicità. Inoltre, attraverso una pagina dedicata alle preferenze, attiva/disattiva e personalizza le categorie e l'anticipo dei promemoria e i singoli campi da includere nel report giornaliero. Nessuna modifica viene salvata senza conferma esplicita dell'utente.

## Attori
Utente anziano autenticato (principale).

## Riferimenti
RF2 (RF2.1, RF2.2), RF5, RF6.2, RNF3, RNF5, RNF8, UC-02, US-02, US-03.

## Vincoli
- I dati anagrafici provenienti da SPID/CIE (nome, cognome, codice fiscale, data di nascita, indirizzo di residenza) sono strettamente di sola lettura e non modificabili dall'utente (RF2.1).
- I recapiti modificabili (email e numero di telefono) devono rispettare i vincoli di unicità nel database (RF2.1).
- Ogni modifica al profilo o alle preferenze richiede una conferma esplicita prima del salvataggio (RF2.1, RF2.2, RNF8).
- Le preferenze salvate su promemoria e report devono essere rispettate rigorosamente da ogni futura generazione del report (RF5) e invio di notifiche (RF6.1), garantendo la minimizzazione dei dati (RNF5).
- La modifica vocale delle preferenze dei promemoria tramite Virgilio (RF6.2) è fuori scope per lo Sprint 1 e verrà collegata nello Sprint 2 con l'introduzione dell'assistente virtuale (US-04).
- Per lo Sprint 1, i valori ammessi sono `anticipoMinuti` intero `>= 0` (default `30`) e `numeroPromemoria` intero `>= 1` (default `1`) (RF6.2).

## Domande aperte
- Eventuale limite massimo per il tempo di anticipo e per il numero di promemoria per singola attività (da confermare con il Comune).