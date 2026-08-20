import { reactive, computed, watch } from 'vue'
import { PRESET_MARKERS } from '../utils/nanjing-data.js'
import { RECOMMEND_ROUTES } from '../utils/routes-data.js'
import { FOOD_SPOTS } from '../utils/food-data.js'
import { loadStorage, saveStorage } from '../utils/storage.js'

const foodRankMap = new Map()
;(() => {
  const sorted = [...FOOD_SPOTS].sort((a, b) => b.rec - a.rec)
  let lastRec = -1, rank = 0
  sorted.forEach((s) => {
    if (s.rec > 0) {
      if (s.rec !== lastRec) { rank++; lastRec = s.rec }
      foodRankMap.set(s.name, rank)
    }
  })
})()

function buildAllPreset() {
  const map = new Map()
  const add = (m) => { if (!map.has(m.name)) map.set(m.name, m) }
  let order = 0
  PRESET_MARKERS.forEach((m) => add({
    id: `preset_${order++}`, name: m.name, category: m.category, lat: m.lat, lng: m.lng,
    desc: m.desc || '', tags: m.tags || [], group: '', rec: 0, rank: 0,
    visited: false, rating: 0, reviews: [],
    createdAt: Date.now() - 200000 + order, isPreset: true
  }))
  RECOMMEND_ROUTES.forEach((r) => r.spots.forEach((s) => {
    const cat = s.category === 'transit' ? 'scenic' : s.category
    add({
      id: `route_${order++}`, name: s.name, category: cat, lat: s.lat, lng: s.lng,
      desc: s.tip || '', tags: [r.index], group: '', rec: 0, rank: 0,
      visited: false, rating: 0, reviews: [],
      createdAt: Date.now() - 100000 + order, isPreset: true
    })
  }))
  FOOD_SPOTS.forEach((s) => add({
    id: `food_${order++}`, name: s.name, category: 'food', lat: s.lat, lng: s.lng,
    desc: s.tip || '', tags: s.group ? [s.group] : [],
    group: s.group || '', rec: s.rec || 0, rank: foodRankMap.get(s.name) || 0,
    visited: false, rating: 0, reviews: [],
    createdAt: Date.now() + order, isPreset: true
  }))
  return Array.from(map.values())
}

function initMarkers() {
  const stored = loadStorage('markers', null)
  if (!stored || !Array.isArray(stored)) return buildAllPreset()
  const presetByName = new Map()
  buildAllPreset().forEach((p) => presetByName.set(p.name, p))
  stored.forEach((m) => {
    const p = presetByName.get(m.name)
    if (!p) return
    if (m.isPreset) {
      m.lat = p.lat; m.lng = p.lng
      if (p.desc && !m.desc) m.desc = p.desc
      if (p.tags?.length && (!m.tags || !m.tags.length)) m.tags = p.tags
    }
    if (p.group) m.group = p.group
    if (p.rec) m.rec = p.rec
    if (p.rank) m.rank = p.rank
  })
  const existingNames = new Set(stored.map((m) => m.name))
  presetByName.forEach((p) => { if (!existingNames.has(p.name)) stored.push(p) })
  return stored
}

const state = reactive({
  markers: initMarkers(),
  preferences: loadStorage('preferences', {
    pace: 'normal',
    interest: 'balanced',
    budget: 'medium',
    startHour: 9
  })
})

watch(() => state.markers, (v) => saveStorage('markers', v), { deep: true })
watch(() => state.preferences, (v) => saveStorage('preferences', v), { deep: true })

export function useStore() {
  const scenicMarkers = computed(() => state.markers.filter(m => m.category === 'scenic'))
  const foodMarkers = computed(() => state.markers.filter(m => m.category === 'food'))
  const visitedMarkers = computed(() => state.markers.filter(m => m.visited))

  function addMarker(data) {
    const marker = {
      id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: data.name,
      category: data.category,
      lat: data.lat,
      lng: data.lng,
      desc: data.desc || '',
      tags: data.tags || [],
      visited: false,
      rating: 0,
      reviews: [],
      createdAt: Date.now(),
      isPreset: false
    }
    state.markers.push(marker)
    return marker
  }

  function updateMarker(id, data) {
    const m = state.markers.find(x => x.id === id)
    if (!m) return
    Object.assign(m, data)
  }

  function deleteMarker(id) {
    const idx = state.markers.findIndex(x => x.id === id)
    if (idx >= 0) state.markers.splice(idx, 1)
  }

  function toggleVisited(id) {
    const m = state.markers.find(x => x.id === id)
    if (m) m.visited = !m.visited
  }

  function addReview(id, review) {
    const m = state.markers.find(x => x.id === id)
    if (!m) return
    m.reviews.unshift({
      id: `r_${Date.now()}`,
      rating: review.rating,
      text: review.text,
      images: review.images || [],
      date: new Date().toLocaleString('zh-CN')
    })
    const sum = m.reviews.reduce((s, r) => s + r.rating, 0)
    m.rating = Math.round((sum / m.reviews.length) * 10) / 10
    if (!m.visited) m.visited = true
  }

  function deleteReview(markerId, reviewId) {
    const m = state.markers.find(x => x.id === markerId)
    if (!m) return
    const idx = m.reviews.findIndex(r => r.id === reviewId)
    if (idx >= 0) {
      m.reviews.splice(idx, 1)
      if (m.reviews.length > 0) {
        const sum = m.reviews.reduce((s, r) => s + r.rating, 0)
        m.rating = Math.round((sum / m.reviews.length) * 10) / 10
      } else {
        m.rating = 0
      }
    }
  }

  function setPreferences(pref) {
    Object.assign(state.preferences, pref)
  }

  function resetToPreset() {
    state.markers = buildAllPreset()
  }

  return {
    state,
    scenicMarkers,
    foodMarkers,
    visitedMarkers,
    addMarker,
    updateMarker,
    deleteMarker,
    toggleVisited,
    addReview,
    deleteReview,
    setPreferences,
    resetToPreset
  }
}