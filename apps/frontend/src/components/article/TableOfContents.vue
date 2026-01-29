<template>
  <div
    class="toc-container rounded-xl border border-frog/40 bg-frog-dark/80 overflow-hidden"
  >
    <!-- Header -->
    <div
      class="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-frog/10 transition"
      @click="toggleExpand"
    >
      <span class="font-semibold text-cream">目录</span>
      <button
        class="text-sm text-frog-light hover:text-frog-light/80 flex items-center gap-1"
      >
        {{ isExpanded ? "收起" : "展开" }}
        <ChevronUp v-if="isExpanded" class="w-4 h-4" />
        <ChevronDown v-else class="w-4 h-4" />
      </button>
    </div>

    <!-- TOC List -->
    <Transition name="toc">
      <div v-show="isExpanded" class="px-4 pb-4 max-h-[400px] overflow-y-auto">
        <div v-if="tocItems.length === 0" class="text-cream/50 text-sm py-2">
          暂无目录
        </div>
        <ul v-else class="space-y-1">
          <li
            v-for="item in tocItems"
            :key="item.id"
            :style="{ paddingLeft: `${(item.level - 1) * 12}px` }"
          >
            <a
              :href="`#${item.id}`"
              class="block py-1.5 pl-3 border-l-2 border-transparent text-sm text-cream/80 hover:text-frog-light transition truncate"
              :class="{
                'text-frog-light font-medium border-frog-light bg-frog-light/5':
                  activeId === item.id,
              }"
              @click.prevent="scrollToHeading(item.id)"
            >
              {{ item.text }}
            </a>
          </li>
        </ul>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from "vue";
import { ChevronUp, ChevronDown } from "lucide-vue-next";

interface TocItem {
  id: string;
  text: string;
  level: number;
}

const props = defineProps<{
  content: string;
  contentSelector?: string; // CSS selector for the content container
}>();

const isExpanded = ref(true);
const tocItems = ref<TocItem[]>([]);
const activeId = ref<string>("");

const toggleExpand = () => {
  isExpanded.value = !isExpanded.value;
};

// Parse headings from the content container
const parseHeadings = () => {
  const selector = props.contentSelector || ".prose-content";
  const container = document.querySelector(selector);
  if (!container) return;

  const headings = container.querySelectorAll("h1, h2, h3, h4, h5, h6");
  const items: TocItem[] = [];

  headings.forEach((heading, index) => {
    // Generate ID if not exists
    if (!heading.id) {
      heading.id = `heading-${index}`;
    }

    items.push({
      id: heading.id,
      text: heading.textContent?.trim() || "",
      level: parseInt(heading.tagName.charAt(1)),
    });
  });

  tocItems.value = items;
};

// Scroll to heading with smooth animation
const scrollToHeading = (id: string) => {
  const element = document.getElementById(id);
  if (element) {
    const offset = 120; // Account for sticky header (around 112px)
    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - offset;

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth",
    });

    activeId.value = id;
  }
};

// Track active heading on scroll
const handleScroll = () => {
  /* 
    Special handling for bottom of the page:
    If the user has scrolled to the bottom, highlight the last item automatically.
    This fixes the issue where the last item content is too short to reach the top threshold.
  */
  const scrollPosition = window.scrollY + window.innerHeight;
  const bottomPosition = document.documentElement.scrollHeight;
  if (scrollPosition >= bottomPosition - 50) {
    // 50px buffer
    if (tocItems.value.length > 0) {
      activeId.value = tocItems.value[tocItems.value.length - 1].id;
      return;
    }
  }

  const headings = tocItems.value
    .map((item) => document.getElementById(item.id))
    .filter(Boolean);

  for (let i = headings.length - 1; i >= 0; i--) {
    const heading = headings[i];
    if (heading) {
      const rect = heading.getBoundingClientRect();
      if (rect.top <= 130) {
        activeId.value = heading.id;
        return;
      }
    }
  }

  if (headings.length > 0 && headings[0]) {
    activeId.value = headings[0].id;
  }
};

// Watch content changes and re-parse
watch(
  () => props.content,
  () => {
    // Wait for DOM update
    setTimeout(parseHeadings, 100);
  },
  { immediate: false }
);

onMounted(() => {
  // Initial parse after DOM is ready
  setTimeout(parseHeadings, 200);
  window.addEventListener("scroll", handleScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
});
</script>

<style scoped>
.toc-container {
  backdrop-filter: blur(8px);
}

.toc-enter-active,
.toc-leave-active {
  transition: all 0.3s ease;
}

.toc-enter-from,
.toc-leave-to {
  opacity: 0;
  max-height: 0;
}
</style>
