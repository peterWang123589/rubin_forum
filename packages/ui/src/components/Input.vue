<template>
  <div class="relative">
    <input
      v-bind="$attrs"
      :value="modelValue"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      class="w-full rounded-2xl border border-frog/40 bg-frog-dark/50 px-4 py-2 text-cream placeholder:text-frog/50 focus:border-frog-light focus:outline-none focus:ring-2 focus:ring-frog-light/60"
    />
    <slot name="icon" />
  </div>
</template>

<script setup lang="ts">
defineProps<{ modelValue: string }>();
defineEmits<{ (e: 'update:modelValue', value: string): void }>();
</script>
