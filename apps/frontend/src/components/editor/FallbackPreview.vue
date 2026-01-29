<template>
  <div class="prose prose-invert max-w-none preview-body" v-html="html"></div>
</template>

<script setup lang="ts">
defineProps<{ html: string }>();
</script>
