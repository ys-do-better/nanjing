const PREFIX = 'nj_travel_'

export function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function saveStorage(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch (e) {
    console.warn('存储失败:', e)
  }
}

export function removeStorage(key) {
  localStorage.removeItem(PREFIX + key)
}