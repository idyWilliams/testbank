<template>
  <div class="min-h-svh flex">
    <!-- Left: Branding panel -->
    <div class="hidden lg:flex lg:w-1/2 flex-col justify-between overflow-hidden bg-emerald-900 p-12 text-white">
        <div class="flex items-center gap-3">
          <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
            <UIcon name="i-lucide-landmark" class="size-7 text-white" />
          </div>
          <span class="text-xl font-bold tracking-tight">TestBank</span>
        </div>
        <div class="space-y-6">
          <h2 class="text-3xl font-bold leading-tight tracking-tight md:text-4xl">
            Your finances,<br />
            <span class="text-emerald-200">simplified.</span>
          </h2>
          <p class="max-w-sm text-lg text-white/80">
            Secure internet banking for the modern world. Manage your accounts, track transactions, and transfer funds with confidence.
          </p>
          <div class="flex gap-6 pt-4">
            <div class="flex items-center gap-2">
              <UIcon name="i-lucide-shield-check" class="size-5 text-emerald-300" />
              <span class="text-sm text-white/90">Bank-grade security</span>
            </div>
            <div class="flex items-center gap-2">
              <UIcon name="i-lucide-zap" class="size-5 text-emerald-300" />
              <span class="text-sm text-white/90">Instant transfers</span>
            </div>
          </div>
        </div>
    <p class="text-sm text-white/60">
    </p>
    </div>

    <!-- Right: Login form -->
    <div class="flex flex-1 flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
      <div class="mx-auto w-full max-w-sm space-y-8">
        <div class="lg:hidden flex items-center justify-center gap-3 mb-8">
          <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <UIcon name="i-lucide-landmark" class="size-7 text-primary" />
          </div>
          <span class="text-xl font-bold">TestBank</span>
        </div>

        <div>
          <h1 class="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            Welcome back
          </h1>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400"> Sign in to access your account</p>
        </div>
        <FormsLogin :loading="loading"@submit="onLoginSubmit"/>
        <p class="text-center text-xs text-gray-500 dark:text-gray-400">
          <ULink to="/" class="text-primary hover:underline">← Back to home</ULink>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import User from '~/shared/models/User'

definePageMeta({
  layout: false,
})

const toast = useToast()
const { login } = useApi()
const activeSessionStore = useActiveSessionStore()

const loading = ref(false)
const route = useRoute()

onMounted(() => {
  if (route.query.message) {
    toast.add({
      title: 'Session Info',
      description: route.query.message as string,
      color: 'info',
      duration: 5000
    })
  }
})

async function onLoginSubmit(payload: { username: string; password: string }) {
  loading.value = true
  try {
    const res = await login(payload)
    activeSessionStore.setSession({
      user: new User({ id: res.user.id, firstName: res.user.firstName, lastName: '' }),
      accessToken: res.accessToken,
      refreshToken: res.refreshToken,
      accessTokenExpiresAt: res.accessTokenExpiresAt,
      refreshTokenExpiresAt: res.refreshTokenExpiresAt,
      hasPin: res.hasPin
    })
    toast.add({ title: 'Welcome back!',description: 'You have successfully signed in.',color: 'success'})
    await navigateTo('/dashboard')
  } catch {
    toast.add({ title: 'Login failed',description: 'Username or password incorrect.',color: 'error'})
  } finally {
    loading.value = false
  }
}
</script>


