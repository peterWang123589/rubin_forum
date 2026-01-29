<template>
  <div class="flex items-center justify-center py-10">
    <FormCard>
      <div class="space-y-4">
        <div class="text-2xl font-bold text-center">找回密码</div>
        <UiInput v-model="email" placeholder="请输入注册邮箱" />
        <p v-if="error" class="text-sm text-red-300">{{ error }}</p>
        <UiButton class="w-full" :disabled="loading" @click="submit">
          {{ loading ? "发送中..." : "发送重置邮件" }}
        </UiButton>
        <div class="text-sm text-center text-cream/80">
          记起密码了？
          <RouterLink to="/login" class="text-frog-light">返回登录</RouterLink>
        </div>
      </div>
    </FormCard>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { RouterLink } from "vue-router";
import { UiButton, UiInput } from "@rubin-ui/core";
import FormCard from "@/components/FormCard.vue";
import { requestReset } from "@/api/password";
import { useToast } from "@/composables/useToast";

const email = ref("");
const loading = ref(false);
const error = ref("");
const { show } = useToast();

const submit = async () => {
  error.value = "";
  if (!email.value.trim()) {
    error.value = "请输入邮箱";
    return;
  }
  loading.value = true;
  try {
    await requestReset(email.value.trim());
    show("如果邮箱存在，我们已发送重置链接", "success");
  } catch (e: any) {
    error.value = e?.response?.data?.message ?? "发送失败";
    show(error.value, "error");
  } finally {
    loading.value = false;
  }
};
</script>
