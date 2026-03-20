import { useActiveSessionStore } from '~/stores/activeSession'

const API_BASE = 'https://testbank-one.vercel.app/api'

export interface LoginPayload {
  username: string
  password: string
}

export interface LoginResponse {
  user: {
    id: string
    firstName: string
  }
  accessToken: string
  refreshToken: string
  accessTokenExpiresAt: string | number
  refreshTokenExpiresAt: string | number
  hasPin: boolean
}

export interface AccountDetails {
  accountNumber: string
  balance: number
}

export interface NameEnquiryResponse {
  accountName: string
  accountNumber: string
}

export interface TransferResponse {
  success?: boolean
  newBalance?: number
  reference?: string
  message?: string
  status?: string
  [key: string]: any
}

export function useApi() {
  const activeSessionStore = useActiveSessionStore()

  async function useAuthorizedFetch<T>(request: string, opts?: any): Promise<T> {
    let accessToken = activeSessionStore.accessToken
    const accessTokenExpiresAt = activeSessionStore.accessTokenExpiresAt
    const refreshToken = activeSessionStore.refreshToken

    let isExpired = false
    if (accessTokenExpiresAt) {
      const expiry = new Date(accessTokenExpiresAt).getTime()
      // Only treat as expired if past the absolute expiry time. 
      // This allows useSessionManager's 60s warning window to show the modal first.
      if (Date.now() > expiry) {
        isExpired = true
      }
    } else {
      if (!accessToken) isExpired = true
    }

    if (isExpired && refreshToken) {
      try {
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
        accessToken = refreshResponse.accessToken
      } catch (e) {
        activeSessionStore.clearSession()
        await navigateTo('/login')
        throw new Error('Session expired')
      }
    } else if (isExpired && !refreshToken) {
      activeSessionStore.clearSession()
      await navigateTo('/login')
      throw new Error('Session expired')
    }

    try {
      const res = await $fetch<T>(request, {
        ...opts,
        headers: {
          ...opts?.headers,
          Authorization: `Bearer ${accessToken}`
        }
      })
      return res
    } catch (err: any) {
      if (err.statusCode === 401 || err.status === 401) {
         activeSessionStore.clearSession()
         await navigateTo('/login')
      }
      throw err
    }
  }

  async function login(payload: LoginPayload): Promise<LoginResponse> {
    const response = await $fetch<LoginResponse | { error: boolean; message: string }>(
      '/api/auth/login',
      {
        method: 'POST',
        body: payload,
        headers: { 'Content-Type': 'application/json' },
      }
    )

    if ('error' in response && response?.error) {
      throw new Error('Username or password incorrect')
    }

    return response as LoginResponse
  }

  async function getAccountDetails(): Promise<AccountDetails> {
    return useAuthorizedFetch<AccountDetails>('/api/account/get-details')
  }

  async function nameEnquiry(accountNumber: string): Promise<NameEnquiryResponse> {
    return useAuthorizedFetch<NameEnquiryResponse>(`/api/account/name-enquiry?accountNumber=${encodeURIComponent(accountNumber)}`)
  }

  async function transferFunds(payload: {
    amount: number
    toAccount: string
    pin: string
  }): Promise<TransferResponse> {
    return useAuthorizedFetch<TransferResponse>('/api/account/transfer', {
      method: 'POST',
      body: payload,
    })
  }

  async function setTransactionPin(pin: string): Promise<void> {
    await useAuthorizedFetch<void>('/api/account/set-pin', {
      method: 'POST',
      body: { pin },
    })
  }

  return {
    login,
    getAccountDetails,
    nameEnquiry,
    transferFunds,
    setTransactionPin,
    useAuthorizedFetch,
    baseUrl: API_BASE,
  }
}
