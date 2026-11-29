import { View } from '@tarojs/components'
import { WeatherKey, getWeather } from '../../utils/mood'
import './index.scss'

interface BottleProps {
  weather: WeatherKey
}

function WeatherIcon({ weather }: { weather: WeatherKey }) {
  if (weather === 'sunny') {
    return (
      <View className='wi wi-sunny'>
        <View className='sun-halo' />
        <View className='sun-core' />
      </View>
    )
  }

  if (weather === 'snowy') {
    return (
      <View className='wi wi-snowy'>
        <View className='flake f1' />
        <View className='flake f2' />
        <View className='flake f3' />
        <View className='flake f4' />
      </View>
    )
  }

  return (
    <View className={`wi wi-${weather}`}>
      {weather === 'partly' && <View className='peek-sun' />}
      <View className='cloud'>
        <View className='cloud-p p1' />
        <View className='cloud-p p2' />
        <View className='cloud-p p3' />
        <View className='cloud-base' />
      </View>
      {weather === 'rainy' && (
        <View className='drops'>
          <View className='drop d1' />
          <View className='drop d2' />
          <View className='drop d3' />
        </View>
      )}
      {weather === 'stormy' && <View className='bolt' />}
    </View>
  )
}

export default function Bottle({ weather }: BottleProps) {
  const meta = getWeather(weather)
  const level = 42 + meta.score * 8

  return (
    <View className='bottle-scene'>
      <View
        className='bottle-glow'
        style={{ background: `radial-gradient(circle, ${meta.liquid} 0%, rgba(0,0,0,0) 70%)` }}
      />
      <View className='bottle'>
        <View className='bottle-cork' />
        <View className='bottle-neck' />
        <View className='bottle-body'>
          <View className={`bottle-liquid liquid-${weather}`} style={{ height: `${level}%` }}>
            <View className='liquid-top' />
          </View>
          <View className='bubbles'>
            <View className='bubble b1' />
            <View className='bubble b2' />
            <View className='bubble b3' />
            <View className='bubble b4' />
          </View>
          <WeatherIcon weather={weather} />
          <View className='bottle-shine' />
        </View>
      </View>
      <View className='bottle-shadow' />
    </View>
  )
}
