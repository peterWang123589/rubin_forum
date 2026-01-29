import { ref } from "vue";

export type ToastType = "success" | "error" | "info";

interface Toast {
  id: number;
  type: ToastType;
  message: string;
  duration: number;
}

const toasts = ref<Toast[]>([]);

export function useToast() {
  function show(message: string, type: ToastType = "info", duration = 2500) {
    const id = Date.now() + Math.random();
    toasts.value.push({ id, type, message, duration });
    setTimeout(() => {
      toasts.value = toasts.value.filter((t) => t.id !== id);
    }, duration);
  }

  return { toasts, show };
}
