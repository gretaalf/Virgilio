<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { getToken } from '@/utils/session';

// Payload REST di GET/PUT /api/v1/users/me/preferences (US-03): tutti i campi
// difensivi, perche' il parsing della response e' difensivo (nullable).
interface PreferencesResponse {
  promemoria?: {
    attivo?: boolean;
    categorie?: { pasti?: boolean; segnalazioni?: boolean };
    anticipoMinuti?: number;
    numeroPromemoria?: number;
  };
  reportGiornaliero?: {
    attivo?: boolean;
    campi?: {
      calendario?: boolean;
      bacheca?: boolean;
      sondaggi?: boolean;
      menuPasti?: boolean;
    };
  };
}

const ENDPOINT = '/api/v1/users/me/preferences';

const preferenze = reactive({
  promemoria: {
    attivo: true,
    categorie: { pasti: true, segnalazioni: true },
    anticipoMinuti: 30,
    numeroPromemoria: 1,
  },
  reportGiornaliero: {
    attivo: true,
    campi: { calendario: true, bacheca: true, sondaggi: true, menuPasti: true },
  },
});

const caricamento = ref(true);
const salvataggio = ref(false);
const messaggioConferma = ref('');
const messaggioErrore = ref('');

function intestazioni() {
  // getToken() sonda sessionStorage e localStorage: Login.vue (us-01)
  // persiste il JWT in sessionStorage, non in localStorage.
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function applicaPreferenze(dati: PreferencesResponse | null) {
  if (!dati) return;
  if (dati.promemoria) {
    preferenze.promemoria.attivo = dati.promemoria.attivo ?? true;
    preferenze.promemoria.categorie = {
      pasti: dati.promemoria.categorie?.pasti ?? true,
      segnalazioni: dati.promemoria.categorie?.segnalazioni ?? true,
    };
    preferenze.promemoria.anticipoMinuti = dati.promemoria.anticipoMinuti ?? 30;
    preferenze.promemoria.numeroPromemoria = dati.promemoria.numeroPromemoria ?? 1;
  }
  if (dati.reportGiornaliero) {
    preferenze.reportGiornaliero.attivo = dati.reportGiornaliero.attivo ?? true;
    preferenze.reportGiornaliero.campi = {
      calendario: dati.reportGiornaliero.campi?.calendario ?? true,
      bacheca: dati.reportGiornaliero.campi?.bacheca ?? true,
      sondaggi: dati.reportGiornaliero.campi?.sondaggi ?? true,
      menuPasti: dati.reportGiornaliero.campi?.menuPasti ?? true,
    };
  }
}

function costruisciPayload() {
  return {
    promemoria: {
      attivo: preferenze.promemoria.attivo,
      categorie: {
        pasti: preferenze.promemoria.categorie.pasti,
        segnalazioni: preferenze.promemoria.categorie.segnalazioni,
      },
      anticipoMinuti: preferenze.promemoria.anticipoMinuti,
      numeroPromemoria: preferenze.promemoria.numeroPromemoria,
    },
    reportGiornaliero: {
      attivo: preferenze.reportGiornaliero.attivo,
      campi: {
        calendario: preferenze.reportGiornaliero.campi.calendario,
        bacheca: preferenze.reportGiornaliero.campi.bacheca,
        sondaggi: preferenze.reportGiornaliero.campi.sondaggi,
        menuPasti: preferenze.reportGiornaliero.campi.menuPasti,
      },
    },
  };
}

function gestisciErroreResponse(status: number, dati: { error?: string } | null) {
  if (status === 401) {
    messaggioErrore.value = 'Sessione non valida o scaduta: effettua nuovamente il login per accedere alle preferenze.';
  } else if (status === 403) {
    messaggioErrore.value = 'Accesso non autorizzato: questa sezione è riservata agli utenti.';
  } else if (status === 400) {
    messaggioErrore.value = (dati && dati.error) || 'Valori non validi: controlla i campi inseriti e riprova.';
  } else {
    messaggioErrore.value = (dati && dati.error) || `Errore del server (${status}). Riprova più tardi.`;
  }
}

function gestisciErroreRete() {
  messaggioErrore.value = 'Errore di rete: impossibile contattare il server. Verifica la connessione e riprova.';
}

async function caricaPreferenze() {
  caricamento.value = true;
  messaggioConferma.value = '';
  messaggioErrore.value = '';
  try {
    const res = await fetch(ENDPOINT, { method: 'GET', headers: intestazioni() });
    const dati = await res.json().catch(() => null);
    if (!res.ok) {
      gestisciErroreResponse(res.status, dati);
      return;
    }
    applicaPreferenze(dati);
  } catch (err) {
    gestisciErroreRete();
  } finally {
    caricamento.value = false;
  }
}

async function salvaPreferenze() {
  salvataggio.value = true;
  messaggioConferma.value = '';
  messaggioErrore.value = '';
  try {
    const res = await fetch(ENDPOINT, {
      method: 'PUT',
      headers: intestazioni(),
      body: JSON.stringify(costruisciPayload()),
    });
    const dati = await res.json().catch(() => null);
    if (!res.ok) {
      gestisciErroreResponse(res.status, dati);
      return;
    }
    applicaPreferenze(dati);
    messaggioConferma.value = 'Preferenze salvate con successo.';
  } catch (err) {
    gestisciErroreRete();
  } finally {
    salvataggio.value = false;
  }
}

onMounted(caricaPreferenze);
</script>

<template>
  <main class="preferenze">
    <h1>Preferenze su promemoria e report giornaliero</h1>
    <p class="intro">
      Scegli come ricevere i promemoria e quali informazioni includere nel report giornaliero.
      Le modifiche vengono salvate solo quando premi il pulsante in fondo alla pagina.
    </p>

    <p v-if="caricamento" class="stato" role="status" aria-live="polite">
      Caricamento delle preferenze in corso…
    </p>

    <div v-if="messaggioConferma" class="messaggio conferma" role="status" aria-live="polite">
      {{ messaggioConferma }}
    </div>

    <div v-if="messaggioErrore" class="messaggio errore" role="alert" aria-live="assertive">
      {{ messaggioErrore }}
    </div>

    <form v-if="!caricamento" @submit.prevent="salvaPreferenze">
      <fieldset class="sezione">
        <legend>Promemoria</legend>

        <div class="controllo">
          <label class="interruttore" for="promemoria-attivo">
            <input
              id="promemoria-attivo"
              v-model="preferenze.promemoria.attivo"
              type="checkbox"
              role="switch"
            />
            <span>Attiva i promemoria</span>
          </label>
        </div>

        <div class="gruppo">
          <h2>Categorie di avvisi</h2>
          <div class="controllo">
            <label class="interruttore" for="promemoria-pasti">
              <input
                id="promemoria-pasti"
                v-model="preferenze.promemoria.categorie.pasti"
                type="checkbox"
                role="switch"
                :disabled="!preferenze.promemoria.attivo"
              />
              <span>Pasti</span>
            </label>
          </div>
          <div class="controllo">
            <label class="interruttore" for="promemoria-segnalazioni">
              <input
                id="promemoria-segnalazioni"
                v-model="preferenze.promemoria.categorie.segnalazioni"
                type="checkbox"
                role="switch"
                :disabled="!preferenze.promemoria.attivo"
              />
              <span>Segnalazioni</span>
            </label>
          </div>
        </div>

        <div class="campi-numerici">
          <div class="controllo">
            <label for="anticipo-minuti">Anticipo dei promemoria (minuti)</label>
            <input
              id="anticipo-minuti"
              v-model.number="preferenze.promemoria.anticipoMinuti"
              type="number"
              min="0"
              step="1"
              inputmode="numeric"
              :disabled="!preferenze.promemoria.attivo"
            />
            <p class="aiuto">Inserisci un numero intero uguale o maggiore di 0.</p>
          </div>
          <div class="controllo">
            <label for="numero-promemoria">Numero di promemoria</label>
            <input
              id="numero-promemoria"
              v-model.number="preferenze.promemoria.numeroPromemoria"
              type="number"
              min="1"
              step="1"
              inputmode="numeric"
              :disabled="!preferenze.promemoria.attivo"
            />
            <p class="aiuto">Inserisci un numero intero uguale o maggiore di 1.</p>
          </div>
        </div>
      </fieldset>

      <fieldset class="sezione">
        <legend>Report giornaliero</legend>

        <div class="controllo">
          <label class="interruttore" for="report-attivo">
            <input
              id="report-attivo"
              v-model="preferenze.reportGiornaliero.attivo"
              type="checkbox"
              role="switch"
            />
            <span>Attiva il report giornaliero</span>
          </label>
        </div>

        <div class="gruppo">
          <h2>Campi includibili nel report</h2>
          <div class="controllo">
            <label class="interruttore" for="report-calendario">
              <input
                id="report-calendario"
                v-model="preferenze.reportGiornaliero.campi.calendario"
                type="checkbox"
                role="switch"
                :disabled="!preferenze.reportGiornaliero.attivo"
              />
              <span>Calendario</span>
            </label>
          </div>
          <div class="controllo">
            <label class="interruttore" for="report-bacheca">
              <input
                id="report-bacheca"
                v-model="preferenze.reportGiornaliero.campi.bacheca"
                type="checkbox"
                role="switch"
                :disabled="!preferenze.reportGiornaliero.attivo"
              />
              <span>Bacheca</span>
            </label>
          </div>
          <div class="controllo">
            <label class="interruttore" for="report-sondaggi">
              <input
                id="report-sondaggi"
                v-model="preferenze.reportGiornaliero.campi.sondaggi"
                type="checkbox"
                role="switch"
                :disabled="!preferenze.reportGiornaliero.attivo"
              />
              <span>Sondaggi</span>
            </label>
          </div>
          <div class="controllo">
            <label class="interruttore" for="report-menu-pasti">
              <input
                id="report-menu-pasti"
                v-model="preferenze.reportGiornaliero.campi.menuPasti"
                type="checkbox"
                role="switch"
                :disabled="!preferenze.reportGiornaliero.attivo"
              />
              <span>Menu pasti</span>
            </label>
          </div>
        </div>
      </fieldset>

      <button type="submit" class="pulsante-conferma" :disabled="salvataggio">
        {{ salvataggio ? 'Salvataggio in corso…' : 'Conferma e Salva Preferenze' }}
      </button>
    </form>
  </main>
</template>

<style scoped>
.preferenze {
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem 1.5rem 3rem;
  font-size: 1.125rem;
  line-height: 1.6;
  color: #16232e;
  background: #f4f7fa;
}

h1 {
  font-size: 2rem;
  margin-bottom: 0.75rem;
}

h2 {
  font-size: 1.3rem;
  margin: 1.25rem 0 0.75rem;
}

.intro {
  font-size: 1.15rem;
  margin-bottom: 1.5rem;
}

.stato {
  padding: 1rem 1.25rem;
  border: 2px solid #4a6b85;
  border-radius: 8px;
  background: #e8f1f8;
}

.messaggio {
  padding: 1rem 1.25rem;
  border-radius: 8px;
  border-left: 6px solid;
  font-size: 1.15rem;
  font-weight: 600;
  margin-bottom: 1.25rem;
}

.conferma {
  background: #e6f6ec;
  border-color: #0b5d2b;
  color: #083f1e;
}

.errore {
  background: #fff0f0;
  border-color: #9b1c1c;
  color: #7a1010;
}

.sezione {
  border: 2px solid #8aa3b8;
  border-radius: 10px;
  background: #ffffff;
  padding: 1.5rem;
  margin: 0 0 1.5rem;
}

legend {
  font-size: 1.45rem;
  font-weight: 700;
  padding: 0 0.5rem;
}

.gruppo {
  border-top: 2px solid #d3dee8;
  margin-top: 1.25rem;
}

.controllo {
  margin: 0.85rem 0;
}

.interruttore {
  display: inline-flex;
  align-items: center;
  gap: 0.85rem;
  min-height: 48px;
  padding: 0.5rem 0.75rem;
  font-size: 1.15rem;
  font-weight: 600;
  cursor: pointer;
}

.interruttore input[type='checkbox'] {
  width: 28px;
  height: 28px;
  accent-color: #005a9c;
  cursor: pointer;
}

.interruttore input:disabled + span,
input:disabled {
  opacity: 0.65;
}

label:not(.interruttore) {
  display: block;
  font-size: 1.15rem;
  font-weight: 600;
  margin-bottom: 0.4rem;
}

input[type='number'] {
  width: 100%;
  max-width: 12rem;
  min-height: 52px;
  padding: 0.5rem 0.75rem;
  font-size: 1.2rem;
  color: #16232e;
  background: #ffffff;
  border: 2px solid #40586d;
  border-radius: 8px;
}

.aiuto {
  font-size: 1rem;
  color: #33485a;
  margin: 0.35rem 0 0;
}

.campi-numerici {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem 2.5rem;
  border-top: 2px solid #d3dee8;
  margin-top: 1.25rem;
  padding-top: 0.5rem;
}

.pulsante-conferma {
  min-height: 60px;
  padding: 0.75rem 2rem;
  font-size: 1.25rem;
  font-weight: 700;
  color: #ffffff;
  background: #005a9c;
  border: 2px solid #003f6e;
  border-radius: 10px;
  cursor: pointer;
}

.pulsante-conferma:hover:not(:disabled) {
  background: #00477c;
}

.pulsante-conferma:disabled {
  background: #6c7f90;
  cursor: not-allowed;
}

:focus-visible {
  outline: 4px solid #b35900;
  outline-offset: 2px;
}
</style>
