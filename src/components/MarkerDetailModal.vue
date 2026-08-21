<template>
  <div class="modal-mask" @click.self="$emit('close')">
    <div class="modal detail-modal">
      <div class="modal-header detail-header">
        <div class="dh-title">
          <span class="dh-icon" :style="{ background: cfg.color }">{{ cfg.icon }}</span>
          <div>
            <h3>{{ marker.name }}</h3>
            <div class="dh-tags">
              <span class="dh-subtype">{{ subtype }}</span>
              <span v-if="marker.group" class="tag tag-food">📂{{ marker.group }}</span>
              <span v-for="t in (marker.tags||[])" :key="t" class="dh-tag">{{ t }}</span>
              <span v-if="marker.visited" class="tag tag-visited">✓ 已去过</span>
            </div>
          </div>
        </div>
        <button class="x-btn" @click="$emit('close')">✕</button>
      </div>

      <div class="modal-body">
        <div class="detail-section recommend">
          <div class="ds-label">推荐程度</div>
          <div class="level-bar"><span class="lvl-bg">★★★★★</span><span class="lvl-fg" :style="{ width: (level / 5 * 100) + '%' }">★★★★★</span></div>
          <span class="level-num">{{ level.toFixed(1) }} 星</span>
          <span v-if="marker.rec" class="rec-info">🔥 {{ marker.rec }} 人推荐</span>
          <span v-if="marker.rank" class="rank-info">榜第 {{ marker.rank }} 名</span>
        </div>

        <div class="detail-section">
          <div class="ds-label">📖 介绍</div>
          <p class="ds-text">{{ intro }}</p>
        </div>

        <div v-if="notices.length" class="detail-section notice">
          <div class="ds-label">⚠️ 注意事项</div>
          <ul class="notice-list">
            <li v-for="(n, i) in notices" :key="i">{{ n }}</li>
          </ul>
        </div>

        <div v-if="marker.reviews?.length" class="detail-section">
          <div class="ds-label">💬 评价 ({{ marker.reviews.length }})</div>
          <div v-for="r in marker.reviews.slice(0, 3)" :key="r.id" class="mini-review">
            <span class="mr-stars">{{ '★'.repeat(r.rating) }}<span class="empty">{{ '★'.repeat(5 - r.rating) }}</span></span>
            <span class="mr-date">{{ r.date }}</span>
            <p v-if="r.text">{{ r.text }}</p>
          </div>
        </div>
        <div v-else class="detail-section">
          <div class="ds-label">💬 评价</div>
          <p class="ds-text muted">还没有评价，去体验后写下感受吧～</p>
        </div>
      </div>

      <div class="modal-footer">
        <button class="btn btn-ghost" @click="$emit('locate', marker)">📍 定位</button>
        <button class="btn btn-ghost" @click="$emit('toggle-visited', marker)">{{ marker.visited ? '取消去过' : '✓ 标记去过' }}</button>
        <button class="btn btn-primary" @click="$emit('review', marker)">✍️ 写评价</button>
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'
import { CATEGORY_CONFIG } from '../utils/nanjing-data.js'
import { getSpotDetail, foodLevel, extractNotice } from '../utils/spot-details.js'
import { classifySubtype } from '../utils/classify.js'

export default {
  props: { marker: { type: Object, required: true } },
  emits: ['close', 'review', 'toggle-visited', 'locate'],
  setup(props) {
    const cfg = computed(() => CATEGORY_CONFIG[props.marker.category] || CATEGORY_CONFIG.scenic)
    const detail = computed(() => getSpotDetail(props.marker.name))
    const subtype = computed(() => props.marker.subtype || classifySubtype(props.marker))
    const intro = computed(() => detail.value?.intro || props.marker.desc || '暂无介绍')
    const notices = computed(() => {
      if (detail.value?.notice?.length) return detail.value.notice
      return extractNotice(props.marker.desc)
    })
    const level = computed(() => {
      if (detail.value?.level) return detail.value.level
      if (props.marker.category === 'food') return foodLevel(props.marker.rec || 0)
      return 3
    })
    return { cfg, subtype, intro, notices, level }
  }
}
</script>

<style scoped>
.x-btn { font-size: 18px; color: var(--color-text-light); width: 32px; height: 32px; border-radius: 8px; }
.x-btn:hover { background: var(--color-paper-2); }
.detail-modal { max-width: 460px; }
.detail-header { align-items: flex-start; }
.dh-title { display: flex; gap: 12px; align-items: flex-start; }
.dh-icon { width: 42px; height: 42px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; color: #fff; flex-shrink: 0; }
.dh-title h3 { font-size: 18px; color: var(--color-ink); line-height: 1.3; }
.dh-tags { display: flex; gap: 5px; margin-top: 5px; flex-wrap: wrap; }
.dh-tag { font-size: 11px; background: var(--color-paper-2); color: var(--color-text-light); padding: 1px 7px; border-radius: 8px; }
.dh-subtype { font-size: 11px; background: #e0f2fe; color: #075985; padding: 1px 7px; border-radius: 8px; font-weight: 500; }
.detail-section { margin-bottom: 16px; }
.detail-section.recommend { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; background: var(--color-paper-2); padding: 12px; border-radius: var(--radius-md); margin-bottom: 16px; }
.ds-label { font-size: 13px; font-weight: 600; color: var(--color-ink); margin-bottom: 6px; }
.recommend .ds-label { margin-bottom: 0; }
.ds-text { font-size: 14px; color: var(--color-text); line-height: 1.7; }
.ds-text.muted { color: var(--color-text-light); }
.level-bar { position: relative; display: inline-block; font-size: 16px; letter-spacing: 2px; line-height: 1; }
.lvl-bg { color: #e7dccc; }
.lvl-fg { position: absolute; left: 0; top: 0; color: var(--color-gold); overflow: hidden; white-space: nowrap; }
.level-num { font-size: 13px; color: var(--color-gold); font-weight: 600; }
.rec-info { font-size: 12px; background: #fef3c7; color: #b45309; padding: 2px 8px; border-radius: 10px; }
.rank-info { font-size: 12px; background: #fee2e2; color: #b91c1c; padding: 2px 8px; border-radius: 10px; font-weight: 600; }
.notice-list { padding-left: 4px; }
.notice-list li { font-size: 13px; color: #92400e; line-height: 1.7; padding-left: 18px; position: relative; }
.notice-list li::before { content: '⚠'; position: absolute; left: 0; font-size: 11px; }
.detail-section.notice { background: #fffbeb; border-radius: var(--radius-md); padding: 12px; }
.detail-section.notice .ds-label { color: #92400e; }
.mini-review { padding: 8px 0; border-bottom: 1px solid var(--color-border); }
.mini-review:last-child { border-bottom: none; }
.mr-stars { color: var(--color-gold); font-size: 13px; }
.mr-stars .empty { color: #d6d3d1; }
.mr-date { font-size: 12px; color: var(--color-text-light); margin-left: 8px; }
.mini-review p { font-size: 13px; color: var(--color-text); margin-top: 3px; }
.modal-footer .btn { flex: 1; }
</style>