<template>
  <button
    class="inline-flex items-center justify-center rounded-xl border border-frog/40 bg-frog-dark/40 p-2 text-cream transition hover:bg-frog/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-frog-light"
    v-bind="$attrs"
  >
    <slot />
  </button>
</template>
