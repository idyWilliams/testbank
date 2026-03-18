const EXTERNAL_API = 'https://testbank-one.vercel.app/api'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ refreshToken: string }>(event)

  if (!body?.refreshToken) {
    throw createError({ statusCode: 400, statusMessage: 'Refresh token is required' })
  }

  try {
    const response = await $fetch<{ accessToken: string; refreshToken?: string } | { error: boolean; message: string }>(
      `${EXTERNAL_API}/refresh-token`,
      {
        method: 'POST',
        body: { refreshToken: body.refreshToken },
        headers: { 'Content-Type': 'application/json' },
      }
    )

    if ('error' in response && response?.error) {
       throw createError({ statusCode: 401, statusMessage: 'Invalid refresh token' })
    }

    const res = response as { accessToken: string; refreshToken?: string }

    return {
      accessToken: res.accessToken,
      refreshToken: res.refreshToken || body.refreshToken,
      accessTokenExpiresAt: Date.now() + 5 * 60 * 1000,
      refreshTokenExpiresAt: Date.now() + 24 * 60 * 60 * 1000,
    }
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'statusCode' in err) throw err
    throw createError({ statusCode: 401, statusMessage: 'Invalid refresh token' })
  }
})
