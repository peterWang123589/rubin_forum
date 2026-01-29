<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-semibold text-cream">编辑资料</h1>
    <div class="grid gap-6 lg:grid-cols-[1.2fr,1fr] items-start">
      <UiCard class="p-4 bg-frog-dark/60 border-frog/40">
        <div class="text-cream/80 mb-3">生成卡通头像</div>
        <UiAvatarCanvas
          ref="canvasRef"
          :initial-config="initialConfig"
          @export="onExport"
          @change="onPreview"
        />
        <div class="flex gap-2 mt-4">
          <UiButton size="sm" @click="uploadGenerated" :disabled="uploading">
            使用当前头像并保存
          </UiButton>
          <UiButton size="sm" variant="secondary" @click="resetGenerated"
            >重置为默认</UiButton
          >
        </div>
      </UiCard>

      <UiCard class="p-4 bg-frog-dark/60 border-frog/40 space-y-3">
        <div class="text-cream/80">当前头像预览</div>
        <div
          class="relative group w-40 h-40 rounded-full overflow-hidden border border-frog/50 bg-frog/30 cursor-pointer"
          @click="handleAvatarClick"
        >
          <img
            v-if="avatarPreview"
            :src="avatarPreview"
            alt="avatar"
            class="w-full h-full object-cover"
          />
          <div
            v-if="avatarPreview"
            class="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <span class="text-white font-medium">裁剪头像</span>
          </div>
          <div
            v-else
            class="w-full h-full flex items-center justify-center text-cream/50 text-sm"
          >
            暂无头像
          </div>
        </div>
        <div class="flex items-center gap-2 text-sm text-cream/80">
          <input
            ref="fileInput"
            type="file"
            class="hidden"
            accept="image/*"
            @change="onFilePick"
          />
          <UiButton size="sm" variant="secondary" @click="triggerFilePick"
            >上传图片</UiButton
          >
          <span class="text-xs text-cream/50">上传后可裁剪</span>
        </div>
        <CropperDialog
          v-if="cropSrc"
          :src="cropSrc"
          @done="onCropDone"
          @close="cropSrc = ''"
        />
      </UiCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { UiButton, UiCard, UiAvatarCanvas } from "@rubin-ui/core";
import { useProfileStore } from "@/stores/useProfileStore";
import { useUserStore } from "@/stores/useUserStore";
import { useToast } from "@/composables/useToast";
import { defaultAvatarConfig } from "@rubin-ui/core";
import CropperDialog from "@/components/cropper/CropperDialog.vue";

const profile = useProfileStore();
const userStore = useUserStore();
const { show } = useToast();

const canvasRef = ref<InstanceType<typeof UiAvatarCanvas> | null>(null);
const latestExport = ref<string | null>(null);
const uploading = ref(false);
const cropSrc = ref("");

const initialConfig = computed(() => ({
  ...defaultAvatarConfig,
  text: userStore.current?.username?.[0]?.toUpperCase() || "A",
}));

const avatarPreview = computed(
  () =>
    latestExport.value ||
    profile.avatarPreview ||
    userStore.current?.avatarUrl ||
    null
);

function dataURLtoFile(dataUrl: string, filename: string) {
  const arr = dataUrl.split(",");
  const mime = arr[0].match(/:(.*?);/)?.[1] || "image/png";
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) u8arr[n] = bstr.charCodeAt(n);
  return new File([u8arr], filename, { type: mime });
}

function onExport(url: string) {
  latestExport.value = url;
}

function onPreview(url: string) {
  latestExport.value = url;
}

async function uploadGenerated() {
  if (!latestExport.value) {
    show("请先生成头像", "error");
    return;
  }
  uploading.value = true;
  try {
    const file = dataURLtoFile(latestExport.value, "avatar.png");
    const url = await profile.uploadAvatar(file);
    show("头像已更新", "success");
  } catch (e: any) {
    show(e?.response?.data?.message || "上传失败", "error");
  } finally {
    uploading.value = false;
  }
}

function resetGenerated() {
  latestExport.value = null;
  canvasRef.value?.reset?.();
}

const fileInput = ref<HTMLInputElement | null>(null);

function triggerFilePick() {
  fileInput.value?.click();
}

function onFilePick(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  latestExport.value = null; // Clear generated preview to show uploaded one (eventually)
  cropSrc.value = URL.createObjectURL(file);
}

function handleAvatarClick() {
  if (avatarPreview.value) {
    cropSrc.value = avatarPreview.value;
  }
}

async function onCropDone(file: File) {
  cropSrc.value = "";
  latestExport.value = null;
  uploading.value = true;
  try {
    await profile.uploadAvatar(file);
    show("头像已更新", "success");
  } catch (err: any) {
    show(err?.response?.data?.message || "上传失败", "error");
  } finally {
    uploading.value = false;
  }
}
</script>
