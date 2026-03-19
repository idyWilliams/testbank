<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Transactions</h1>
    <UCard>
      <!-- Loading state -->
      <div v-if="transactionsStore.loading" class="space-y-4">
        <USkeleton v-for="i in 5" :key="i" class="h-14 w-full rounded-lg" />
      </div>

      <!-- Error state -->
      <div v-else-if="transactionsStore.error" class="rounded-lg bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-600 dark:text-red-400">
        {{ transactionsStore.error }}
      </div>

      <!-- Empty state -->
      <div v-else-if="recentRows.length === 0" class="py-12 text-center">
        <UIcon name="i-lucide-inbox" class="mx-auto size-12 text-gray-400" />
        <p class="mt-2 text-gray-500 dark:text-gray-400">No transactions yet</p>
      </div>

      <!-- Data table -->
      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-200 dark:border-gray-700">
              <th class="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Date</th>
              <th class="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Description</th>
              <th class="py-3 px-4 text-right text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Amount</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
            <tr
              v-for="tx in recentRows"
              :key="tx.id"
              class="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
            >
              <td class="py-3 px-4 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                {{ formatDate(tx.date) }}
              </td>
              <td class="py-3 px-4">
                <div class="flex items-center gap-3">
                  <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400">
                    <UIcon name="i-lucide-arrow-up-right" class="size-4" />
                  </div>
                  <span class="text-gray-900 dark:text-white">
                    Sent to ••••{{ tx.toAccount?.slice(-4) || 'Unknown' }}
                  </span>
                </div>
              </td>
              <td class="py-3 px-4 text-right font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                -{{ formatCurrency(tx.amount) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useTransactionsStore } from '~/stores/transactions'

const transactionsStore = useTransactionsStore()

const recentRows = computed(() =>
  Array.isArray(transactionsStore.transactions) ? transactionsStore.transactions : []
)

onMounted(async () => {
  await transactionsStore.fetchTransactions()
})

function formatCurrency(amount: any) {
  try {
    const num = Number(amount)
    if (isNaN(num)) return `NGN ${amount}`
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 2 }).format(num)
  } catch (e) {
    return `NGN ${amount}`
  }
}

function formatDate(dateStr: any) {
  try {
    if (!dateStr) return 'Unknown'
    const safe = String(dateStr).replace(/-/g, '/')
    const d = new Date(safe)
    if (isNaN(d.getTime())) return String(dateStr)
    return d.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })
  } catch (e) {
    return String(dateStr)
  }
}
</script>
