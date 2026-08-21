<template>
  <div class="app-layout">
    <Header :weather="weather" @add="startAdd" @guide="generate" @pref="showPref = true" @routes="showRoutes = true" @citywalk="showCitywalk = true" />

    <div class="app-body">
      <Sidebar
        :markers="state.markers"
        :active-id="activeId"
        :open="sidebarOpen"
        @select="selectMarker"
        @review="openReview"
        @delete="confirmDelete"
        @toggle-visited="toggleVisited"
        @toggle="sidebarOpen = !sidebarOpen"
      />

      <div class="map-area">
        <MapView
          ref="mapRef"
          :markers="state.markers"
          :active-id="activeId"
          :add-mode="addMode"
          :draw-mode="drawMode"
          :draw-points="drawPoints"
          :citywalks="state.citywalks"
          :route="route"
          :route-view="routeView"
          @marker-click="openDetail"
          @map-click="onMapClick"
          @add-marker="onMapPick"
          @draw-point="onDrawPoint"
          @cancel-add="addMode = false"
          @cancel-draw="cancelDraw"
        />
        <button v-if="!sidebarOpen" class="mobile-list-btn" @click="sidebarOpen = true">📋 标记列表</button>
        <button v-if="route" class="clear-route-btn" @click="route = null">✕ 清除攻略路线</button>
        <div v-if="routeView" class="route-view-bar">
          <span class="rvb-title"><span class="rvb-idx">{{ routeView.index }}</span>{{ routeView.title }}</span>
          <span class="rvb-info">{{ routeView.spots.length }} 处 · {{ routeView.duration }}</span>
          <button class="rvb-close" @click="clearRouteView">✕ 收起</button>
        </div>
        <NearbyPanel v-if="nearbyCenter" :center="nearbyCenter" :markers="state.markers" @close="nearbyCenter = null" @select="selectMarker" />
      </div>
    </div>

    <AddMarkerModal v-if="showAdd && pendingLatlng" :latlng="pendingLatlng" @close="showAdd = false" @save="saveNewMarker" />
    <ReviewModal v-if="reviewMarker" :marker="reviewMarker" @close="reviewMarker = null" @submit="submitReview" @delete-review="deleteReview" />
    <PreferenceModal v-if="showPref" :preferences="state.preferences" @close="showPref = false" @save="savePref" />
    <GuideModal v-if="guide" :guide="guide" @close="guide = null" @locate="locateSpot" @view-route="viewRoute" @regenerate="regenerate" />
    <RoutesPanel v-if="showRoutes" @close="showRoutes = false" @view="viewRecommendRoute" @add-spot="addSpotToMarkers" @add-route="addRouteToMarkers" />
    <MarkerDetailModal v-if="detailMarker" :marker="detailMarker" @close="detailMarker = null" @review="openReview" @toggle-visited="toggleVisited" @locate="locateMarker" />
    <CitywalkPanel v-if="showCitywalk" :citywalks="state.citywalks" :drawing="drawMode" :draw-points="drawPoints"
      @close="showCitywalk = false" @start-draw="startDraw" @undo-point="undoDrawPoint" @clear-draw="clearDraw"
      @cancel-draw="cancelDraw" @save-citywalk="saveCitywalk" @view="viewCitywalk" @delete="deleteCitywalk" />

    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script>
import { ref, onMounted, nextTick } from 'vue'
import Header from './components/Header.vue'
import Sidebar from './components/Sidebar.vue'
import MapView from './components/MapView.vue'
import AddMarkerModal from './components/AddMarkerModal.vue'
import ReviewModal from './components/ReviewModal.vue'
import PreferenceModal from './components/PreferenceModal.vue'
import GuideModal from './components/GuideModal.vue'
import RoutesPanel from './components/RoutesPanel.vue'
import MarkerDetailModal from './components/MarkerDetailModal.vue'
import NearbyPanel from './components/NearbyPanel.vue'
import CitywalkPanel from './components/CitywalkPanel.vue'
import { useStore } from './stores/useStore.js'
import { fetchWeather } from './utils/weather.js'
import { generateGuide } from './utils/guide.js'

export default {
  name: 'App',
  components: { Header, Sidebar, MapView, AddMarkerModal, ReviewModal, PreferenceModal, GuideModal, RoutesPanel, MarkerDetailModal, NearbyPanel, CitywalkPanel },
  setup() {
    const store = useStore()
    const { state } = store

    const mapRef = ref(null)
    const weather = ref(null)
    const activeId = ref(null)
    const addMode = ref(false)
    const pendingLatlng = ref(null)
    const showAdd = ref(false)
    const reviewMarker = ref(null)
    const showPref = ref(false)
    const guide = ref(null)
    const route = ref(null)
    const routeView = ref(null)
    const showRoutes = ref(false)
    const detailMarker = ref(null)
    const sidebarOpen = ref(false)
    const nearbyCenter = ref(null)
    const showCitywalk = ref(false)
    const drawMode = ref(false)
    const drawPoints = ref([])
    const toast = ref('')
    let toastTimer = null

    function showToast(msg) {
      toast.value = msg
      clearTimeout(toastTimer)
      toastTimer = setTimeout(() => { toast.value = '' }, 2200)
    }

    onMounted(async () => {
      weather.value = await fetchWeather()
    })

    function selectMarker(m) {
      activeId.value = m.id
      mapRef.value?.flyTo(m.lat, m.lng, 15)
      if (window.innerWidth <= 768) sidebarOpen.value = false
    }

    function openDetail(m) {
      activeId.value = m.id
      mapRef.value?.flyTo(m.lat, m.lng, 15)
      detailMarker.value = m
    }

    function locateMarker(m) {
      detailMarker.value = null
      nextTick(() => mapRef.value?.flyTo(m.lat, m.lng, 16))
    }

    function startAdd() {
      addMode.value = true
      showToast('请在地图上点击要标记的位置')
    }

    function onMapPick(latlng) {
      pendingLatlng.value = latlng
      addMode.value = false
      showAdd.value = true
    }

    async function saveNewMarker(data) {
      const m = await store.addMarker({ ...data, lat: pendingLatlng.value.lat, lng: pendingLatlng.value.lng })
      showAdd.value = false
      pendingLatlng.value = null
      if (m) {
        activeId.value = m.id
        nextTick(() => mapRef.value?.flyTo(m.lat, m.lng, 15))
        showToast(`已添加「${m.name}」`)
      }
    }

    function openReview(m) { detailMarker.value = null; reviewMarker.value = m }

    function submitReview(review) {
      store.addReview(reviewMarker.value.id, review)
      showToast('评价已记录，谢谢分享～')
    }

    function deleteReview(reviewId) {
      store.deleteReview(reviewMarker.value.id, reviewId)
      showToast('已删除评价')
    }

    function toggleVisited(m) {
      store.toggleVisited(m.id)
      showToast(m.visited ? `已标记「${m.name}」为去过` : '已取消标记')
    }

    function confirmDelete(m) {
      if (confirm(`确定删除「${m.name}」及其所有评价吗？`)) {
        store.deleteMarker(m.id)
        if (activeId.value === m.id) activeId.value = null
        showToast('已删除')
      }
    }

    function savePref(pref) {
      store.setPreferences(pref)
      showPref.value = false
      showToast('偏好已保存')
    }

    function generate() {
      const result = generateGuide(state.markers, weather.value, state.preferences)
      guide.value = result
    }

    function regenerate() {
      const result = generateGuide(state.markers, weather.value, state.preferences)
      guide.value = result
      showToast('已为你重新规划路线')
    }

    function locateSpot(spot) {
      guide.value = null
      activeId.value = spot.id
      nextTick(() => mapRef.value?.flyTo(spot.lat, spot.lng, 15))
    }

    function viewRoute() {
      const spots = guide.value.timeline.filter(x => x.spot).map(x => x.spot)
      route.value = spots
      guide.value = null
      nextTick(() => {
        mapRef.value?.invalidate()
        if (spots.length) {
          const lats = spots.map(s => s.lat), lngs = spots.map(s => s.lng)
          const center = [(Math.min(...lats) + Math.max(...lats)) / 2, (Math.min(...lngs) + Math.max(...lngs)) / 2]
          mapRef.value?.flyTo(center[0], center[1], 13)
        }
      })
      showToast('路线已显示在地图上')
    }

    function viewRecommendRoute(r) {
      showRoutes.value = false
      route.value = null
      routeView.value = { id: r.id, index: r.index, title: r.title, duration: r.duration, spots: r.spots, color: r.color }
      nextTick(() => mapRef.value?.invalidate())
    }

    function clearRouteView() {
      routeView.value = null
    }

    async function addSpotToMarkers(spot) {
      if (state.markers.some(m => m.name === spot.name)) {
        showToast(`「${spot.name}」已在标记中`)
        return
      }
      const cat = spot.category === 'transit' ? 'scenic' : spot.category
      await store.addMarker({ name: spot.name, category: cat, lat: spot.lat, lng: spot.lng, desc: spot.tip || '', tags: [] })
      showToast(`已加入「${spot.name}」`)
    }

    async function addRouteToMarkers(r) {
      let added = 0
      for (const spot of r.spots) {
        if (state.markers.some(m => m.name === spot.name)) continue
        const cat = spot.category === 'transit' ? 'scenic' : spot.category
        const m = await store.addMarker({ name: spot.name, category: cat, lat: spot.lat, lng: spot.lng, desc: spot.tip || '', tags: [] })
        if (m) added++
      }
      showToast(added ? `已加入 ${added} 处到我的标记` : '该路线景点已全部在标记中')
    }

    function onMapClick(latlng) {
      nearbyCenter.value = latlng
    }

    function startDraw() {
      drawMode.value = true
      drawPoints.value = []
      showToast('在地图上点击添加路线点')
    }

    function onDrawPoint(latlng) {
      drawPoints.value.push(latlng)
    }

    function undoDrawPoint() {
      drawPoints.value.pop()
    }

    function clearDraw() {
      drawPoints.value = []
    }

    function cancelDraw() {
      drawMode.value = false
      drawPoints.value = []
    }

    async function saveCitywalk(data) {
      try {
        const cw = await store.addCitywalk(data)
        drawMode.value = false
        drawPoints.value = []
        if (cw) showToast(`已保存路线「${data.name}」`)
        else showToast('保存失败，请重试')
      } catch (e) {
        console.error('saveCitywalk', e)
        drawMode.value = false
        drawPoints.value = []
        showToast('保存失败，请重试')
      }
    }

    function viewCitywalk(cw) {
      showCitywalk.value = false
      nextTick(() => {
        mapRef.value?.invalidate()
        if (cw.points && cw.points.length) {
          const lats = cw.points.map(p => p.lat), lngs = cw.points.map(p => p.lng)
          const center = [(Math.min(...lats) + Math.max(...lats)) / 2, (Math.min(...lngs) + Math.max(...lngs)) / 2]
          mapRef.value?.flyTo(center[0], center[1], 14)
        }
      })
    }

    async function deleteCitywalk(cw) {
      if (confirm(`确定删除路线「${cw.name}」吗？`)) {
        await store.deleteCitywalk(cw.id)
        showToast('已删除路线')
      }
    }

    return {
      state, mapRef, weather, activeId, addMode, pendingLatlng, showAdd,
      reviewMarker, showPref, guide, route, routeView, showRoutes, detailMarker, sidebarOpen, toast,
      nearbyCenter, showCitywalk, drawMode, drawPoints,
      selectMarker, startAdd, onMapPick, saveNewMarker, openReview,
      submitReview, deleteReview, toggleVisited, confirmDelete, savePref,
      generate, regenerate, locateSpot, viewRoute,
      viewRecommendRoute, clearRouteView, addSpotToMarkers, addRouteToMarkers,
      openDetail, locateMarker,
      onMapClick, startDraw, onDrawPoint, undoDrawPoint, clearDraw, cancelDraw,
      saveCitywalk, viewCitywalk, deleteCitywalk
    }
  }
}
</script>

<style scoped>
.app-body { flex: 1; display: flex; overflow: hidden; position: relative; }
.map-area { flex: 1; position: relative; overflow: hidden; }
.mobile-list-btn {
  position: absolute; bottom: 16px; left: 50%; transform: translateX(-50%);
  background: var(--color-primary); color: #fff; padding: 11px 22px; border-radius: 24px;
  font-size: 14px; box-shadow: var(--shadow-lg); z-index: 400; display: none;
}
.clear-route-btn {
  position: absolute; top: 12px; right: 12px; background: #fff; color: var(--color-danger);
  padding: 7px 14px; border-radius: 18px; font-size: 13px; box-shadow: var(--shadow-md); z-index: 400;
}
.route-view-bar {
  position: absolute; top: 12px; left: 50%; transform: translateX(-50%);
  background: #fff; padding: 8px 14px; border-radius: 22px; box-shadow: var(--shadow-md);
  z-index: 400; display: flex; align-items: center; gap: 10px; max-width: calc(100% - 40px);
}
.rvb-title { font-size: 14px; font-weight: 600; color: var(--color-ink); display: flex; align-items: center; gap: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rvb-idx { background: var(--color-primary); color: #fff; width: 22px; height: 22px; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; flex-shrink: 0; }
.rvb-info { font-size: 12px; color: var(--color-text-light); white-space: nowrap; }
.rvb-close { font-size: 13px; color: var(--color-text-light); width: 24px; height: 24px; border-radius: 50%; }
.rvb-close:hover { background: var(--color-paper-2); }
.toast {
  position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
  background: var(--color-ink); color: #fff; padding: 10px 20px; border-radius: 22px;
  font-size: 14px; z-index: 5000; box-shadow: var(--shadow-lg); animation: slideUp 0.2s ease;
}

@media (max-width: 768px) {
  .mobile-list-btn { display: block; }
}
</style>