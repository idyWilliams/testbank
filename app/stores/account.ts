import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAccountStore = defineStore('account', () => {
  const balance = ref(0)
  const accountNumber = ref('')
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchAccountDetails() {
    const { getAccountDetails } = useApi()
    loading.value = true
    error.value = null
    try {
      const details = await getAccountDetails()
      balance.value = details.balance
      accountNumber.value = details.accountNumber
    } catch (err: any) {
      error.value = 'Unable to load account details'
    } finally {
      loading.value = false
    }
  }

  function setBalance(newBalance: number) {
    balance.value = newBalance
  }

  return { balance, accountNumber, loading, error, fetchAccountDetails, setBalance }
})
