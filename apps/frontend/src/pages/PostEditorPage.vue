<template>
  <div class="space-y-4">
    <div class="flex items-center gap-3">
      <UiInput
        v-model="title"
        placeholder="输入帖子标题"
        class="flex-1 min-w-[450px]"
      />

      <SelectRoot v-model="categoryId" class="flex-shrink-0 w-[110px]">
        <SelectTrigger
          class="min-w-[180px] px-5 inline-flex items-center justify-between gap-2 rounded-2xl border border-frog/40 bg-frog-dark/80 px-3 py-2 text-cream shadow-inner focus:outline-none focus:ring-2 focus:ring-frog-light focus:border-frog-light transition"
        >
          <SelectValue placeholder="选择话题">
            {{ selectedCategoryName }}
          </SelectValue>
          <SelectIcon class="text-cream/70 select-arrow">
            <ChevronDown class="h-4 w-4" />
          </SelectIcon>
        </SelectTrigger>
        <SelectPortal :body-lock="false">
          <SelectContent
            position="popper"
            :side-offset="5"
            :avoid-collisions="true"
            align="start"
            class="z-[9999] rounded-2xl border border-frog/50 bg-frog-dark/95 shadow-2xl text-cream overflow-hidden min-w-[220px]"
          >
            <SelectScrollUpButton
              class="flex items-center justify-center py-1 text-cream/70"
            >
              <ChevronUp class="h-4 w-4" />
            </SelectScrollUpButton>
            <SelectViewport class="max-h-64 py-1">
              <SelectGroup>
                <SelectItem
                  v-for="c in meta.categories"
                  :key="c.id"
                  :value="String(c.id)"
                  class="select-item"
                >
                  {{ c.name }}
                  <SelectItemIndicator class="select-indicator"
                    >✓</SelectItemIndicator
                  >
                </SelectItem>
              </SelectGroup>
            </SelectViewport>
            <SelectScrollDownButton
              class="flex items-center justify-center py-1 text-cream/70"
            >
              <ChevronDown class="h-4 w-4" />
            </SelectScrollDownButton>
          </SelectContent>
        </SelectPortal>
      </SelectRoot>

      <!-- Format Switcher -->
      <SelectRoot
        :model-value="editorFormat"
        @update:model-value="handleFormatChange"
        class="flex-shrink-0 w-[130px]"
      >
        <SelectTrigger
          class="min-w-[130px] inline-flex items-center justify-between gap-2 rounded-2xl border border-frog/40 bg-frog-dark/80 px-3 py-2 text-cream shadow-inner focus:outline-none focus:ring-2 focus:ring-frog-light focus:border-frog-light transition"
        >
          <SelectValue>
            {{ editorFormat === "rich" ? "富文本" : "Markdown" }}
          </SelectValue>
          <SelectIcon class="text-cream/70 select-arrow">
            <ChevronDown class="h-4 w-4" />
          </SelectIcon>
        </SelectTrigger>
        <SelectPortal :body-lock="false">
          <SelectContent
            position="popper"
            :side-offset="5"
            align="start"
            class="z-[9999] rounded-2xl border border-frog/50 bg-frog-dark/95 shadow-2xl text-cream overflow-hidden min-w-[130px]"
          >
            <SelectViewport class="py-1">
              <SelectGroup>
                <SelectItem value="rich" class="select-item">
                  富文本
                  <SelectItemIndicator class="select-indicator"
                    >✓</SelectItemIndicator
                  >
                </SelectItem>
                <SelectItem value="markdown" class="select-item">
                  Markdown
                  <SelectItemIndicator class="select-indicator"
                    >✓</SelectItemIndicator
                  >
                </SelectItem>
              </SelectGroup>
            </SelectViewport>
          </SelectContent>
        </SelectPortal>
      </SelectRoot>

      <UiButton
        @click="handleSubmit"
        :disabled="loading"
        class="flex-shrink-0 min-w-[100px]"
      >
        {{ isEdit ? "保存修改" : "发布" }}
      </UiButton>
    </div>

    <div class="flex flex-wrap gap-2 items-center">
      <div class="text-sm text-cream/80">标签:</div>
      <div class="flex flex-wrap gap-2">
        <span
          v-for="id in tagIds"
          :key="id"
          class="inline-flex items-center gap-1 rounded-full bg-frog-light/20 text-frog-light px-2 py-1 text-sm"
        >
          {{ tagName(id) }}
          <button class="text-cream/80 hover:text-cream" @click="removeTag(id)">
            ×
          </button>
        </span>
      </div>
      <UiInput
        v-model="tagInput"
        placeholder="输入标签回车添加"
        class="w-48"
        @keyup.enter.prevent="addTag"
      />
    </div>

    <!-- Dynamic Editor Based on Format -->
    <PostEditor v-if="editorFormat === 'rich'" v-model="content" />
    <MarkdownEditor ref="markdownEditorRef" v-else v-model="content" />

    <!-- 封面上传 -->
    <div class="grid gap-4 lg:grid-cols-2 items-center">
      <div
        class="relative overflow-hidden rounded-2xl border border-frog/50 bg-frog-dark/70 h-[360px]"
      >
        <div
          class="absolute inset-0 opacity-30 pointer-events-none"
          :style="{
            backgroundImage: `url(${uploadIllustration})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }"
        ></div>
        <div class="relative p-6 h-full overflow-y-auto flex items-center">
          <div
            :class="[
              'rounded-xl border-2 border-dashed transition-all duration-150 cursor-pointer flex flex-col items-center justify-center gap-2 px-4 text-cream/80 backdrop-blur-sm bg-frog-dark/70/80 w-full',
              coverUrl ? 'py-6' : 'py-10',
              coverDrag
                ? 'border-frog-light bg-frog/15 shadow-lg scale-[1.01]'
                : 'border-frog/50 bg-frog-dark/60 hover:border-frog-light/80 hover:bg-frog-dark/50',
            ]"
            @click="onCoverBrowse"
            @dragover.prevent="onCoverDragOver"
            @dragleave.prevent="onCoverDragLeave"
            @drop="onCoverDrop"
          >
            <div class="text-2xl">📤</div>
            <div class="text-lg font-semibold">点击或拖拽图片到此上传封面</div>
            <div class="text-sm text-cream/70">
              支持 PNG / JPG / WEBP，推荐宽度 1280px+
            </div>
            <div
              v-if="coverUrl"
              class="mt-3 w-full rounded-xl overflow-hidden border border-frog/40"
            >
              <img
                :src="coverUrl"
                alt="cover preview"
                class="w-full max-h-48 object-contain bg-frog-dark/30"
              />
            </div>
            <div class="flex gap-2 mt-3" v-if="coverUrl">
              <UiButton size="sm" variant="outline" @click.stop="onCoverBrowse"
                >更换封面</UiButton
              >
              <UiButton size="sm" variant="ghost" @click.stop="clearCover"
                >移除</UiButton
              >
            </div>
          </div>
          <input
            ref="coverInput"
            type="file"
            class="hidden"
            accept="image/*"
            @change="onCoverChange"
          />
        </div>
      </div>

      <div class="flex flex-col justify-center gap-2 h-[360px]">
        <div class="text-sm text-cream/80">或直接粘贴封面图链接</div>
        <UiInput v-model="coverUrl" placeholder="封面图 URL（可选）" />
      </div>
    </div>

    <div class="space-y-2">
      <div class="text-sm text-cream/80">附件（可选）</div>
      <div class="flex gap-2 items-center">
        <input type="file" @change="uploadAttachment" />
      </div>
      <ul class="text-sm text-cream/80 list-disc pl-5">
        <li v-for="(f, idx) in attachments" :key="idx">
          {{ f.name }}
          <button class="text-frog-light ml-2" @click="removeAttachment(idx)">
            移除
          </button>
        </li>
      </ul>
    </div>
  </div>

  <!-- Format Switch Confirm Dialog -->
  <AlertDialogRoot v-model:open="showFormatConfirm">
    <AlertDialogPortal>
      <AlertDialogOverlay
        class="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
      />
      <AlertDialogContent
        class="fixed left-[50%] top-[50%] z-50 grid w-full max-w-md translate-x-[-50%] translate-y-[-50%] gap-4 border border-frog/40 bg-frog-dark p-6 shadow-2xl duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 rounded-xl"
      >
        <div class="flex flex-col gap-2">
          <AlertDialogTitle class="text-lg font-semibold text-cream">
            切换编辑器格式
          </AlertDialogTitle>
          <AlertDialogDescription class="text-sm text-cream/70">
            切换编辑器格式将清空当前内容，确定继续吗？
          </AlertDialogDescription>
        </div>
        <div class="flex justify-end gap-3">
          <AlertDialogCancel
            class="px-4 py-2 text-sm font-medium border border-frog/40 rounded-lg text-cream/80 hover:bg-frog/10 transition cursor-pointer"
            @click="cancelFormatSwitch"
          >
            取消
          </AlertDialogCancel>
          <AlertDialogAction
            class="px-4 py-2 text-sm font-medium bg-frog-light/20 text-frog-light border border-frog-light/30 rounded-lg hover:bg-frog-light/30 transition cursor-pointer"
            @click="confirmFormatSwitch"
          >
            确定
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialogPortal>
  </AlertDialogRoot>
</template>

<script setup lang="ts">
import { onMounted, ref, computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { UiButton, UiInput } from "@rubin-ui/core";
import PostEditor from "@/components/editor/PostEditor.vue";
import MarkdownEditor from "@/components/editor/MarkdownEditor.vue";
import { useMetaStore } from "@/stores/useMetaStore";
import { usePostStore } from "@/stores/usePostStore";
import { useToast } from "@/composables/useToast";
import { uploadFile } from "@/api/upload";
import uploadIllustration from "@/assets/upload.png";
import {
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectIcon,
  SelectContent,
  SelectViewport,
  SelectItem,
  SelectPortal,
  SelectGroup,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
  SelectItemIndicator,
  AlertDialogRoot,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "reka-ui";
import { ChevronDown, ChevronUp } from "lucide-vue-next";
import type { Attachment } from "@/api/posts";

const meta = useMetaStore();
const postStore = usePostStore();
const { show } = useToast();
const route = useRoute();
const router = useRouter();

const isEdit = computed(() => !!route.params.id);
const isInitializing = ref(false); // Flag to skip watch during initialization
const title = ref("");
const content = ref("");
const categoryId = ref<string>("");
const tagIds = ref<number[]>([]);
const tagInput = ref("");
const coverUrl = ref("");
const attachments = ref<Attachment[]>([]);
const loading = ref(false);
const addingTag = ref(false);
const markdownEditorRef = ref<InstanceType<typeof MarkdownEditor> | null>(null);
const editorFormat = ref<"rich" | "markdown">("rich");

const selectedCategoryName = computed(() => {
  const category = meta.categories.find(
    (c) => String(c.id) === categoryId.value
  );
  return category?.name || "选择话题";
});

const coverInput = ref<HTMLInputElement | null>(null);
const coverDrag = ref(false);

onMounted(async () => {
  await Promise.all([meta.fetchCategories(), meta.fetchTags()]);
  if (isEdit.value) {
    isInitializing.value = true; // Prevent watch from triggering during init
    const data = await postStore.fetch(Number(route.params.id));
    title.value = data?.title ?? "";
    // IMPORTANT: Set format BEFORE content to avoid triggering confirm dialog
    editorFormat.value = data?.format || "rich";
    // For markdown format, use rawContent if available, otherwise fall back to content
    if (data?.format === "markdown" && data?.rawContent) {
      content.value = data.rawContent;
    } else {
      content.value = data?.content ?? "";
    }
    categoryId.value = data?.categoryId ? String(data.categoryId) : "1";
    tagIds.value = data?.tagIds || [];
    coverUrl.value = data?.coverUrl || "";
    attachments.value = (data?.attachments as Attachment[]) || [];
    // Allow watch to work normally after initialization
    setTimeout(() => {
      isInitializing.value = false;
    }, 100);
  }
});

// Format switch dialog state
const showFormatConfirm = ref(false);
const pendingFormat = ref<"rich" | "markdown">("rich");

// Handle format change from Select
const handleFormatChange = (newFormat: "rich" | "markdown") => {
  // Skip during initialization
  if (isInitializing.value) {
    editorFormat.value = newFormat;
    return;
  }

  // If no content, switch directly
  if (!content.value) {
    editorFormat.value = newFormat;
    return;
  }

  // Has content, show confirm dialog
  pendingFormat.value = newFormat;
  showFormatConfirm.value = true;
};

const confirmFormatSwitch = () => {
  content.value = "";
  editorFormat.value = pendingFormat.value;
  showFormatConfirm.value = false;
};

const cancelFormatSwitch = () => {
  showFormatConfirm.value = false;
};

const tagName = (id: number) => meta.tags.find((t) => t.id === id)?.name || id;
const removeTag = (id: number) => {
  tagIds.value = tagIds.value.filter((t) => t !== id);
};
const addTag = async () => {
  const name = tagInput.value.trim();
  if (!name || addingTag.value) return;

  addingTag.value = true;
  try {
    const tag = await meta.addTag(name);
    if (!tagIds.value.includes(tag.id)) {
      tagIds.value.push(tag.id);
    }
    tagInput.value = "";
  } catch (e: any) {
    show(e?.response?.data?.message || "添加标签失败", "error");
  } finally {
    addingTag.value = false;
  }
};

const uploadCoverFile = async (file: File) => {
  try {
    const res = await uploadFile(file);
    coverUrl.value = res.url;
    show("封面上传成功", "success");
  } catch (err: any) {
    show(err?.response?.data?.message || "封面上传失败", "error");
  }
};

const onCoverBrowse = () => coverInput.value?.click();
const onCoverChange = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (file) uploadCoverFile(file);
};
const onCoverDragOver = (e: DragEvent) => {
  e.preventDefault();
  coverDrag.value = true;
};
const onCoverDragLeave = (e: DragEvent) => {
  e.preventDefault();
  coverDrag.value = false;
};
const onCoverDrop = (e: DragEvent) => {
  e.preventDefault();
  coverDrag.value = false;
  const file = e.dataTransfer?.files?.[0];
  if (file) uploadCoverFile(file);
};
const clearCover = () => {
  coverUrl.value = "";
};

const uploadAttachment = async (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  try {
    const res = await uploadFile(file);
    attachments.value.push({
      name: res.name,
      url: res.url,
      type: res.type,
      size: res.size,
    });
    show("附件上传成功", "success");
  } catch (err: any) {
    show(err?.response?.data?.message || "附件上传失败", "error");
  }
};
const removeAttachment = (idx: number) => attachments.value.splice(idx, 1);

const handleSubmit = async () => {
  // For markdown format, get HTML from preview editor
  let submitContent = content.value;
  if (editorFormat.value === "markdown" && markdownEditorRef.value) {
    submitContent = markdownEditorRef.value.getHTML();
    console.log(
      "[PostEditorPage] Submitting HTML from Markdown preview:",
      submitContent
    );
  }

  if (!title.value.trim() || !submitContent.trim()) {
    show("标题和内容不能为空", "error");
    return;
  }
  // 标签去重
  tagIds.value = Array.from(new Set(tagIds.value));
  loading.value = true;
  try {
    const payload = {
      title: title.value.trim(),
      content: submitContent, // Use HTML from preview for markdown mode
      rawContent: editorFormat.value === "markdown" ? content.value : undefined, // Save original Markdown for editing
      format: editorFormat.value, // Use selected format
      categoryId: Number(categoryId.value),
      tags: tagIds.value,
      coverUrl: coverUrl.value || undefined,
      attachments: attachments.value,
    };
    const post = isEdit.value
      ? await postStore.update(Number(route.params.id), payload)
      : await postStore.create(payload);
    show(isEdit.value ? "保存成功" : "发布成功", "success");
    router.replace(`/threads/${post?.id}`);
  } catch (e: any) {
    show(e?.response?.data?.message || "提交失败", "error");
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.select-item {
  @apply mx-1 px-3 py-2 flex items-center justify-between gap-2 rounded-xl text-sm text-cream/90 cursor-pointer transition bg-transparent hover:bg-frog/10 focus:bg-frog/15 focus:outline-none;
}
.select-indicator {
  @apply text-frog-light text-xs;
}
.select-arrow {
  transition: transform 0.15s ease;
}
/* 通过父元素的data-state来控制箭头旋转 */
[data-state="open"] .select-arrow {
  transform: rotate(180deg);
}
</style>
<style>
body:has([data-state="open"]) {
  padding-right: 0 !important;
}
</style>
