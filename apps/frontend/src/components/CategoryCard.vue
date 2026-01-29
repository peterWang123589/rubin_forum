<template>
  <UiCard class="flex flex-col items-center gap-3 bg-frog-dark/70 border-frog/50 text-center">
    <div class="h-24 w-24 rounded-2xl bg-frog/40 flex items-center justify-center">
      <slot name="icon">
        <svg viewBox="0 0 64 64" class="h-12 w-12">
          <rect x="12" y="12" width="40" height="40" rx="10" fill="#49c39e" stroke="#0d2b26" stroke-width="4" />
          <path d="M20 24h24M20 32h24M20 40h24" stroke="#0d2b26" stroke-width="4" stroke-linecap="round" />
        </svg>
      </slot>
    </div>
    <div class="text-lg font-bold">{{ title }}</div>
    <p class="text-sm text-cream/80">{{ description }}</p>
  </UiCard>
</template>

<script setup lang="ts">
import { UiCard } from "@rubin-ui/core";

defineProps<{ title: string; description: string }>();
</script>
