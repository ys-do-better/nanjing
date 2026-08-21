<template>
  <div class="modal-mask" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h3>📍 添加新标记</h3>
        <button class="x-btn" @click="$emit('close')">✕</button>
      </div>
      <div class="modal-body">
        <div class="coord-tip">已选位置：{{ latlng.lat.toFixed(4) }}, {{ latlng.lng.toFixed(4) }}</div>

        <div class="form-group">
          <label>类别</label>
          <div class="cat-picker">
            <button v-for="c in cats" :key="c.key" :class="{ active: form.category === c.key }" @click="form.category = c.key">
              <span class="ci">{{ c.icon }}</span>{{ c.label }}
            </button>
          </div>
        </div>

        <div class="form-group">
          <label>名称 <span class="req">*</span></label>
          <input v-model="form.name" class="form-control" :placeholder="form.category === 'scenic' ? '如：珍珠泉风景区' : '如：芳婆糕团店'" />
        </div>

        <div class="form-group">
          <label>简介</label>
          <textarea v-model="form.desc" class="form-control" placeholder="写点备注吧～"></textarea>
        </div>

        <div class="form-group">
          <label>标签（逗号分隔）</label>
          <input v-model="tagsInput" class="form-control" placeholder="如：免费,夜景,特色" />
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-ghost" @click="$emit('close')">取消</button>
        <button class="btn btn-primary" :disabled="!form.name.trim()" @click="save">保存标记</button>
      </div>
    </div>
  </div>
</template>

<script>
import { reactive, ref } from 'vue'
import { CATEGORY_CONFIG } from '../utils/nanjing-data.js'

export default {
  props: { latlng: { type: Object, required: true } },
  emits: ['close', 'save'],
  setup(props, { emit }) {
    const cats = Object.entries(CATEGORY_CONFIG).map(([key, v]) => ({ key, ...v }))
    const form = reactive({ category: 'scenic', name: '', desc: '' })
    const tagsInput = ref('')
    function save() {
      if (!form.name.trim()) return
      emit('save', {
        ...form,
        name: form.name.trim(),
        desc: form.desc.trim(),
        tags: tagsInput.value.split(/[,，]/).map(t => t.trim()).filter(Boolean)
      })
    }
    return { cats, form, tagsInput, save }
  }
}
</script>

<style scoped>
.x-btn { font-size: 18px; color: var(--color-text-light); width: 32px; height: 32px; border-radius: 8px; }
.x-btn:hover { background: var(--color-paper-2); }
.coord-tip { background: var(--color-paper-2); padding: 8px 12px; border-radius: var(--radius-sm); font-size: 12px; color: var(--color-text-light); margin-bottom: 16px; }
.cat-picker { display: flex; gap: 8px; }
.cat-picker button { flex: 1; padding: 12px; border-radius: var(--radius-sm); border: 1.5px solid var(--color-border); background: #fff; font-size: 14px; display: flex; align-items: center; justify-content: center; gap: 6px; transition: all 0.15s; }
.cat-picker button.active { border-color: var(--color-primary); background: #F5EED8; color: var(--color-primary); }
.ci { font-size: 18px; }
.req { color: var(--color-danger); }
</style>