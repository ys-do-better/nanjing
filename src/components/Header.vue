<template>
  <header class="app-header">
    <div class="header-left">
      <div class="logo">🗺️</div>
      <div class="title-wrap">
        <h1>金陵漫游</h1>
        <span class="subtitle">{{ greeting }}</span>
      </div>
    </div>

    <div v-if="weather" class="weather-chip" :title="`湿度${weather.current.humidity}%`">
      <span class="w-icon">{{ weather.current.icon }}</span>
      <span class="w-text">{{ weather.current.text }} {{ weather.current.temp }}°</span>
      <span class="w-range">{{ weather.today.min }}~{{ weather.today.max }}°</span>
    </div>

    <div class="header-actions">
      <button class="icon-btn" title="推荐路线" @click="$emit('routes')">🧭<span class="lbl">路线</span></button>
      <button class="icon-btn" title="Citywalk" @click="$emit('citywalk')">🚶<span class="lbl">漫步</span></button>
      <button class="icon-btn" title="添加标记" @click="$emit('add')">➕<span class="lbl">标记</span></button>
      <button class="icon-btn primary" title="一键生成攻略" @click="$emit('guide')">✨<span class="lbl">攻略</span></button>
      <button class="icon-btn" title="偏好设置" @click="$emit('pref')">⚙️<span class="lbl">偏好</span></button>
    </div>
  </header>
</template>

<script>
import { computed } from 'vue'
export default {
  props: { weather: { type: Object, default: null } },
  emits: ['add', 'guide', 'pref', 'routes', 'citywalk'],
  setup(props) {
    const greeting = computed(() => {
      const h = new Date().getHours()
      if (h < 11) return '早安，今天去哪里逛逛呢？'
      if (h < 14) return '午安，记得吃点好的～'
      if (h < 18) return '下午好，继续探索金陵吧'
      return '夜幕降临，秦淮灯影正当时'
    })
    return { greeting }
  }
}
</script>

<style scoped>
.app-header {
  height: var(--header-h); display: flex; align-items: center; gap: 12px;
  padding: 0 14px; background: var(--color-primary); color: #fff;
  box-shadow: var(--shadow-sm); z-index: 100; flex-shrink: 0;
}
.header-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
.logo { font-size: 24px; }
.title-wrap { display: flex; flex-direction: column; min-width: 0; }
.title-wrap h1 { font-size: 17px; font-weight: 600; line-height: 1.2; white-space: nowrap; }
.subtitle { font-size: 11px; opacity: 0.8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.weather-chip {
  display: flex; align-items: center; gap: 5px; background: rgba(255,255,255,0.15);
  padding: 5px 11px; border-radius: 16px; font-size: 13px; white-space: nowrap;
}
.w-icon { font-size: 16px; }
.w-range { opacity: 0.75; font-size: 12px; }
.header-actions { margin-left: auto; display: flex; gap: 6px; }
.icon-btn {
  display: flex; align-items: center; gap: 4px; padding: 7px 11px;
  border-radius: 18px; font-size: 15px; color: #fff; background: rgba(255,255,255,0.12);
  transition: background 0.18s; white-space: nowrap;
}
.icon-btn:hover { background: rgba(255,255,255,0.25); }
.icon-btn.primary { background: var(--color-gold); }
.icon-btn.primary:hover { background: #f59e0b; }
.icon-btn .lbl { font-size: 13px; }

@media (max-width: 768px) {
  .subtitle { display: none; }
  .weather-chip { padding: 4px 8px; }
  .w-range { display: none; }
  .icon-btn .lbl { display: none; }
  .icon-btn { padding: 8px; }
  .title-wrap h1 { font-size: 16px; }
}
</style>