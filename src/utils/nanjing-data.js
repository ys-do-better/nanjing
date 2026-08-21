export const NANJING_CENTER = [32.0603, 118.7969]
export const NANJING_BOUNDS = [
  [31.75, 118.45],
  [32.20, 119.10]
]

export const PRESET_MARKERS = [
  { name: '中山陵', category: 'scenic', lat: 32.0583, lng: 118.8460, desc: '孙中山先生陵寝，钟山风景名胜区核心', tags: ['历史', '陵园', '免费'] },
  { name: '明孝陵', category: 'scenic', lat: 32.0560, lng: 118.8390, desc: '明朝开国皇帝朱元璋陵墓，世界文化遗产', tags: ['历史', '世遗'] },
  { name: '夫子庙-秦淮河', category: 'scenic', lat: 32.0236, lng: 118.7890, desc: '秦淮风光带，夜景绝佳，体验桨声灯影', tags: ['夜景', '古街', '免费'] },
  { name: '总统府', category: 'scenic', lat: 32.0470, lng: 118.7780, desc: '中国近代史遗址博物馆，民国建筑群', tags: ['历史', '民国'] },
  { name: '玄武湖公园', category: 'scenic', lat: 32.0750, lng: 118.7940, desc: '江南最大的城内公园，五洲风光', tags: ['公园', '免费', '休闲'] },
  { name: '南京博物院', category: 'scenic', lat: 32.0500, lng: 118.8350, desc: '中国三大博物馆之一，一院六馆', tags: ['博物馆', '免费', '需预约'] },
  { name: '鸡鸣寺', category: 'scenic', lat: 32.0660, lng: 118.7950, desc: '南朝四百八十寺之首，赏樱胜地', tags: ['古寺', '赏樱'] },
  { name: '老门东', category: 'scenic', lat: 32.0200, lng: 118.7830, desc: '南京传统民居聚集地，非遗体验', tags: ['古街', '免费'] },
  { name: '雨花台', category: 'scenic', lat: 32.0200, lng: 118.7800, desc: '革命烈士陵园，雨花石产地', tags: ['历史', '免费'] },
  { name: '先锋书店(五台山)', category: 'scenic', lat: 32.0530, lng: 118.7730, desc: '中国最美书店，地下车库改造', tags: ['文艺', '免费'] },

  { name: '鸭血粉丝汤(回味)', category: 'food', lat: 32.0480, lng: 118.7800, desc: '南京招牌小吃，鸭血鸭肠鸭肝粉丝', tags: ['小吃', '招牌'] },
  { name: '盐水鸭(韩复兴)', category: 'food', lat: 32.0520, lng: 118.7780, desc: '金陵盐水鸭老字号，皮白肉嫩', tags: ['老字号', '招牌'] },
  { name: '小笼包(尹氏)', category: 'food', lat: 32.0460, lng: 118.7760, desc: '皮薄汁多，南京早餐名店', tags: ['小吃', '早餐'] },
  { name: '牛肉锅贴(李记)', category: 'food', lat: 32.0240, lng: 118.7880, desc: '夫子庙附近，金黄酥脆', tags: ['小吃', '锅贴'] },
  { name: '梅花糕', category: 'food', lat: 32.0210, lng: 118.7840, desc: '老门东特色，豆沙馅梅花形糕点', tags: ['甜品', '特色'] },
  { name: '南京大牌档(德基店)', category: 'food', lat: 32.0500, lng: 118.7780, desc: '金陵风味集大成，古法美点', tags: ['餐厅', '老字号'] },
  { name: '皮肚面(项记)', category: 'food', lat: 32.0600, lng: 118.7900, desc: '南京皮肚面，料足汤浓', tags: ['面食', '特色'] },
  { name: '糖芋苗', category: 'food', lat: 32.0220, lng: 118.7860, desc: '秦淮八绝之一，桂花糖芋苗', tags: ['甜品', '特色'] }
]

export const CATEGORY_CONFIG = {
  scenic: { label: '景点', icon: '🏛️', color: '#C9A227', tagClass: 'tag-scenic' },
  food: { label: '美食', icon: '🍜', color: '#5E8B5E', tagClass: 'tag-food' }
}

export const PREFERENCE_OPTIONS = {
  pace: [
    { value: 'relaxed', label: '悠闲慢游', desc: '少而精，多停留' },
    { value: 'normal', label: '适中', desc: '张弛有度' },
    { value: 'compact', label: '紧凑充实', desc: '多打卡' }
  ],
  interest: [
    { value: 'scenic', label: '偏爱景点' },
    { value: 'food', label: '偏爱美食' },
    { value: 'balanced', label: '景食均衡' }
  ],
  budget: [
    { value: 'low', label: '经济实惠' },
    { value: 'medium', label: '适中' },
    { value: 'high', label: '不计预算' }
  ],
  startHour: [
    { value: 8, label: '8:00 早起出发' },
    { value: 9, label: '9:00 正常出发' },
    { value: 10, label: '10:00 睡到自然醒' }
  ]
}