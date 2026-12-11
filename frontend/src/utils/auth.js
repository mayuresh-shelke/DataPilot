
const AUTH_KEY = 'datapilot_demo_session'

// Check both persistent and session-based authentication.
export function isAuthenticated() {
  return (
    localStorage.getItem(AUTH_KEY) === 'active' ||
    sessionStorage.getItem(AUTH_KEY) === 'active'
  )
}

// rememberMe = true  -> localStorage
// rememberMe = false -> sessionStorage
export function loginDemo(rememberMe = false) {
  // Clear any previous session to avoid conflicting states.
  localStorage.removeItem(AUTH_KEY)
  sessionStorage.removeItem(AUTH_KEY)

  if (rememberMe) {
    localStorage.setItem(AUTH_KEY, 'active')
  } else {
    sessionStorage.setItem(AUTH_KEY, 'active')
  }
}

// Clear authentication from both storage locations.
export function logoutDemo() {
  localStorage.removeItem(AUTH_KEY)
  sessionStorage.removeItem(AUTH_KEY)
}
