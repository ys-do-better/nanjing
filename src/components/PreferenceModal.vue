<template>
  <div class="modal-mask" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h3>⚙️ 旅行偏好</h3>
        <button class="x-btn" @click="$emit('close')">✕</button>
      </div>
      <div class="modal-body">
        <p class="pref-intro">告诉我你的喜好，攻略会更懂你哦～</p>

        <div class="pref-group">
          <label>出发时间</label>
          <div class="opt-grid">
            <button v-for="o in opts.startHour" :key="o.value" :class="{ active: form.startHour === o.value }" @click="form.startHour = o.value">{{ o.label }}</button>
          </div>
        </div>

        <div class="pref-group">
          <label>游玩节奏</label>
          <div class="opt-grid">
            <button v-for="o in opts.pace" :key="o.value" :class="{ active: form.pace === o.value }" @click="form.pace = o.value">
              <strong>{{ o.label }}</strong><span>{{ o.desc }}</span>
            </button>
          </div>
        </div>

        <div class="pref-group">
          <label>兴趣偏好</label>
          <div class="opt-row">
            <button v-for="o in opts.interest" :key="o.value" :class="{ active: form.interest === o.value }" @click="form.interest = o.value">{{ o.label }}</button>
          </div>
        </div>

        <div class="pref-group">
          <label>预算</label>
          <div class="opt-row">
            <button v-for="o in opts.budget" :key="o.value" :class="{ active: form.budget === o.value }" @click="form.budget = o.value">{{ o.label }}</button>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-ghost" @click="$emit('close')">取消</button>
        <button class="btn btn-primary" @click="$emit('save', { ...form })">保存偏好</button>
      </div>
    </div>
  </div>
</template>

<script>
import { reactive } from 'vue'
import { PREFERENCE_OPTIONS as opts } from '../utils/nanjing-data.js'

export default {
  props: { preferences: { type: Object, required: true } },
  emits: ['close', 'save'],
  setup(props) {
    const form = reactive({ ...props.preferences })
    return { opts, form }
  }
}
</script>

<style scoped>
.x-btn { font-size: 18px; color: var(--color-text-light); width: 32px; height: 32px; border-radius: 8px; }
.x-btn:hover { background: var(--color-paper-2); }
.pref-intro { font-size: 13px; color: var(--color-text-light); margin-bottom: 18px; }
.pref-group { margin-bottom: 18px; }
.pref-group label { display: block; font-size: 14px; font-weight: 600; color: var(--color-ink); margin-bottom: 8px; }
.opt-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.opt-grid button { padding: 10px 6px; border-radius: var(--radius-sm); border: 1.5px solid var(--color-border); background: #fff; font-size: 13px; transition: all 0.15s; display: flex; flex-direction: column; align-items: center; gap: 2px; }
.opt-grid button span { font-size: 11px; color: var(--color-text-light); }
.opt-grid button.active { border-color: var(--color-accent); background: #ccfbf1; }
.opt-grid button.active span { color: var(--color-accent); }
.opt-row { display: flex; gap: 8px; }
.opt-row button { flex: 1; padding: 10px; border-radius: var(--radius-sm); border: 1.5px solid var(--color-border); background: #fff; font-size: 13px; transition: all 0.15s; }
.opt-row button.active { border-color: var(--color-accent); background: #ccfbf1; color: var(--color-accent); font-weight: 500; }
</style>