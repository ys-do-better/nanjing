<template>
  <div class="map-container">
    <div ref="mapEl" class="map-el"></div>
    <div v-if="addMode" class="add-hint">
      <span>👆 点击地图选择位置</span>
      <button class="btn btn-ghost btn-sm" @click="$emit('cancel-add')">取消</button>
    </div>
    <div v-if="drawMode" class="draw-hint">
      <span>✏️ 点击地图添加路线点 ({{ drawPoints.length }})</span>
      <button class="btn btn-ghost btn-sm" @click="$emit('cancel-draw')">退出绘制</button>
    </div>
    <div v-if="showLocate" class="locate-btn" @click="locateMe">📍 定位</div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import L from 'leaflet'
import { NANJING_CENTER, NANJING_BOUNDS, CATEGORY_CONFIG } from '../utils/nanjing-data.js'
import { ROUTE_CATEGORY_ICON } from '../utils/routes-data.js'

export default {
  props: {
    markers: { type: Array, default: () => [] },
    activeId: { type: String, default: null },
    addMode: { type: Boolean, default: false },
    drawMode: { type: Boolean, default: false },
    drawPoints: { type: Array, default: () => [] },
    citywalks: { type: Array, default: () => [] },
    route: { type: Array, default: null },
    routeView: { type: Object, default: null }
  },
  emits: ['marker-click', 'map-click', 'add-marker', 'cancel-add', 'draw-point', 'cancel-draw'],
  setup(props, { emit, expose }) {
    const mapEl = ref(null)
    const showLocate = ref(true)
    let map = null
    const markerLayer = L.layerGroup()
    const routeLayer = L.layerGroup()
    const routeViewLayer = L.layerGroup()
    const drawLayer = L.layerGroup()
    const citywalkLayer = L.layerGroup()

    function makeIcon(marker, active) {
      const cfg = CATEGORY_CONFIG[marker.category]
      const color = cfg.color
      const size = active ? 44 : 36
      const ring = marker.visited ? `<circle cx="0" cy="0" r="13" fill="none" stroke="#fff" stroke-width="2.5"/>` : ''
      const star = marker.rating >= 4 && marker.reviews?.length ? `<text x="11" y="-9" font-size="11" fill="#fbbf24">★</text>` : ''
      const html = `
        <div class="nj-marker" style="--mc:${color};${active ? 'transform:scale(1.15);' : ''}">
          <svg width="${size}" height="${size}" viewBox="-18 -18 36 36">
            <path d="M0,-15 C-8,-15 -13,-9 -13,-2 C-13,6 0,15 0,15 C0,15 13,6 13,-2 C13,-9 8,-15 0,-15 Z" fill="${color}" stroke="#fff" stroke-width="2"/>
            ${ring}
            <text x="0" y="5" font-size="14" text-anchor="middle">${cfg.icon}</text>
            ${star}
          </svg>
        </div>`
      return L.divIcon({ html, className: 'nj-marker-wrap', iconSize: [size, size], iconAnchor: [size / 2, size] })
    }

    function renderMarkers() {
      markerLayer.clearLayers()
      props.markers.forEach(m => {
        const mk = L.marker([m.lat, m.lng], { icon: makeIcon(m, m.id === props.activeId) })
        mk.on('click', () => emit('marker-click', m))
        mk.addTo(markerLayer)
      })
    }

    function renderRoute() {
      routeLayer.clearLayers()
      if (!props.route || props.route.length < 2) return
      const latlngs = props.route.map(p => [p.lat, p.lng])
      L.polyline(latlngs, { color: '#7c2d12', weight: 4, opacity: 0.75, dashArray: '8 8' }).addTo(routeLayer)
      props.route.forEach((p, i) => {
        L.circleMarker([p.lat, p.lng], {
          radius: 8, color: '#fff', weight: 2.5, fillColor: '#d97706', fillOpacity: 1
        }).bindTooltip(`${i + 1}. ${p.name}`, { direction: 'top' }).addTo(routeLayer)
      })
    }

    function renderRouteView() {
      routeViewLayer.clearLayers()
      const rv = props.routeView
      if (!rv || !rv.spots?.length) return
      const color = rv.color || '#7c2d12'
      const latlngs = rv.spots.map(s => [s.lat, s.lng])
      if (!rv.noLine && latlngs.length >= 2) {
        L.polyline(latlngs, { color, weight: 4, opacity: 0.85, dashArray: '6 8' }).addTo(routeViewLayer)
      }
      rv.spots.forEach((s, i) => {
        const icon = ROUTE_CATEGORY_ICON[s.category] || '📍'
        const size = 34
        const html = `<div class="nj-rspot" style="--rc:${color}"><div class="nj-rspot-num">${i + 1}</div><div class="nj-rspot-ico">${icon}</div></div>`
        const mk = L.marker([s.lat, s.lng], {
          icon: L.divIcon({ html, className: 'nj-rspot-wrap', iconSize: [size, size], iconAnchor: [size / 2, size / 2] })
        })
        const tip = s.tip ? `<div class="nj-rspot-tip">${s.tip}</div>` : ''
        mk.bindPopup(`<div class="nj-rpopup"><strong>${i + 1}. ${s.name}</strong>${tip}</div>`, { closeButton: false, className: 'nj-rpopup-wrap' })
        mk.addTo(routeViewLayer)
      })
      if (map && latlngs.length) {
        map.fitBounds(L.latLngBounds(latlngs), { padding: [70, 70], maxZoom: 15 })
      }
    }

    function clearRouteView() {
      routeViewLayer.clearLayers()
    }

    function renderDraw() {
      drawLayer.clearLayers()
      const pts = props.drawPoints
      if (!pts || pts.length === 0) return
      const latlngs = pts.map(p => [p.lat, p.lng])
      if (latlngs.length >= 2) {
        L.polyline(latlngs, { color: '#0d9488', weight: 4, opacity: 0.8, dashArray: '6 6' }).addTo(drawLayer)
      }
      pts.forEach((p, i) => {
        const isLast = i === pts.length - 1
        L.circleMarker([p.lat, p.lng], {
          radius: isLast ? 7 : 5, color: '#fff', weight: 2,
          fillColor: isLast ? '#0d9488' : '#7c2d12', fillOpacity: 1
        }).bindTooltip(`${i + 1}`, { direction: 'top', permanent: false }).addTo(drawLayer)
      })
    }

    function renderCitywalks() {
      citywalkLayer.clearLayers()
      if (!props.citywalks || props.citywalks.length === 0) return
      props.citywalks.forEach(cw => {
        if (!cw.points || cw.points.length < 2) return
        const latlngs = cw.points.map(p => [p.lat, p.lng])
        const color = cw.color || '#7c2d12'
        L.polyline(latlngs, { color, weight: 3, opacity: 0.7 }).addTo(citywalkLayer)
        const start = latlngs[0], end = latlngs[latlngs.length - 1]
        L.circleMarker(start, { radius: 6, color: '#fff', weight: 2, fillColor: color, fillOpacity: 1 })
          .bindTooltip(`起: ${cw.name}`, { direction: 'top' }).addTo(citywalkLayer)
        L.circleMarker(end, { radius: 6, color: '#fff', weight: 2, fillColor: color, fillOpacity: 1 })
          .bindTooltip(`终: ${cw.name}`, { direction: 'top' }).addTo(citywalkLayer)
      })
    }

    function flyTo(lat, lng, zoom = 15) {
      if (map) map.flyTo([lat, lng], zoom, { duration: 0.8 })
    }

    function invalidate() {
      if (map) setTimeout(() => map.invalidateSize(), 200)
    }

    function locateMe() {
      if (!navigator.geolocation) return
      navigator.geolocation.getCurrentPosition(
        (pos) => flyTo(pos.coords.latitude, pos.coords.longitude, 15),
        () => flyTo(NANJING_CENTER[0], NANJING_CENTER[1], 13)
      )
    }

    onMounted(() => {
      map = L.map(mapEl.value, {
        center: NANJING_CENTER,
        zoom: 12,
        minZoom: 10,
        maxZoom: 18,
        zoomControl: false,
        attributionControl: false,
        maxBounds: NANJING_BOUNDS,
        maxBoundsViscosity: 0.7
      })

      L.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}', {
        subdomains: ['1', '2', '3', '4'], maxZoom: 18
      }).addTo(map)

      L.control.zoom({ position: 'bottomright' }).addTo(map)
      L.control.attribution({ prefix: '高德地图 · Leaflet', position: 'bottomleft' }).addTo(map)

      markerLayer.addTo(map)
      routeLayer.addTo(map)
      routeViewLayer.addTo(map)
      citywalkLayer.addTo(map)
      drawLayer.addTo(map)
      renderMarkers()
      renderCitywalks()

      map.on('click', (e) => {
        if (props.addMode) emit('add-marker', { lat: e.latlng.lat, lng: e.latlng.lng })
        else if (props.drawMode) emit('draw-point', { lat: e.latlng.lat, lng: e.latlng.lng })
        else emit('map-click', { lat: e.latlng.lat, lng: e.latlng.lng })
      })
    })

    onUnmounted(() => { if (map) { map.remove(); map = null } })

    watch(() => props.markers, renderMarkers, { deep: true })
    watch(() => props.activeId, renderMarkers)
    watch(() => props.route, renderRoute, { deep: true })
    watch(() => props.routeView, renderRouteView, { deep: true })
    watch(() => props.addMode, (v) => { if (mapEl.value) mapEl.value.style.cursor = v ? 'crosshair' : '' })
    watch(() => props.drawMode, (v) => { if (mapEl.value) mapEl.value.style.cursor = v ? 'crosshair' : '' })
    watch(() => props.drawPoints, renderDraw, { deep: true })
    watch(() => props.citywalks, renderCitywalks, { deep: true })

    expose({ flyTo, invalidate, clearRouteView })
    return { mapEl, showLocate, locateMe }
  }
}
</script>

<style scoped>
.map-container { position: relative; width: 100%; height: 100%; }
.map-el { width: 100%; height: 100%; background: #e8e4dd; }
.add-hint {
  position: absolute; top: 12px; left: 50%; transform: translateX(-50%);
  background: var(--color-primary); color: #fff; padding: 8px 14px;
  border-radius: 20px; font-size: 13px; display: flex; align-items: center; gap: 10px;
  box-shadow: var(--shadow-md); z-index: 500; white-space: nowrap;
}
.draw-hint {
  position: absolute; top: 12px; left: 50%; transform: translateX(-50%);
  background: var(--color-accent); color: #fff; padding: 8px 14px;
  border-radius: 20px; font-size: 13px; display: flex; align-items: center; gap: 10px;
  box-shadow: var(--shadow-md); z-index: 500; white-space: nowrap;
}
.btn-sm { padding: 4px 10px; font-size: 12px; background: rgba(255,255,255,0.2); color: #fff; border: 1px solid rgba(255,255,255,0.3); }
.locate-btn {
  position: absolute; bottom: 90px; right: 12px; background: #fff; color: var(--color-primary);
  padding: 8px 14px; border-radius: 20px; font-size: 13px; box-shadow: var(--shadow-md);
  z-index: 500; cursor: pointer; transition: transform 0.15s;
}
.locate-btn:hover { transform: scale(1.05); }
</style>

<style>
.nj-marker-wrap { background: transparent !important; border: none !important; }
.nj-marker { display: flex; align-items: center; justify-content: center; transition: transform 0.2s; }
.nj-marker:hover { transform: scale(1.2); }
.leaflet-tooltip { background: var(--color-ink); color: #fff; border: none; border-radius: 6px; font-size: 12px; }
.leaflet-tooltip-top:before { border-top-color: var(--color-ink); }
.nj-rspot-wrap { background: transparent !important; border: none !important; }
.nj-rspot { position: relative; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; }
.nj-rspot-ico { width: 30px; height: 30px; border-radius: 50%; background: var(--rc); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 15px; border: 2.5px solid #fff; box-shadow: 0 2px 6px rgba(0,0,0,0.3); }
.nj-rspot-num { position: absolute; top: -6px; right: -6px; background: #fff; color: var(--rc); font-size: 11px; font-weight: 700; width: 17px; height: 17px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 1.5px solid var(--rc); z-index: 2; }
.nj-rpopup strong { display: block; font-size: 14px; color: var(--color-ink); margin-bottom: 4px; }
.nj-rspot-tip { font-size: 12px; color: var(--color-text-light); line-height: 1.5; }
.leaflet-popup-content-wrapper.nj-rpopup-wrap { border-radius: 10px; }
</style>