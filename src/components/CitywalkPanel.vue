<template>
  <div class="modal-mask" @click.self="$emit('close')">
    <div class="modal cw-modal">
      <div class="modal-header">
        <h3>🚶 Citywalk 路线</h3>
        <button class="x-btn" @click="$emit('close')">✕</button>
      </div>

      <div class="modal-body">
        <div v-if="!drawing" class="cw-intro">
          <p>在地图上手动绘制漫步路线，记录你的 Citywalk 轨迹。</p>
          <button class="btn btn-primary cw-start-btn" @click="startDraw">✏️ 开始绘制新路线</button>
        </div>

        <div v-if="drawing" class="cw-drawing">
          <div class="cw-draw-info">
            <span class="cw-draw-count">已标记 {{ drawPoints.length }} 个点</span>
            <span v-if="drawPoints.length >= 2" class="cw-draw-dist">约 {{ totalDist }} km</span>
          </div>
          <div class="cw-draw-hint">
            <span v-if="drawPoints.length === 0">👆 在地图上依次点击路线经过的点</span>
            <span v-else>继续点击添加点，完成后点击保存</span>
          </div>
          <div class="cw-draw-actions">
            <button class="btn btn-ghost btn-sm" @click="undoPoint" :disabled="drawPoints.length === 0">↩️ 撤销</button>
            <button class="btn btn-ghost btn-sm" @click="clearDraw" :disabled="drawPoints.length === 0">🗑️ 清空</button>
            <button class="btn btn-ghost btn-sm" @click="cancelDraw">取消</button>
            <button class="btn btn-primary btn-sm" @click="showSave = true" :disabled="drawPoints.length < 2">💾 保存</button>
          </div>
        </div>

        <div v-if="showSave" class="cw-save-form">
          <div class="form-group">
            <label>路线名称</label>
            <input v-model="saveName" class="form-control" placeholder="如：颐和路民国建筑漫步" @keyup.enter="confirmSave" />
          </div>
          <div class="form-group">
            <label>路线颜色</label>
            <div class="cw-colors">
              <button v-for="c in colors" :key="c" :style="{ background: c }" :class="{ active: saveColor === c }" @click="saveColor = c"></button>
            </div>
          </div>
          <div class="cw-save-actions">
            <button class="btn btn-ghost btn-sm" @click="showSave = false">返回</button>
            <button class="btn btn-primary btn-sm" @click="confirmSave">保存路线</button>
          </div>
        </div>

        <div v-if="citywalks.length > 0" class="cw-list-section">
          <div class="cw-list-title">已保存路线 ({{ citywalks.length }})</div>
          <div v-for="cw in citywalks" :key="cw.id" class="cw-item">
            <div class="cw-item-color" :style="{ background: cw.color }"></div>
            <div class="cw-item-main" @click="$emit('view', cw)">
              <div class="cw-item-name">{{ cw.name }}</div>
              <div class="cw-item-info">{{ cw.points.length }} 点 · 约 {{ calcDist(cw.points) }} km</div>
            </div>
            <button class="cw-item-del" @click="$emit('delete', cw)">🗑️</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { distanceM } from '../utils/classify.js'

export default {
  props: {
    citywalks: { type: Array, default: () => [] },
    drawing: { type: Boolean, default: false },
    drawPoints: { type: Array, default: () => [] }
  },
  emits: ['close', 'start-draw', 'undo-point', 'clear-draw', 'cancel-draw', 'save-citywalk', 'view', 'delete'],
  setup(props, { emit }) {
    const showSave = ref(false)
    const saveName = ref('')
    const saveColor = ref('#7c2d12')
    const colors = ['#7c2d12', '#0d9488', '#d97706', '#7c3aed', '#dc2626', '#2563eb']

    const totalDist = computed(() => calcDist(props.drawPoints))

    function calcDist(pts) {
      let d = 0
      for (let i = 1; i < pts.length; i++) d += distanceM(pts[i - 1], pts[i])
      return (d / 1000).toFixed(1)
    }

    function startDraw() { emit('start-draw') }
    function undoPoint() { emit('undo-point') }
    function clearDraw() { emit('clear-draw') }
    function cancelDraw() { showSave.value = false; emit('cancel-draw') }

    function confirmSave() {
      if (!saveName.value.trim()) return
      emit('save-citywalk', { name: saveName.value.trim(), color: saveColor.value, points: [...props.drawPoints] })
      showSave.value = false
      saveName.value = ''
      saveColor.value = '#7c2d12'
    }

    return { showSave, saveName, saveColor, colors, totalDist, calcDist, startDraw, undoPoint, clearDraw, cancelDraw, confirmSave }
  }
}
</script>

<style scoped>
.x-btn { font-size: 18px; color: var(--color-text-light); width: 32px; height: 32px; border-radius: 8px; }
.x-btn:hover { background: var(--color-paper-2); }
.cw-modal { max-width: 440px; }
.cw-intro { text-align: center; padding: 10px 0; }
.cw-intro p { font-size: 14px; color: var(--color-text); line-height: 1.7; margin-bottom: 16px; }
.cw-start-btn { padding: 12px 24px; font-size: 15px; }
.cw-drawing { background: var(--color-paper-2); border-radius: var(--radius-md); padding: 14px; margin-bottom: 16px; }
.cw-draw-info { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
.cw-draw-count { font-size: 15px; font-weight: 600; color: var(--color-ink); }
.cw-draw-dist { font-size: 13px; color: var(--color-accent); }
.cw-draw-hint { font-size: 13px; color: var(--color-text-light); margin-bottom: 12px; }
.cw-draw-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.cw-draw-actions .btn { flex: 1; min-width: 70px; }
.btn-sm { padding: 6px 10px; font-size: 12px; }
.cw-save-form { background: #fff; border-radius: var(--radius-md); padding: 14px; margin-bottom: 16px; border: 1px solid var(--color-border); }
.cw-colors { display: flex; gap: 8px; }
.cw-colors button { width: 28px; height: 28px; border-radius: 50%; border: 2px solid transparent; transition: all 0.15s; }
.cw-colors button.active { border-color: var(--color-ink); transform: scale(1.15); }
.cw-save-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 8px; }
.cw-list-section { margin-top: 8px; }
.cw-list-title { font-size: 13px; font-weight: 600; color: var(--color-text-light); margin-bottom: 10px; }
.cw-item { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: var(--radius-md); background: #fff; margin-bottom: 6px; border: 1px solid var(--color-border); }
.cw-item-color { width: 4px; height: 36px; border-radius: 2px; flex-shrink: 0; }
.cw-item-main { flex: 1; cursor: pointer; }
.cw-item-main:hover .cw-item-name { color: var(--color-accent); }
.cw-item-name { font-size: 14px; font-weight: 600; color: var(--color-ink); }
.cw-item-info { font-size: 12px; color: var(--color-text-light); margin-top: 2px; }
.cw-item-del { width: 30px; height: 30px; border-radius: 8px; font-size: 14px; }
.cw-item-del:hover { background: #fef2f2; }
</style>