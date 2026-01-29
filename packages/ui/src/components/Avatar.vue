<template>
  <div
    class="inline-flex items-center justify-center rounded-full bg-frog/60 border border-frog-light/60 text-cream"
    :style="{ width: sizePx, height: sizePx }"
  >
    <img v-if="src" :src="src" :alt="alt" class="w-full h-full rounded-full object-cover" />
    <svg v-else viewBox="0 0 64 64" class="w-3/4 h-3/4">
      <circle cx="32" cy="32" r="30" fill="#49c39e" stroke="#0d2b26" stroke-width="4" />
      <circle cx="22" cy="26" r="5" fill="#0d2b26" />
      <circle cx="42" cy="26" r="5" fill="#0d2b26" />
      <path d="M20 40c4 4 20 4 24 0" stroke="#0d2b26" stroke-width="4" fill="none" stroke-linecap="round" />
    </svg>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
  defineProps<{ src?: string; alt?: string; size?: number | string }>(),
  { size: 48 }
);

const sizePx = computed(() => (typeof props.size === "number" ? `${props.size}px` : props.size));
</script>
