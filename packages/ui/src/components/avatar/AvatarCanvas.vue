<template>
  <div class="flex flex-col gap-8">
    <!-- Top Section: Preview & Colors -->
    <div class="grid gap-8 lg:grid-cols-[320px,1fr]">
      <!-- Preview Area (Left) -->
      <div class="flex flex-col gap-4">
        <div
          class="relative rounded-3xl border border-emerald-500/20 bg-emerald-950/40 p-8 shadow-xl backdrop-blur-sm"
        >
          <div
            class="flex items-center justify-between mb-4 text-emerald-200/80 text-sm font-medium"
          >
            <span>预览</span>
            <div class="flex items-center gap-2">
              <span class="text-xs opacity-60">{{ state.size }}px</span>
            </div>
          </div>

          <div
            class="relative mx-auto aspect-square w-full max-w-[240px] overflow-hidden rounded-full shadow-2xl transition-all duration-300"
            :style="{ backgroundColor: state.bgParams }"
          >
            <svg
              :viewBox="`0 0 256 256`"
              class="h-full w-full"
              xmlns="http://www.w3.org/2000/svg"
            >
              <!-- Layer 1: Hair Back -->
              <path
                v-if="currentHair && currentHair.backPath"
                :d="currentHair.backPath"
                :fill="state.hairParams"
                :stroke="outlineColor"
                stroke-width="5"
                stroke-linejoin="round"
              />

              <!-- Layer 2: Ears (Behind Face) -->
              <path
                :d="earsPath"
                :fill="state.skinParams"
                :stroke="outlineColor"
                stroke-width="4"
              />

              <!-- Layer 3: Face Shape -->
              <path
                :d="faceMainPath"
                :fill="state.skinParams"
                :stroke="outlineColor"
                stroke-width="5"
              />

              <!-- Layer 4: Clothes -->
              <path
                v-if="currentClothes"
                :d="currentClothes.path"
                :fill="state.clothesParams"
                :stroke="outlineColor"
                stroke-width="5"
              />

              <!-- Layer 5: Face Features (Eyes/Mouth) -->
              <!-- Mouth -->
              <path
                v-if="currentMouth"
                :d="currentMouth.path"
                fill="none"
                :stroke="outlineColor"
                stroke-width="6"
                stroke-linecap="round"
              />

              <!-- Eyes -->
              <path
                v-if="currentEyes"
                :d="currentEyes.path"
                :stroke="outlineColor"
                fill="none"
                stroke-width="6"
                stroke-linecap="round"
              />

              <!-- Layer 6: Hair Front -->
              <path
                v-if="currentHair"
                :d="currentHair.path"
                :fill="state.hairParams"
                :stroke="outlineColor"
                stroke-width="5"
                stroke-linejoin="round"
              />
            </svg>
          </div>

          <div class="grid grid-cols-2 gap-3 mt-6">
            <button class="btn-secondary" type="button" @click="randomize">
              <span class="mr-1">🎲</span> 随机
            </button>
            <button class="btn-primary" type="button" @click="handleExport">
              <span class="mr-1">⬇</span> 导出
            </button>
          </div>
        </div>
      </div>

      <!-- Color Panel (Right) -->
      <div
        class="rounded-3xl border border-emerald-500/20 bg-emerald-950/30 p-6 space-y-6 h-fit"
      >
        <h3
          class="text-sm font-semibold text-emerald-100 flex items-center gap-2"
        >
          🎨 配色
        </h3>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div class="space-y-2">
            <label class="text-xs text-emerald-400/70">皮肤</label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="c in AVATAR_COLORS.skin"
                :key="c"
                class="h-6 w-6 rounded-full ring-2 ring-offset-2 ring-offset-emerald-950 transition-all"
                :class="
                  state.skinParams === c
                    ? 'ring-emerald-400 scale-110'
                    : 'ring-transparent hover:scale-110'
                "
                :style="{ backgroundColor: c }"
                @click="state.skinParams = c"
              />
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-xs text-emerald-400/70">背景</label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="c in AVATAR_COLORS.background"
                :key="c"
                class="h-6 w-6 rounded-full ring-2 ring-offset-2 ring-offset-emerald-950 transition-all"
                :class="
                  state.bgParams === c
                    ? 'ring-emerald-400 scale-110'
                    : 'ring-transparent hover:scale-110'
                "
                :style="{ backgroundColor: c }"
                @click="state.bgParams = c"
              />
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-xs text-emerald-400/70">头发</label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="c in AVATAR_COLORS.hair"
                :key="c"
                class="h-6 w-6 rounded-full ring-2 ring-offset-2 ring-offset-emerald-950 transition-all"
                :class="
                  state.hairParams === c
                    ? 'ring-emerald-400 scale-110'
                    : 'ring-transparent hover:scale-110'
                "
                :style="{ backgroundColor: c }"
                @click="state.hairParams = c"
              />
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-xs text-emerald-400/70">服饰</label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="c in AVATAR_COLORS.clothes"
                :key="c"
                class="h-6 w-6 rounded-full ring-2 ring-offset-2 ring-offset-emerald-950 transition-all"
                :class="
                  state.clothesParams === c
                    ? 'ring-emerald-400 scale-110'
                    : 'ring-transparent hover:scale-110'
                "
                :style="{ backgroundColor: c }"
                @click="state.clothesParams = c"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Section: Features (Full Width) -->
    <div
      class="rounded-3xl border border-emerald-500/20 bg-emerald-950/30 p-6 space-y-6"
    >
      <div class="flex items-center justify-between">
        <h3
          class="text-sm font-semibold text-emerald-100 flex items-center gap-2"
        >
          ✨ 特征库
        </h3>
        <button
          class="text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
          @click="reset"
        >
          重置选项
        </button>
      </div>

      <div class="space-y-8">
        <!-- Hair -->
        <div class="space-y-3">
          <label class="text-xs font-medium text-emerald-400/80"
            >发型款式</label
          >
          <div class="flex flex-wrap gap-3">
            <button
              v-for="item in HAIR_STYLES"
              :key="item.id"
              class="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-emerald-900/40 border border-emerald-500/20 hover:border-emerald-400/50 hover:bg-emerald-800/40 p-2 transition-all"
              :class="{
                '!border-emerald-400 !bg-emerald-800/60 ring-2 ring-emerald-400/20':
                  state.hairId === item.id,
              }"
              @click="state.hairId = item.id"
            >
              <svg viewBox="0 0 256 256" class="w-full h-full text-emerald-100">
                <path
                  :d="faceMainPath"
                  fill="none"
                  class="opacity-20"
                  stroke="currentColor"
                  stroke-width="2"
                />
                <path
                  v-if="item.backPath"
                  :d="item.backPath"
                  fill="currentColor"
                  class="opacity-50"
                />
                <path :d="item.path" fill="currentColor" />
              </svg>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <!-- Eyes -->
          <div class="space-y-3">
            <label class="text-xs font-medium text-emerald-400/80"
              >眼部表情</label
            >
            <div class="flex flex-wrap gap-3">
              <button
                v-for="item in EYES"
                :key="item.id"
                class="w-14 h-14 rounded-xl bg-emerald-900/40 border border-emerald-500/20 hover:border-emerald-400/50 hover:bg-emerald-800/40 p-1 transition-all flex items-center justify-center"
                :class="{
                  '!border-emerald-400 !bg-emerald-800/60 ring-2 ring-emerald-400/20':
                    state.eyesId === item.id,
                }"
                @click="state.eyesId = item.id"
              >
                <svg
                  viewBox="0 0 256 256"
                  class="w-full h-full text-emerald-100"
                >
                  <path
                    :d="item.path"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="20"
                    stroke-linecap="round"
                    v-if="item.path.includes('stroke') || !item.fill"
                  />
                  <path :d="item.path" fill="currentColor" v-else />
                </svg>
              </button>
            </div>
          </div>

          <!-- Mouth -->
          <div class="space-y-3">
            <label class="text-xs font-medium text-emerald-400/80"
              >嘴部表情</label
            >
            <div class="flex flex-wrap gap-3">
              <button
                v-for="item in MOUTH"
                :key="item.id"
                class="w-14 h-14 rounded-xl bg-emerald-900/40 border border-emerald-500/20 hover:border-emerald-400/50 hover:bg-emerald-800/40 p-1 transition-all flex items-center justify-center"
                :class="{
                  '!border-emerald-400 !bg-emerald-800/60 ring-2 ring-emerald-400/20':
                    state.mouthId === item.id,
                }"
                @click="state.mouthId = item.id"
              >
                <svg
                  viewBox="0 0 256 256"
                  class="w-full h-full text-emerald-100"
                >
                  <path
                    :d="item.path"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="20"
                    stroke-linecap="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Clothes -->
        <div class="space-y-3">
          <label class="text-xs font-medium text-emerald-400/80"
            >服装穿搭</label
          >
          <div class="flex flex-wrap gap-3">
            <button
              v-for="item in CLOTHES"
              :key="item.id"
              class="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-emerald-900/40 border border-emerald-500/20 hover:border-emerald-400/50 hover:bg-emerald-800/40 p-2 transition-all"
              :class="{
                '!border-emerald-400 !bg-emerald-800/60 ring-2 ring-emerald-400/20':
                  state.clothesId === item.id,
              }"
              @click="state.clothesId = item.id"
            >
              <svg viewBox="0 0 256 256" class="w-full h-full text-emerald-100">
                <path :d="item.path" fill="currentColor" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch, onMounted, computed } from "vue";
import type { AvatarConfig } from "../../types/avatar";
import {
  defaultAvatarConfig,
  getRandomAvatarConfig,
  exportAvatarToPng,
  generateAvatarSvg,
} from "./useAvatarPainter";
import {
  AVATAR_COLORS,
  EARS_PATH,
  FACE_MAIN_PATH,
  HAIR_STYLES,
  EYES,
  MOUTH,
  CLOTHES,
} from "./avatar-assets";

const props = defineProps<{
  initialConfig?: Partial<AvatarConfig>;
}>();

const emit = defineEmits<{
  (e: "export", url: string): void;
  (e: "change", url: string): void;
  (e: "update:config", value: AvatarConfig): void;
}>();

const state = reactive<AvatarConfig>({
  ...defaultAvatarConfig,
  ...(props.initialConfig || {}),
});

// Assets
const earsPath = EARS_PATH;
const faceMainPath = FACE_MAIN_PATH;
const outlineColor = AVATAR_COLORS.outline;

const currentHair = computed(() =>
  HAIR_STYLES.find((h) => h.id === state.hairId)
);
const currentEyes = computed(() => EYES.find((e) => e.id === state.eyesId));
const currentMouth = computed(() => MOUTH.find((m) => m.id === state.mouthId));
const currentClothes = computed(() =>
  CLOTHES.find((c) => c.id === state.clothesId)
);

function randomize() {
  const newConfig = getRandomAvatarConfig(state.size);
  Object.assign(state, newConfig);
}

function reset() {
  Object.assign(state, {
    ...defaultAvatarConfig,
    ...(props.initialConfig || {}),
  });
}

async function handleExport() {
  // Construct SVG string for export
  // Construct SVG string for export
  const svg = generateAvatarSvg(state);

  try {
    const url = await exportAvatarToPng(svg, state.size);
    emit("export", url);
    emit("update:config", { ...state });
  } catch (e) {
    console.error("Export failed", e);
  }
}

watch(
  () => ({ ...state }),
  (val) => {
    emit("update:config", val);
  },
  { deep: true }
);

onMounted(() => {
  // ensure we have valid defaults if some IDs are missing
  if (!state.hairId) randomize();
});

defineExpose({
  reset,
  randomize,
});
</script>

<style scoped>
.btn-secondary {
  @apply flex items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-900/40 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-800/60 hover:border-emerald-400/50 transition-all active:scale-95;
}
.btn-primary {
  @apply flex items-center justify-center rounded-xl bg-emerald-400 px-4 py-2 text-sm font-bold text-emerald-950 shadow-lg shadow-emerald-900/20 hover:bg-emerald-300 hover:shadow-emerald-400/20 transition-all active:scale-95;
}
</style>
