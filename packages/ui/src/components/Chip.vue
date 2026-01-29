<template>
  <button
    class="inline-flex items-center gap-1 rounded-full border border-frog/40 bg-frog-dark/30 px-3 py-1 text-sm text-cream transition hover:border-frog-light"
    :class="active ? 'shadow-glow border-frog-light bg-frog/50' : ''"
    @click="$emit('toggle')"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
defineProps<{ active?: boolean }>();
defineEmits<{ (e: 'toggle'): void }>();
</script>
