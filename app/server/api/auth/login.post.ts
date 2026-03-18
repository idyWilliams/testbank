const EXTERNAL_API = 'https://testbank-one.vercel.app/api'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ username: string; password: string }>(event)

  try {
    const response = await $fetch<{ accessToken: string; hasPin: boolean } | { error: boolean; message: string }>(
      `${EXTERNAL_API}/login`,
      {
        method: 'POST',
        body: { username: body.username, password: body.password },
        headers: { 'Content-Type': 'application/json' },
      }
    )

    if ('error' in response && response?.error) {
      throw createError({ statusCode: 401, statusMessage: 'Username or password incorrect' })
    }

    const { accessToken, hasPin } = response as { accessToken: string; hasPin: boolean }

    return {
      user: {
        id: body.username,
        firstName: body.username,
      },
      accessToken,
      refreshToken: `${accessToken}-refresh`,
      accessTokenExpiresAt: Date.now() + 5 * 60 * 1000,
      refreshTokenExpiresAt: Date.now() + 24 * 60 * 60 * 1000,
      hasPin
    }
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'statusCode' in err) throw err
    throw createError({ statusCode: 401, statusMessage: 'Username or password incorrect' })
  }
})
