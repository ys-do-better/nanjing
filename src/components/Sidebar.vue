<template>
  <aside class="sidebar" :class="{ open }">
    <div class="sb-handle" @click="$emit('toggle')"><span></span></div>

    <div class="sb-tabs">
      <button v-for="t in tabs" :key="t.key" :class="{ active: tab === t.key }" @click="tab = t.key">
        {{ t.icon }} {{ t.label }}<span class="cnt">{{ countOf(t.key) }}</span>
      </button>
    </div>

    <div class="sb-search">
      <input v-model="keyword" class="form-control" placeholder="🔍 搜索景点或美食..." />
    </div>

    <div v-if="subtypeOptions.length > 1" class="sb-subtype-filter">
      <button v-for="st in subtypeOptions" :key="st"
        :class="{ active: subtypeFilter === st }" @click="subtypeFilter = subtypeFilter === st ? '' : st">
        {{ st }}
      </button>
    </div>

    <div class="sb-stats">
      <span>共 {{ filtered.length }} 处</span>
      <span class="dot">·</span>
      <span>去过 {{ visitedCount }}</span>
      <span class="dot">·</span>
      <span>均分 {{ avgRating || '—' }}</span>
    </div>

    <div class="sb-list">
      <div v-if="filtered.length === 0" class="empty-state">
        <div class="icon">🗒️</div>
        <p>还没有标记</p>
        <p class="hint">点击右上角 ➕ 添加，或在地图上长按选点</p>
      </div>

      <div v-for="m in filtered" :key="m.id" class="marker-card" :class="{ active: m.id === activeId }" @click="$emit('select', m)">
        <div class="mc-icon" :style="{ background: cfg(m).color }">{{ cfg(m).icon }}</div>
        <div class="mc-main">
          <div class="mc-title">
            <span class="mc-name">{{ m.name }}</span>
            <span v-if="m.visited" class="tag tag-visited">去过</span>
          </div>
          <div class="mc-meta">
            <span v-if="m.rating" class="mc-stars">★ {{ m.rating }}</span>
            <span v-if="m.reviews?.length" class="mc-reviews">{{ m.reviews.length }}评</span>
            <span v-if="m.subtype" class="mc-subtype">{{ m.subtype }}</span>
            <span v-for="t in (m.tags || []).slice(0,2)" :key="t" class="mc-tag">{{ t }}</span>
          </div>
          <div v-if="m.group || m.rec" class="mc-food">
            <span v-if="m.group" class="mc-group">📂{{ m.group }}</span>
            <span v-if="m.rec" class="mc-rec">🔥{{ m.rec }}人推荐</span>
            <span v-if="m.rank" class="mc-rank">榜第{{ m.rank }}名</span>
          </div>
          <div v-if="m.reviews?.length" class="mc-last">"{{ m.reviews[0].text.slice(0, 28) }}{{ m.reviews[0].text.length > 28 ? '...' : '' }}"</div>
        </div>
        <div class="mc-actions" @click.stop>
          <button title="评价" @click="$emit('review', m)">✍️</button>
          <button title="标记去过" :class="{ on: m.visited }" @click="$emit('toggle-visited', m)">✓</button>
          <button title="删除" @click="$emit('delete', m)">🗑️</button>
        </div>
      </div>
    </div>
  </aside>
</template>

<script>
import { ref, computed } from 'vue'
import { CATEGORY_CONFIG } from '../utils/nanjing-data.js'
import { SCENIC_SUBTYPES, FOOD_SUBTYPES, classifySubtype } from '../utils/classify.js'

export default {
  props: {
    markers: { type: Array, default: () => [] },
    activeId: { type: String, default: null },
    open: { type: Boolean, default: false }
  },
  emits: ['select', 'review', 'delete', 'toggle-visited', 'toggle'],
  setup(props) {
    const tab = ref('all')
    const keyword = ref('')
    const subtypeFilter = ref('')
    const tabs = [
      { key: 'all', label: '全部', icon: '📍' },
      { key: 'scenic', label: '景点', icon: '🏛️' },
      { key: 'food', label: '美食', icon: '🍜' },
      { key: 'visited', label: '去过', icon: '✓' }
    ]
    const cfg = (m) => CATEGORY_CONFIG[m.category] || CATEGORY_CONFIG.scenic

    const subtypeOptions = computed(() => {
      if (tab.value === 'scenic') return SCENIC_SUBTYPES
      if (tab.value === 'food') return FOOD_SUBTYPES
      return []
    })

    const filtered = computed(() => {
      let list = props.markers
      if (tab.value === 'scenic') list = list.filter(m => m.category === 'scenic')
      else if (tab.value === 'food') list = list.filter(m => m.category === 'food')
      else if (tab.value === 'visited') list = list.filter(m => m.visited)
      if (subtypeFilter.value) {
        list = list.filter(m => (m.subtype || classifySubtype(m)) === subtypeFilter.value)
      }
      if (keyword.value.trim()) {
        const kw = keyword.value.trim().toLowerCase()
        list = list.filter(m => m.name.toLowerCase().includes(kw) || (m.desc || '').includes(keyword.value))
      }
      return [...list].sort((a, b) => (b.visited - a.visited) || (b.rating - a.rating) || (b.createdAt - a.createdAt))
    })

    const countOf = (key) => {
      if (key === 'all') return props.markers.length
      if (key === 'visited') return props.markers.filter(m => m.visited).length
      return props.markers.filter(m => m.category === key).length
    }

    const visitedCount = computed(() => props.markers.filter(m => m.visited).length)
    const avgRating = computed(() => {
      const rated = props.markers.filter(m => m.rating > 0)
      if (!rated.length) return 0
      return (rated.reduce((s, m) => s + m.rating, 0) / rated.length).toFixed(1)
    })

    return { tab, keyword, subtypeFilter, subtypeOptions, tabs, cfg, filtered, countOf, visitedCount, avgRating, classifySubtype }
  }
}
</script>

<style scoped>
.sidebar {
  width: 340px; flex-shrink: 0; background: var(--color-paper);
  display: flex; flex-direction: column; border-right: 1px solid var(--color-border);
  height: 100%; overflow: hidden;
}
.sb-handle { display: none; }
.sb-tabs { display: flex; gap: 4px; padding: 10px 12px 6px; }
.sb-tabs button {
  flex: 1; padding: 7px 4px; border-radius: var(--radius-sm); font-size: 13px;
  background: transparent; color: var(--color-text-light); transition: all 0.15s;
  display: flex; align-items: center; justify-content: center; gap: 3px;
}
.sb-tabs button.active { background: var(--color-primary); color: #fff; }
.cnt { font-size: 11px; opacity: 0.7; }
.sb-search { padding: 0 12px 8px; }
.sb-subtype-filter { display: flex; flex-wrap: wrap; gap: 4px; padding: 0 12px 8px; }
.sb-subtype-filter button { padding: 3px 9px; border-radius: 12px; font-size: 11px; background: var(--color-paper-2); color: var(--color-text-light); transition: all 0.15s; }
.sb-subtype-filter button.active { background: var(--color-accent); color: #fff; }
.sb-subtype-filter button:hover { background: var(--color-border); }
.sb-stats { padding: 0 14px 8px; font-size: 12px; color: var(--color-text-light); display: flex; gap: 4px; align-items: center; }
.dot { opacity: 0.4; }
.sb-list { flex: 1; overflow-y: auto; padding: 0 10px 16px; }
.hint { font-size: 12px; opacity: 0.7; }

.marker-card {
  display: flex; gap: 10px; padding: 11px; border-radius: var(--radius-md);
  background: #fff; margin-bottom: 8px; cursor: pointer; transition: all 0.15s;
  border: 1px solid transparent; align-items: flex-start;
}
.marker-card:hover { box-shadow: var(--shadow-sm); border-color: var(--color-border); }
.marker-card.active { border-color: var(--color-accent); box-shadow: 0 0 0 2px rgba(13,148,136,0.15); }
.mc-icon {
  width: 38px; height: 38px; border-radius: 10px; display: flex; align-items: center;
  justify-content: center; font-size: 18px; color: #fff; flex-shrink: 0;
}
.mc-main { flex: 1; min-width: 0; }
.mc-title { display: flex; align-items: center; gap: 6px; margin-bottom: 3px; }
.mc-name { font-size: 14px; font-weight: 600; color: var(--color-ink); }
.mc-meta { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--color-text-light); flex-wrap: wrap; }
.mc-stars { color: var(--color-gold); font-weight: 500; }
.mc-tag { background: var(--color-paper-2); padding: 1px 6px; border-radius: 8px; }
.mc-subtype { background: #e0f2fe; color: #075985; padding: 1px 6px; border-radius: 8px; font-size: 11px; }
.mc-food { display: flex; align-items: center; gap: 5px; margin-top: 4px; flex-wrap: wrap; }
.mc-group { font-size: 11px; background: #dcfce7; color: #166534; padding: 1px 7px; border-radius: 8px; }
.mc-rec { font-size: 11px; background: #fef3c7; color: #b45309; padding: 1px 7px; border-radius: 8px; }
.mc-rank { font-size: 11px; background: #fee2e2; color: #b91c1c; padding: 1px 7px; border-radius: 8px; font-weight: 600; }
.mc-last { font-size: 12px; color: var(--color-text-light); margin-top: 4px; line-height: 1.4; font-style: italic; }
.mc-actions { display: flex; flex-direction: column; gap: 4px; }
.mc-actions button {
  width: 28px; height: 28px; border-radius: 8px; font-size: 13px;
  background: var(--color-paper-2); transition: all 0.15s;
}
.mc-actions button:hover { background: var(--color-border); }
.mc-actions button.on { background: #d1fae5; }

@media (max-width: 768px) {
  .sidebar {
    position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 65%;
    border-right: none; border-top: 1px solid var(--color-border); border-radius: 18px 18px 0 0;
    transform: translateY(100%); transition: transform 0.3s ease; z-index: 300; box-shadow: var(--shadow-lg);
  }
  .sidebar.open { transform: translateY(0); }
  .sb-handle { display: flex; justify-content: center; padding: 8px 0 4px; cursor: pointer; }
  .sb-handle span { width: 40px; height: 4px; background: var(--color-border); border-radius: 2px; }
}
</style>