import { useState } from 'react'
import { View, Text, Textarea, Button } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import Bottle from '../../components/Bottle'
import {
  MoodRecord,
  WeatherKey,
  WEATHERS,
  formatDate,
  getWeather,
  loadRecords,
  pickQuote,
  saveRecords,
  shortDate,
  upsertRecord,
  weekdayLabel
} from '../../utils/mood'
import './index.scss'

export default function Index() {
  const today = formatDate()
  const [weather, setWeather] = useState<WeatherKey>('partly')
  const [note, setNote] = useState('')
  const [records, setRecords] = useState<MoodRecord[]>([])
  const [saved, setSaved] = useState(false)

  useDidShow(() => {
    const list = loadRecords()
    setRecords(list)
    const todayRecord = list.find((item) => item.date === today)
    if (todayRecord) {
      setWeather(todayRecord.weather)
      setNote(todayRecord.note)
      setSaved(true)
    }
  })

  const meta = getWeather(weather)
  const quote = pickQuote(weather, today)

  const handleSave = () => {
    const record: MoodRecord = {
      id: `${today}-${Date.now()}`,
      date: today,
      weather,
      note: note.trim(),
      createdAt: Date.now()
    }
    const next = upsertRecord(records, record)
    setRecords(next)
    saveRecords(next)
    setSaved(true)
    Taro.showToast({ title: '已装进天气瓶', icon: 'none' })
  }

  const goTrend = () => {
    Taro.navigateTo({ url: '/pages/trend/index' })
  }

  return (
    <View className='page'>
      <View className='header'>
        <View className='header-top'>
          <View className='header-date'>
            <Text className='header-day'>{shortDate(today)}</Text>
            <Text className='header-week'>{weekdayLabel(today)}</Text>
          </View>
          {saved && <View className='saved-badge'>今天已记录</View>}
        </View>
        <Text className='header-title'>今天的心情，是什么天气？</Text>
      </View>

      <Bottle weather={weather} />

      <View className='mood-caption'>
        <Text className='mood-name' style={{ color: meta.color }}>
          {meta.name}
        </Text>
        <Text className='mood-desc'>{meta.mood}</Text>
      </View>

      <View className='selector'>
        {WEATHERS.map((item) => (
          <View
            key={item.key}
            className={`chip ${weather === item.key ? 'chip-on' : ''}`}
            hoverClass='chip-hover'
            onClick={() => setWeather(item.key)}
          >
            <View className='chip-dot' style={{ background: item.color }} />
            <Text className='chip-name'>{item.name}</Text>
          </View>
        ))}
      </View>

      <View className='note-box'>
        <Textarea
          className='note-input'
          value={note}
          placeholder='想对今天的自己说点什么？（选填）'
          placeholderClass='note-placeholder'
          maxlength={120}
          onInput={(event) => setNote(event.detail.value)}
        />
        <Text className='note-count'>{note.length}/120</Text>
      </View>

      <Button className='save-btn' onClick={handleSave}>
        {saved ? '重新装瓶' : '装进天气瓶'}
      </Button>

      <View className='quote-card'>
        <Text className='quote-mark'>“</Text>
        <Text className='quote-text'>{quote}</Text>
      </View>

      <View className='footer' onClick={goTrend}>
        <Text className='footer-text'>回顾我的天气瓶</Text>
        <Text className='footer-arrow'>›</Text>
      </View>
    </View>
  )
}
