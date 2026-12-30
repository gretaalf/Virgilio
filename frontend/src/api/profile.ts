// Client HTTP per l'endpoint US-02: GET|PUT /api/v1/users/me/profile
// (contratto: specs/profilo-impostazioni/us-02-gestione-profilo/spec.md §4).

export interface ProfileResponse {
  anagraficaStatale: {
    nome: string
    cognome: string
    codiceFiscale: string
    residenza: string
  }
  recapiti: {
    email: string
    telefono: string
  }
}

export interface ProfileResult {
  status: number
  body: Record<string, unknown>
}

// In dev le chiamate `/api/...` sono inoltrate al backend dal proxy di Vite
// (vite.config.ts). In produzione il frontend è servito sotto lo stesso host.
const API_URL = '/api/v1/users/me/profile'

function headers(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  }
}

async function request(url: string, init: RequestInit): Promise<ProfileResult> {
  const res = await fetch(url, init)
  let body: Record<string, unknown> = {}
  try {
    body = (await res.json()) as Record<string, unknown>
  } catch {
    body = {}
  }
  return { status: res.status, body }
}

export function getProfile(token: string): Promise<ProfileResult> {
  return request(API_URL, { method: 'GET', headers: headers(token) })
}

// Il payload PUT contiene esclusivamente i recapiti modificabili
// (email e/o telefono): mai campi anagrafici, mai userId (spec §5).
export function putProfile(
  token: string,
  payload: Partial<Pick<ProfileResponse['recapiti'], 'email' | 'telefono'>>,
): Promise<ProfileResult> {
  return request(API_URL, {
    method: 'PUT',
    headers: headers(token),
    body: JSON.stringify(payload),
  })
}

// Estrae il messaggio di errore dall'response body (contract: `error`
// oppure `message`/`errore`, stringa non vuota).
export function extractError(body: Record<string, unknown>, fallback: string): string {
  for (const key of ['error', 'message', 'errore']) {
    const value = body[key]
    if (typeof value === 'string' && value.trim() !== '') return value
  }
  return fallback
}
