import { PRESET_MARKERS, NANJING_CENTER } from './nanjing-data.js'

const INDOOR_KEYWORDS = ['博物', '总统府', '书店', '馆', '府']
const NIGHT_KEYWORDS = ['夜景', '秦淮', '夜', '灯']

function isIndoor(m) {
  return INDOOR_KEYWORDS.some(k => (m.name + m.desc).includes(k))
}
function isNightSpot(m) {
  return (m.tags || []).some(t => NIGHT_KEYWORDS.some(k => t.includes(k))) ||
    NIGHT_KEYWORDS.some(k => m.name.includes(k))
}

function distance(a, b) {
  const dx = (a.lng - b.lng) * 111000 * Math.cos((a.lat + b.lat) / 2 * Math.PI / 180)
  const dy = (a.lat - b.lat) * 111000
  return Math.sqrt(dx * dx + dy * dy)
}

function scoreMarker(m, ctx) {
  let score = 50
  if (m.visited) score += 25
  if (m.rating) score += (m.rating - 3) * 12
  if (m.reviewCount) score += Math.min(m.reviewCount * 3, 15)
  if (m.preset) score -= 8

  if (ctx.weather?.today?.bad) {
    if (isIndoor(m)) score += 30
    else score -= 15
  } else {
    if (m.category === 'scenic' && !isIndoor(m)) score += 6
  }

  if (ctx.pref.interest === 'scenic' && m.category === 'scenic') score += 14
  if (ctx.pref.interest === 'food' && m.category === 'food') score += 14
  if (ctx.pref.interest === 'balanced') score += 4

  if (ctx.pref.budget === 'low' && (m.tags || []).includes('免费')) score += 8
  if (ctx.pref.budget === 'high' && (m.tags || []).includes('老字号')) score += 5

  return score
}

function pickByCategory(markers, category, count, ctx, exclude = new Set()) {
  const pool = markers
    .filter(m => m.category === category && !exclude.has(m.id))
    .map(m => ({ m, score: scoreMarker(m, ctx) }))
    .sort((a, b) => b.score - a.score)
  return pool.slice(0, count).map(x => x.m)
}

function nearestNeighborRoute(spots) {
  if (spots.length <= 1) return spots
  const start = { lat: NANJING_CENTER[0], lng: NANJING_CENTER[1] }
  const remaining = [...spots]
  const route = []
  let cur = start
  while (remaining.length) {
    let idx = 0
    let best = Infinity
    for (let i = 0; i < remaining.length; i++) {
      const d = distance(cur, remaining[i])
      if (d < best) { best = d; idx = i }
    }
    cur = remaining[idx]
    route.push(remaining.splice(idx, 1)[0])
  }
  return route
}

function formatTime(min) {
  const h = Math.floor(min / 60)
  const m = min % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function generateGuide(allMarkers, weather, pref) {
  const ctx = { weather, pref }
  const userMarkers = allMarkers.map(m => ({ ...m, preset: false }))
  const presetPool = PRESET_MARKERS.map((m, i) => ({
    ...m,
    id: `preset_${i}`,
    preset: true,
    rating: 0,
    reviewCount: 0,
    visited: false
  }))

  const pool = [...userMarkers, ...presetPool]

  const countMap = {
    relaxed: { scenic: 3, food: 3 },
    normal: { scenic: 4, food: 3 },
    compact: { scenic: 5, food: 4 }
  }
  const counts = countMap[pref.pace] || countMap.normal

  const exclude = new Set()
  const scenicSpots = pickByCategory(pool, 'scenic', counts.scenic + 2, ctx, exclude)
  scenicSpots.forEach(s => exclude.add(s.id))
  const foodSpots = pickByCategory(pool, 'food', counts.food + 2, ctx, exclude)

  const nightSpot = scenicSpots.find(s => isNightSpot(s))
  const daySpots = scenicSpots.filter(s => !isNightSpot(s)).slice(0, counts.scenic - (nightSpot ? 1 : 0))

  const routeSpots = nearestNeighborRoute(daySpots)

  const startMin = (pref.startHour || 9) * 60
  const timeline = []
  let t = startMin

  const breakfast = foodSpots.find(f => (f.tags || []).some(tg => tg.includes('早餐') || tg.includes('小吃')))
  if (breakfast) {
    timeline.push({ time: formatTime(t), duration: 45, type: 'meal', icon: '🍳', title: `早餐 · ${breakfast.name}`, spot: breakfast, desc: '开启金陵一日' })
    t += 45
  }

  const lunch = foodSpots.find(f => (f.tags || []).some(tg => tg.includes('餐厅') || tg.includes('老字号')) && f !== breakfast) || foodSpots.find(f => f !== breakfast)
  const dinner = foodSpots.find(f => f !== breakfast && f !== lunch) || foodSpots[foodSpots.length - 1]

  const half = Math.ceil(routeSpots.length / 2)
  const morning = routeSpots.slice(0, half)
  const afternoon = routeSpots.slice(half)

  morning.forEach((s, i) => {
    const dur = pref.pace === 'relaxed' ? 120 : pref.pace === 'compact' ? 75 : 90
    timeline.push({ time: formatTime(t), duration: dur, type: 'scenic', icon: '🏛️', title: s.name, spot: s, desc: s.desc })
    t += dur + 20
  })

  t = Math.max(t, 12 * 60)
  if (lunch) {
    timeline.push({ time: formatTime(t), duration: 60, type: 'meal', icon: '🍜', title: `午餐 · ${lunch.name}`, spot: lunch, desc: lunch.desc })
    t += 60 + 20
  }

  afternoon.forEach((s) => {
    const dur = pref.pace === 'relaxed' ? 110 : pref.pace === 'compact' ? 70 : 85
    timeline.push({ time: formatTime(t), duration: dur, type: 'scenic', icon: '🏛️', title: s.name, spot: s, desc: s.desc })
    t += dur + 20
  })

  t = Math.max(t, 18 * 60)
  if (dinner) {
    timeline.push({ time: formatTime(t), duration: 60, type: 'meal', icon: '🍽️', title: `晚餐 · ${dinner.name}`, spot: dinner, desc: dinner.desc })
    t += 60 + 20
  }

  if (nightSpot) {
    t = Math.max(t, 20 * 60)
    timeline.push({ time: formatTime(t), duration: 90, type: 'scenic', icon: '🌃', title: `夜游 · ${nightSpot.name}`, spot: nightSpot, desc: '华灯初上，感受夜金陵' })
    t += 90
  }

  let totalDist = 0
  const allSpots = timeline.filter(x => x.spot).map(x => x.spot)
  for (let i = 1; i < allSpots.length; i++) {
    totalDist += distance(allSpots[i - 1], allSpots[i])
  }

  const highlights = []
  if (weather?.today?.bad) highlights.push('🌧️ 雨天已为您优先安排室内景点')
  if (userMarkers.filter(m => m.visited).length > 0) highlights.push('⭐ 已结合您标记并好评的去过之处')
  highlights.push(`🚶 预计步行/交通约 ${(totalDist / 1000).toFixed(1)} 公里`)
  highlights.push(`📍 共安排 ${timeline.filter(x => x.type === 'scenic').length} 处景点、${timeline.filter(x => x.type === 'meal').length} 餐`)

  return {
    timeline,
    weather,
    pref,
    highlights,
    endTime: formatTime(t),
    generatedAt: new Date().toLocaleString('zh-CN')
  }
}