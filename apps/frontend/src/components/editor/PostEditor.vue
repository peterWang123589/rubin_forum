<template>
  <div class="grid gap-4 lg:grid-cols-2">
    <div
      class="rounded-2xl border border-frog/40 bg-frog-dark/70 p-3 space-y-3 min-w-0"
    >
      <div class="flex flex-wrap gap-2">
        <ToolbarButton
          @click="toggleBold"
          :active="editor?.isActive('bold')"
          :disabled="!editor"
          ><Bold class="h-4 w-4"
        /></ToolbarButton>
        <ToolbarButton
          @click="toggleItalic"
          :active="editor?.isActive('italic')"
          :disabled="!editor"
          ><Italic class="h-4 w-4"
        /></ToolbarButton>
        <ToolbarButton
          @click="toggleHeading(2)"
          :active="editor?.isActive('heading', { level: 2 })"
          :disabled="!editor"
          >H2</ToolbarButton
        >
        <ToolbarButton
          @click="toggleBullet"
          :active="editor?.isActive('bulletList')"
          :disabled="!editor"
          ><List class="h-4 w-4"
        /></ToolbarButton>
        <ToolbarButton
          @click="toggleOrdered"
          :active="editor?.isActive('orderedList')"
          :disabled="!editor"
          ><ListOrdered class="h-4 w-4"
        /></ToolbarButton>
        <ToolbarButton
          @click="toggleCode"
          :active="editor?.isActive('codeBlock')"
          :disabled="!editor"
          ><Code class="h-4 w-4"
        /></ToolbarButton>
        <ToolbarButton @click="insertImage" :disabled="!editor"
          ><Image class="h-4 w-4"
        /></ToolbarButton>
        <div class="relative">
          <ToolbarButton @click="toggleEmoji" :disabled="!editor"
            ><Smile class="h-4 w-4"
          /></ToolbarButton>
          <div
            v-if="showEmoji"
            class="absolute z-50 mt-2 left-0 bg-frog-dark border border-frog/40 rounded-2xl shadow-lg"
          >
            <EmojiPicker :native="true" @select="onEmojiSelect" />
          </div>
        </div>
      </div>
      <EditorContent v-if="editor" :editor="editor" class="editor-body" />
    </div>
    <div class="rounded-2xl border border-frog/40 bg-frog-dark/70 p-3 min-w-0">
      <div class="text-sm text-cream/70 mb-2">预览</div>
      <div
        class="prose prose-invert max-w-none preview-body"
        v-html="previewHtml"
      ></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount, computed } from "vue";
import { EditorContent, useEditor } from "@tiptap/vue-3";
import StarterKit from "@tiptap/starter-kit";
import { Image as ImageExt } from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { CodeBlock as CodeBlockExt } from "@tiptap/extension-code-block";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Code,
  Image,
  Smile,
} from "lucide-vue-next";
import EmojiPicker from "vue3-emoji-picker";
import ToolbarButton from "./ToolbarButton.vue";
import { useSafeToast } from "@/utils/toast";
import { uploadFile } from "@/api/upload";
import type { Editor } from "@tiptap/core";
import "vue3-emoji-picker/css";

const props = defineProps<{ modelValue: string }>();
const emit = defineEmits<{ (e: "update:modelValue", v: string): void }>();
const { show } = useSafeToast();
const showEmoji = ref(false);

const editor = useEditor({
  content: props.modelValue,
  extensions: [
    StarterKit.configure({
      codeBlock: false, // we use CodeBlock extension for custom config
    }),
    CodeBlockExt,
    ImageExt.configure({ inline: false }),
    Table.configure({ resizable: true }),
    TableRow,
    TableCell,
    TableHeader,
  ],
  onUpdate({ editor }) {
    emit("update:modelValue", editor.getHTML());
  },
});

const previewHtml = computed(
  () => editor.value?.getHTML() ?? props.modelValue ?? ""
);

watch(
  () => props.modelValue,
  (v) => {
    if (editor.value && v !== editor.value.getHTML()) {
      editor.value.commands.setContent(v || "");
    }
  }
);

const run = (fn: (ed: Editor) => void) => {
  if (!editor.value) return;
  fn(editor.value);
};
const toggleBold = () => run((ed) => ed.chain().focus().toggleBold().run());
const toggleItalic = () => run((ed) => ed.chain().focus().toggleItalic().run());
const toggleHeading = (level: 1 | 2 | 3 | 4 | 5 | 6) =>
  run((ed) => ed.chain().focus().toggleHeading({ level }).run());
const toggleBullet = () =>
  run((ed) => ed.chain().focus().toggleBulletList().run());
const toggleOrdered = () =>
  run((ed) => ed.chain().focus().toggleOrderedList().run());
const toggleCode = () =>
  run((ed) => ed.chain().focus().toggleCodeBlock().run());

const toggleEmoji = () => {
  showEmoji.value = !showEmoji.value;
};
const onEmojiSelect = (emoji: any) => {
  const char = emoji?.i || emoji?.emoji || emoji?.native || "";
  if (char) {
    run((ed) => ed.chain().focus().insertContent(char).run());
  }
  showEmoji.value = false;
};

const insertImage = async () => {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.onchange = async () => {
    const file = input.files?.[0];
    if (!file) return;
    const currentSelection =
      editor.value?.state.selection?.to ?? editor.value?.state.selection?.from;
    try {
      const res = await uploadFile(file);
      run((ed) => {
        const pos = currentSelection ?? ed.state.selection.to;
        ed.chain()
          .focus()
          .insertContentAt(pos, {
            type: "image",
            attrs: { src: res.url, alt: res.name },
          })
          .setTextSelection(pos + 1)
          .focus()
          .run();
      });
      show("图片上传成功", "success");
    } catch (e: any) {
      show(e?.response?.data?.message || "上传图片失败", "error");
    }
  };
  input.click();
};

onBeforeUnmount(() => {
  editor.value?.destroy();
});
</script>

<style scoped>
.editor-body {
  min-height: 360px;
  padding: 12px;
}
.editor-body :deep(.ProseMirror) {
  min-height: 320px;
  max-height: 520px;
  overflow-y: auto;
  overflow-x: hidden;
  word-wrap: break-word;
  overflow-wrap: break-word;
  outline: none;
  color: #f7fff5;
}
.editor-body :deep(.ProseMirror p) {
  margin: 0.4rem 0;
}
.editor-body :deep(img) {
  max-width: 100%;
  height: auto;
  max-height: 420px;
  object-fit: contain;
  border-radius: 12px;
  margin: 8px 0;
}
.editor-body :deep(table) {
  width: 100%;
  border-collapse: collapse;
}
.editor-body :deep(td),
.editor-body :deep(th) {
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 6px 8px;
}
.preview-body :deep(p) {
  margin: 0.4rem 0;
  word-wrap: break-word;
  overflow-wrap: break-word;
  word-break: break-all;
}
.preview-body {
  overflow-wrap: break-word;
  word-wrap: break-word;
  word-break: break-all;
  overflow-x: hidden;
}
</style>
