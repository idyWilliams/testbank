const EXTERNAL_API = 'https://testbank-one.vercel.app/api'

export default defineEventHandler(async (event) => {
  const authHeader = getHeader(event, 'authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  const body = await readBody<{ pin: string }>(event)
  if (!body?.pin) {
    throw createError({ statusCode: 400, statusMessage: 'PIN is required' })
  }

  try {
    const response = await $fetch(`${EXTERNAL_API}/set-transaction-pin`, {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/json',
      },
      body: { pin: body.pin },
    })
    return response
  } catch (err: any) {
    const message = err?.data?.message || err?.message || 'Failed to set PIN'
    throw createError({ statusCode: err?.statusCode || 400, statusMessage: message })
  }
})
