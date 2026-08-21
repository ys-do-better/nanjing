import { reactive, computed, watch } from 'vue'
import { PRESET_MARKERS } from '../utils/nanjing-data.js'
import { RECOMMEND_ROUTES } from '../utils/routes-data.js'
import { FOOD_SPOTS } from '../utils/food-data.js'
import { loadStorage, saveStorage } from '../utils/storage.js'
import { supabase, supabaseEnabled } from '../utils/supabase.js'
import { classifySubtype } from '../utils/classify.js'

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

function withSubtype(m) {
  m.subtype = classifySubtype(m)
  return m
}

function buildAllPreset() {
  const map = new Map()
  const add = (m) => { if (!map.has(m.name)) map.set(m.name, withSubtype(m)) }
  let order = 0
  PRESET_MARKERS.forEach((m) => add({
    id: `preset_${order++}`, name: m.name, category: m.category, lat: m.lat, lng: m.lng,
    desc: m.desc || '', tags: m.tags || [], group: '', rec: 0, rank: 0,
    visited: false, rating: 0, reviews: [], createdAt: Date.now() - 200000 + order, isPreset: true
  }))
  RECOMMEND_ROUTES.forEach((r) => r.spots.forEach((s) => {
    const cat = s.category === 'transit' ? 'scenic' : s.category
    add({
      id: `route_${order++}`, name: s.name, category: cat, lat: s.lat, lng: s.lng,
      desc: s.tip || '', tags: [r.index], group: '', rec: 0, rank: 0,
      visited: false, rating: 0, reviews: [], createdAt: Date.now() - 100000 + order, isPreset: true
    })
  }))
  FOOD_SPOTS.forEach((s) => add({
    id: `food_${order++}`, name: s.name, category: 'food', lat: s.lat, lng: s.lng,
    desc: s.tip || '', tags: s.group ? [s.group] : [],
    group: s.group || '', rec: s.rec || 0, rank: foodRankMap.get(s.name) || 0,
    visited: false, rating: 0, reviews: [], createdAt: Date.now() + order, isPreset: true
  }))
  return Array.from(map.values())
}

function rowToMarker(r) {
  const m = {
    id: r.id, name: r.name, category: r.category, lat: r.lat, lng: r.lng,
    desc: r.descr || '', tags: r.tags || [], group: r.grp || '', rec: r.rec || 0, rank: r.rank || 0,
    visited: r.visited || false, rating: r.rating || 0, reviews: r.reviews || [],
    isPreset: r.is_preset || false, createdAt: r.created_at || 0
  }
  m.subtype = r.subtype || classifySubtype(m)
  return m
}
function markerToRow(m) {
  return {
    name: m.name, category: m.category, lat: m.lat, lng: m.lng,
    descr: m.desc || '', tags: m.tags || [], grp: m.group || '', rec: m.rec || 0, rank: m.rank || 0,
    visited: m.visited || false, rating: m.rating || 0, reviews: m.reviews || [],
    is_preset: m.isPreset || false, created_at: m.createdAt || Date.now(),
    subtype: m.subtype || classifySubtype(m)
  }
}

const state = reactive({
  markers: loadStorage('markers', []) || [],
  citywalks: loadStorage('citywalks', []) || [],
  preferences: loadStorage('preferences', { pace: 'normal', interest: 'balanced', budget: 'medium', startHour: 9 }),
  loading: false,
  online: false
})

async function loadMarkers() {
  const { data, error } = await supabase.from('markers').select('*').order('created_at', { ascending: true })
  if (error) { console.error('loadMarkers', error); return null }
  return data.map(rowToMarker)
}

async function seedPresetIfEmpty() {
  const { count, error } = await supabase.from('markers').select('*', { count: 'exact', head: true })
  if (error) { console.error('seed count', error); return }
  if (count && count > 0) return
  const presets = buildAllPreset()
  const rows = presets.map(markerToRow)
  for (let i = 0; i < rows.length; i += 150) {
    const { error: e } = await supabase.from('markers').insert(rows.slice(i, i + 150))
    if (e) console.error('seed insert', e)
  }
}

function subscribeRealtime() {
  supabase.channel('markers-changes')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'markers' }, ({ new: row }) => {
      const m = rowToMarker(row)
      if (!state.markers.some(x => x.id === m.id)) state.markers.push(m)
    })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'markers' }, ({ new: row }) => {
      const m = rowToMarker(row)
      const idx = state.markers.findIndex(x => x.id === m.id)
      if (idx >= 0) state.markers.splice(idx, 1, m)
      else state.markers.push(m)
    })
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'markers' }, ({ old: row }) => {
      const idx = state.markers.findIndex(x => x.id === row.id)
      if (idx >= 0) state.markers.splice(idx, 1)
    })
    .subscribe()
  supabase.channel('citywalks-changes')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'citywalks' }, ({ new: row }) => {
      if (!state.citywalks.some(x => x.id === row.id)) state.citywalks.push(row)
    })
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'citywalks' }, ({ old: row }) => {
      const idx = state.citywalks.findIndex(x => x.id === row.id)
      if (idx >= 0) state.citywalks.splice(idx, 1)
    })
    .subscribe()
}

async function loadCitywalks() {
  const { data, error } = await supabase.from('citywalks').select('*').order('created_at', { ascending: false })
  if (error) { console.error('loadCitywalks', error); return }
  state.citywalks.splice(0, state.citywalks.length, ...data)
  saveStorage('citywalks', data)
}

async function initRemote() {
  if (!supabaseEnabled) return
  state.loading = true
  try {
    await seedPresetIfEmpty()
    const remote = await loadMarkers()
    if (remote && remote.length) {
      state.markers.splice(0, state.markers.length, ...remote)
      saveStorage('markers', remote)
      state.online = true
    }
    await loadCitywalks()
  } catch (e) { console.error('initRemote', e) }
  state.loading = false
  if (state.online) subscribeRealtime()
}
initRemote()

watch(() => state.preferences, (v) => saveStorage('preferences', v), { deep: true })

export function useStore() {
  const scenicMarkers = computed(() => state.markers.filter(m => m.category === 'scenic'))
  const foodMarkers = computed(() => state.markers.filter(m => m.category === 'food'))
  const visitedMarkers = computed(() => state.markers.filter(m => m.visited))

  async function addMarker(data) {
    const row = markerToRow({ ...data, reviews: [], rating: 0, visited: false, isPreset: false, createdAt: Date.now() })
    if (state.online) {
      const { data: inserted, error } = await supabase.from('markers').insert(row).select().single()
      if (error) { console.error('addMarker', error); return null }
      const m = rowToMarker(inserted)
      if (!state.markers.some(x => x.id === m.id)) state.markers.push(m)
      return m
    }
    const m = { id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, ...data, reviews: [], rating: 0, visited: false, isPreset: false, createdAt: Date.now() }
    state.markers.push(m)
    return m
  }

  function updateMarker(id, data) {
    const m = state.markers.find(x => x.id === id)
    if (!m) return
    Object.assign(m, data)
    if (state.online) supabase.from('markers').update(markerToRow(m)).eq('id', id).then(({ error }) => { if (error) console.error('updateMarker', error) })
  }

  function deleteMarker(id) {
    const idx = state.markers.findIndex(x => x.id === id)
    if (idx >= 0) state.markers.splice(idx, 1)
    if (state.online) supabase.from('markers').delete().eq('id', id).then(({ error }) => { if (error) console.error('deleteMarker', error) })
  }

  function toggleVisited(id) {
    const m = state.markers.find(x => x.id === id)
    if (!m) return
    m.visited = !m.visited
    if (state.online) supabase.from('markers').update({ visited: m.visited }).eq('id', id).then(({ error }) => { if (error) console.error('toggleVisited', error) })
  }

  async function addReview(id, review) {
    const m = state.markers.find(x => x.id === id)
    if (!m) return
    m.reviews.unshift(review)
    const sum = m.reviews.reduce((s, r) => s + r.rating, 0)
    m.rating = Math.round((sum / m.reviews.length) * 10) / 10
    if (!m.visited) m.visited = true
    if (state.online) {
      const { data: row } = await supabase.from('markers').select('reviews').eq('id', id).single()
      const remoteReviews = row?.reviews || []
      if (!remoteReviews.some(r => r.id === review.id)) {
        remoteReviews.push(review)
        const sum2 = remoteReviews.reduce((s, r) => s + r.rating, 0)
        const rating2 = Math.round((sum2 / remoteReviews.length) * 10) / 10
        supabase.from('markers').update({ reviews: remoteReviews, rating: rating2, visited: true }).eq('id', id).then(({ error }) => { if (error) console.error('addReview', error) })
      }
    }
  }

  async function deleteReview(markerId, reviewId) {
    const m = state.markers.find(x => x.id === markerId)
    if (!m) return
    const idx = m.reviews.findIndex(r => r.id === reviewId)
    if (idx >= 0) m.reviews.splice(idx, 1)
    if (m.reviews.length > 0) {
      const sum = m.reviews.reduce((s, r) => s + r.rating, 0)
      m.rating = Math.round((sum / m.reviews.length) * 10) / 10
    } else { m.rating = 0 }
    if (state.online) {
      supabase.from('markers').update({ reviews: m.reviews, rating: m.rating }).eq('id', markerId).then(({ error }) => { if (error) console.error('deleteReview', error) })
    }
  }

  function setPreferences(pref) { Object.assign(state.preferences, pref) }
  function resetToPreset() { state.markers.splice(0, state.markers.length, ...buildAllPreset()) }

  async function addCitywalk(data) {
    const row = { name: data.name, color: data.color || '#7c2d12', points: data.points, created_at: Date.now() }
    try {
      if (state.online) {
        const { data: inserted, error } = await supabase.from('citywalks').insert(row).select().single()
        if (!error && inserted) {
          if (!state.citywalks.some(x => x.id === inserted.id)) state.citywalks.unshift(inserted)
          saveStorage('citywalks', state.citywalks)
          return inserted
        }
        console.warn('citywalk 远程保存失败，降级本地', error)
      }
    } catch (e) { console.warn('citywalk 异常，降级本地', e) }
    const cw = { id: `local_cw_${Date.now()}`, ...row }
    state.citywalks.unshift(cw)
    saveStorage('citywalks', state.citywalks)
    return cw
  }

  async function deleteCitywalk(id) {
    const idx = state.citywalks.findIndex(x => x.id === id)
    if (idx >= 0) state.citywalks.splice(idx, 1)
    saveStorage('citywalks', state.citywalks)
    if (state.online) {
      const { error } = await supabase.from('citywalks').delete().eq('id', id)
      if (error) console.error('deleteCitywalk', error)
    }
  }

  return {
    state, scenicMarkers, foodMarkers, visitedMarkers,
    addMarker, updateMarker, deleteMarker, toggleVisited, addReview, deleteReview,
    setPreferences, resetToPreset,
    addCitywalk, deleteCitywalk
  }
}
