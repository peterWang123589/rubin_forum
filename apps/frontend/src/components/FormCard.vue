<template>
  <UiCard class="max-w-md w-full mx-auto bg-frog-dark/70 border-frog/50 p-6 space-y-4">
    <slot />
  </UiCard>
</template>

<script setup lang="ts">
import { UiCard } from "@rubin-ui/core";
</script>
