export function classifyScenic(m) {
  const t = (m.name || '') + (m.desc || '') + (m.tags || []).join('')
  if (/地铁|轮渡|有轨电车|码头/.test(t) && !/游船|公园/.test(t)) return '交通地标'
  if (/陵|墓|孝陵|中山陵|明孝陵/.test(t)) return '历史人文'
  if (/博物|科举|织造|遗址|纪念馆|城墙|府|贡院|故居|公馆|民国|门东|瓮城|火车站|大桥|鸡鸣寺|寺|塔|瞻园|愚园|毗卢|朝|老门/.test(t)) return '历史人文'
  if (/湖|山|公园|湿地|江|洲|河|绿博|风景|植物园|牛首|紫金|石臼|银杏|鱼嘴|莫愁/.test(t)) return '自然风光'
  if (/书店|美术馆|科技馆|展览|六朝/.test(t)) return '审美场馆'
  if (/乐园|游乐|动物园|游船|夜市|街区|商圈|万象|德基|1912|新街口|广场/.test(t)) return '休闲娱乐'
  if (/街|路|大道|巷|村/.test(t)) return '商业街区'
  return '其他景点'
}

export function classifyFood(m) {
  const t = (m.name || '') + (m.desc || '') + (m.group || '')
  if (/奶茶|茶事|茶铺|手作|咖啡|面包|泡芙|吐司|多克多/.test(t)) return '奶茶饮品'
  if (/烧烤/.test(t)) return '烧烤'
  if (/火锅/.test(t)) return '火锅'
  if (/甜品|糕团|元宵|汤圆|糖粥|蜜汁藕|冰糖|糕|泡芙|吐司|蜜汁/.test(t)) return '甜品糕团'
  if (/面|皮肚/.test(t)) return '面食'
  if (/锅贴/.test(t)) return '锅贴'
  if (/鸭血|粉丝/.test(t)) return '鸭血粉丝'
  if (/汤包|小笼/.test(t)) return '汤包小笼'
  if (/馄饨/.test(t)) return '馄饨'
  if (/鸭子|烤鸭|盐水|板鸭|鸭/.test(t)) return '烤鸭盐水鸭'
  if (/夜市|夜宵|大排档|麻辣|龙虾/.test(t)) return '夜宵'
  if (/酒家|土菜|菜馆|餐厅|食府|饭|菜|酒楼|小馆|全羊|酸菜鱼|熏鱼|煎饼|里脊|青团|包子|火烧|鸡蛋/.test(t)) return '家常小吃'
  return '其他美食'
}

export function classifySubtype(m) {
  if (m.category === 'food') return classifyFood(m)
  return classifyScenic(m)
}

export const SCENIC_SUBTYPES = ['历史人文', '自然风光', '审美场馆', '休闲娱乐', '商业街区', '交通地标', '其他景点']
export const FOOD_SUBTYPES = ['烤鸭盐水鸭', '面食', '锅贴', '鸭血粉丝', '汤包小笼', '甜品糕团', '馄饨', '奶茶饮品', '烧烤', '火锅', '夜宵', '家常小吃', '其他美食']

export function distanceM(a, b) {
  const dx = (a.lng - b.lng) * 111000 * Math.cos((a.lat + b.lat) / 2 * Math.PI / 180)
  const dy = (a.lat - b.lat) * 111000
  return Math.sqrt(dx * dx + dy * dy)
}