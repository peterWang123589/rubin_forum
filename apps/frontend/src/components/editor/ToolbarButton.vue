<template>
  <button
    class="inline-flex items-center justify-center rounded-xl px-2 py-1 text-sm transition border border-frog/30 bg-frog-dark/50 hover:border-frog-light/80 disabled:opacity-50 disabled:cursor-not-allowed"
    :class="{ 'bg-frog-light text-frog-dark': active }"
    @click="$emit('click')"
    type="button"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
defineProps<{ active?: boolean; disabled?: boolean }>();
defineEmits<{ (e: "click"): void }>();
</script>
