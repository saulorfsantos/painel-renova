const SESSION_KEY = 'renova_auth'

export function isAuthenticated() {
  return sessionStorage.getItem(SESSION_KEY) === 'true'
}

export function login(pin) {
  const correct = import.meta.env.VITE_PIN
  if (pin === correct) {
    sessionStorage.setItem(SESSION_KEY, 'true')
    return true
  }
  return false
}

export function logout() {
  sessionStorage.removeItem(SESSION_KEY)
}
