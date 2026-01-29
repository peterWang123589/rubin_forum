<template>
  <div>
    <div class="flex gap-2 bg-frog-dark/50 p-1 rounded-2xl border border-frog/40">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        class="flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition"
        :class="tab.value === modelValue ? 'bg-frog-light text-frog-dark shadow-glow' : 'text-cream hover:bg-frog/30'"
        @click="$emit('update:modelValue', tab.value)"
      >
        {{ tab.label }}
      </button>
    </div>
    <div class="mt-3">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
interface TabItem {
  label: string;
  value: string;
}

defineProps<{ tabs: TabItem[]; modelValue: string }>();
defineEmits<{ (e: 'update:modelValue', value: string): void }>();
</script>
