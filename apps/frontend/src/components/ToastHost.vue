<template>
  <div class="fixed top-4 right-4 z-50 space-y-3 w-80">
    <transition-group name="toast" tag="div">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="flex items-start gap-3 rounded-2xl px-4 py-3 shadow-lg text-cream border border-frog/40"
        :class="bgClass(toast.type)"
      >
        <component :is="icon(toast.type)" class="h-5 w-5 shrink-0" />
        <div class="text-sm leading-relaxed">{{ toast.message }}</div>
      </div>
    </transition-group>
  </div>
</template>

<script setup lang="ts">
import { CheckCircle, Info, AlertTriangle } from "lucide-vue-next";
import { useToast } from "@/composables/useToast";

const { toasts } = useToast();

const bgClass = (type: string) => {
  switch (type) {
    case "success":
      return "bg-frog text-frog-dark";
    case "error":
      return "bg-red-500/80 text-cream";
    default:
      return "bg-frog-dark/90 text-cream";
  }
};
const icon = (type: string) => {
  switch (type) {
    case "success":
      return CheckCircle;
    case "error":
      return AlertTriangle;
    default:
      return Info;
  }
};
</script>

<style scoped>
.toast-enter-from {
  opacity: 0;
  transform: translateY(-10px) scale(0.98);
}
.toast-enter-active {
  transition: all 200ms ease;
}
.toast-leave-active {
  transition: all 150ms ease;
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
}
</style>
