<template>
  <div class="modal-mask routes-mask" @click.self="$emit('close')">
    <div class="modal routes-modal">
      <div class="modal-header">
        <h3>🧭 推荐游览路线</h3>
        <button class="x-btn" @click="$emit('close')">✕</button>
      </div>
      <div class="modal-body">
        <p class="routes-intro">这是整理好的 9 条南京游览路线与其他宝藏景点，点击可在地图上查看完整路线。</p>

        <div class="food-section">
          <div class="food-head">
            <div class="food-title">🍜 南京美食榜单</div>
            <div class="food-meta">来自《南京美食综述》· 共 {{ foodSpots.length }} 家 · 点击分组在地图查看</div>
          </div>
          <div class="food-actions">
            <button class="mini-btn view" @click="viewAllFood">🗺️ 查看全部</button>
            <button class="mini-btn add" @click="addAllFood">➕ 加入全部到我的标记</button>
          </div>
          <div class="food-groups">
            <button v-for="g in foodGroups" :key="g" class="food-group-btn" @click="viewGroup(g)">
              {{ g }}<span class="fg-cnt">{{ groupCount(g) }}</span>
            </button>
          </div>
        </div>

        <div v-for="r in routes" :key="r.id" class="route-card" :style="{ '--rc': r.color }">
          <div class="rc-head" @click="toggle(r.id)">
            <div class="rc-index">{{ r.index }}</div>
            <div class="rc-info">
              <div class="rc-title">{{ r.title }}</div>
              <div class="rc-meta">
                <span>🚇 {{ r.start }}</span>
                <span>⏱️ {{ r.duration }}</span>
                <span>📍 {{ r.spots.length }} 处</span>
              </div>
            </div>
            <div class="rc-actions" @click.stop>
              <button class="mini-btn view" @click="$emit('view', r)">🗺️ 查看</button>
              <button class="mini-btn add" @click="$emit('add-route', r)">➕ 加入</button>
            </div>
          </div>
          <div v-if="r.note" class="rc-note">💡 {{ r.note }}</div>

          <transition name="expand">
            <div v-if="expanded === r.id" class="rc-spots">
              <div v-for="(s, i) in r.spots" :key="i" class="rc-spot">
                <span class="rs-num">{{ i + 1 }}</span>
                <span class="rs-icon">{{ icon(s) }}</span>
                <div class="rs-main">
                  <div class="rs-name">{{ s.name }}</div>
                  <div v-if="s.tip" class="rs-tip">{{ s.tip }}</div>
                </div>
                <button class="rs-add" @click="$emit('add-spot', s)">加入</button>
              </div>
            </div>
          </transition>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { RECOMMEND_ROUTES, ROUTE_CATEGORY_ICON } from '../utils/routes-data.js'
import { FOOD_SPOTS, FOOD_GROUPS } from '../utils/food-data.js'

export default {
  emits: ['close', 'view', 'add-spot', 'add-route'],
  setup(props, { emit }) {
    const expanded = ref(null)
    const toggle = (id) => { expanded.value = expanded.value === id ? null : id }
    const icon = (s) => ROUTE_CATEGORY_ICON[s.category] || '📍'

    const foodSpots = FOOD_SPOTS
    const foodGroups = FOOD_GROUPS
    const groupCount = (g) => foodSpots.filter(s => s.group === g).length
    const foodRoute = (spots, title) => ({
      id: 'food_' + title, index: '🍜', title, spots,
      color: '#5E8B5E', noLine: true, duration: '按需'
    })
    const viewAllFood = () => emit('view', foodRoute(foodSpots, '南京美食榜单（全部）'))
    const addAllFood = () => emit('add-route', { spots: foodSpots })
    const viewGroup = (g) => emit('view', foodRoute(foodSpots.filter(s => s.group === g), g + '类美食'))

    return {
      routes: RECOMMEND_ROUTES, expanded, toggle, icon,
      foodSpots, foodGroups, groupCount, viewAllFood, addAllFood, viewGroup
    }
  }
}
</script>

<style scoped>
.x-btn { font-size: 18px; color: var(--color-text-light); width: 32px; height: 32px; border-radius: 8px; }
.x-btn:hover { background: var(--color-paper-2); }
.routes-modal { max-width: 560px; }
.routes-intro { font-size: 13px; color: var(--color-text-light); margin-bottom: 14px; line-height: 1.6; }
.food-section { background: linear-gradient(135deg, #E8F0E8, #F0F5F0); border: 1px solid #C5D8C5; border-radius: var(--radius-md); padding: 14px; margin-bottom: 16px; }
.food-head { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
.food-title { font-size: 16px; font-weight: 600; color: #3D6B3D; }
.food-meta { font-size: 12px; color: #5E8B5E; opacity: 0.8; }
.food-actions { display: flex; gap: 8px; margin-bottom: 12px; }
.food-actions .mini-btn { padding: 7px 12px; font-size: 13px; }
.food-groups { display: flex; flex-wrap: wrap; gap: 6px; }
.food-group-btn { padding: 5px 11px; border-radius: 14px; background: #fff; color: #3D6B3D; font-size: 12px; border: 1px solid #C5D8C5; transition: all 0.15s; display: inline-flex; align-items: center; gap: 4px; }
.food-group-btn:hover { background: #5E8B5E; color: #fff; border-color: #5E8B5E; }
.fg-cnt { background: rgba(94,139,94,0.15); padding: 0 5px; border-radius: 8px; font-size: 11px; }
.food-group-btn:hover .fg-cnt { background: rgba(255,255,255,0.3); }
.route-card { background: #fff; border: 1px solid var(--color-border); border-left: 4px solid var(--rc); border-radius: var(--radius-md); margin-bottom: 10px; overflow: hidden; transition: box-shadow 0.15s; }
.route-card:hover { box-shadow: var(--shadow-sm); }
.rc-head { display: flex; align-items: center; gap: 10px; padding: 12px; cursor: pointer; }
.rc-index { width: 30px; height: 30px; border-radius: 8px; background: var(--rc); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 700; flex-shrink: 0; }
.rc-info { flex: 1; min-width: 0; }
.rc-title { font-size: 15px; font-weight: 600; color: var(--color-ink); }
.rc-meta { display: flex; gap: 10px; font-size: 12px; color: var(--color-text-light); margin-top: 2px; flex-wrap: wrap; }
.rc-actions { display: flex; gap: 6px; flex-shrink: 0; }
.mini-btn { padding: 6px 10px; border-radius: 14px; font-size: 12px; transition: all 0.15s; white-space: nowrap; }
.mini-btn.view { background: var(--color-paper-2); color: var(--color-primary); border: 1px solid var(--color-border); }
.mini-btn.view:hover { background: var(--color-primary); color: #fff; }
.mini-btn.add { background: #E8F0E8; color: #3D6B3D; }
.mini-btn.add:hover { background: var(--color-success); color: #fff; }
.rc-note { padding: 0 12px 10px; font-size: 12px; color: #8A7218; background: #F9F5E8; margin: 0 8px 8px; padding: 7px 10px; border-radius: 6px; }
.rc-spots { padding: 4px 12px 12px; border-top: 1px dashed var(--color-border); }
.rc-spot { display: flex; align-items: center; gap: 8px; padding: 7px 0; border-bottom: 1px solid var(--color-paper-2); }
.rc-spot:last-child { border-bottom: none; }
.rs-num { width: 20px; height: 20px; border-radius: 50%; background: var(--rc); color: #fff; font-size: 11px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.rs-icon { font-size: 15px; }
.rs-main { flex: 1; min-width: 0; }
.rs-name { font-size: 13px; color: var(--color-ink); font-weight: 500; }
.rs-tip { font-size: 12px; color: var(--color-text-light); line-height: 1.4; margin-top: 1px; }
.rs-add { padding: 4px 9px; border-radius: 12px; font-size: 11px; background: var(--color-paper-2); color: var(--color-accent); border: 1px solid var(--color-border); flex-shrink: 0; }
.rs-add:hover { background: var(--color-accent); color: #fff; }
.expand-enter-active, .expand-leave-active { transition: all 0.2s ease; }
.expand-enter-from, .expand-leave-to { opacity: 0; }

@media (max-width: 768px) {
  .rc-actions { flex-direction: column; }
  .mini-btn { font-size: 11px; padding: 5px 8px; }
}
</style>