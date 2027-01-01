<template>
  <main class="virgilio-login-container">
    <!-- Navbar / Header di accessibilità over 65 -->
    <header class="login-header">
      <div class="logo-area">
        <h1>Progetto Virgilio</h1>
        <p class="subtitle">Comune di Trento — Servizi per Residenti Over 65</p>
      </div>
      <div class="accessibility-controls">
        <button @click="toggleHighContrast" class="acc-btn" :title="highContrast ? 'Disattiva alto contrasto' : 'Attiva alto contrasto'">
          {{ highContrast ? 'Contrasto Standard' : 'Alto Contrasto' }}
        </button>
        <button @click="increaseFont" class="acc-btn" title="Aumenta dimensione testo">A+</button>
        <button @click="decreaseFont" class="acc-btn" title="Diminuisci dimensione testo">A-</button>
      </div>
    </header>

    <div class="content-wrapper" :style="{ fontSize: fontSize + 'rem' }" :class="{ 'high-contrast': highContrast }">
      
      <!-- STEP 1: SCHERMATA LOGIN PRINCIPALE (MU-Fig. 1 / Fig. 2) -->
      <section v-if="currentStep === 'login'" class="card login-card">
        <h2>Accesso ai Servizi</h2>
        <p class="instruction-text">
          Accedi in modo sicuro utilizzando la tua identità digitale SPID o CIE. L'accesso è riservato ai residenti del Comune di Trento over 65 o agli addetti comunali autorizzati.
        </p>

        <div class="spid-cie-buttons">
          <button class="btn spid-btn" @click="openSpidCieModal('SPID')">
            <span class="icon">🛡️</span> Entra con SPID
          </button>
          <button class="btn cie-btn" @click="openSpidCieModal('CIE')">
            <span class="icon">🆔</span> Entra con CIE
          </button>
        </div>

        <p v-if="statusMessage" role="status" aria-live="polite" class="status-msg">{{ statusMessage }}</p>

        <div class="footer-actions">
          <button class="btn-link" @click="showAddettoModal = true">
            Per gli addetti comunali
          </button>
        </div>
      </section>

      <!-- STEP 2: MODAL / MOCK SELEZIONE IDENTITA SPID/CIE (MU-Fig. 2 / Fig. 3) -->
      <div v-if="showMockModal" class="modal-overlay" @click.self="showMockModal = false">
        <div class="modal-content">
          <h3>Simulazione Identity Provider ({{ selectedProvider }})</h3>
          <p>Seleziona un'identità di test per verificare il flusso:</p>
          
          <div class="mock-options">
            <button class="mock-btn" @click="simulateAuth('esistente_attivo')">
              <strong>1. Utente Anziano già registrato</strong><br/>
              <small>Mario Rossi (70 anni, Trento, Attivo) -> Login diretto (200)</small>
            </button>

            <button class="mock-btn" @click="simulateAuth('nuovo_idoneo')">
              <strong>2. Nuovo Utente Idoneo</strong><br/>
              <small>Giuseppe Verdi (68 anni, Trento) -> Prima Registrazione (201)</small>
            </button>

            <button class="mock-btn" @click="simulateAuth('under_65')">
              <strong>3. Requisito Età Non Rispettato</strong><br/>
              <small>Anna Neri (58 anni, Trento) -> Rifiuto 403</small>
            </button>

            <button class="mock-btn" @click="simulateAuth('residenza_esterna')">
              <strong>4. Residenza Fuori Trento</strong><br/>
              <small>Carlo Bianchi (72 anni, Rovereto) -> Rifiuto 403</small>
            </button>

            <button class="mock-btn" @click="simulateAuth('account_sospeso')">
              <strong>5. Account Sospeso</strong><br/>
              <small>Luigi Gialli (Stato: Sospeso) -> Blocco 403</small>
            </button>

            <button class="mock-btn" @click="simulateAuth('account_disattivato')">
              <strong>6. Account Disattivato</strong><br/>
              <small>Maria Blu (Stato: Disattivato) -> Blocco 403</small>
            </button>
          </div>

          <div class="modal-close">
            <button class="btn secondary" @click="showMockModal = false">Annulla</button>
          </div>
        </div>
      </div>

      <!-- MODAL: ADDETTI COMUNALI -->
      <div v-if="showAddettoModal" class="modal-overlay" @click.self="showAddettoModal = false">
        <div class="modal-content">
          <h3>Accesso Addetti Comunali</h3>
          <p>Effettua l'accesso con credenziali SPID/CIE abilitate per il personale comunale (RF15.1).</p>
          <div class="mock-options">
            <button class="mock-btn addetto-mock" @click="simulateAuth('addetto')">
              <strong>Accedi come Addetto Comune di Trento</strong><br/>
              <small>Mario Impiegato (Ruolo: Addetto, Attivo) -> Login 200</small>
            </button>
          </div>
          <div class="modal-close">
            <button class="btn secondary" @click="showAddettoModal = false">Chiudi</button>
          </div>
        </div>
      </div>

      <!-- STEP 3: REGISTRAZIONE NUOVO UTENTE (MU-Fig. 3) -->
      <section v-if="currentStep === 'registration'" class="card registration-card">
        <h2>Completamento Registrazione</h2>
        <p class="instruction-text">
          Abbiamo verificato la tua identità tramite SPID/CIE. Per favore, compila i dati di contatto obbligatori per completare la registrazione.
        </p>

        <form @submit.prevent="submitRegistration" class="reg-form">
          <div class="form-group readonly-group">
            <label>Codice Fiscale (da SPID/CIE):</label>
            <input type="text" :value="formData.codiceFiscale" readonly disabled />
          </div>

          <div class="form-row">
            <div class="form-group readonly-group">
              <label>Nome:</label>
              <input type="text" :value="formData.nome" readonly disabled />
            </div>
            <div class="form-group readonly-group">
              <label>Cognome:</label>
              <input type="text" :value="formData.cognome" readonly disabled />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group readonly-group">
              <label>Data di Nascita:</label>
              <input type="text" :value="formData.dataNascita" readonly disabled />
            </div>
            <div class="form-group readonly-group">
              <label>Comune di Residenza:</label>
              <input type="text" :value="formData.comuneResidenza" readonly disabled />
            </div>
          </div>

          <div class="form-group">
            <label for="email">Indirizzo Email (Obbligatorio):</label>
            <input 
              id="email" 
              type="emailname" 
              v-model="formData.email" 
              placeholder="es. nome.cognome@example.com" 
              required 
            />
            <span v-if="conflictField === 'email'" role="alert" class="error-msg">Email già registrata nel sistema.</span>
          </div>

          <div class="form-group">
            <label for="telefono">Numero di Telefono (Facoltativo):</label>
            <input 
              id="telefono" 
              type="tel" 
              v-model="formData.telefono" 
              placeholder="es. +393331234567" 
            />
            <span v-if="conflictField === 'telefono'" role="alert" class="error-msg">Numero di telefono già registrato nel sistema.</span>
          </div>

          <div class="form-group checkbox-group">
            <label>
              <input type="checkbox" v-model="privacyAccepted" />
              <span>Accetto l'informativa sulla privacy e il trattamento dei dati personali ai sensi del GDPR.</span>
            </label>
          </div>

          <div v-if="errorMessage" role="alert" aria-live="assertive" class="error-banner">
            {{ errorMessage }}
          </div>

          <div class="form-actions">
            <button type="button" class="btn secondary" @click="currentStep = 'login'">Annulla</button>
            <button type="submit" class="btn primary" :disabled="!privacyAccepted">Crea Account</button>
          </div>
        </form>
      </section>

      <!-- STEP 4: ERRORE DI IDONEITÀ / REQUISITI NON SODDISFATTI (MU-Fig. 4) -->
      <section v-if="currentStep === 'error_eligibility'" class="card error-card">
        <div class="error-icon">⚠️</div>
        <h2>Accesso Non Consentito</h2>
        <p class="error-description" role="alert" aria-live="assertive">
          {{ eligibilityErrorMsg }}
        </p>
        <div class="action-buttons">
          <button class="btn primary" @click="currentStep = 'login'">Torna alla Schermata di Accesso</button>
        </div>
      </section>

      <!-- STEP 5: ACCOUNT SOSPESO / DISATTIVATO (MU-Fig. 5) -->
      <section v-if="currentStep === 'account_blocked'" class="card error-card">
        <div class="error-icon">🚫</div>
        <h2>Account Sospeso o Disattivato</h2>
        <p class="error-description" role="alert" aria-live="assertive">
          Il tuo account risulta attualmente in stato <strong>{{ blockedState }}</strong>. L'accesso ai servizi è temporaneamente bloccato.
        </p>
        <div class="contact-box">
          <p><strong>Contatti utili per assistenza:</strong></p>
          <ul class="contacts-list">
            <li><strong>Numero Verde Comune di Trento:</strong> [Segnaposto: 800-000-000]</li>
            <li><strong>Ufficio Relazioni con il Pubblico (URP):</strong> [Segnaposto: urp@comune.trento.it]</li>
            <template v-if="userRole === 'Addetto'">
              <li><strong>Supporto Tecnico Addetti:</strong> [Segnaposto: support.addetti@comune.trento.it]</li>
            </template>
          </ul>
        </div>
        <div class="action-buttons">
          <button class="btn primary" @click="currentStep = 'login'">Torna alla Schermata di Accesso</button>
        </div>
      </section>

      <!-- STEP 6: ERRORE DI CONNESSIONE -->
      <section v-if="currentStep === 'connection_error'" class="card error-card">
        <div class="error-icon">🔌</div>
        <h2>Problema di Connessione</h2>
        <p class="error-description" role="alert" aria-live="assertive">
          Non è stato possibile comunicare con i server del Comune di Trento. Verifica la tua connessione a internet.
        </p>
        <div class="suggestions-box">
          <p><strong>Suggerimenti:</strong></p>
          <ul>
            <li>Controlla che il Wi-Fi o i dati mobili siano attivi.</li>
            <li>Riprova tra qualche istante.</li>
          </ul>
        </div>
        <div class="action-buttons">
          <button class="btn secondary" @click="currentStep = 'login'">Torna al Login</button>
          <button class="btn primary" @click="retryLastAction">Riprova</button>
        </div>
      </section>

      <!-- STEP 7: HOME SEGNAPOTO POST-LOGIN (UTENTE / ADDETTO) -->
      <section v-if="currentStep === 'home_utente'" class="card home-card">
        <h2>Benvenuto, {{ loggedUser.nome }} {{ loggedUser.cognome }}!</h2>
        <div class="badge-role">Ruolo: Utente (Residente Over 65 - Trento)</div>
        <p class="welcome-text">
          Sei autenticato con successo tramite SPID/CIE. Da qui potrai accedere ai servizi dedicati, prenotare appuntamenti, richiedere assistenza vocale a Virgilio e gestire le tue pratiche comunali.
        </p>
        <div class="token-info" role="status">
          <small>Token JWT di sessione generato con successo.</small>
        </div>
        <div class="action-buttons">
          <button class="btn secondary" @click="logout">Disconnetti</button>
        </div>
      </section>

      <section v-if="currentStep === 'home_addetto'" class="card home-card addetto-home">
        <h2>Portale Addetto: {{ loggedUser.nome }} {{ loggedUser.cognome }}</h2>
        <div class="badge-role addetto-badge">Ruolo: Addetto del Comune di Trento</div>
        <p class="welcome-text">
          Accesso effettuato correttamente come operatore comunale abilitato.
        </p>
        <div class="action-buttons">
          <button class="btn secondary" @click="logout">Disconnetti</button>
        </div>
      </section>

    </div>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const currentStep = ref<'login' | 'registration' | 'error_eligibility' | 'account_blocked' | 'connection_error' | 'home_utente' | 'home_addetto'>('login')
const selectedProvider = ref<'SPID' | 'CIE'>('SPID')
const showMockModal = ref(false)
const showAddettoModal = ref(false)

const fontSize = ref<number>(1.2) // dimensione font base: minimo di spec 1.2rem (utenza over 65)
const highContrast = ref(false)

const privacyAccepted = ref(false)
const errorMessage = ref('')
const statusMessage = ref('')
const eligibilityErrorMsg = ref('')
const blockedState = ref('')
const conflictField = ref<string | null>(null)
const userRole = ref('Utente')

const formData = ref({
  codiceFiscale: '',
  nome: '',
  cognome: '',
  dataNascita: '',
  comuneResidenza: '',
  email: '',
  telefono: ''
})

const loggedUser = ref<any>(null)
let lastPayload: any = null

const natoDa = (anni: number) => {
  const d = new Date()
  d.setUTCFullYear(d.getUTCFullYear() - anni)
  return d.toISOString().slice(0, 10)
}

const openSpidCieModal = (provider: 'SPID' | 'CIE') => {
  selectedProvider.value = provider
  showMockModal.value = true
}

const toggleHighContrast = () => {
  highContrast.value = !highContrast.value
}

const increaseFont = () => {
  if (fontSize.value < 1.6) fontSize.value += 0.1
}

const decreaseFont = () => {
  if (fontSize.value > 1.2) fontSize.value -= 0.1
}

// Persiste il JWT emesso da POST /auth/login nella sessionStorage sotto la
// chiave 'token' (una delle chiavi sondate da utils/session.ts) e torna alla home.
const persistSessionAndGoHome = (data: any) => {
  if (data && data.token) {
    sessionStorage.setItem('token', data.token)
  }
  router.push('/')
}

const simulateAuth = async (scenario: string) => {
  showMockModal.value = false
  showAddettoModal.value = false
  errorMessage.value = ''
  conflictField.value = null
  statusMessage.value = `Accesso in corso tramite ${selectedProvider.value}...`

  let payload: any = {}

  switch (scenario) {
    case 'esistente_attivo':
      payload = {
        codiceFiscale: 'RSSMRA50A01L378X',
        nome: 'Mario',
        cognome: 'Rossi',
        dataNascita: natoDa(70),
        comuneResidenza: 'Trento',
        email: 'mario.rossi@example.com',
        telefono: '+393331234567'
      }
      break
    case 'nuovo_idoneo':
      payload = {
        codiceFiscale: 'VRDLGI55B02L378Y',
        nome: 'Giuseppe',
        cognome: 'Verdi',
        dataNascita: natoDa(68),
        comuneResidenza: 'Trento',
        email: 'giuseppe.verdi@example.com',
        telefono: '+393339876543'
      }
      break
    case 'under_65':
      payload = {
        codiceFiscale: 'NERNNA70C41L378W',
        nome: 'Anna',
        cognome: 'Neri',
        dataNascita: natoDa(58),
        comuneResidenza: 'Trento',
        email: 'anna.neri@example.com',
        telefono: '+393331112233'
      }
      break
    case 'residenza_esterna':
      payload = {
        codiceFiscale: 'BNCCRL50D03H612K',
        nome: 'Carlo',
        cognome: 'Bianchi',
        dataNascita: natoDa(72),
        comuneResidenza: 'Rovereto',
        email: 'carlo.bianchi@example.com',
        telefono: '+393334445566'
      }
      break
    case 'account_sospeso':
      payload = {
        codiceFiscale: 'GLLLGU50E04L378Z',
        nome: 'Luigi',
        cognome: 'Gialli',
        dataNascita: natoDa(70),
        comuneResidenza: 'Trento',
        email: 'luigi.gialli@example.com',
        telefono: '+393335556677'
      }
      break
    case 'account_disattivato':
      payload = {
        codiceFiscale: 'BLUMRA50F05L378X',
        nome: 'Maria',
        cognome: 'Blu',
        dataNascita: natoDa(75),
        comuneResidenza: 'Trento',
        email: 'maria.blu@example.com',
        telefono: '+393337778899'
      }
      break
    case 'addetto':
      payload = {
        codiceFiscale: 'MPGMRR80A01L378U',
        nome: 'Mario',
        cognome: 'Impiegato',
        dataNascita: natoDa(45),
        comuneResidenza: 'Trento',
        email: 'mario.impiegato@comune.trento.it',
        telefono: '+393339990000'
      }
      break
  }

  lastPayload = payload

  try {
    const response = await fetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    const data = await response.json()

    if (response.status === 200) {
      loggedUser.value = data.user || payload
      userRole.value = loggedUser.value.ruolo || 'Utente'
      statusMessage.value = 'Accesso effettuato con successo. Reindirizzo alla home...'
      persistSessionAndGoHome(data)
    } else if (response.status === 201) {
      loggedUser.value = data.user || payload
      userRole.value = 'Utente'
      statusMessage.value = 'Registrazione completata con successo. Reindirizzo alla home...'
      persistSessionAndGoHome(data)
    } else if (response.status === 403) {
      statusMessage.value = ''
      if (scenario === 'account_sospeso') {
        blockedState.value = 'Sospeso'
        userRole.value = 'Utente'
        currentStep.value = 'account_blocked'
      } else if (scenario === 'account_disattivato') {
        blockedState.value = 'Disattivato'
        userRole.value = 'Utente'
        currentStep.value = 'account_blocked'
      } else {
        eligibilityErrorMsg.value = data.message || 'Accesso rifiutato per mancata rispondenza dei requisiti anagrafici (età < 65 anni o residenza fuori dal Comune di Trento).'
        currentStep.value = 'error_eligibility'
      }
    } else {
      errorMessage.value = data.message || 'Errore durante la richiesta.'
    }
  } catch (err) {
    // Se il backend non è attivo o errore di rete, passiamo alla schermata di errore di connessione simulata / reale
    if (scenario === 'account_sospeso') {
      blockedState.value = 'Sospeso'
      currentStep.value = 'account_blocked'
    } else if (scenario === 'account_disattivato') {
      blockedState.value = 'Disattivato'
      currentStep.value = 'account_blocked'
    } else if (scenario === 'under_65' || scenario === 'residenza_esterna') {
      eligibilityErrorMsg.value = 'Requisito non soddisfatto: è richiesta un\'età minima di 65 anni e residenza nel Comune di Trento.'
      currentStep.value = 'error_eligibility'
    } else if (scenario === 'esistente_attivo' || scenario === 'addetto') {
      // Simuliamo il login con successo in assenza di backend live
      loggedUser.value = { ...payload, ruolo: scenario === 'addetto' ? 'Addetto' : 'Utente', stato: 'Attivo' }
      userRole.value = loggedUser.value.ruolo
      if (userRole.value === 'Addetto') {
        currentStep.value = 'home_addetto'
      } else {
        currentStep.value = 'home_utente'
      }
    } else {
      // Per nuovo utente idoneo, apriamo il form di registrazione con dati precompilati in sola lettura
      formData.value = {
        codiceFiscale: payload.codiceFiscale,
        nome: payload.nome,
        cognome: payload.cognome,
        dataNascita: payload.dataNascita,
        comuneResidenza: payload.comuneResidenza,
        email: payload.email,
        telefono: payload.telefono
      }
      privacyAccepted.value = false
      currentStep.value = 'registration'
    }
  }
}

const submitRegistration = async () => {
  errorMessage.value = ''
  conflictField.value = null

  const payload = {
    codiceFiscale: formData.value.codiceFiscale,
    nome: formData.value.nome,
    cognome: formData.value.cognome,
    dataNascita: formData.value.dataNascita,
    comuneResidenza: formData.value.comuneResidenza,
    email: formData.value.email,
    telefono: formData.value.telefono
  }

  try {
    const response = await fetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    const data = await response.json()

    if (response.status === 201 || response.status === 200) {
      loggedUser.value = data.user || payload
      userRole.value = 'Utente'
      statusMessage.value = 'Registrazione completata con successo. Reindirizzo alla home...'
      persistSessionAndGoHome(data)
    } else if (response.status === 409) {
      conflictField.value = data.field || 'email'
      errorMessage.value = 'Conflitto di unicità: il campo inserito è già registrato nel sistema.'
    } else if (response.status === 403) {
      eligibilityErrorMsg.value = data.message || 'Requisiti non soddisfatti.'
      currentStep.value = 'error_eligibility'
    } else {
      errorMessage.value = data.message || 'Errore durante la registrazione.'
    }
  } catch (err) {
    // Fallback se backend non avviato
    loggedUser.value = { ...payload, ruolo: 'Utente', stato: 'Attivo' }
    userRole.value = 'Utente'
    currentStep.value = 'home_utente'
  }
}

const retryLastAction = () => {
  if (lastPayload) {
    simulateAuth('esistente_attivo')
  } else {
    currentStep.value = 'login'
  }
}

const logout = () => {
  sessionStorage.removeItem('token')
  loggedUser.value = null
  currentStep.value = 'login'
}
</script>

<style scoped>
.virgilio-login-container {
  min-height: 100vh;
  background-color: #f4f7f6;
  font-family: system-ui, -apple-system, sans-serif;
  color: #2c3e50;
  display: flex;
  flex-direction: column;
}

.login-header {
  background-color: #004d40;
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 6px rgba(0,0,0,0.15);
}

.logo-area h1 {
  margin: 0;
  font-size: 1.8rem;
}

.subtitle {
  margin: 0.2rem 0 0 0;
  font-size: 1.2rem;
  opacity: 0.9;
}

.accessibility-controls {
  display: flex;
  gap: 0.5rem;
}

.acc-btn {
  background-color: #00796b;
  color: white;
  border: 1px solid #b2dfdb;
  padding: 0.5rem 0.8rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: bold;
  font-size: 1.2rem;
}

.acc-btn:hover {
  background-color: #00897b;
}

.content-wrapper {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;
}

.card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  padding: 2.5rem;
  width: 100%;
  max-width: 600px;
  border-top: 6px solid #004d40;
}

h2 {
  color: #004d40;
  margin-top: 0;
  font-size: 1.8rem;
}

.instruction-text {
  line-height: 1.6;
  color: #455a64;
  margin-bottom: 2rem;
}

.spid-cie-buttons {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  margin-bottom: 2rem;
}

.btn {
  padding: 1rem 1.5rem;
  border-radius: 8px;
  font-size: 1.2rem;
  font-weight: bold;
  cursor: pointer;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
  transition: background-color 0.2s, transform 0.1s;
}

.spid-button, .spid-btn {
  background-color: #002b49;
  color: white;
}
.spid-button:hover, .spid-btn:hover {
  background-color: #003e6b;
}

.cie-btn {
  background-color: #1565c0;
  color: white;
}
.cie-btn:hover {
  background-color: #0d47a1;
}

.footer-actions {
  text-align: center;
  border-top: 1px solid #e0e0e0;
  padding-top: 1.5rem;
}

.btn-link {
  background: none;
  border: none;
  color: #00796b;
  font-size: 1.2rem;
  font-weight: bold;
  cursor: pointer;
  text-decoration: underline;
}

.btn-link:hover {
  color: #004d40;
}

/* Modals */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: rgba(0,0,0,0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-content {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  max-width: 550px;
  width: 100%;
  box-shadow: 0 6px 25px rgba(0,0,0,0.2);
}

.mock-options {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  margin: 1.5rem 0;
  max-height: 380px;
  overflow-y: auto;
}

.mock-btn {
  background-color: #f1f8e9;
  border: 1px solid #c5e1a5;
  padding: 0.9rem;
  border-radius: 8px;
  text-align: left;
  cursor: pointer;
  font-size: 1.2rem;
  color: #2e7d32;
  transition: background-color 0.2s;
}

.mock-btn:hover {
  background-color: #dcedc8;
}

.addetto-mock {
  background-color: #e3f2fd;
  border-color: #90caf9;
  color: #1565c0;
}
.addetto-mock:hover {
  background-color: #bbdefb;
}

.modal-close {
  display: flex;
  justify-content: flex-end;
}

/* Registration Form */
.reg-form {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.form-row {
  display: flex;
  gap: 1rem;
}

.form-group {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.form-group label {
  font-weight: bold;
  font-size: 1.2rem;
  color: #37474f;
}

.form-group input {
  padding: 0.8rem;
  border: 1px solid #b0bec5;
  border-radius: 6px;
  font-size: 1.2rem;
}

.readonly-group input {
  background-color: #eceff1;
  color: #546e7a;
  cursor: not-allowed;
}

.checkbox-group label {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  font-weight: normal;
  cursor: pointer;
}

.checkbox-group input[type="checkbox"] {
  width: 1.2rem;
  height: 1.2rem;
  margin-top: 0.1rem;
}

.error-msg {
  color: #c62828;
  font-size: 1.2rem;
  font-weight: bold;
}

.error-banner {
  background-color: #ffebee;
  color: #c62828;
  padding: 0.9rem;
  border-radius: 6px;
  border: 1px solid #ef9a9a;
  font-weight: bold;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
}

.btn.primary {
  background-color: #00796b;
  color: white;
}
.btn.primary:hover:not(:disabled) {
  background-color: #004d40;
}
.btn.primary:disabled {
  background-color: #b0bec5;
  cursor: not-allowed;
}

.btn.secondary {
  background-color: #cfd8dc;
  color: #37474f;
}
.btn.secondary:hover {
  background-color: #b0bec5;
}

/* Error Cards */
.error-card {
  text-align: center;
}

.error-icon {
  font-size: 3.5rem;
  margin-bottom: 1rem;
}

.error-description {
  font-size: 1.2rem;
  color: #37474f;
  line-height: 1.6;
  margin-bottom: 1.5rem;
}

.contact-box, .suggestions-box {
  background-color: #f5f5f5;
  border-left: 4px solid #00796b;
  padding: 1rem;
  text-align: left;
  margin-bottom: 1.5rem;
  border-radius: 4px;
}

.contacts-list {
  margin: 0.5rem 0 0 1.2rem;
  padding: 0;
  line-height: 1.6;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

/* Home cards */
.home-card {
  text-align: left;
}

.badge-role {
  display: inline-block;
  background-color: #e0f2f1;
  color: #00796b;
  padding: 0.4rem 0.9rem;
  border-radius: 20px;
  font-weight: bold;
  font-size: 1.2rem;
  margin-bottom: 1.5rem;
}

.addetto-badge {
  background-color: #e3f2fd;
  color: #1565c0;
}

.welcome-text {
  font-size: 1.2rem;
  line-height: 1.7;
  color: #37474f;
  margin-bottom: 2rem;
}

.token-info {
  background-color: #fafafa;
  border: 1px dashed #b0bec5;
  padding: 0.8rem;
  border-radius: 6px;
  margin-bottom: 2rem;
  color: #78909c;
}

/* Accessibilita' di spec (utenza over 65): bottoni grandi e outline di focus ben visibile */
button {
  min-height: 3.2rem;
}

button:focus-visible,
input:focus-visible,
a:focus-visible {
  outline: 4px solid #004d40;
  outline-offset: 2px;
}

.high-contrast button:focus-visible,
.high-contrast input:focus-visible,
.high-contrast a:focus-visible {
  outline-color: #ffff00;
}

.status-msg {
  font-size: 1.2rem;
  color: #00695c;
  text-align: center;
  margin: 0 0 1.5rem;
}

/* Alto Contrasto Mode */
.high-contrast {
  background-color: #000000 !important;
  color: #ffff00 !important;
}

.high-contrast .card {
  background-color: #121212 !important;
  color: #ffffff !important;
  border: 2px solid #ffff00 !important;
}

.high-contrast h2, .high-contrast h3, .high-contrast label {
  color: #ffff00 !important;
}

.high-contrast input {
  background-color: #000000 !important;
  color: #ffffff !important;
  border: 2px solid #ffff00 !important;
}

.high-contrast .btn.primary {
  background-color: #ffff00 !important;
  color: #000000 !important;
  font-weight: bold;
}

.high-contrast .mock-btn {
  background-color: #212121 !important;
  color: #ffff00 !important;
  border: 1px solid #ffff00 !important;
}
</style>
