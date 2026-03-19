<template>
  <div class="space-y-8">
    <!-- Welcome section -->
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
        Welcome back, {{ activeSessionStore.activeUser?.firstName ?? 'User' }}
      </h1>
      <p class="mt-1 text-gray-500 dark:text-gray-400">
        Here's an overview of your account
      </p>
    </div>

    <!-- Balance card -->
    <UCard class="overflow-hidden border-0 bg-emerald-600 text-white shadow-xl">
      <div class="flex flex-col gap-6 p-6 sm:p-8">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <UIcon name="i-lucide-wallet" class="size-6 text-white/90" />
              <span class="text-sm font-medium text-white/90">Available Balance</span>
            </div>
          </div>
          <div v-if="loading" class="space-y-2">
            <USkeleton class="h-12 w-48" />
            <USkeleton class="h-4 w-32" />
          </div>
          <div v-else-if="accountError" class="text-sm text-white/90">
            {{ accountError }}
          </div>
          <div v-else>
            <p class="text-3xl font-bold tracking-tight sm:text-4xl">
              {{ formatCurrency(accountBalance) }}
            </p>
            <p class="mt-1 text-sm text-white/80">
              Account • {{ accountNumber }}
            </p>
          </div>
          <div class="flex gap-3">
            <UButton to="/dashboard/transfer" icon="i-lucide-send" color="neutral" variant="solid" class="bg-white/20 hover:bg-white/30 text-white" >
              Transfer
            </UButton>
            <UButton icon="i-lucide-history" color="neutral" variant="ghost" class="text-white/90 hover:bg-white/10 hover:text-white" to="/dashboard/transactions" >
              View History
            </UButton>
          </div>
        </div>
    </UCard>

    <!-- Quick actions -->
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <ULink
        v-for="action in [
          { label: 'Transfer', icon: 'i-lucide-send', to: '/dashboard/transfer', color: 'primary' },
          { label: 'Transactions', icon: 'i-lucide-arrow-left-right', to: '/dashboard/transactions', color: 'emerald' },
          { label: 'Account', icon: 'i-lucide-wallet', to: '/dashboard/account', color: 'cyan' },
          { label: 'Settings', icon: 'i-lucide-settings', to: '/dashboard/settings', color: 'neutral' },
        ]"
        :key="action.label"
        :to="action.to"
        class="block"
      >
        <UCard class="group cursor-pointer transition-all hover:shadow-md">
          <div class="flex items-center gap-4">
            <div
              :class="[
                'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-colors',
                action.color === 'primary' && 'bg-primary/10 text-primary group-hover:bg-primary/20',
                action.color === 'emerald' && 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-500/20',
                action.color === 'cyan' && 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 group-hover:bg-cyan-500/20',
                action.color === 'neutral' && 'bg-gray-500/10 text-gray-600 dark:text-gray-400 group-hover:bg-gray-500/20',
              ]"
            >
              <UIcon :name="action.icon" class="size-6" />
            </div>
            <div>
              <p class="font-semibold text-gray-900 dark:text-white">{{ action.label }}</p>
              <p class="text-sm text-gray-500 dark:text-gray-400">Quick access</p>
            </div>
          </div>
        </UCard>
      </ULink>
    </div>

    <!-- Recent transactions -->
    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
            Recent Transactions
          </h2>
          <ULink to="/dashboard/transactions" class="text-sm font-medium text-primary hover:underline">
            View all
          </ULink>
        </div>
      </template>

      <div v-if="loading || transactionsStore.loading" class="space-y-4">
        <USkeleton v-for="i in 3" :key="i" class="h-16 w-full" />
      </div>
      <div v-else-if="recentTransactions.length === 0" class="py-12 text-center">
        <UIcon name="i-lucide-inbox" class="mx-auto size-12 text-gray-400" />
        <p class="mt-2 text-gray-500 dark:text-gray-400">No transactions yet</p>
        <UButton to="/dashboard/transfer" class="mt-4" color="primary" variant="soft">
          Make your first transfer
        </UButton>
      </div>
      <ul v-else class="divide-y divide-gray-200 dark:divide-gray-700">
        <li v-for="tx in recentTransactions" :key="tx.id" class="flex items-center justify-between py-4 first:pt-0 last:pb-0" >
          <div class="flex items-center gap-4">
            <div
              :class="[
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                tx.type === 'credit' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
              ]"
            >
              <UIcon :name="tx.type === 'credit' ? 'i-lucide-arrow-down-left' : 'i-lucide-arrow-up-right'" class="size-5"/>
            </div>
            <div>
              <p class="font-medium text-gray-900 dark:text-white">
                {{ tx.narration || (tx.type === 'credit' ? 'Received from' : 'Sent to') }} {{ tx.toAccount ? '••••' + tx.toAccount.slice(-4) : '' }}
              </p>
              <p class="text-sm text-gray-500 dark:text-gray-400">
                {{ formatDate(tx.date) }}
              </p>
            </div>
          </div>
          <span
            :class="[
              'font-semibold',
              tx.type === 'credit'
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-gray-900 dark:text-white',
            ]"
          >
            {{ tx.type === 'credit' ? '+' : '-' }}{{ formatCurrency(tx.amount) }}
          </span>
        </li>
      </ul>
    </UCard>

    <!-- API info for developers -->
    <UCard variant="subtle" class="border-dashed">
      <template #header>
        <div class="flex items-center gap-2">
          <UIcon name="i-lucide-code-2" class="size-5 text-gray-500" />
          <span class="text-sm font-medium text-gray-600 dark:text-gray-400">
            Developer reference
          </span>
        </div>
      </template>
      <p class="text-sm text-gray-500 dark:text-gray-400">
        API Base: <code class="rounded bg-gray-200 px-1.5 py-0.5 dark:bg-gray-700">{{ baseUrl }}</code>
        • Docs: <ULink to="https://testbank-one.vercel.app/_swagger" target="_blank" class="text-primary hover:underline">Swagger</ULink>
      </p>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { useTransactionsStore } from '~/stores/transactions'

const activeSessionStore = useActiveSessionStore()
const transactionsStore = useTransactionsStore()
const { baseUrl, getAccountDetails } = useApi()

const accountBalance = ref(0)
const accountNumber = ref('••••••••••')
const loading = ref(true)
const accountError = ref<string | null>(null)

const recentTransactions = computed(() => {
  return transactionsStore.transactions.slice(0, 5)
})

onMounted(async () => {
  try {
    const details = await getAccountDetails()
    accountBalance.value = details.balance
    accountNumber.value = details.accountNumber
  } catch {
    accountError.value = 'Unable to load account details'
  }
  
  await transactionsStore.fetchTransactions()
  
  loading.value = false
})

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 2,}).format(amount)
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric'})
}
</script>
