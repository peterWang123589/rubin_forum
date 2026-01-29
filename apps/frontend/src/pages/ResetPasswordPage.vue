<template>
  <div class="flex items-center justify-center py-10">
    <FormCard>
      <div class="space-y-4">
        <div class="text-2xl font-bold text-center">重置密码</div>
        <div class="relative">
          <UiInput :type="showPwd ? 'text' : 'password'" v-model="password" placeholder="新密码（至少6位）" />
          <button
            type="button"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-cream/70 hover:text-cream"
            @click="showPwd = !showPwd"
          >
            <component :is="showPwd ? EyeOff : Eye" class="h-4 w-4" />
          </button>
        </div>
        <UiInput v-model="confirm" :type="showPwd ? 'text' : 'password'" placeholder="确认密码" />
        <p v-if="error" class="text-sm text-red-300">{{ error }}</p>
        <UiButton class="w-full" :disabled="loading" @click="submit">
          {{ loading ? "提交中..." : "提交新密码" }}
        </UiButton>
      </div>
    </FormCard>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { UiButton, UiInput } from "@rubin-ui/core";
import FormCard from "@/components/FormCard.vue";
import { confirmReset } from "@/api/password";
import { Eye, EyeOff } from "lucide-vue-next";
import { useToast } from "@/composables/useToast";

const route = useRoute();
const router = useRouter();
const password = ref("");
const confirm = ref("");
const showPwd = ref(false);
const error = ref("");
const loading = ref(false);
const token = ref<string | null>(null);
const { show } = useToast();

onMounted(() => {
  token.value = (route.query.token as string) || null;
  if (!token.value) {
    error.value = "链接无效，请重新申请找回密码";
  }
});

const submit = async () => {
  error.value = "";
  if (!token.value) return;
  if (password.value.length < 6) {
    error.value = "密码至少 6 位";
    return;
  }
  if (password.value !== confirm.value) {
    error.value = "两次密码不一致";
    return;
  }
  loading.value = true;
  try {
    await confirmReset(token.value, password.value);
    show("密码已重置，请重新登录", "success");
    router.replace("/login");
  } catch (e: any) {
    error.value = e?.response?.data?.message ?? "重置失败";
    show(error.value, "error");
  } finally {
    loading.value = false;
  }
};
</script>
