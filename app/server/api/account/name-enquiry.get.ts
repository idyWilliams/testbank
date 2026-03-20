const EXTERNAL_API = 'https://testbank-one.vercel.app/api'

export default defineEventHandler(async (event) => {
  const authHeader = getHeader(event, 'authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  const query = getQuery(event)
  const accountNumber = query.accountNumber as string

  if (!accountNumber) {
    throw createError({ statusCode: 400, statusMessage: 'accountNumber is required' })
  }

  try {
    const response = await $fetch<{ accountName?: string; accountNumber?: string; name?: string }>(
      `${EXTERNAL_API}/get-account-details`,
      {
        headers: { Authorization: authHeader },
        query: { accountNumber },
      }
    )
    return {
      accountName: response.accountName || response.name || 'Account Holder',
      accountNumber: response.accountNumber || accountNumber,
    }
  } catch (err: any) {
    if (err?.statusCode === 404 || err?.status === 404) {
      throw createError({ statusCode: 404, statusMessage: 'Account not found' })
    }
    throw createError({ statusCode: 400, statusMessage: err?.data?.message || 'Unable to resolve account' })
  }
})
