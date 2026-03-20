<template>
  <UDashboardGroup>
    <UDashboardSidebar collapsible resizable :ui="{ footer: 'border-t border-default' }">
      <template #header="{ collapsed }">
        <div v-if="!collapsed" class="flex items-center gap-3">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <UIcon name="i-lucide-landmark" class="size-5 text-primary" />
          </div>
          <span class="font-bold text-lg tracking-tight">TestBank</span>
        </div>
        <UIcon v-else name="i-lucide-landmark" class="size-6 text-primary mx-auto" />
      </template>

      <template #default="{ collapsed }">
        <UNavigationMenu :collapsed="collapsed" :items="navItems[0]" orientation="vertical" />
        <UNavigationMenu :collapsed="collapsed" :items="navItems[1]" orientation="vertical" class="mt-auto" />
      </template>

      <template #footer="{ collapsed }">
        <UDropdownMenu :items="[[{ label: 'Sign out', icon: 'i-lucide-log-out', onClick: handleLogout }]]">
          <UButton
            :avatar="{
              label: activeSessionStore.activeUser?.firstName?.[0] ?? 'U',
            }"
            :label="collapsed ? undefined : activeSessionStore.activeUser?.firstName ?? 'User'"
            color="neutral"
            variant="ghost"
            class="w-full"
            :block="collapsed"
          />
        </UDropdownMenu>
      </template>
    </UDashboardSidebar>

    <slot />

    <!-- Session Management Modals -->
    <ModalsSession-timeout-modal />
  </UDashboardGroup>
</template>

<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const activeSessionStore = useActiveSessionStore()
const { startMonitoring, stopMonitoring } = useSessionManager()
const route = useRoute()

const navItems = computed<NavigationMenuItem[][]>(() => [
  [
    { label: 'Dashboard', icon: 'i-lucide-layout-dashboard', to: '/dashboard', active: route.path === '/dashboard' || route.path === '/dashboard/' },
    { label: 'Transactions', icon: 'i-lucide-arrow-left-right', to: '/dashboard/transactions', active: route.path === '/dashboard/transactions' },
    { label: 'Transfer', icon: 'i-lucide-send', to: '/dashboard/transfer', active: route.path === '/dashboard/transfer' },
    { label: 'Account', icon: 'i-lucide-wallet', to: '/dashboard/account', active: route.path === '/dashboard/account' },
  ],
  [
    { label: 'Settings', icon: 'i-lucide-settings', to: '/dashboard/settings', active: route.path === '/dashboard/settings' },
    { label: 'Help', icon: 'i-lucide-help-circle', to: '/dashboard/help', active: route.path === '/dashboard/help' },
  ],
])

onMounted(() => {
  startMonitoring()
})

onUnmounted(() => {
  stopMonitoring()
})

function handleLogout() {
  activeSessionStore.clearSession()
  navigateTo('/login')
}
</script>
