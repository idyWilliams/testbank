<template>
  <UModal v-model:open="showWarning" prevent-close>
    <template #content>
      <div class="p-6 space-y-6">
        <div class="text-center space-y-2">
          <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/20">
            <UIcon name="i-lucide-alert-triangle" class="size-7 text-amber-600 dark:text-amber-500" />
          </div>
          <h2 class="text-xl font-bold text-gray-900 dark:text-white">Session Timeout</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400">
            You have been inactive for a while. For your security, you will be logged out in:
          </p>
          <div class="text-3xl font-mono font-bold text-primary">
            {{ remainingSeconds }}s
          </div>
        </div>

        <div class="flex flex-col gap-3">
          <UButton
            block
            size="lg"
            color="primary"
            icon="i-lucide-shield-check"
            @click="updateActivity"
          >
            Keep me signed in
          </UButton>
          <UButton
            block
            size="lg"
            variant="ghost"
            color="neutral"
            @click="logout('Logged out successfully.')"
          >
            Log out now
          </UButton>
        </div>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
const { showWarning, remainingSeconds, updateActivity, logout } = useSessionManager()
</script>
