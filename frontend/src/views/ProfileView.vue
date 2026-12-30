<script setup lang="ts">
// US-02 — "Il mio profilo" (rif. MU-Fig.15).
// I dati arrivano da GET /api/v1/users/me/profile al mount; le modifiche ai
// recapiti restano SOLO locali finché l'utente non conferma esplicitamente
// il riepilogo (Estensione 2): nessun auto-save, nessun debounce, nessun
// altro tipo di richiesta HTTP in fase di digitazione.

import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { extractError, getProfile, putProfile, type ProfileResponse } from '@/api/profile'
import { getToken } from '@/utils/session'

type Recapiti = ProfileResponse['recapiti']
type Anagrafica = ProfileResponse['anagraficaStatale']

interface Feedback {
  kind: 'success' | 'error' | 'info'
  text: string
}

const loading = ref(true)
const saving = ref(false)
const feedback = ref<Feedback | null>(null)

const anagrafica = ref<Anagrafica | null>(null)
const recapiti = reactive<Recapiti>({ email: '', telefono: '' })

// Valori effettivamente salvati sul server: base del confronto per il riepilogo.
const saved = reactive<Recapiti>({ email: '', telefono: '' })

const dialogOpen = ref(false)
const dialogEl = ref<HTMLDialogElement | null>(null)

const RECAPITO_LABELS: Record<keyof Recapiti, string> = {
  email: 'Indirizzo e-mail',
  telefono: 'Numero di telefono',
}

// Differenze locali non ancora salvate (campi modificati dall'utente).
const changes = computed(() => {
  const list: { field: keyof Recapiti; label: string; oldValue: string; newValue: string }[] = []
  for (const field of ['email', 'telefono'] as const) {
    if (recapiti[field].trim() !== saved[field].trim()) {
      list.push({
        field,
        label: RECAPITO_LABELS[field],
        oldValue: saved[field] || '—',
        newValue: recapiti[field].trim() || '—',
      })
    }
  }
  return list
})

function setFeedback(kind: Feedback['kind'], text: string) {
  feedback.value = { kind, text }
}

function describeHttpError(status: number, body: Record<string, unknown>): string {
  switch (status) {
    case 400:
      return extractError(body, 'I dati inseriti non sono validi. Controlla e-mail e telefono.')
    case 401:
      return 'Sessione non valida o scaduta. Accedi nuovamente.'
    case 403:
      return 'Non sei autorizzato a modificare il profilo.'
    case 409:
      return extractError(
        body,
        'L’e-mail o il numero di telefono inserito è già in uso da un altro utente.',
      )
    default:
      return extractError(body, 'Si è verificato un errore imprevisto. Riprova più tardi.')
  }
}

async function loadProfile() {
  loading.value = true
  feedback.value = null
  const token = getToken()
  if (!token) {
    loading.value = false
    setFeedback('error', 'Sessione non valida o scaduta. Accedi nuovamente.')
    return
  }
  try {
    const { status, body } = await getProfile(token)
    if (status !== 200) {
      setFeedback('error', describeHttpError(status, body))
      loading.value = false
      return
    }
    const profile = body as unknown as ProfileResponse
    anagrafica.value = profile.anagraficaStatale
    recapiti.email = profile.recapiti.email ?? ''
    recapiti.telefono = profile.recapiti.telefono ?? ''
    saved.email = recapiti.email
    saved.telefono = recapiti.telefono
  } catch {
    setFeedback('error', 'Impossibile contattare il server. Verifica la connessione.')
  }
  loading.value = false
}

onMounted(loadProfile)

// Pressione di "Salva Modifiche Profilo": mostra il riepilogo delle modifiche.
// Nessuna richiesta HTTP viene inviata in questo momento (Estensione 2).
async function onSalvaClick() {
  feedback.value = null
  if (changes.value.length === 0) {
    setFeedback('info', 'Non ci sono modifiche da salvare.')
    return
  }
  dialogOpen.value = true
  await nextTick()
  dialogEl.value?.showModal()
}

// Conferma esplicita dal riepilogo: SOLO ORA viene inviata la PUT,
// contenente esclusivamente i recapiti modificati.
async function onConferma() {
  if (saving.value) return
  saving.value = true
  const payload: Partial<Recapiti> = {}
  for (const change of changes.value) {
    payload[change.field] = recapiti[change.field].trim()
  }
  try {
    const { status, body } = await putProfile(getToken() ?? '', payload)
    if (status === 200) {
      const profile = body as unknown as ProfileResponse
      // Il server è la fonte di verità: riallinea i campi ai valori salvati.
      if (profile?.recapiti) {
        recapiti.email = profile.recapiti.email ?? recapiti.email
        recapiti.telefono = profile.recapiti.telefono ?? recapiti.telefono
      }
      saved.email = recapiti.email
      saved.telefono = recapiti.telefono
      setFeedback('success', 'Le modifiche al profilo sono state salvate con successo.')
      closeDialog()
    } else {
      setFeedback('error', describeHttpError(status, body))
    }
  } catch {
    setFeedback('error', 'Impossibile contattare il server. Verifica la connessione.')
  }
  saving.value = false
}

// Annullamento (Espandi/Esc/Annulla): nessuna richiesta PUT viene inviata.
function onCancela() {
  closeDialog()
  setFeedback('info', 'Operazione annullata: nessuna modifica inviata.')
}

function closeDialog() {
  dialogOpen.value = false
  if (dialogEl.value?.open) dialogEl.value.close()
}
</script>

<template>
  <main class="profilo">
    <h1>Il mio profilo</h1>

    <p v-if="loading" class="stato" role="status">Caricamento profilo…</p>

    <div
      v-if="feedback"
      class="messaggio"
      :class="`messaggio--${feedback.kind}`"
      :role="feedback.kind === 'error' ? 'alert' : 'status'"
    >
      {{ feedback.text }}
    </div>

    <template v-if="!loading && anagrafica">
      <!-- (a) Riquadro in evidenza, dati anagrafici statali in sola lettura -->
      <section class="riquadro riquadro--sola-lettura" aria-labelledby="titolo-anagrafica">
        <header class="riquadro__testa">
          <h2 id="titolo-anagrafica">Dati anagrafici (SPID / CIE)</h2>
          <span class="badge">Sola lettura — non modificabili</span>
        </header>
        <p class="riquadro__nota">
          Questi dati provengono dai servizi statali e non possono essere modificati qui.
        </p>
        <dl class="griglia-dati">
          <div class="dato">
            <dt>Nome</dt>
            <dd>{{ anagrafica.nome }}</dd>
          </div>
          <div class="dato">
            <dt>Cognome</dt>
            <dd>{{ anagrafica.cognome }}</dd>
          </div>
          <div class="dato">
            <dt>Codice fiscale</dt>
            <dd class="mono">{{ anagrafica.codiceFiscale }}</dd>
          </div>
          <div class="dato">
            <dt>Residenza</dt>
            <dd>{{ anagrafica.residenza }}</dd>
          </div>
        </dl>
      </section>

      <!-- (b) Riquadro "Recapiti Modificabili" -->
      <section class="riquadro" aria-labelledby="titolo-recapiti">
        <h2 id="titolo-recapiti">Recapiti Modificabili</h2>
        <form
          class="modifiche"
          @submit.prevent="onSalvaClick"
        >
          <div class="campo">
            <label for="campo-telefono">Numero di telefono</label>
            <input
              id="campo-telefono"
              v-model="recapiti.telefono"
              type="tel"
              autocomplete="tel"
              inputmode="tel"
              placeholder="Es. 0612345678"
            />
          </div>
          <div class="campo">
            <label for="campo-email">Indirizzo e-mail</label>
            <input
              id="campo-email"
              v-model="recapiti.email"
              type="email"
              autocomplete="email"
              inputmode="email"
              placeholder="Es. mario.rossi@esempio.it"
            />
          </div>

          <!-- (c) Salvataggio con conferma esplicita del riepilogo -->
          <button type="submit" class="btn btn--primario" :disabled="saving">
            Salva Modifiche Profilo
          </button>
        </form>
      </section>
    </template>

    <!-- Riepilogo delle modifiche: la PUT parte solo alla conferma.
         <dialog> nativo: nascosto finché showModal() non viene chiamato;
         Esc viene intercettato da @cancel e trattato come annullamento. -->
    <dialog
      ref="dialogEl"
      class="riepilogo"
      aria-labelledby="titolo-riepilogo"
      @cancel="onCancela"
    >
      <h2 id="titolo-riepilogo">Riepilogo delle modifiche</h2>
      <p>Controlla le modifiche prima di salvarle. Nessun dato è stato ancora inviato.</p>
      <table class="tabella-riepilogo">
        <thead>
          <tr>
            <th scope="col">Campo</th>
            <th scope="col">Valore attuale</th>
            <th scope="col">Nuovo valore</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="change in changes" :key="change.field">
            <th scope="row">{{ change.label }}</th>
            <td>{{ change.oldValue }}</td>
            <td class="nuovo">{{ change.newValue }}</td>
          </tr>
        </tbody>
      </table>
      <div class="riepilogo__azioni">
        <button type="button" class="btn" :disabled="saving" @click="onCancela">Annulla</button>
        <button type="button" class="btn btn--primario" :disabled="saving" @click="onConferma">
          {{ saving ? 'Salvataggio…' : 'Conferma e salva' }}
        </button>
      </div>
    </dialog>
  </main>
</template>

<style scoped>
/* Stili pensati per utenti 65+: testo grande, alto contrasto,
   spaziatura generosa, bersagli ampi, focus ben visibile. */
.profilo {
  max-width: 46rem;
  margin: 0 auto;
  padding: 2rem 1.25rem 4rem;
  font-size: 1.2rem;
  line-height: 1.6;
  color: #1a1a1a;
}

h1 {
  font-size: 2rem;
  margin: 0 0 1.5rem;
}

h2 {
  font-size: 1.5rem;
  margin: 0 0 0.5rem;
}

.stato {
  font-size: 1.25rem;
}

.messaggio {
  border-radius: 10px;
  padding: 1rem 1.25rem;
  margin: 0 0 1.5rem;
  border: 2px solid transparent;
  font-size: 1.15rem;
}
.messaggio--success {
  background: #e7f6ec;
  border-color: #1e7e34;
  color: #14522b;
}
.messaggio--error {
  background: #fdeaea;
  border-color: #b02a2a;
  color: #7a1d1d;
}
.messaggio--info {
  background: #eaf1fb;
  border-color: #2a5db0;
  color: #1d3f7a;
}

.riquadro {
  border: 2px solid #c9ccd1;
  border-radius: 14px;
  background: #ffffff;
  padding: 1.5rem;
  margin: 0 0 2rem;
}

/* Riquadro dati statali "in evidenza" (MU-Fig.15) */
.riquadro--sola-lettura {
  border-color: #2a5db0;
  border-left-width: 10px;
  background: #f2f6fd;
}

.riquadro__testa {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.75rem;
}

.badge {
  background: #2a5db0;
  color: #ffffff;
  border-radius: 999px;
  padding: 0.2rem 0.9rem;
  font-size: 1rem;
  font-weight: 600;
  white-space: nowrap;
}

.riquadro__nota {
  color: #444;
  font-size: 1.05rem;
  margin: 0.25rem 0 1rem;
}

.griglia-dati {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
  gap: 1rem;
  margin: 0;
}

.dato dt {
  font-size: 1rem;
  font-weight: 600;
  color: #333;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}
.dato dd {
  margin: 0.15rem 0 0;
  font-size: 1.35rem;
}

.mono {
  font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
  letter-spacing: 0.06em;
}

.campo {
  margin: 0 0 1.5rem;
}
.campo label {
  display: block;
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0 0 0.4rem;
}
.campo input {
  width: 100%;
  box-sizing: border-box;
  font-size: 1.3rem;
  padding: 0.75rem 0.9rem;
  border: 2px solid #5f6368;
  border-radius: 10px;
  background: #ffffff;
  color: #1a1a1a;
}

input:focus-visible,
button:focus-visible {
  outline: 4px solid #b3d4ff;
  outline-offset: 2px;
}

.btn {
  font-size: 1.25rem;
  font-weight: 600;
  padding: 0.85rem 1.6rem;
  border-radius: 10px;
  border: 2px solid #5f6368;
  background: #ffffff;
  color: #1a1a1a;
  cursor: pointer;
  min-height: 3.2rem;
}
.btn:hover {
  background: #f0f0f0;
}
.btn--primario {
  background: #1a4d8f;
  border-color: #1a4d8f;
  color: #ffffff;
}
.btn--primario:hover {
  background: #143d73;
}
.btn:disabled {
  opacity: 0.6;
  cursor: default;
}

.riepilogo {
  border: none;
  border-radius: 14px;
  padding: 2rem;
  max-width: 36rem;
  width: calc(100% - 2rem);
  font-size: 1.15rem;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.3);
}
.riepilogo::backdrop {
  background: rgba(0, 0, 0, 0.55);
}
.riepilogo h2 {
  margin-top: 0;
}

.tabella-riepilogo {
  width: 100%;
  border-collapse: collapse;
  margin: 1.25rem 0;
}
.tabella-riepilogo th,
.tabella-riepilogo td {
  text-align: left;
  padding: 0.6rem 0.75rem;
  border-bottom: 1px solid #d5d8dc;
  font-size: 1.1rem;
  word-break: break-word;
}
.tabella-riepilogo thead th {
  background: #f2f6fd;
}
.tabella-riepilogo .nuovo {
  font-weight: 700;
}

.riepilogo__azioni {
  display: flex;
  justify-content: flex-end;
  gap: 0.9rem;
  flex-wrap: wrap;
}
</style>
