// Recupera il JWT di sessione emesso da US-01 (login SPID/CIE).
// Nessuna convenzione condivisa ancora cablata lato frontend: si leggono
// le chiavi standard in sessionStorage (preferita) e localStorage.
const TOKEN_KEYS = ['jwt', 'token', 'virgilio.jwt']

export function getToken(): string | null {
  for (const store of [sessionStorage, localStorage]) {
    for (const key of TOKEN_KEYS) {
      const value = store.getItem(key)
      if (value) return value
    }
  }
  return null
}
