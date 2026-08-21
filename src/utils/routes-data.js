export const RECOMMEND_ROUTES = [
  {
    id: 'r1',
    index: '①',
    title: '中华门 · 大报恩寺 · 老门东',
    start: '中华门地铁站',
    duration: '半日—一日',
    note: '夜间城墙有灯光秀；南京大学生/市民白天城墙门票很优惠',
    color: '#7C5D3C',
    spots: [
      { name: '中华门地铁站', lat: 32.006748, lng: 118.774447, category: 'transit', tip: '下车起点' },
      { name: '大报恩寺遗址公园', lat: 32.009204, lng: 118.78301, category: 'scenic', tip: '琉璃塔遗址，重现千年地标' },
      { name: '秦淮河外环游船', lat: 32.01280, lng: 118.78182, category: 'scenic', tip: '水上观金陵，桨声灯影' },
      { name: '中华门城墙', lat: 32.0128, lng: 118.781821, category: 'scenic', tip: '现存最大瓮城，夜间灯光秀' },
      { name: '城墙博物馆', lat: 32.012551, lng: 118.783016, category: 'scenic', tip: '了解明城墙营建史' },
      { name: '先锋书店(老门东店)', lat: 32.011452, lng: 118.785259, category: 'scenic', tip: '文艺打卡' },
      { name: '老门东', lat: 32.011604, lng: 118.787645, category: 'scenic', tip: '金陵传统民居聚集地，美食非遗' }
    ]
  },
  {
    id: 'r2',
    index: '②',
    title: '大行宫 · 总统府 · 六朝博物馆',
    start: '大行宫地铁站',
    duration: '一日',
    note: '六朝博物馆体验感很好的宝藏博物馆；江宁织造博物馆对红楼梦感兴趣强推；毗卢寺秋天银杏很美',
    color: '#9C7D52',
    spots: [
      { name: '大行宫地铁站', lat: 32.041737, lng: 118.794787, category: 'transit', tip: '下车起点' },
      { name: '总统府', lat: 32.044228, lng: 118.797398, category: 'scenic', tip: '近代史遗址，民国建筑群' },
      { name: '1912街区', lat: 32.044777, lng: 118.795778, category: 'food', tip: '民国风情休闲街区' },
      { name: '六朝博物馆', lat: 32.04284, lng: 118.799124, category: 'scenic', tip: '宝藏博物馆，体验感很好' },
      { name: '江宁织造博物馆', lat: 32.042136, lng: 118.794071, category: 'scenic', tip: '红楼梦爱好者强推' },
      { name: '毗卢寺', lat: 32.042875, lng: 118.803341, category: 'scenic', tip: '求事业，秋天银杏叶很美' },
      { name: '科巷美食街', lat: 32.039046, lng: 118.79637, category: 'food', tip: '本地人美食街，性价比高' }
    ]
  },
  {
    id: 'r3',
    index: '③',
    title: '明故宫 · 南博 · 新街口',
    start: '明故宫地铁站',
    duration: '一日',
    note: '南京博物院需要预约，预计步行2万步',
    color: '#5E8B5E',
    spots: [
      { name: '明故宫地铁站', lat: 32.039218, lng: 118.819746, category: 'transit', tip: '下车起点' },
      { name: '南京博物院', lat: 32.040802, lng: 118.825064, category: 'scenic', tip: '需预约，一院六馆，预计2万步' },
      { name: '新街口', lat: 32.0415, lng: 118.788055, category: 'food', tip: '晚饭+逛街，中华第一商圈' }
    ]
  },
  {
    id: 'r4',
    index: '④',
    title: '鸡鸣寺 · 玄武湖 · 颐和路',
    start: '鸡鸣寺地铁站',
    duration: '半日',
    note: '鸡鸣寺1-2小时；春日赏樱胜地',
    color: '#C73E3A',
    spots: [
      { name: '鸡鸣寺地铁站', lat: 32.057266, lng: 118.798082, category: 'transit', tip: '下车起点' },
      { name: '鸡鸣寺', lat: 32.061061, lng: 118.795246, category: 'scenic', tip: '南朝四百八十寺之首，1-2小时' },
      { name: '明城墙(台城段)', lat: 32.061269, lng: 118.803085, category: 'scenic', tip: '登城望玄武湖' },
      { name: '玄武湖游船', lat: 32.065487, lng: 118.810685, category: 'scenic', tip: '五洲风光' },
      { name: '颐和路', lat: 32.063603, lng: 118.767072, category: 'scenic', tip: '民国公馆区，梧桐漫步' }
    ]
  },
  {
    id: 'r5',
    index: '⑤',
    title: '红山动物园 · 长江轮渡 · 浦口火车站',
    start: '红山动物园地铁站',
    duration: '一日',
    note: '红山森林动物园爬山比较累；浦口火车站是《背影》原型地点',
    color: '#3D6B3D',
    spots: [
      { name: '红山动物园地铁站', lat: 32.095774, lng: 118.802053, category: 'transit', tip: '下车起点' },
      { name: '红山森林动物园', lat: 32.091808, lng: 118.802932, category: 'scenic', tip: '中国最美动物园之一，爬山较累' },
      { name: '中山码头', lat: 32.087671, lng: 118.733456, category: 'transit', tip: '乘坐长江轮渡，2元过江' },
      { name: '浦口火车站', lat: 32.09675, lng: 118.72012, category: 'scenic', tip: '《背影》原型地点，民国风情' },
      { name: '南京长江大桥', lat: 32.116067, lng: 118.738835, category: 'scenic', tip: '步行上桥观长江' }
    ]
  },
  {
    id: 'r6',
    index: '⑥',
    title: '夫子庙 · 科举博物馆 · 白鹭洲灯会',
    start: '夫子庙地铁站',
    duration: '半日—夜游',
    note: '不推荐进夫子庙有点小贵；科举博物馆地下4-5层；白鹭洲灯会12-5月',
    color: '#6D5F9C',
    spots: [
      { name: '夫子庙地铁站', lat: 32.023567, lng: 118.791072, category: 'transit', tip: '下车起点' },
      { name: '夫子庙商业街', lat: 32.020414, lng: 118.789464, category: 'scenic', tip: '逛即可，不推荐进夫子庙，有点小贵' },
      { name: '科举博物馆(江南贡院)', lat: 32.020795, lng: 118.790669, category: 'scenic', tip: '地下4-5层，沉浸式体验' },
      { name: '瞻园', lat: 32.021034, lng: 118.785163, category: 'scenic', tip: '金陵名园，类似苏州园林' },
      { name: '愚园(胡家花园)', lat: 32.015967, lng: 118.773568, category: 'scenic', tip: '小众园林' },
      { name: '南京万象天地', lat: 32.021543, lng: 118.779988, category: 'food', tip: '河西新商业地标' },
      { name: '白鹭洲公园', lat: 32.017888, lng: 118.79513, category: 'scenic', tip: '灯会(12-5月)，秦淮夜景' }
    ]
  },
  {
    id: 'r7',
    index: '⑦',
    title: '莫愁湖 · 南湖东路 · 鱼嘴湿地日落',
    start: '莫愁湖地铁站',
    duration: '半日—日落',
    note: '南湖东路citywalk上世纪八十年代老街；鱼嘴湿地公园看日落',
    color: '#5C8B9C',
    spots: [
      { name: '莫愁湖地铁站', lat: 32.037428, lng: 118.759568, category: 'transit', tip: '下车起点' },
      { name: '莫愁湖公园', lat: 32.03383, lng: 118.759541, category: 'scenic', tip: '胜棋楼、郁金堂' },
      { name: '南湖东路', lat: 32.027664, lng: 118.75698, category: 'food', tip: 'citywalk，八十年代老街+美食' },
      { name: '河西CBD有轨列车', lat: 32.00502, lng: 118.72868, category: 'transit', tip: '体验河西有轨电车' },
      { name: '鱼嘴湿地公园', lat: 31.974255, lng: 118.666004, category: 'scenic', tip: '长江日落绝佳地' }
    ]
  },
  {
    id: 'r8',
    index: '⑧',
    title: '绿博园 · 遇难同胞纪念馆',
    start: '绿博园地铁站',
    duration: '半日',
    note: '绿博园荷兰园很美，春天有成片郁金香；纪念馆需预约保持肃穆',
    color: '#4A5568',
    spots: [
      { name: '绿博园地铁站', lat: 32.024161, lng: 118.716735, category: 'transit', tip: '下车起点' },
      { name: '绿博园', lat: 32.019739, lng: 118.709711, category: 'scenic', tip: '荷兰园很美，春天成片郁金香' },
      { name: '侵华日军南京大屠杀遇难同胞纪念馆', lat: 32.035217, lng: 118.742372, category: 'scenic', tip: '需预约，保持肃穆' }
    ]
  },
  {
    id: 'r9',
    index: '⑨',
    title: '牛首山 · 金陵小城',
    start: '牛首山(公交/自驾)',
    duration: '半日—夜游',
    note: '金陵小城夜景很美',
    color: '#8B4B8A',
    spots: [
      { name: '牛首山', lat: 31.903309, lng: 118.74415, category: 'scenic', tip: '佛顶宫，文化旅游区' },
      { name: '金陵小城', lat: 31.899529, lng: 118.721906, category: 'scenic', tip: '夜景很美，六朝风韵' }
    ]
  },
  {
    id: 'rother',
    index: '★',
    title: '其他推荐景点',
    start: '钟山风景区等',
    duration: '按需',
    note: '钟山风景区建议租电动车；石臼湖有"天空之镜"、宫崎骏海上列车',
    color: '#C9A227',
    spots: [
      { name: '明孝陵', lat: 32.051926, lng: 118.840463, category: 'scenic', tip: '明太祖陵寝，世界遗产' },
      { name: '中山陵', lat: 32.054508, lng: 118.854097, category: 'scenic', tip: '孙中山陵寝，免费' },
      { name: '美龄宫', lat: 32.045458, lng: 118.846557, category: 'scenic', tip: '宋美龄旧居，空中俯瞰似项链' },
      { name: '音乐台', lat: 32.055096, lng: 118.855382, category: 'scenic', tip: '中山陵旁，白鸽飞舞' },
      { name: '梧桐大道', lat: 32.04605, lng: 118.841586, category: 'scenic', tip: '陵园路梧桐隧道，拍照圣地' },
      { name: '中山植物园', lat: 32.0554, lng: 118.831762, category: 'scenic', tip: '最好租一个电动车' },
      { name: '紫金山日出', lat: 32.070427, lng: 118.853276, category: 'scenic', tip: '头陀岭看日出' },
      { name: '银杏湖乐园', lat: 31.803904, lng: 118.714608, category: 'scenic', tip: '主题乐园' },
      { name: '石臼湖', lat: 31.46746, lng: 118.882541, category: 'scenic', tip: '天空之镜、宫崎骏海上列车' }
    ]
  }
]

export const ROUTE_CATEGORY_ICON = {
  scenic: '🏛️',
  food: '🍜',
  transit: '🚇'
}