
const AUTH_KEY = 'datapilot_demo_session'

export function isAuthenticated() {
  return sessionStorage.getItem(AUTH_KEY) === 'active'
}

export function loginDemo() {
  sessionStorage.setItem(AUTH_KEY, 'active')
}

export function logoutDemo() {
  sessionStorage.removeItem(AUTH_KEY)
}
