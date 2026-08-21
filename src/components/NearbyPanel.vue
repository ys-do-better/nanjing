<template>
  <div class="nearby-panel">
    <div class="np-header">
      <div class="np-title">
        <span class="np-pin">📍</span>
        <div>
          <h3>附近探索</h3>
          <span class="np-coord">{{ center.lat.toFixed(4) }}, {{ center.lng.toFixed(4) }}</span>
        </div>
      </div>
      <button class="np-close" @click="$emit('close')">✕</button>
    </div>

    <div class="np-radius">
      <span>搜索半径</span>
      <div class="np-radius-btns">
        <button v-for="r in [500, 1000, 2000, 3000]" :key="r"
          :class="{ active: radius === r }" @click="radius = r">
          {{ r >= 1000 ? r / 1000 + 'km' : r + 'm' }}
        </button>
      </div>
    </div>

    <div class="np-tabs">
      <button :class="{ active: tab === 'all' }" @click="tab = 'all'">
        全部 <span class="np-cnt">{{ scenicList.length + foodList.length }}</span>
      </button>
      <button :class="{ active: tab === 'scenic' }" @click="tab = 'scenic'">
        🏛️ 景点 <span class="np-cnt">{{ scenicList.length }}</span>
      </button>
      <button :class="{ active: tab === 'food' }" @click="tab = 'food'">
        🍜 美食 <span class="np-cnt">{{ foodList.length }}</span>
      </button>
    </div>

    <div class="np-list">
      <div v-if="displayList.length === 0" class="np-empty">
        <div class="icon">🔍</div>
        <p>附近 {{ radiusLabel }} 内暂无标记</p>
        <p class="hint">试试增大搜索半径，或先添加一些标记</p>
      </div>

      <template v-for="m in displayList" :key="m.id">
        <div class="np-card" @click="$emit('select', m)">
          <div class="np-card-icon" :style="{ background: cfg(m).color }">{{ cfg(m).icon }}</div>
          <div class="np-card-main">
            <div class="np-card-name">{{ m.name }}</div>
            <div class="np-card-info">
              <span class="np-dist">{{ distLabel(m._dist) }}</span>
              <span class="np-subtype">{{ m.subtype || classifySubtype(m) }}</span>
              <span v-if="m.rating" class="np-rating">★{{ m.rating }}</span>
              <span v-if="m.rec" class="np-rec">🔥{{ m.rec }}</span>
            </div>
          </div>
          <span class="np-arrow">›</span>
        </div>
      </template>
    </div>

    <div v-if="displayList.length > 0" class="np-footer">
      <span>共 {{ displayList.length }} 处，按距离排序</span>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { CATEGORY_CONFIG } from '../utils/nanjing-data.js'
import { classifySubtype, distanceM } from '../utils/classify.js'

export default {
  props: {
    center: { type: Object, required: true },
    markers: { type: Array, default: () => [] }
  },
  emits: ['close', 'select'],
  setup(props) {
    const radius = ref(1000)
    const tab = ref('all')
    const cfg = (m) => CATEGORY_CONFIG[m.category] || CATEGORY_CONFIG.scenic

    const withDist = computed(() =>
      props.markers.map(m => ({ ...m, _dist: distanceM(props.center, m) }))
    )

    const scenicList = computed(() =>
      withDist.value
        .filter(m => m.category === 'scenic' && m._dist <= radius.value)
        .sort((a, b) => a._dist - b._dist)
        .slice(0, 30)
    )

    const foodList = computed(() =>
      withDist.value
        .filter(m => m.category === 'food' && m._dist <= radius.value)
        .sort((a, b) => a._dist - b._dist)
        .slice(0, 30)
    )

    const displayList = computed(() => {
      if (tab.value === 'scenic') return scenicList.value
      if (tab.value === 'food') return foodList.value
      return [...scenicList.value, ...foodList.value].sort((a, b) => a._dist - b._dist)
    })

    const radiusLabel = computed(() =>
      radius.value >= 1000 ? radius.value / 1000 + '公里' : radius.value + '米'
    )

    function distLabel(d) {
      if (d < 1000) return Math.round(d) + 'm'
      return (d / 1000).toFixed(1) + 'km'
    }

    return { radius, tab, cfg, scenicList, foodList, displayList, radiusLabel, distLabel, classifySubtype }
  }
}
</script>

<style scoped>
.nearby-panel {
  position: absolute; top: 12px; right: 12px; width: 320px; max-height: calc(100% - 24px);
  background: var(--color-paper); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg);
  z-index: 450; display: flex; flex-direction: column; overflow: hidden;
  animation: slideInRight 0.25s ease;
}
.np-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px 10px; border-bottom: 1px solid var(--color-border); }
.np-title { display: flex; align-items: center; gap: 10px; }
.np-pin { font-size: 20px; }
.np-title h3 { font-size: 16px; color: var(--color-ink); line-height: 1.2; }
.np-coord { font-size: 11px; color: var(--color-text-light); }
.np-close { font-size: 18px; color: var(--color-text-light); width: 30px; height: 30px; border-radius: 8px; }
.np-close:hover { background: var(--color-paper-2); }
.np-radius { padding: 10px 16px; display: flex; align-items: center; justify-content: space-between; gap: 8px; border-bottom: 1px solid var(--color-border); }
.np-radius > span { font-size: 12px; color: var(--color-text-light); white-space: nowrap; }
.np-radius-btns { display: flex; gap: 4px; }
.np-radius-btns button { padding: 4px 9px; border-radius: 14px; font-size: 12px; background: var(--color-paper-2); color: var(--color-text-light); transition: all 0.15s; }
.np-radius-btns button.active { background: var(--color-primary); color: #fff; }
.np-tabs { display: flex; gap: 4px; padding: 8px 12px; border-bottom: 1px solid var(--color-border); }
.np-tabs button { flex: 1; padding: 6px 4px; border-radius: var(--radius-sm); font-size: 12px; background: transparent; color: var(--color-text-light); transition: all 0.15s; display: flex; align-items: center; justify-content: center; gap: 3px; }
.np-tabs button.active { background: var(--color-accent); color: #fff; }
.np-cnt { font-size: 10px; opacity: 0.7; }
.np-list { flex: 1; overflow-y: auto; padding: 8px 10px; }
.np-empty { display: flex; flex-direction: column; align-items: center; padding: 30px 16px; color: var(--color-text-light); text-align: center; gap: 6px; }
.np-empty .icon { font-size: 32px; opacity: 0.5; }
.np-empty .hint { font-size: 12px; opacity: 0.7; }
.np-card { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: var(--radius-md); background: #fff; margin-bottom: 6px; cursor: pointer; transition: all 0.15s; border: 1px solid transparent; }
.np-card:hover { box-shadow: var(--shadow-sm); border-color: var(--color-border); }
.np-card-icon { width: 34px; height: 34px; border-radius: 9px; display: flex; align-items: center; justify-content: center; font-size: 16px; color: #fff; flex-shrink: 0; }
.np-card-main { flex: 1; min-width: 0; }
.np-card-name { font-size: 14px; font-weight: 600; color: var(--color-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.np-card-info { display: flex; align-items: center; gap: 6px; font-size: 11px; color: var(--color-text-light); margin-top: 2px; flex-wrap: wrap; }
.np-dist { color: var(--color-accent); font-weight: 600; }
.np-subtype { background: var(--color-paper-2); padding: 1px 6px; border-radius: 8px; }
.np-rating { color: var(--color-gold); }
.np-rec { color: #8A7218; }
.np-arrow { font-size: 18px; color: var(--color-text-light); flex-shrink: 0; }
.np-footer { padding: 8px 16px; font-size: 11px; color: var(--color-text-light); border-top: 1px solid var(--color-border); text-align: center; }

@media (max-width: 768px) {
  .nearby-panel { width: calc(100% - 24px); max-height: 50%; }
}
</style>