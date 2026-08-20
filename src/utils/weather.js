const WMO_CODE_MAP = {
  0: { text: '晴', icon: '☀️', bad: false },
  1: { text: '多云', icon: '🌤️', bad: false },
  2: { text: '阴', icon: '☁️', bad: false },
  3: { text: '阴天', icon: '☁️', bad: false },
  45: { text: '雾', icon: '🌫️', bad: false },
  48: { text: '雾凇', icon: '🌫️', bad: false },
  51: { text: '小雨', icon: '🌦️', bad: true },
  53: { text: '小雨', icon: '🌦️', bad: true },
  55: { text: '中雨', icon: '🌧️', bad: true },
  56: { text: '冻雨', icon: '🌧️', bad: true },
  57: { text: '冻雨', icon: '🌧️', bad: true },
  61: { text: '小雨', icon: '🌦️', bad: true },
  63: { text: '中雨', icon: '🌧️', bad: true },
  65: { text: '大雨', icon: '🌧️', bad: true },
  66: { text: '冻雨', icon: '🌧️', bad: true },
  67: { text: '冻雨', icon: '🌧️', bad: true },
  71: { text: '小雪', icon: '🌨️', bad: true },
  73: { text: '中雪', icon: '🌨️', bad: true },
  75: { text: '大雪', icon: '❄️', bad: true },
  77: { text: '雪粒', icon: '🌨️', bad: true },
  80: { text: '阵雨', icon: '🌦️', bad: true },
  81: { text: '阵雨', icon: '🌧️', bad: true },
  82: { text: '暴雨', icon: '⛈️', bad: true },
  85: { text: '阵雪', icon: '🌨️', bad: true },
  86: { text: '阵雪', icon: '❄️', bad: true },
  95: { text: '雷暴', icon: '⛈️', bad: true },
  96: { text: '雷暴冰雹', icon: '⛈️', bad: true },
  99: { text: '雷暴冰雹', icon: '⛈️', bad: true }
}

function decode(code) {
  return WMO_CODE_MAP[code] || { text: '未知', icon: '🌡️', bad: false }
}

const FALLBACK = {
  current: { text: '晴', icon: '☀️', temp: 22, humidity: 60, bad: false },
  today: { text: '晴', icon: '☀️', max: 26, min: 18, precip: 0, wind: 10, bad: false },
  forecast: []
}

export async function fetchWeather() {
  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=32.06&longitude=118.80' +
      '&current=weather_code,temperature_2m,relative_humidity_2m' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max' +
      '&timezone=Asia%2FShanghai&forecast_days=5'
    const res = await fetch(url)
    if (!res.ok) throw new Error('天气接口异常')
    const data = await res.json()

    const cur = data.current
    const day0 = data.daily
    const current = {
      ...decode(cur.weather_code),
      temp: Math.round(cur.temperature_2m),
      humidity: cur.relative_humidity_2m
    }
    const today = {
      ...decode(day0.weather_code[0]),
      max: Math.round(day0.temperature_2m_max[0]),
      min: Math.round(day0.temperature_2m_min[0]),
      precip: day0.precipitation_sum[0],
      wind: Math.round(day0.wind_speed_10m_max[0])
    }
    const forecast = day0.time.map((t, i) => ({
      date: t,
      ...decode(day0.weather_code[i]),
      max: Math.round(day0.temperature_2m_max[i]),
      min: Math.round(day0.temperature_2m_min[i])
    }))
    return { current, today, forecast }
  } catch (e) {
    console.warn('天气获取失败，使用默认数据:', e.message)
    return FALLBACK
  }
}

export function weatherAdvice(weather) {
  if (!weather) return ''
  const tips = []
  if (weather.today.bad) tips.push('今日有雨，建议携带雨具，优先选择室内景点（博物馆、总统府等）')
  if (weather.today.max >= 32) tips.push('气温较高，注意防暑补水，避开正午户外暴晒')
  if (weather.today.max <= 5) tips.push('气温较低，注意保暖')
  if (weather.today.wind >= 30) tips.push('风力较大，湖上游船可能停航')
  if (tips.length === 0) tips.push('天气宜人，适合户外游览')
  return tips.join('；')
}