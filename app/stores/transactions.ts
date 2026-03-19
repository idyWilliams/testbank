import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useApi } from '~/composables/useApi'

export interface Transaction {
  id: string
  amount: number
  type: 'credit' | 'debit'
  status: 'success' | 'pending' | 'failed'
  narration: string
  date: string
  toAccount: string // Included based on the existing dummy data structure
  fromAccount?: string
  reference?: string
}

export const useTransactionsStore = defineStore('transactions', () => {
  const transactions = ref<Transaction[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const { useAuthorizedFetch } = useApi()

  async function fetchTransactions(force: boolean = false) {
    if (transactions.value.length > 0 && !force) {
      return
    }

    loading.value = true
    error.value = null

    try {
      const response = await useAuthorizedFetch<{ transactions: Transaction[] }>(
        '/api/account/get-transactions'
      )
      // If the response itself is an array:
      if (Array.isArray(response)) {
        transactions.value = response
      } else if (response && Array.isArray((response as any).transactions)) {
        transactions.value = (response as any).transactions
      } else if (response && (response as any).data && Array.isArray((response as any).data)) {
        transactions.value = (response as any).data
      } else {
        // Fallback for unexpected format - ensure it's ALWAYS an array so length checks and v-for don't fail
        console.warn('Unexpected transaction API response format:', response)
        transactions.value = []
      }
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch transactions'
      console.error('Error fetching transactions:', err)
    } finally {
      loading.value = false
    }
  }

  return {
    transactions,
    loading,
    error,
    fetchTransactions,
  }
})
