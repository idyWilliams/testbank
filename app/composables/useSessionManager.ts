import { ref, onMounted, onUnmounted } from 'vue'

export const useSessionManager = () => {
  const activeSessionStore = useActiveSessionStore()
  const { useAuthorizedFetch } = useApi()
  
  const IDLE_TIME_LIMIT = 15 * 60 * 1000 // 15 minutes
  const WARNING_TIME = 60 * 1000 // 1 minute warning
  const CHECK_INTERVAL = 30 * 1000 // Check every 30 seconds
  
  const lastActivity = ref(Date.now())
  const showWarning = ref(false)
  const remainingSeconds = ref(60)
  
  let timer: any = null
  let countdownTimer: any = null

  const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart']

  function updateActivity() {
    lastActivity.value = Date.now()
    if (showWarning.value) {
      stopWarning()
    }
  }

  function stopWarning() {
    showWarning.value = false
    clearInterval(countdownTimer)
  }

  async function checkSession() {
    if (!activeSessionStore.accessToken) return

    const now = Date.now()
    const idleTime = now - lastActivity.value

    // 1. Check for Idle Logout (Inactivity)
    if (idleTime >= IDLE_TIME_LIMIT) {
      logout('Your session has timed out due to inactivity.')
      return
    }

    // 2. Check for Token Expiry Warning
    // If token expires in less than 1 minute (WARNING_TIME) and we can't refresh it, 
    // or if the user is about to hit the idle limit.
    if (activeSessionStore.accessTokenExpiresAt) {
      const expiryTime = new Date(activeSessionStore.accessTokenExpiresAt).getTime()
      const timeToExpiry = expiryTime - now
      const isAboutToExpire = timeToExpiry <= WARNING_TIME

      if ((isAboutToExpire || idleTime >= IDLE_TIME_LIMIT - WARNING_TIME) && !showWarning.value) {
        // If it's about to expire and we have a refresh token, try silent refresh instead of warning
        if (isAboutToExpire && activeSessionStore.refreshToken) {
          triggerProactiveRefresh()
        } else {
          // No refresh token or idle timeout approaching -> show modal
          startWarning()
        }
      }
    }

    // 3. Proactive Silent Refresh (Background)
    // If token expires in less than 2 minutes and user is active
    if (activeSessionStore.accessTokenExpiresAt && activeSessionStore.refreshToken) {
      const expiryTime = new Date(activeSessionStore.accessTokenExpiresAt).getTime()
      const timeToExpiry = expiryTime - now

      if (timeToExpiry < 2 * 60 * 1000 && timeToExpiry > WARNING_TIME && idleTime < IDLE_TIME_LIMIT - WARNING_TIME) {
        triggerProactiveRefresh()
      }
    }
  }

  async function triggerProactiveRefresh() {
    console.log('Proactive session refresh triggered...')
    try {
      const refreshToken = activeSessionStore.refreshToken
      if (!refreshToken) return

      const refreshResponse = await $fetch<{
        accessToken: string
        refreshToken: string
        accessTokenExpiresAt: string | number
        refreshTokenExpiresAt: string | number
      }>('/api/auth/refresh-token', {
        method: 'POST',
        body: { refreshToken }
      })

      activeSessionStore.updateTokens({
        accessToken: refreshResponse.accessToken,
        accessTokenExpiresAt: refreshResponse.accessTokenExpiresAt,
        refreshToken: refreshResponse.refreshToken,
        refreshTokenExpiresAt: refreshResponse.refreshTokenExpiresAt
      })
      console.log('Proactive refresh success!')
      if (showWarning.value) stopWarning()
    } catch (e) {
      console.warn('Proactive background refresh failed.', e)
    }
  }

  function startWarning() {
    showWarning.value = true
    remainingSeconds.value = 60
    countdownTimer = setInterval(() => {
      remainingSeconds.value--
      if (remainingSeconds.value <= 0) {
        logout('Your session has timed out due to inactivity.')
      }
    }, 1000)
  }

  function logout(message: string) {
    activeSessionStore.clearSession()
    stopMonitoring()
    navigateTo(`/login?message=${encodeURIComponent(message)}`)
  }

  function startMonitoring() {
    if (import.meta.server) return
    
    events.forEach(event => window.addEventListener(event, updateActivity))
    timer = setInterval(checkSession, CHECK_INTERVAL)
  }

  function stopMonitoring() {
    if (import.meta.server) return

    events.forEach(event => window.removeEventListener(event, updateActivity))
    clearInterval(timer)
    clearInterval(countdownTimer)
  }

  return {
    showWarning,
    remainingSeconds,
    updateActivity,
    startMonitoring,
    stopMonitoring,
    logout
  }
}
