import { useActiveSessionStore } from '~/stores/activeSession'

export default defineNuxtRouteMiddleware(async (to, from) => {
  if (import.meta.server) return // Ensure local storage auth checking bypasses SSR

  const activeSessionStore = useActiveSessionStore()
  activeSessionStore.hydrate()

  if (!activeSessionStore.activeUser || !activeSessionStore.accessToken) {
    return navigateTo('/login')
  }

  // Optional: check expiry and drop invalid sessions completely without waiting for next fetch
  const accessTokenExpiresAt = activeSessionStore.accessTokenExpiresAt
  const refreshToken = activeSessionStore.refreshToken

  let isExpired = false
  if (accessTokenExpiresAt) {
    const expiry = new Date(accessTokenExpiresAt).getTime()
    if (Date.now() > expiry - 60000) {
      isExpired = true
    }
  } else {
    isExpired = true
  }

  // If we need a refresh but have no refresh token, bail out to login immediately.
  if (isExpired && !refreshToken) {
    activeSessionStore.clearSession()
    return navigateTo('/login')
  }

  // We are not aggressively awaiting a silent refresh here, useAuthorizedFetch will lazily 
  // do it on the very next API call. If the refresh token is also invalid, the fetch catches it locally.
})
