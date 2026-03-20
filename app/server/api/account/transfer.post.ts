const EXTERNAL_API = 'https://testbank-one.vercel.app/api'

export default defineEventHandler(async (event) => {
  const authHeader = getHeader(event, 'authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  const body = await readBody<{
    amount: number
    toAccount: string
    pin: string
  }>(event)

  if (!body?.amount || !body?.toAccount || !body?.pin) {
    throw createError({ statusCode: 400, statusMessage: 'amount, toAccount and pin are required' })
  }

  try {
    const response = await $fetch<{ success: boolean; newBalance: number }>(
      `${EXTERNAL_API}/transfer`,
      {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/json',
        },
        body: {
          amount: body.amount,
          toAccount: body.toAccount,
          pin: body.pin,
        },
      }
    )
    return response
  } catch (err: any) {
    const message = err?.data?.message || err?.data?.statusMessage || err?.message || 'Transfer failed'
    throw createError({ statusCode: err?.statusCode || 400, statusMessage: message })
  }
})
