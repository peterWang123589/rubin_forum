<template>
  <div class="flex items-center justify-center py-10">
    <FormCard>
      <div class="space-y-4">
        <div class="text-2xl font-bold text-center">登录</div>
        <div
          v-if="expiredMessage"
          class="bg-red-500/20 border border-red-500/50 rounded-lg p-3 text-red-300 text-sm text-center"
        >
          {{ expiredMessage }}
        </div>
        <UiInput v-model="account" placeholder="邮箱或账号" />
        <div class="relative">
          <UiInput
            :type="showPwd ? 'text' : 'password'"
            v-model="password"
            placeholder="密码"
          />
          <button
            type="button"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-cream/70 hover:text-cream"
            @click="showPwd = !showPwd"
          >
            <component :is="showPwd ? EyeOff : Eye" class="h-4 w-4" />
          </button>
        </div>
        <div class="flex items-center justify-between text-sm text-cream/80">
          <label class="inline-flex items-center gap-2">
            <input
              v-model="remember"
              type="checkbox"
              class="accent-frog-light"
            />
            记住我
          </label>
          <RouterLink to="/forgot" class="text-frog-light"
            >忘记密码？</RouterLink
          >
        </div>
        <UiButton class="w-full" :disabled="loading" @click="handleLogin">
          {{ loading ? "登录中..." : "登录" }}
        </UiButton>
        <div class="text-sm text-center text-cream/80">
          还没有账号？
          <RouterLink to="/register" class="text-frog-light">去注册</RouterLink>
        </div>
        <p v-if="error" class="text-sm text-red-300 text-center">{{ error }}</p>
        <p v-if="fieldError" class="text-sm text-red-300">{{ fieldError }}</p>
      </div>
    </FormCard>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter, RouterLink, useRoute } from "vue-router";
import { UiButton, UiInput } from "@rubin-ui/core";
import FormCard from "@/components/FormCard.vue";
import { useUserStore } from "@/stores/useUserStore";
import { Eye, EyeOff } from "lucide-vue-next";
import { useToast } from "@/composables/useToast";

const account = ref("");
const password = ref("");
const remember = ref(true);
const loading = ref(false);
const error = ref("");
const fieldError = ref("");
const showPwd = ref(false);
const expiredMessage = ref("");
const router = useRouter();
const route = useRoute();
const userStore = useUserStore();
const { show } = useToast();

onMounted(() => {
  // Check for expired session message
  const msg = sessionStorage.getItem("auth_expired_message");
  if (msg) {
    expiredMessage.value = msg;
    sessionStorage.removeItem("auth_expired_message");
    show(msg, "error", 4000);
  }
});

const handleLogin = async () => {
  loading.value = true;
  error.value = "";
  fieldError.value = "";
  if (!account.value.trim()) {
    fieldError.value = "请输入邮箱或账号";
    loading.value = false;
    return;
  }
  if (!password.value) {
    fieldError.value = "请输入密码";
    loading.value = false;
    return;
  }
  try {
    await userStore.login(account.value.trim(), password.value);
    const redirect =
      (router.currentRoute.value.query.redirect as string) || "/home";
    router.replace(redirect);
    show("登录成功，欢迎回来！", "success");
  } catch (e: any) {
    error.value = e?.response?.data?.message ?? "登录失败";
    show(error.value, "error");
  } finally {
    loading.value = false;
  }
};
</script>
