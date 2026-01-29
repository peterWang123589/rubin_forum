<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
    <div
      class="bg-frog-dark/90 border border-frog/50 rounded-2xl w-[90vw] max-w-3xl shadow-2xl overflow-hidden"
    >
      <div
        class="flex items-center justify-between px-4 py-3 border-b border-frog/40 text-cream"
      >
        <div class="font-semibold">裁剪头像</div>
        <button class="text-cream/70 hover:text-cream" @click="emit('close')">
          ✕
        </button>
      </div>
      <div class="p-4 grid lg:grid-cols-[2fr,1fr] gap-4">
        <div class="relative bg-black/40 rounded-xl overflow-hidden">
          <img
            ref="imgRef"
            :src="processedSrc"
            alt="to-crop"
            class="max-h-[60vh] w-full object-contain select-none"
            crossorigin="anonymous"
            @load="init"
          />
        </div>
        <div class="space-y-3 text-cream/90 text-sm">
          <div class="flex gap-2 flex-wrap">
            <button class="btn" @click="cropperRef?.zoom(0.1)">放大</button>
            <button class="btn" @click="cropperRef?.zoom(-0.1)">缩小</button>
            <button class="btn" @click="cropperRef?.rotate(45)">旋转</button>
            <button class="btn" @click="cropperRef?.reset()">重置</button>
          </div>
          <div class="space-y-1">
            <label class="text-xs text-cream/60">锁定正方形</label>
            <input type="checkbox" v-model="square" class="accent-frog-light" />
          </div>
          <div class="flex gap-2 flex-wrap">
            <button class="btn-primary" @click="emitCrop">确定</button>
            <button class="btn" @click="emit('close')">取消</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Cropper from "cropperjs";
import "cropperjs/dist/cropper.css";
import {
  onMounted,
  onBeforeUnmount,
  ref,
  watch,
  nextTick,
  computed,
} from "vue";
import { useScrollLock } from "@vueuse/core";
import { useToast } from "@/composables/useToast";

const { show } = useToast();
const isLocked = useScrollLock(document.body);
const isHtmlLocked = useScrollLock(document.documentElement);
isLocked.value = true;
isHtmlLocked.value = true;

const props = defineProps<{ src: string }>();
const emit = defineEmits<{
  (e: "close"): void;
  (e: "done", file: File): void;
}>();

const processedSrc = computed(() => {
  if (props.src.startsWith("http")) {
    const separator = props.src.includes("?") ? "&" : "?";
    return `${props.src}${separator}t=${new Date().getTime()}`;
  }
  return props.src;
});

const imgRef = ref<HTMLImageElement | null>(null);
const cropperRef = ref<Cropper | null>(null);
const square = ref(true);

function init() {
  const img = imgRef.value;
  if (!img) return;

  // robust check for loading state
  if (!img.complete) return;

  // wait for DOM update just in case style/layout affects cropper detection
  nextTick(() => {
    cropperRef.value?.destroy();
    cropperRef.value = new Cropper(img, {
      viewMode: 1,
      aspectRatio: square.value ? 1 : NaN,
      background: false,
      autoCropArea: 0.9,
      movable: true,
      zoomable: true,
      rotatable: true,
      scalable: false,
      checkCrossOrigin: false,
    });
  });
}

watch(square, () => {
  if (cropperRef.value) {
    cropperRef.value.setAspectRatio(square.value ? 1 : NaN);
  }
});

// Watch src change, but rely on @load for init
watch(
  () => props.src,
  () => {
    // Destroy old cropper immediately when source changes to avoid glitch
    cropperRef.value?.destroy();
    // Re-init will happen via @load
  }
);

onMounted(() => {
  // If image is already cached/loaded by the time mount runs
  if (imgRef.value?.complete) {
    init();
  }
});
onBeforeUnmount(() => cropperRef.value?.destroy());

async function emitCrop() {
  if (!cropperRef.value) return;

  try {
    const canvas = cropperRef.value.getCroppedCanvas({
      width: 512,
      height: 512,
      imageSmoothingQuality: "high",
    });

    canvas.toBlob((blob) => {
      if (!blob) {
        show("裁剪失败，无法生成图片", "error");
        return;
      }
      const file = new File([blob], "avatar.png", { type: blob.type });
      emit("done", file);
    }, "image/png");
  } catch (error) {
    console.error("Crop failed:", error);
    show("无法裁剪远程图片(跨域受限)，请重新上传本地图片", "error");
  }
}
</script>

<style scoped>
.btn {
  @apply rounded-lg border border-frog/50 px-3 py-2 text-xs text-cream/80 bg-frog-dark/70 hover:bg-frog/30 transition;
}
.btn-primary {
  @apply rounded-lg px-3 py-2 text-xs text-emerald-950 bg-emerald-300 font-semibold shadow hover:shadow-lg transition;
}
</style>
