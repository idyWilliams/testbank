<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Transfer Funds</h1>
      <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Send money securely to any account</p>
    </div>

    <!-- ── Beneficiaries row ──────────────────────────────── -->
    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <UIcon name="i-lucide-users" class="size-4 text-primary" />
            <span class="text-sm font-semibold text-gray-900 dark:text-white">Beneficiaries</span>
          </div>
          <span class="text-xs text-gray-400">Quick send</span>
        </div>
      </template>

      <div class="flex gap-3 overflow-x-auto pb-1">
        <button
          v-for="b in beneficiariesStore.beneficiaries"
          :key="b.id"
          type="button"
          :class="[
            'flex shrink-0 flex-col items-center gap-1.5 rounded-2xl border px-4 py-3 text-center transition-all hover:shadow-sm',
            selectedBeneficiary?.id === b.id
              ? 'border-primary bg-primary/5 dark:border-primary/60 dark:bg-primary/10 ring-1 ring-primary'
              : 'border-gray-200 dark:border-gray-700 hover:border-primary/50 hover:bg-gray-50 dark:hover:bg-gray-800',
          ]"
          @click="selectBeneficiary(b)"
        >
          <!-- Avatar -->
          <div
            :class="[
              'flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition-colors',
              selectedBeneficiary?.id === b.id
                ? 'bg-primary text-white'
                : 'bg-primary/10 text-primary',
            ]"
          >
            {{ (b.nickname || b.name).charAt(0).toUpperCase() }}
          </div>
          <span class="max-w-[80px] truncate text-xs font-semibold text-gray-800 dark:text-gray-200">
            {{ b.nickname || b.name.split(' ')[0] }}
          </span>
          <span class="text-[10px] text-gray-400">••••{{ b.accountNumber.slice(-4) }}</span>
        </button>

        <!-- Clear selection -->
        <button
          v-if="selectedBeneficiary"
          type="button"
          class="flex shrink-0 flex-col items-center gap-1.5 rounded-2xl border border-dashed border-gray-300 dark:border-gray-600 px-4 py-3 text-center hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
          @click="clearBeneficiary"
        >
          <div class="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500">
            <UIcon name="i-lucide-x" class="size-4" />
          </div>
          <span class="text-xs text-gray-400">Clear</span>
        </button>
      </div>
    </UCard>

    <!-- ── Main grid ──────────────────────────────────────── -->
    <div class="grid gap-6 lg:grid-cols-5">

      <!-- ── Left: Transfer form ─────────────────────────── -->
      <UCard class="lg:col-span-3">
        <template #header>
          <div class="flex items-center gap-3">
            <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <UIcon name="i-lucide-send" class="size-5 text-primary" />
            </div>
            <div>
              <h2 class="font-semibold text-gray-900 dark:text-white">
                <template v-if="selectedBeneficiary">
                  Sending to <span class="text-primary">{{ selectedBeneficiary.name }}</span>
                </template>
                <template v-else>New Transfer</template>
              </h2>
              <p class="text-xs text-gray-500 dark:text-gray-400">Fill in the details below</p>
            </div>
          </div>
        </template>

        <form class="space-y-6" @submit.prevent="handleSubmit">

          <!-- Step 1: Recipient -->
          <div class="space-y-4">
            <p class="text-xs font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500">Recipient</p>

            <div class="space-y-1.5">
              <label class="text-sm font-medium text-gray-700 dark:text-gray-300">
                Account Number <span class="text-red-500">*</span>
              </label>
              <div class="flex gap-2">
                <UInput
                  v-model="form.toAccount"
                  placeholder="Enter account number"
                  size="lg"
                  class="flex-1 font-mono"
                  :disabled="transferLoading || !!selectedBeneficiary"
                  maxlength="10"
                  @blur="handleAccountBlur"
                />
                <UButton
                  v-if="!selectedBeneficiary"
                  type="button"
                  variant="soft"
                  size="lg"
                  :loading="enquiryLoading"
                  :disabled="form.toAccount.length < 6 || transferLoading"
                  icon="i-lucide-user-check"
                  @click="handleNameEnquiry"
                >
                  Verify
                </UButton>
              </div>
              <p v-if="enquiryError" class="flex items-center gap-1 text-xs text-red-500">
                <UIcon name="i-lucide-alert-circle" class="size-3" /> {{ enquiryError }}
              </p>
            </div>

            <!-- Account name bubble -->
            <Transition name="slide-fade">
              <div
                v-if="form.accountName || enquiryLoading"
                :class="[
                  'flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors',
                  form.accountName
                    ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-900/20'
                    : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50',
                ]"
              >
                <div
                  :class="[
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                    form.accountName
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-400',
                  ]"
                >
                  <UIcon
                    :name="enquiryLoading ? 'i-lucide-loader-2' : 'i-lucide-user'"
                    :class="enquiryLoading ? 'animate-spin size-4' : 'size-4'"
                  />
                </div>
                <div>
                  <p class="text-xs text-gray-500 dark:text-gray-400">Account Name</p>
                  <p :class="['font-semibold', form.accountName ? 'text-emerald-700 dark:text-emerald-400' : 'text-gray-400']">
                    {{ enquiryLoading ? 'Verifying...' : form.accountName }}
                  </p>
                </div>
                <UIcon
                  v-if="form.accountName && !enquiryLoading"
                  name="i-lucide-circle-check-big"
                  class="ml-auto size-5 text-emerald-500"
                />
              </div>
            </Transition>
          </div>

          <div class="border-t border-gray-100 dark:border-gray-800" />

          <!-- Step 2: Amount & narration -->
          <div class="space-y-4">
            <p class="text-xs font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500">Transaction Details</p>

            <div class="space-y-1.5">
              <label class="text-sm font-medium text-gray-700 dark:text-gray-300">
                Amount <span class="text-red-500">*</span>
              </label>
              <div class="relative flex items-center">
                <span class="absolute left-4 text-lg font-bold text-gray-400 dark:text-gray-500 select-none">₦</span>
                <input
                  v-model.number="form.amount"
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="0.00"
                  :disabled="transferLoading"
                  class="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 pl-10 pr-4 py-4 text-2xl font-bold text-gray-900 dark:text-white placeholder:text-gray-300 dark:placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all disabled:opacity-60"
                />
              </div>
              <p v-if="amountError" class="flex items-center gap-1 text-xs text-red-500">
                <UIcon name="i-lucide-alert-circle" class="size-3" /> {{ amountError }}
              </p>
            </div>

            <div class="space-y-1.5">
              <label class="text-sm font-medium text-gray-700 dark:text-gray-300">
                Narration
                <span class="ml-1 text-xs font-normal text-gray-400">(optional)</span>
              </label>
              <div class="relative">
                <UIcon name="i-lucide-message-square-text" class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400 pointer-events-none" />
                <input
                  v-model="form.narration"
                  type="text"
                  placeholder="e.g. Rent payment, School fees…"
                  maxlength="100"
                  :disabled="transferLoading"
                  class="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 pl-10 pr-16 py-3 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all disabled:opacity-60"
                />
                <span class="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">{{ form.narration.length }}/100</span>
              </div>
            </div>
          </div>

          <div class="border-t border-gray-100 dark:border-gray-800" />

          <!-- Step 3: PIN -->
          <div class="space-y-4">
            <p class="text-xs font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500">Authorisation</p>
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-gray-700 dark:text-gray-300">
                Transaction PIN <span class="text-red-500">*</span>
              </label>
              <UInput
                v-model="form.pin"
                type="password"
                maxlength="4"
                placeholder="••••"
                size="lg"
                icon="i-lucide-lock"
                :disabled="transferLoading"
                class="font-mono tracking-[0.5em]"
              />
            </div>
          </div>

          <div
            v-if="transferError"
            class="flex items-start gap-2 rounded-xl bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-600 dark:text-red-400"
          >
            <UIcon name="i-lucide-circle-x" class="mt-0.5 size-5 shrink-0" />
            <span>{{ transferError }}</span>
          </div>

          <UButton
            type="submit"
            size="lg"
            block
            :loading="transferLoading"
            :disabled="!canSubmit"
            icon="i-lucide-send-horizontal"
          >
            {{ transferLoading ? 'Processing transfer…' : 'Confirm Transfer' }}
          </UButton>
        </form>
      </UCard>

      <!-- ── Right: Summary + balance ───────────────────────── -->
      <div class="lg:col-span-2 space-y-4">

        <Transition name="slide-fade">
          <UCard v-if="form.accountName" class="border-emerald-200 dark:border-emerald-800/80 bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-900/10 dark:to-gray-900">
            <template #header>
              <div class="flex items-center gap-2">
                <UIcon name="i-lucide-receipt-text" class="size-5 text-emerald-600 dark:text-emerald-400" />
                <span class="font-semibold text-gray-900 dark:text-white">Summary</span>
              </div>
            </template>
            <dl class="space-y-3 text-sm">
              <div class="flex justify-between gap-4">
                <dt class="text-gray-500 dark:text-gray-400 shrink-0">To</dt>
                <dd class="font-semibold text-gray-900 dark:text-white text-right">{{ form.accountName }}</dd>
              </div>
              <div class="flex justify-between gap-4">
                <dt class="text-gray-500 dark:text-gray-400 shrink-0">Account</dt>
                <dd class="font-mono text-sm text-gray-900 dark:text-white text-right">{{ form.toAccount }}</dd>
              </div>
              <div v-if="selectedBeneficiary" class="flex justify-between gap-4">
                <dt class="text-gray-500 dark:text-gray-400 shrink-0">Bank</dt>
                <dd class="text-gray-900 dark:text-white text-right">{{ selectedBeneficiary.bank }}</dd>
              </div>
              <div v-if="form.narration" class="flex justify-between gap-4">
                <dt class="text-gray-500 dark:text-gray-400 shrink-0">Note</dt>
                <dd class="text-gray-900 dark:text-white text-right line-clamp-2">{{ form.narration }}</dd>
              </div>
              <div v-if="form.amount > 0" class="border-t border-emerald-200 dark:border-emerald-800 pt-3 flex items-center justify-between">
                <dt class="text-sm text-gray-500 dark:text-gray-400">Amount</dt>
                <dd class="text-xl font-bold text-emerald-600 dark:text-emerald-400">{{ formatCurrency(form.amount) }}</dd>
              </div>
            </dl>
          </UCard>
        </Transition>

        <UCard variant="subtle">
          <div class="flex items-center justify-between">
            <div class="space-y-0.5">
              <p class="text-xs text-gray-500 dark:text-gray-400">Your Balance</p>
              <p class="text-lg font-bold text-gray-900 dark:text-white">
                <span v-if="accountStore.loading" class="inline-block h-5 w-24 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
                <span v-else>{{ formatCurrency(accountStore.balance) }}</span>
              </p>
            </div>
            <div class="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10">
              <UIcon name="i-lucide-wallet" class="size-5 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
        </UCard>

        <UCard variant="subtle" class="border-dashed">
          <div class="flex gap-3">
            <UIcon name="i-lucide-shield-check" class="mt-0.5 size-5 shrink-0 text-primary" />
            <div class="space-y-1">
              <p class="text-sm font-medium text-gray-900 dark:text-white">Secure Transfer</p>
              <p class="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                All transfers are encrypted end-to-end. Always verify the account name before confirming.
              </p>
            </div>
          </div>
        </UCard>
      </div>
    </div>

    <ModalsPin-setup-modal
      v-model:open="showPinModal"
      @success="onPinSetupSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useTransactionsStore } from '~/stores/transactions'
import { useAccountStore } from '~/stores/account'
import { useBeneficiariesStore } from '~/stores/beneficiaries'

const { nameEnquiry, transferFunds } = useApi()
const transactionsStore = useTransactionsStore()
const accountStore = useAccountStore()
const beneficiariesStore = useBeneficiariesStore()
const activeSessionStore = useActiveSessionStore()
const toast = useToast()

const form = ref({
  toAccount: '',
  accountName: '',
  amount: 0 as number,
  narration: '',
  pin: '',
})

const enquiryLoading = ref(false)
const enquiryError = ref('')
const transferLoading = ref(false)
const transferError = ref('')
const amountError = ref('')
const showPinModal = ref(false)

// Currently selected beneficiary (null = manual entry)
const selectedBeneficiary = computed(() => beneficiariesStore.selectedBeneficiary)

// Pre-fill form when a beneficiary is selected
watch(selectedBeneficiary, (b) => {
  if (b) {
    form.value.toAccount = b.accountNumber
    form.value.accountName = b.name
    enquiryError.value = ''
  }
})

onMounted(() => {
  if (!activeSessionStore.hasPin) showPinModal.value = true
  accountStore.fetchAccountDetails()
  // If a beneficiary was pre-selected (e.g. from another page), apply it
  if (beneficiariesStore.selectedBeneficiary) {
    form.value.toAccount = beneficiariesStore.selectedBeneficiary.accountNumber
    form.value.accountName = beneficiariesStore.selectedBeneficiary.name
  }
})

function selectBeneficiary(b: typeof beneficiariesStore.beneficiaries[0]) {
  beneficiariesStore.selectBeneficiary(b)
}

function clearBeneficiary() {
  beneficiariesStore.selectBeneficiary(null)
  form.value.toAccount = ''
  form.value.accountName = ''
  enquiryError.value = ''
}

const canSubmit = computed(() =>
  !!form.value.accountName &&
  form.value.amount > 0 &&
  !!form.value.toAccount &&
  form.value.pin.length === 4 &&
  !transferLoading.value
)

function onPinSetupSuccess() {}

async function handleNameEnquiry() {
  const account = form.value.toAccount.trim()
  if (!account) return
  enquiryLoading.value = true
  enquiryError.value = ''
  form.value.accountName = ''
  try {
    const result = await nameEnquiry(account)
    form.value.accountName = result.accountName
  } catch (err: any) {
    enquiryError.value = err?.data?.statusMessage || err?.message || 'Account not found.'
  } finally {
    enquiryLoading.value = false
  }
}

function handleAccountBlur() {
  if (form.value.toAccount && !form.value.accountName && !selectedBeneficiary.value) {
    handleNameEnquiry()
  }
}

async function handleSubmit() {
  amountError.value = ''
  transferError.value = ''

  if (!activeSessionStore.hasPin) { showPinModal.value = true; return }
  if (!form.value.accountName) { enquiryError.value = 'Please verify the recipient account first.'; return }
  if (!form.value.amount || form.value.amount <= 0) { amountError.value = 'Please enter a valid amount greater than ₦0.'; return }
  if (form.value.pin.length !== 4) { transferError.value = 'Please enter your 4-digit transaction PIN.'; return }

  transferLoading.value = true
  try {
    const result = await transferFunds({
      amount: form.value.amount,
      toAccount: form.value.toAccount,
      pin: form.value.pin,
    })

    if (typeof result.newBalance === 'number') accountStore.setBalance(result.newBalance)

    toast.add({
      title: 'Transfer Successful! 🎉',
      description: `${formatCurrency(form.value.amount)} sent to ${form.value.accountName}`,
      color: 'success',
      duration: 6000,
    })

    beneficiariesStore.selectBeneficiary(null)
    await transactionsStore.fetchTransactions(true)
    await navigateTo('/dashboard/transactions')
  } catch (err: any) {
    transferError.value = err?.data?.statusMessage || err?.message || 'Transfer failed. Please try again.'
    form.value.pin = ''
  } finally {
    transferLoading.value = false
  }
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 2 }).format(amount)
}
</script>

<style scoped>
.slide-fade-enter-active, .slide-fade-leave-active { transition: all 0.25s ease; }
.slide-fade-enter-from, .slide-fade-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
