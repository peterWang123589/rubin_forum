<template>
  <button
    class="inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2 font-semibold transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint disabled:opacity-60 disabled:cursor-not-allowed"
    :class="variantClass"
    v-bind="$attrs"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ variant?: "primary" | "ghost" | "outline" }>();
const variantClass = computed(() => {
  switch (props.variant) {
    case "ghost":
      return "bg-transparent text-frog-light hover:bg-frog/20";
    case "outline":
      return "border border-frog-light text-frog-light bg-transparent hover:bg-frog/10";
    default:
      return "bg-frog-light text-frog-dark hover:brightness-105 shadow-glow";
  }
});
</script>
