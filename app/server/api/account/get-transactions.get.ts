const EXTERNAL_API = 'https://testbank-one.vercel.app/api'

export default defineEventHandler(async (event) => {
  const authHeader = getHeader(event, 'authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  const response = await $fetch(
    `${EXTERNAL_API}/get-transactions`,
    {
      headers: { Authorization: authHeader },
    }
  )

  return response
})
