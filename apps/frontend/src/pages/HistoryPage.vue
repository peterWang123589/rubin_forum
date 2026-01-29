<template>
  <div class="max-w-4xl mx-auto px-4 py-8">
    <!-- Header with Search and Clear -->
    <div class="flex items-center justify-between mb-8">
      <h1 class="text-2xl font-bold text-white flex items-center gap-2">
        <Footprints class="w-6 h-6 text-emerald-400" />
        浏览记录
      </h1>
      <div class="flex items-center gap-4">
        <div class="relative">
          <input
            v-model="keyword"
            type="text"
            placeholder="搜索标题关键词"
            class="w-64 bg-[#161b22] border border-gray-700/50 rounded-lg py-2 pl-10 pr-4 text-sm text-gray-200 focus:outline-none focus:border-emerald-500/50 transition-all"
            @input="handleSearch"
          />
          <Search class="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
        </div>
        <button
          @click="handleClear"
          class="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
        >
          <Trash2 class="w-4 h-4" />
          清空记录
        </button>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="loading" class="flex justify-center py-20">
      <div
        class="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"
      ></div>
    </div>
    <div
      v-else-if="groupedHistory.length === 0"
      class="text-center py-20 bg-[#161b22] rounded-xl border border-gray-700/50"
    >
      <div class="text-gray-500 mb-2">暂无浏览记录</div>
      <router-link to="/home" class="text-emerald-400 text-sm hover:underline"
        >去首页看看</router-link
      >
    </div>

    <!-- History List grouped by Date -->
    <div v-else class="space-y-10">
      <div v-for="group in groupedHistory" :key="group.date" class="space-y-4">
        <div class="flex items-center gap-3">
          <div
            class="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]"
          ></div>
          <h2 class="text-sm font-medium text-gray-400">{{ group.date }}</h2>
        </div>

        <div class="ml-5 space-y-4">
          <div
            v-for="item in group.items"
            :key="item.id"
            class="group relative flex gap-4 p-4 rounded-xl bg-[#1c2128] border border-gray-700/30 hover:border-emerald-500/40 hover:bg-[#21262d] transition-all duration-200 shadow-sm hover:shadow-md"
          >
            <!-- Content -->
            <div class="flex-1 min-w-0">
              <router-link :to="`/threads/${item.post.id}`" class="block">
                <div class="flex items-center gap-2 mb-2">
                  <span
                    class="px-2 py-0.5 text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded"
                  >
                    文章
                  </span>
                  <h3
                    class="text-lg font-semibold text-gray-100 group-hover:text-emerald-400 transition-colors truncate"
                  >
                    {{ item.post.title }}
                  </h3>
                </div>
                <p
                  class="text-sm text-gray-400 line-clamp-2 mb-3 leading-relaxed"
                >
                  {{ truncate(stripHtml(item.post.content), 120) }}
                </p>
                <div class="flex items-center gap-4 text-xs text-gray-500">
                  <span class="hover:text-emerald-400 cursor-pointer">{{
                    item.post.author?.username || "未知作者"
                  }}</span>
                  <span class="flex items-center gap-1"
                    ><Eye class="w-3.5 h-3.5" />
                    {{ item.post.viewCount || 0 }}阅读</span
                  >
                  <span class="flex items-center gap-1"
                    ><ThumbsUp class="w-3.5 h-3.5" />
                    {{ item.post.likeCount || 0 }}赞</span
                  >
                  <span class="flex items-center gap-1"
                    ><MessageSquare class="w-3.5 h-3.5" />
                    {{ item.post.comments?.length || 0 }}评论</span
                  >
                </div>
              </router-link>
            </div>

            <!-- Thumbnail (If exists) -->
            <div
              v-if="item.post.coverUrl"
              class="hidden sm:block w-32 h-20 rounded-lg overflow-hidden border border-gray-700/50 flex-shrink-0 group-hover:border-emerald-500/30 transition-colors"
            >
              <img
                :src="item.post.coverUrl"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                alt="post cover"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import {
  Footprints,
  Search,
  Trash2,
  Eye,
  ThumbsUp,
  MessageSquare,
} from "lucide-vue-next";
import {
  getHistory,
  clearHistory,
  type BrowsingHistoryItem,
} from "@/api/history";
import dayjs from "dayjs";
import { useUserStore } from "@/stores/useUserStore";

const userStore = useUserStore();
const historyList = ref<BrowsingHistoryItem[]>([]);
const keyword = ref("");
const loading = ref(true);

const fetchList = async () => {
  loading.value = true;
  try {
    const { data } = await getHistory(keyword.value);
    console.log("[HistoryPage] Fetched data:", data);
    historyList.value = data;
  } catch (e) {
    console.error("Failed to fetch history", e);
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  // Simple debounce logic could be added here
  fetchList();
};

const handleClear = async () => {
  if (confirm("确定要清空所有浏览记录吗？")) {
    try {
      await clearHistory();
      historyList.value = [];
    } catch (e) {
      console.error("Failed to clear history", e);
    }
  }
};

const groupedHistory = computed(() => {
  const groups: { date: string; items: BrowsingHistoryItem[] }[] = [];

  historyList.value.forEach((item) => {
    const date = dayjs(item.viewedAt).format("YYYY.MM.DD");
    let group = groups.find((g) => g.date === date);
    if (!group) {
      group = { date, items: [] };
      groups.push(group);
    }
    group.items.push(item);
  });

  return groups;
});

const stripHtml = (html?: string) => {
  if (!html) return "";
  const div = document.createElement("div");
  div.innerHTML = html;
  return div.textContent || div.innerText || "";
};

const truncate = (str: string, length: number) => {
  return str.length > length ? str.substring(0, length) + "..." : str;
};

onMounted(() => {
  fetchList();
});
</script>
