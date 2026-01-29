<template>
  <div class="space-y-4">
    <div class="flex items-center gap-2">
      <UiChip
        v-for="tab in tabs"
        :key="tab"
        :active="tab === active"
        @toggle="active = tab"
        >{{ tab }}</UiChip
      >
      <div class="flex-1" />
      <UiInput v-model="keyword" placeholder="搜索帖子" class="max-w-xs" />
    </div>
    <div class="space-y-3">
      <PostPreviewCard
        v-for="item in filtered"
        :key="String(item.id)"
        :post="item as any"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import PostPreviewCard from "@/components/PostPreviewCard.vue";
import { useThreadStore } from "@/stores/useThreadStore";
import { UiChip, UiInput } from "@rubin-ui/core";

const tabs = ["全部", "艺术", "技术", "生活"];
const active = ref(tabs[0]);
const keyword = ref("");

const store = useThreadStore();

onMounted(() => {
  store.fetchThreads();
});

const filtered = computed(() =>
  store.items.filter((t) => {
    const matchTab = active.value === "全部" || t.category === active.value;
    const matchKey =
      !keyword.value ||
      t.title.includes(keyword.value) ||
      t.content.includes(keyword.value);
    return matchTab && matchKey;
  })
);
</script>
