<template>
  <div class="grid gap-4 lg:grid-cols-2">
    <!-- Left: Markdown Input (textarea) -->
    <div
      class="rounded-2xl border border-frog/40 bg-frog-dark/70 p-3 space-y-3 min-w-0"
    >
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm text-cream/70">Markdown 输入</span>
        <button
          @click="parseMarkdown"
          class="px-3 py-1 text-sm rounded-lg bg-frog-light/20 hover:bg-frog-light/30 text-frog-light transition"
          :disabled="!markdownInput.trim()"
        >
          解析 Markdown →
        </button>
      </div>
      <textarea
        v-model="markdownInput"
        class="w-full min-h-[360px] max-h-[520px] overflow-y-auto p-3 rounded-xl bg-frog-dark/80 border border-frog/30 text-cream font-mono text-sm leading-relaxed resize-none outline-none focus:border-frog-light/50 focus:ring-1 focus:ring-frog-light/30 transition"
        placeholder="在此输入 Markdown 内容..."
        @input="onMarkdownInput"
      ></textarea>
    </div>

    <!-- Right: TipTap Preview (rendered) -->
    <div class="rounded-2xl border border-frog/40 bg-frog-dark/70 p-3 min-w-0">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm text-cream/70">预览</span>
        <button
          @click="extractMarkdown"
          class="px-3 py-1 text-sm rounded-lg bg-frog-light/20 hover:bg-frog-light/30 text-frog-light transition"
        >
          ← 提取 Markdown
        </button>
      </div>
      <div class="preview-container">
        <EditorContent
          v-if="previewEditor"
          :editor="previewEditor"
          class="preview-body"
        />
        <div v-else class="text-cream/50 text-sm">加载中...</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount, onMounted } from "vue";
import { EditorContent, useEditor } from "@tiptap/vue-3";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/markdown";
import { Image as ImageExt } from "@tiptap/extension-image";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { TableKit } from "@tiptap/extension-table";
import {
  Details,
  DetailsContent,
  DetailsSummary,
} from "@tiptap/extension-details";
const props = defineProps<{ modelValue: string }>();
const emit = defineEmits<{
  (e: "update:modelValue", v: string): void;
}>();

// Markdown text input
const markdownInput = ref(props.modelValue || "");

// Preview editor (TipTap with Markdown support)
// Per official example: Markdown BEFORE StarterKit
const previewEditor = useEditor({
  extensions: [
    StarterKit,
    Markdown,
    ImageExt.configure({ inline: false }),
    TaskList,
    TaskItem.configure({
      nested: true,
    }),
    TableKit,
    Details,
    DetailsSummary,
    DetailsContent,
  ],
  content: "# Welcome\n\nClick **解析 Markdown** to preview content.",
  contentType: "markdown",
  editable: false,
});

// Parse markdown input and update preview
const parseMarkdown = () => {
  if (!previewEditor.value) {
    console.warn("[MarkdownEditor] Editor not ready");
    return;
  }

  if (!markdownInput.value.trim()) {
    console.warn("[MarkdownEditor] Empty input");
    return;
  }

  try {
    console.log(markdownInput.value);
    previewEditor.value.commands.setContent(markdownInput.value, {
      contentType: "markdown",
    });
    console.log("[MarkdownEditor] Parsed markdown to preview successfully");
  } catch (err) {
    console.error("[MarkdownEditor] Parse error:", err);
  }
};

// Extract markdown from preview editor
const extractMarkdown = () => {
  if (!previewEditor.value) return;

  try {
    const markdown = previewEditor.value.getMarkdown();
    markdownInput.value = markdown;
    emit("update:modelValue", markdown);
    console.log("[MarkdownEditor] Extracted markdown:", markdown);
  } catch (err) {
    console.error("[MarkdownEditor] Extract error:", err);
  }
};

// Auto-sync on markdown input change
const onMarkdownInput = () => {
  // Only emit to parent, let watch handle the parse
  emit("update:modelValue", markdownInput.value);
  parseMarkdown();
};

// Initial parse on mount
onMounted(() => {
  if (markdownInput.value) {
    parseMarkdown();
  }
});

// Watch for external modelValue changes (e.g., when editing a post)
watch(
  () => props.modelValue,
  (newVal) => {
    // Only update if the value is different (avoid infinite loop)
    if (newVal !== markdownInput.value) {
      markdownInput.value = newVal || "";
      // Auto-parse if there's content
      if (markdownInput.value) {
        parseMarkdown();
      }
    }
  }
);

onBeforeUnmount(() => {
  previewEditor.value?.destroy();
});

// Get HTML content from preview editor for submission
const getHTML = (): string => {
  if (!previewEditor.value) return "";
  return previewEditor.value.getHTML();
};

// Get raw Markdown content
const getMarkdownContent = (): string => {
  return markdownInput.value;
};

// Expose methods to parent component
defineExpose({
  getHTML,
  getMarkdownContent,
});
</script>

<style scoped>
.preview-container {
  min-height: 360px;
  max-height: 520px;
  overflow-y: auto;
}

.preview-body :deep(.ProseMirror) {
  min-height: 340px;
  outline: none;
  color: #f7fff5;
  font-size: 14px;
  line-height: 1.7;
  padding: 0.75rem 1rem;
}

.preview-body :deep(.ProseMirror p) {
  margin: 0.5rem 0;
}

.preview-body :deep(.ProseMirror h1),
.preview-body :deep(.ProseMirror h2),
.preview-body :deep(.ProseMirror h3),
.preview-body :deep(.ProseMirror h4),
.preview-body :deep(.ProseMirror h5),
.preview-body :deep(.ProseMirror h6) {
  margin: 1rem 0 0.5rem;
  font-weight: 600;
}

.preview-body :deep(.ProseMirror h1) {
  font-size: 1.75rem;
}

.preview-body :deep(.ProseMirror h2) {
  font-size: 1.5rem;
}

.preview-body :deep(.ProseMirror h3) {
  font-size: 1.25rem;
}

.preview-body :deep(.ProseMirror h4) {
  font-size: 1.125rem;
}

/* Lists */
.preview-body :deep(.ProseMirror ul),
.preview-body :deep(.ProseMirror ol) {
  padding-left: 1.5rem;
  margin: 0.5rem 0;
}

.preview-body :deep(.ProseMirror li) {
  margin: 0.25rem 0;
}

.preview-body :deep(.ProseMirror li p) {
  margin: 0;
}

/* Task Lists */
.preview-body :deep(.ProseMirror ul[data-type="taskList"]) {
  list-style: none;
  padding-left: 0;
}

.preview-body :deep(.ProseMirror ul[data-type="taskList"] li) {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
}

.preview-body
  :deep(.ProseMirror ul[data-type="taskList"] input[type="checkbox"]) {
  margin-top: 0.25rem;
}

/* Inline code */
.preview-body :deep(.ProseMirror code) {
  background: rgba(255, 255, 255, 0.15);
  padding: 0.125rem 0.375rem;
  border-radius: 4px;
  font-family: "Monaco", "Menlo", "Consolas", monospace;
  font-size: 0.875em;
}

/* Code blocks */
.preview-body :deep(.ProseMirror pre) {
  background: rgba(0, 0, 0, 0.4);
  padding: 0.75rem 1rem;
  border-radius: 8px;
  overflow-x: auto;
  margin: 0.5rem 0;
  font-family: "Monaco", "Menlo", "Consolas", monospace;
  font-size: 13px;
  line-height: 1.5;
}

.preview-body :deep(.ProseMirror pre code) {
  background: transparent;
  padding: 0;
  color: #e2e8f0;
}

/* Blockquote */
.preview-body :deep(.ProseMirror blockquote) {
  border-left: 3px solid rgba(255, 255, 255, 0.4);
  padding-left: 1rem;
  margin: 0.5rem 0;
  color: rgba(255, 255, 255, 0.8);
  font-style: italic;
}

/* Text formatting */
.preview-body :deep(.ProseMirror strong) {
  font-weight: 700;
}

.preview-body :deep(.ProseMirror em) {
  font-style: italic;
}

.preview-body :deep(.ProseMirror s) {
  text-decoration: line-through;
}

/* Links */
.preview-body :deep(.ProseMirror a) {
  color: #7dd3fc;
  text-decoration: underline;
}

.preview-body :deep(.ProseMirror a:hover) {
  color: #38bdf8;
}

/* Horizontal rule */
.preview-body :deep(.ProseMirror hr) {
  border: none;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  margin: 1rem 0;
}

/* Images */
.preview-body :deep(.ProseMirror img) {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  margin: 0.5rem 0;
}

/* Tables */
.preview-body :deep(.ProseMirror table) {
  width: 100%;
  border-collapse: collapse;
  margin: 0.5rem 0;
}

.preview-body :deep(.ProseMirror table td),
.preview-body :deep(.ProseMirror table th) {
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 0.5rem;
  text-align: left;
}

.preview-body :deep(.ProseMirror table th) {
  background: rgba(255, 255, 255, 0.1);
  font-weight: 600;
}

/* Highlight / Mark */
.preview-body :deep(.ProseMirror mark) {
  background: rgba(255, 235, 59, 0.4);
  padding: 0 0.125rem;
  border-radius: 2px;
}

/* Mention styling */
.preview-body :deep(.ProseMirror .mention) {
  background: rgba(99, 102, 241, 0.3);
  color: #a5b4fc;
  padding: 0.125rem 0.375rem;
  border-radius: 0.375rem;
  font-weight: 500;
  text-decoration: none;
}

/* YouTube/Twitch iframes */
.preview-body :deep(.ProseMirror iframe) {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  margin: 1rem 0;
}

/* Details/Accordion */
.preview-body :deep(.ProseMirror details) {
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  padding: 0.5rem 1rem;
  margin: 0.5rem 0;
}

.preview-body :deep(.ProseMirror details summary) {
  cursor: pointer;
  font-weight: 500;
}

/* Mathematics */
.preview-body :deep(.ProseMirror [data-type="block-math"]) {
  margin: 1rem 0;
  padding: 0.5rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
  text-align: center;
}

.preview-body :deep(.ProseMirror [data-type="inline-math"]) {
  background: rgba(255, 255, 255, 0.1);
  padding: 0.125rem 0.25rem;
  border-radius: 3px;
}

.preview-body :deep(.ProseMirror [data-type="details"]) {
  display: flex;
  gap: 0.25rem;
  margin: 1.5rem 0;
  border: 1px solid var(--gray-3);
  border-radius: 0.5rem;
  padding: 0.5rem;
}

.preview-body :deep(.ProseMirror [data-type="details"] summary) {
  font-weight: 700;
}

.preview-body :deep(.ProseMirror [data-type="details"] > button) {
  align-items: center;
  background: transparent;
  border-radius: 4px;
  display: flex;
  font-size: 0.625rem;
  height: 1.25rem;
  justify-content: center;
  line-height: 1;
  margin-top: 0.1rem;
  padding: 0;
  width: 1.25rem;
}

.preview-body :deep(.ProseMirror [data-type="details"] > button:hover) {
  background-color: var(--gray-3);
}

.preview-body :deep(.ProseMirror [data-type="details"] > button:before) {
  content: "▶";
}

.preview-body
  :deep(.ProseMirror [data-type="details"].is-open > button:before) {
  transform: rotate(90deg);
}

.preview-body :deep(.ProseMirror [data-type="details"] > div) {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
}

.preview-body
  :deep(
    .ProseMirror
      [data-type="details"]
      > div
      > [data-type="detailsContent"]
      > :last-child
  ) {
  margin-bottom: 0.5rem;
}

.preview-body :deep(.ProseMirror [data-type="details"] .details) {
  margin: 0.5rem 0;
}

.preview-body :deep(.ProseMirror summary) {
  list-style: none;
}

.preview-body :deep(.ProseMirror summary::-webkit-details-marker) {
  display: none;
}

.preview-body :deep(.ProseMirror [data-type="taskList"]) {
  list-style: none;
  padding: 0;
}

.preview-body
  :deep(.ProseMirror [data-type="taskList"] [data-type="taskList"]) {
  padding-left: 1.5rem;
}

.preview-body :deep(.ProseMirror [data-type="taskList"] li) {
  display: flex;
  align-items: flex-start;
  gap: 0.25rem;
}

.preview-body
  :deep(.ProseMirror [data-type="taskList"] > li > div > p:first-child) {
  margin: 0;
}

.preview-body
  :deep(.ProseMirror [data-type="taskList"] > li:not(:first-child)) {
  margin-top: 0.125rem;
}

.preview-body :deep(.ProseMirror [data-type="taskList"] > li:not(:last-child)) {
  margin-bottom: 0.125rem;
}

.preview-body
  :deep(
    .ProseMirror
      [data-type="taskList"]
      [data-checked="true"]
      > div
      > p:first-child
  ) {
  text-decoration: line-through;
  color: var(--gray-4);
}
</style>
