import Taro from '@tarojs/taro'

export type WeatherKey = 'sunny' | 'partly' | 'cloudy' | 'snowy' | 'rainy' | 'stormy'

export interface WeatherMeta {
  key: WeatherKey
  name: string
  mood: string
  /** 天气主色，用于胶囊、文字点缀 */
  color: string
  /** 瓶内液体主色 */
  liquid: string
  /** 情绪强度，1-5 分，用于趋势图 */
  score: number
}

export interface MoodRecord {
  id: string
  /** YYYY-MM-DD */
  date: string
  weather: WeatherKey
  note: string
  createdAt: number
}

export const WEATHERS: WeatherMeta[] = [
  { key: 'sunny', name: '晴朗', mood: '心情被阳光晒得暖暖的', color: '#FFD36B', liquid: '#FFC24D', score: 5 },
  { key: 'partly', name: '多云', mood: '平静又松弛的一天', color: '#9FD8F5', liquid: '#7FC7EF', score: 4 },
  { key: 'cloudy', name: '阴天', mood: '有点提不起劲', color: '#AEBACB', liquid: '#8E9BAB', score: 3 },
  { key: 'snowy', name: '落雪', mood: '安静，也有一点点孤单', color: '#CFE7F6', liquid: '#B9DCEF', score: 3 },
  { key: 'rainy', name: '小雨', mood: '心里湿漉漉的', color: '#6FA8DC', liquid: '#5B93CC', score: 2 },
  { key: 'stormy', name: '雷雨', mood: '情绪正在打雷', color: '#8A7BE0', liquid: '#7A68D6', score: 1 }
]

const QUOTES: Record<WeatherKey, string[]> = {
  sunny: [
    '把今天的光收进瓶子里，阴天时再拿出来看看。',
    '你值得这样一个明亮的日子，也值得被自己好好记住。',
    '快乐不用解释，装进瓶里就好。'
  ],
  partly: [
    '平静是很容易被忽略的好天气，今天你接住了它。',
    '不必总是晴朗，多云也有云的自由。',
    '慢一点也没关系，云本来就走得很慢。'
  ],
  cloudy: [
    '阴天不是坏天气，只是天空在休息。',
    '提不起劲的时候，就先抱抱自己。',
    '把情绪放进来，瓶子会替你保管。'
  ],
  snowy: [
    '安静的日子也有重量，你把它记下来了。',
    '落雪无声，但你今天的感受很重要。',
    '孤单不是缺点，是你心里还有柔软的地方。'
  ],
  rainy: [
    '下雨天不必假装坚强，湿漉漉也没关系。',
    '情绪像雨，会来，也会停。',
    '今天的雨，是明天土壤里的水。'
  ],
  stormy: [
    '雷声很大，但你没有走开，这已经很勇敢。',
    '允许自己生气，情绪需要一个出口。',
    '暴雨过后，瓶子里的水会更清澈。'
  ]
}

export const STORAGE_KEY = 'mood_bottle_records'

export function formatDate(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function weekdayLabel(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00`)
  const names = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return names[date.getDay()] || ''
}

export function shortDate(dateStr: string): string {
  const [, m, d] = dateStr.split('-')
  return `${Number(m)}月${Number(d)}日`
}

export function getWeather(key: WeatherKey): WeatherMeta {
  return WEATHERS.find((item) => item.key === key) || WEATHERS[0]
}

export function loadRecords(): MoodRecord[] {
  try {
    const raw = Taro.getStorageSync(STORAGE_KEY)
    if (!raw) {
      return []
    }
    const list = typeof raw === 'string' ? JSON.parse(raw) : raw
    return Array.isArray(list) ? (list as MoodRecord[]) : []
  } catch (error) {
    console.error('读取心情记录失败', error)
    return []
  }
}

export function saveRecords(list: MoodRecord[]): void {
  try {
    Taro.setStorageSync(STORAGE_KEY, list)
  } catch (error) {
    console.error('保存心情记录失败', error)
  }
}

export function upsertRecord(list: MoodRecord[], record: MoodRecord): MoodRecord[] {
  const rest = list.filter((item) => item.date !== record.date)
  return [record, ...rest].sort((a, b) => (a.date < b.date ? 1 : -1))
}

function hashString(text: string): number {
  let hash = 0
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) % 100000
  }
  return hash
}

export function pickQuote(weather: WeatherKey, seed: string = formatDate()): string {
  const pool = QUOTES[weather] || QUOTES.partly
  return pool[hashString(`${weather}-${seed}`) % pool.length]
}

export interface TrendSummary {
  average: number
  dominant: WeatherMeta | null
  count: number
}

export function summarize(list: MoodRecord[]): TrendSummary {
  if (list.length === 0) {
    return { average: 0, dominant: null, count: 0 }
  }
  const total = list.reduce((sum, item) => sum + getWeather(item.weather).score, 0)
  const counter: Record<string, number> = {}
  list.forEach((item) => {
    counter[item.weather] = (counter[item.weather] || 0) + 1
  })
  const dominantKey = Object.keys(counter).sort((a, b) => counter[b] - counter[a])[0] as WeatherKey
  return {
    average: Number((total / list.length).toFixed(1)),
    dominant: getWeather(dominantKey),
    count: list.length
  }
}
