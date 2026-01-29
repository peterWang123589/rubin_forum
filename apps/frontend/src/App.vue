<template>
  <MainLayout>
    <RouterView />
  </MainLayout>
  <ToastHost />
</template>

<script setup lang="ts">
import MainLayout from "./layouts/MainLayout.vue";
import ToastHost from "./components/ToastHost.vue";
import { useUserStore } from "@/stores/useUserStore";
import { onMounted } from "vue";

const userStore = useUserStore();

// Initialize immediately to ensure socket connects before child components might need it
userStore.initialize();
</script>
