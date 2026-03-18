import { defineStore } from 'pinia'
import type User from '~/shared/models/User'

export const useActiveSessionStore = defineStore('active-session', {
  state: () => ({
    activeUser: null as User | null,
    accessToken: null as string | null,
    refreshToken: null as string | null,
    accessTokenExpiresAt: null as string | number | null,
    refreshTokenExpiresAt: null as string | number | null,
    hasPin: false,
  }),
  actions: {
    setSession(payload: { user: User; accessToken: string; refreshToken: string; accessTokenExpiresAt: string | number; refreshTokenExpiresAt: string | number; hasPin: boolean }) {
      this.activeUser = payload.user
      this.accessToken = payload.accessToken
      this.refreshToken = payload.refreshToken
      this.accessTokenExpiresAt = payload.accessTokenExpiresAt
      this.refreshTokenExpiresAt = payload.refreshTokenExpiresAt
      this.hasPin = payload.hasPin

      if (import.meta.client) {
        localStorage.setItem('auth_session', JSON.stringify(payload))
      }
    },
    updateTokens(payload: { accessToken: string; accessTokenExpiresAt: string | number; refreshToken?: string; refreshTokenExpiresAt?: string | number }) {
      this.accessToken = payload.accessToken
      this.accessTokenExpiresAt = payload.accessTokenExpiresAt
      if (payload.refreshToken) this.refreshToken = payload.refreshToken
      if (payload.refreshTokenExpiresAt) this.refreshTokenExpiresAt = payload.refreshTokenExpiresAt

      if (import.meta.client && this.activeUser) {
        const session = {
          user: this.activeUser,
          accessToken: this.accessToken,
          refreshToken: this.refreshToken,
          accessTokenExpiresAt: this.accessTokenExpiresAt,
          refreshTokenExpiresAt: this.refreshTokenExpiresAt,
          hasPin: this.hasPin
        }
        localStorage.setItem('auth_session', JSON.stringify(session))
      }
    },
    clearSession() {
      this.activeUser = null
      this.accessToken = null
      this.refreshToken = null
      this.accessTokenExpiresAt = null
      this.refreshTokenExpiresAt = null
      this.hasPin = false

      if (import.meta.client) {
        localStorage.removeItem('auth_session')
      }
    },
    hydrate() {
      if (import.meta.client) {
        const stored = localStorage.getItem('auth_session')
        if (stored) {
          try {
            const parsed = JSON.parse(stored)
            this.activeUser = parsed.user
            this.accessToken = parsed.accessToken
            this.refreshToken = parsed.refreshToken
            this.accessTokenExpiresAt = parsed.accessTokenExpiresAt
            this.refreshTokenExpiresAt = parsed.refreshTokenExpiresAt
            this.hasPin = parsed.hasPin
          } catch (e) {
            // Ignore parse errors
          }
        }
      }
    }
  },
})
