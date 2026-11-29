import { useState } from 'react'
import { View, Text } from '@tarojs/components'
import { useDidShow } from '@tarojs/taro'
import {
  MoodRecord,
  formatDate,
  getWeather,
  loadRecords,
  shortDate,
  summarize,
  weekdayLabel
} from '../../utils/mood'
import './index.scss'

interface DayCell {
  date: string
  weekday: string
  weather: string
  score: number
  color: string
  hasRecord: boolean
}

function buildLast7(records: MoodRecord[]): DayCell[] {
  const cells: DayCell[] = []
  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const dateKey = formatDate(date)
    const record = records.find((item) => item.date === dateKey)
    const meta = record ? getWeather(record.weather) : null
    cells.push({
      date: dateKey,
      weekday: weekdayLabel(dateKey).replace('周', ''),
      weather: meta ? meta.name : '',
      score: meta ? meta.score : 0,
      color: meta ? meta.color : '#2b3350',
      hasRecord: Boolean(record)
    })
  }
  return cells
}

export default function Trend() {
  const [records, setRecords] = useState<MoodRecord[]>([])

  useDidShow(() => {
    setRecords(loadRecords())
  })

  const summary = summarize(records)
  const week = buildLast7(records)
  const weekCount = week.filter((cell) => cell.hasRecord).length
  const recent = records.slice(0, 21)

  return (
    <View className='page'>
      <View className='summary'>
        <View className='summary-item'>
          <Text className='summary-num'>{summary.count}</Text>
          <Text className='summary-label'>已装瓶</Text>
        </View>
        <View className='summary-divider' />
        <View className='summary-item'>
          <Text className='summary-num'>{summary.average || '—'}</Text>
          <Text className='summary-label'>平均心情</Text>
        </View>
        <View className='summary-divider' />
        <View className='summary-item'>
          <Text className='summary-num' style={{ color: summary.dominant ? summary.dominant.color : '#eef3ff' }}>
            {summary.dominant ? summary.dominant.name : '—'}
          </Text>
          <Text className='summary-label'>最常出现</Text>
        </View>
      </View>

      <View className='section-title'>最近 7 天 · 已记录 {weekCount}/7 天</View>
      <View className='chart'>
        {week.map((cell) => (
          <View className='chart-col' key={cell.date}>
            <View className='bar-track'>
              <View
                className={`bar ${cell.hasRecord ? '' : 'bar-empty'}`}
                style={{ height: `${cell.score * 30}rpx`, background: cell.color }}
              />
            </View>
            <Text className='bar-week'>{cell.weekday}</Text>
          </View>
        ))}
      </View>

      <View className='section-title'>天气记录</View>
      {recent.length === 0 && (
        <View className='empty'>
          <Text className='empty-text'>瓶子还是空的</Text>
          <Text className='empty-tip'>回到首页，记录今天的心情吧</Text>
        </View>
      )}

      <View className='record-list'>
        {recent.map((record) => {
          const meta = getWeather(record.weather)
          return (
            <View className='record' key={record.id}>
              <View className='record-dot' style={{ background: meta.color }} />
              <View className='record-main'>
                <View className='record-head'>
                  <Text className='record-date'>
                    {shortDate(record.date)} · {weekdayLabel(record.date)}
                  </Text>
                  <Text className='record-weather' style={{ color: meta.color }}>
                    {meta.name}
                  </Text>
                </View>
                {record.note ? <Text className='record-note'>{record.note}</Text> : null}
              </View>
            </View>
          )
        })}
      </View>
    </View>
  )
}
