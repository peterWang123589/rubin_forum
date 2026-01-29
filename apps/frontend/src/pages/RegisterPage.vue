<template>
  <div class="flex items-center justify-center py-10">
    <FormCard>
      <div class="space-y-4">
        <div class="text-2xl font-bold text-center">注册</div>
        <UiInput v-model="email" placeholder="邮箱" />
        <UiInput v-model="username" placeholder="昵称" />
        <div class="relative">
          <UiInput
            :type="showPwd ? 'text' : 'password'"
            v-model="password"
            placeholder="密码（至少6位）"
          />
          <button
            type="button"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-cream/70 hover:text-cream"
            @click="showPwd = !showPwd"
          >
            <component :is="showPwd ? EyeOff : Eye" class="h-4 w-4" />
          </button>
        </div>
        <UiInput
          v-model="confirm"
          :type="showPwd ? 'text' : 'password'"
          placeholder="确认密码"
        />
        <div class="flex items-center gap-2 text-sm text-cream/80">
          <input v-model="agree" type="checkbox" class="accent-frog-light" />
          我已阅读并同意用户协议
        </div>
        <UiButton class="w-full" :disabled="loading" @click="handleRegister">
          {{ loading ? "注册中..." : "注册" }}
        </UiButton>
        <div class="text-sm text-center text-cream/80">
          已有账号？
          <RouterLink to="/login" class="text-frog-light">去登录</RouterLink>
        </div>
        <p v-if="error" class="text-sm text-red-300 text-center">{{ error }}</p>
        <p v-if="fieldError" class="text-sm text-red-300">{{ fieldError }}</p>
      </div>
    </FormCard>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter, RouterLink } from "vue-router";
import {
  UiButton,
  UiInput,
  getRandomAvatarConfig,
  generateAvatarSvg,
  exportAvatarToPng,
} from "@rubin-ui/core";
import FormCard from "@/components/FormCard.vue";
import { useUserStore } from "@/stores/useUserStore";
import { useProfileStore } from "@/stores/useProfileStore";
import { Eye, EyeOff } from "lucide-vue-next";
import { useToast } from "@/composables/useToast";

const email = ref("");
const username = ref("");
const password = ref("");
const confirm = ref("");
const agree = ref(false);
const loading = ref(false);
const error = ref("");
const fieldError = ref("");
const showPwd = ref(false);
const router = useRouter();
const userStore = useUserStore();
const profileStore = useProfileStore();
const { show } = useToast();

const handleRegister = async () => {
  error.value = "";
  fieldError.value = "";
  if (!email.value.trim()) {
    fieldError.value = "请输入邮箱";
    return;
  }
  if (!username.value.trim()) {
    fieldError.value = "请输入昵称";
    return;
  }
  if (password.value.length < 6) {
    fieldError.value = "密码至少 6 位";
    return;
  }
  if (password.value !== confirm.value) {
    error.value = "两次密码不一致";
    return;
  }
  if (!agree.value) {
    error.value = "请先同意用户协议";
    return;
  }
  loading.value = true;
  try {
    await userStore.register(
      email.value.trim(),
      username.value.trim(),
      password.value
    );

    // Auto-generate random avatar
    try {
      const config = getRandomAvatarConfig();
      const svg = generateAvatarSvg(config);
      const pngDataUrl = await exportAvatarToPng(svg, config.size);
      const file = dataURLtoFile(pngDataUrl, "avatar.png");
      await profileStore.uploadAvatar(file);
    } catch (avatarError) {
      console.error("Auto avatar generation failed", avatarError);
      // Don't block registration if avatar fails
    }

    router.replace("/home");
    show("注册成功，已自动登录", "success");
  } catch (e: any) {
    error.value = e?.response?.data?.message ?? "注册失败";
    show(error.value, "error");
  } finally {
    loading.value = false;
  }
};

const dataURLtoFile = (dataUrl: string, filename: string) => {
  const arr = dataUrl.split(",");
  const mime = arr[0].match(/:(.*?);/)?.[1] || "image/png";
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) u8arr[n] = bstr.charCodeAt(n);
  return new File([u8arr], filename, { type: mime });
};
</script>
