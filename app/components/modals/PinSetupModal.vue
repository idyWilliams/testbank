<template>
  <UModal v-model:open="localOpen" prevent-close>
    <template #content>
      <div class="p-6 space-y-6">
        <!-- Header -->
        <div class="text-center space-y-2">
          <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <UIcon name="i-lucide-shield-check" class="size-7 text-primary" />
          </div>
          <h2 class="text-xl font-bold text-gray-900 dark:text-white">Set Transaction PIN</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400">
            You need a 4-digit PIN to authorise transfers. You'll only need to do this once.
          </p>
        </div>

        <!-- Error banner -->
        <div
          v-if="errorMsg"
          class="flex items-start gap-2 rounded-lg bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-600 dark:text-red-400"
        >
          <UIcon name="i-lucide-alert-triangle" class="mt-0.5 size-4 shrink-0" />
          {{ errorMsg }}
        </div>

        <div class="space-y-4">
          <!-- PIN field -->
          <div class="space-y-1.5">
            <label class="text-sm font-medium text-gray-700 dark:text-gray-300">
              New PIN <span class="text-red-500">*</span>
            </label>
            <UInput
              v-model="pin"
              type="password"
              maxlength="4"
              placeholder="••••"
              size="lg"
              icon="i-lucide-lock"
              :disabled="loading"
              class="tracking-widest"
            />
          </div>

          <!-- Confirm PIN -->
          <div class="space-y-1.5">
            <label class="text-sm font-medium text-gray-700 dark:text-gray-300">
              Confirm PIN <span class="text-red-500">*</span>
            </label>
            <UInput
              v-model="confirmPin"
              type="password"
              maxlength="4"
              placeholder="••••"
              size="lg"
              icon="i-lucide-lock-keyhole"
              :disabled="loading"
              class="tracking-widest"
            />
            <p v-if="mismatch" class="text-xs text-red-500 flex items-center gap-1">
              <UIcon name="i-lucide-alert-circle" class="size-3" /> PINs do not match
            </p>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex gap-3">
          <UButton variant="ghost" color="neutral" class="flex-1" :disabled="loading" @click="cancel">
            Cancel
          </UButton>
          <UButton
            class="flex-1"
            :loading="loading"
            :disabled="!isValid"
            icon="i-lucide-shield-check"
            @click="submit"
          >
            Set PIN
          </UButton>
        </div>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ 'update:open': [value: boolean]; success: [] }>()

// Writable computed so UModal can v-model without touching the readonly prop
const localOpen = computed({
  get: () => props.open,
  set: (val) => emit('update:open', val),
})

const { setTransactionPin } = useApi()
const activeSessionStore = useActiveSessionStore()

const pin = ref('')
const confirmPin = ref('')
const loading = ref(false)
const errorMsg = ref('')

const mismatch = computed(() => confirmPin.value.length === 4 && pin.value !== confirmPin.value)
const isValid = computed(() => pin.value.length === 4 && confirmPin.value.length === 4 && pin.value === confirmPin.value)

function cancel() {
  reset()
  emit('update:open', false)
}

function reset() {
  pin.value = ''
  confirmPin.value = ''
  errorMsg.value = ''
}

async function submit() {
  if (!isValid.value) return
  loading.value = true
  errorMsg.value = ''
  try {
    await setTransactionPin(pin.value)
    activeSessionStore.hasPin = true
    // Persist to localStorage
    if (import.meta.client) {
      const stored = localStorage.getItem('auth_session')
      if (stored) {
        const parsed = JSON.parse(stored)
        parsed.hasPin = true
        localStorage.setItem('auth_session', JSON.stringify(parsed))
      }
    }
    reset()
    emit('update:open', false)
    emit('success')
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || err?.message || 'Failed to set PIN. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>
