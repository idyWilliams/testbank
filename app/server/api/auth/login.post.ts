const EXTERNAL_API = 'https://testbank-one.vercel.app/api'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ username: string; password: string }>(event)

  try {
    const response = await $fetch<{ accessToken: string; refreshToken?: string; hasPin: boolean } | { error: boolean; message: string }>(
      `${EXTERNAL_API}/login`,
      {
        method: 'POST',
        body: { username: body.username, password: body.password },
        headers: { 'Content-Type': 'application/json' },
      }
    )

    const res = response as { 
      accessToken: string; 
      refreshToken?: string; 
      expiresIn?: number; 
      expiresAt?: string | number;
      hasPin: boolean 
    }

    // Determine expiry: use backend-provided expiresIn (seconds) or expiresAt (timestamp), 
    // or fallback to 5 minutes (300,000ms)
    let expiry = Date.now() + 5 * 60 * 1000
    if (res.expiresIn) {
      expiry = Date.now() + (res.expiresIn * 1000)
    } else if (res.expiresAt) {
      expiry = new Date(res.expiresAt).getTime()
    }

    return {
      user: {
        id: body.username,
        firstName: body.username,
      },
      accessToken: res.accessToken,
      refreshToken: res.refreshToken || null,
      accessTokenExpiresAt: expiry,
      refreshTokenExpiresAt: res.refreshToken ? (Date.now() + 24 * 60 * 60 * 1000) : null,
      hasPin: res.hasPin
    }
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'statusCode' in err) throw err
    throw createError({ statusCode: 401, statusMessage: 'Username or password incorrect' })
  }
})
