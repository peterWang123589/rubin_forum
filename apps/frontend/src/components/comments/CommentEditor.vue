<template>
  <div
    class="bg-frog-dark/60 rounded-xl border border-frog/20 p-4 relative group transition-all focus-within:border-frog/50 focus-within:bg-frog-dark/80 focus-within:ring-1 focus-within:ring-frog/30"
  >
    <!-- User Avatar (Optional, if logged in) -->

    <div class="relative">
      <textarea
        ref="textareaRef"
        v-model="content"
        :placeholder="placeholder || '发一条友善的评论'"
        class="w-full bg-transparent text-cream placeholder:text-cream/30 text-sm resize-none focus:outline-none min-h-[64px] py-2 pr-20 custom-scrollbar"
        :rows="rows"
        @input="autoResize"
        @focus="isFocused = true"
        @blur="handleBlur"
      ></textarea>

      <!-- Character Count / Hint -->
      <div
        class="absolute bottom-2 right-0 text-xs text-cream/30 pointer-events-none transition-opacity duration-200"
        :class="{
          'opacity-0': !isFocused && !content,
          'opacity-100': isFocused || content,
        }"
      >
        {{ content.length }}/1000
      </div>
    </div>

    <!-- Toolbar (Bottom) -->
    <div
      class="flex items-center justify-between mt-3 pt-3 border-t border-frog/10"
    >
      <div class="flex items-center gap-4">
        <button
          class="text-cream/40 hover:text-emerald-400 transition-colors flex items-center gap-1 group/btn"
          title="表情"
        >
          <SmileIcon
            class="w-5 h-5 group-hover/btn:scale-110 transition-transform"
          />
        </button>
        <button
          class="text-cream/40 hover:text-emerald-400 transition-colors flex items-center gap-1 group/btn"
          title="提到"
        >
          <AtSignIcon
            class="w-5 h-5 group-hover/btn:scale-110 transition-transform"
          />
        </button>
        <button
          class="text-cream/40 hover:text-emerald-400 transition-colors flex items-center gap-1 group/btn"
          title="图片"
        >
          <ImageIcon
            class="w-5 h-5 group-hover/btn:scale-110 transition-transform"
          />
        </button>
        <div class="flex items-center gap-2 ml-2 cursor-pointer select-none">
          <input
            type="checkbox"
            id="forward"
            class="accent-emerald-400 w-3.5 h-3.5 rounded border-frog/30 bg-frog/10"
          />
          <label
            for="forward"
            class="text-xs text-cream/40 hover:text-cream/60 cursor-pointer"
            >同时转发到我的动态</label
          >
        </div>
      </div>

      <button
        class="bg-emerald-500 hover:bg-emerald-400 text-frog-darker font-bold text-sm px-6 py-1.5 rounded-lg transition-all shadow-lg shadow-emerald-500/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
        :disabled="!content.trim()"
        @click="submit"
      >
        发布
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from "vue";
import { SmileIcon, AtSignIcon, ImageIcon } from "lucide-vue-next";

const props = defineProps<{
  placeholder?: string;
  autoFocus?: boolean;
}>();

const emit = defineEmits<{
  (e: "submit", content: string): void;
}>();

const content = ref("");
const isFocused = ref(false);
const rows = ref(3);
const textareaRef = ref<HTMLTextAreaElement | null>(null);

function autoResize() {
  const el = textareaRef.value;
  if (!el) return;
  el.style.height = "auto";
  el.style.height = el.scrollHeight + "px";
}

function handleBlur() {
  isFocused.value = false;
}

function submit() {
  if (!content.value.trim()) return;
  emit("submit", content.value);
  content.value = "";
  // Reset height
  if (textareaRef.value) textareaRef.value.style.height = "auto";
}

defineExpose({
  focus: () => textareaRef.value?.focus(),
});
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(16, 185, 129, 0.2);
  border-radius: 4px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(16, 185, 129, 0.4);
}
</style>
