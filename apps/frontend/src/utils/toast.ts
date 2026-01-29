import { useToast } from "@/composables/useToast";

export function useSafeToast() {
  const toast = useToast();
  const show = (msg: string, type: "success" | "error" | "info" = "info") => {
    // 捕获可能的断言问题，防止因 toast 报错影响主流程
    try {
      toast.show(msg, type);
    } catch (e) {
      console.warn("Toast failed:", e, msg);
    }
  };
  return { show };
}
