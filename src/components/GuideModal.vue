<template>
  <div class="modal-mask guide-mask" @click.self="$emit('close')">
    <div class="modal guide-modal">
      <div class="modal-header guide-header">
        <div>
          <h3>✨ 你的金陵一日游</h3>
          <span class="gen-time">{{ guide.generatedAt }} 生成</span>
        </div>
        <button class="x-btn" @click="$emit('close')">✕</button>
      </div>

      <div class="modal-body">
        <div class="guide-intro">
          <p class="intro-text">{{ introText }}</p>
        </div>

        <div class="info-cards">
          <div class="info-card weather">
            <div class="ic-icon">{{ guide.weather?.today?.icon }}</div>
            <div class="ic-body">
              <strong>{{ guide.weather?.today?.text }} {{ guide.weather?.today?.min }}~{{ guide.weather?.today?.max }}°C</strong>
              <span>{{ weatherTip }}</span>
            </div>
          </div>
          <div class="info-card pref">
            <div class="ic-icon">🎯</div>
            <div class="ic-body">
              <strong>{{ prefSummary }}</strong>
              <span>预计 {{ guide.endTime }} 结束</span>
            </div>
          </div>
        </div>

        <div class="highlights">
          <div v-for="h in guide.highlights" :key="h" class="highlight">{{ h }}</div>
        </div>

        <div class="timeline">
          <div v-for="(item, i) in guide.timeline" :key="i" class="tl-item" :class="item.type">
            <div class="tl-time">{{ item.time }}</div>
            <div class="tl-dot">{{ item.icon }}</div>
            <div class="tl-content" @click="item.spot && $emit('locate', item.spot)">
              <div class="tl-title">{{ item.title }}<span v-if="item.spot" class="tl-loc">📍查看位置</span></div>
              <p class="tl-desc">{{ item.desc }}</p>
              <div v-if="item.spot?.tags?.length" class="tl-tags">
                <span v-for="t in item.spot.tags" :key="t" class="tl-tag">{{ t }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="guide-footer-actions">
          <button class="btn btn-ghost" @click="$emit('regenerate')">🔄 重新生成</button>
          <button class="btn btn-accent" @click="$emit('view-route')">🗺️ 地图看路线</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'
import { weatherAdvice } from '../utils/weather.js'

export default {
  props: { guide: { type: Object, required: true } },
  emits: ['close', 'locate', 'view-route', 'regenerate'],
  setup(props) {
    const weatherTip = computed(() => weatherAdvice(props.guide.weather))
    const introText = computed(() => {
      const w = props.guide.weather
      if (w?.today?.bad) return '今天天公不作美，不过我为你挑了些适合雨天的好去处，照样能玩得尽兴～'
      return '结合你标记过的心头好和今日天气，我为你安排了这样一条路线，希望你喜欢～'
    })
    const prefSummary = computed(() => {
      const p = props.guide.pref
      const paceMap = { relaxed: '悠闲慢游', normal: '适中节奏', compact: '紧凑充实' }
      const interestMap = { scenic: '偏景点', food: '偏美食', balanced: '景食均衡' }
      return `${paceMap[p.pace]} · ${interestMap[p.interest]}`
    })
    return { weatherTip, introText, prefSummary }
  }
}
</script>

<style scoped>
.x-btn { font-size: 18px; color: var(--color-text-light); width: 32px; height: 32px; border-radius: 8px; }
.x-btn:hover { background: var(--color-paper-2); }
.guide-modal { max-width: 540px; }
.guide-header { flex-direction: column; align-items: flex-start; gap: 2px; }
.gen-time { font-size: 12px; color: var(--color-text-light); }
.guide-header .x-btn { position: absolute; right: 16px; top: 16px; }
.guide-intro { background: linear-gradient(135deg, #fef3c7, #fde68a); padding: 14px 16px; border-radius: var(--radius-md); margin-bottom: 14px; }
.intro-text { font-size: 14px; color: #78350f; line-height: 1.6; }
.info-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px; }
.info-card { display: flex; gap: 10px; padding: 12px; border-radius: var(--radius-md); background: var(--color-paper-2); }
.ic-icon { font-size: 28px; }
.ic-body { display: flex; flex-direction: column; gap: 2px; font-size: 13px; }
.ic-body strong { color: var(--color-ink); font-size: 13px; }
.ic-body span { color: var(--color-text-light); font-size: 12px; line-height: 1.4; }
.highlights { display: flex; flex-direction: column; gap: 6px; margin-bottom: 18px; }
.highlight { font-size: 13px; color: var(--color-text); background: #f0fdf4; padding: 7px 12px; border-radius: var(--radius-sm); border-left: 3px solid var(--color-success); }
.timeline { position: relative; padding-left: 4px; }
.timeline::before { content: ''; position: absolute; left: 51px; top: 20px; bottom: 20px; width: 2px; background: var(--color-border); }
.tl-item { display: flex; gap: 12px; padding: 8px 0; position: relative; align-items: flex-start; }
.tl-time { width: 42px; font-size: 13px; font-weight: 600; color: var(--color-primary); padding-top: 6px; flex-shrink: 0; }
.tl-dot { width: 36px; height: 36px; border-radius: 50%; background: #fff; border: 2px solid var(--color-border); display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; z-index: 1; }
.tl-item.meal .tl-dot { border-color: var(--color-success); background: #dcfce7; }
.tl-item.scenic .tl-dot { border-color: var(--color-gold); background: #fef3c7; }
.tl-content { flex: 1; background: #fff; padding: 10px 12px; border-radius: var(--radius-sm); border: 1px solid var(--color-border); cursor: pointer; transition: all 0.15s; }
.tl-content:hover { box-shadow: var(--shadow-sm); border-color: var(--color-accent); }
.tl-title { font-size: 14px; font-weight: 600; color: var(--color-ink); display: flex; align-items: center; gap: 8px; }
.tl-loc { font-size: 11px; color: var(--color-accent); font-weight: 400; }
.tl-desc { font-size: 13px; color: var(--color-text-light); margin-top: 3px; line-height: 1.5; }
.tl-tags { display: flex; gap: 4px; margin-top: 6px; flex-wrap: wrap; }
.tl-tag { font-size: 11px; background: var(--color-paper-2); padding: 1px 7px; border-radius: 8px; color: var(--color-text-light); }
.guide-footer-actions { display: flex; gap: 10px; margin-top: 18px; }
.guide-footer-actions .btn { flex: 1; }

@media (max-width: 768px) {
  .info-cards { grid-template-columns: 1fr; }
  .timeline::before { left: 47px; }
}
</style>