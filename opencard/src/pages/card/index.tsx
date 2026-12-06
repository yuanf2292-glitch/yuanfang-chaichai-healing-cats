/**
 * 兴趣卡卡面：只有标题 + 开始按钮（心情选择放在落地页）。
 * CardData 缺失或接口异常时使用内置文案兜底，卡面永远不空白。
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { View, Text } from '@tarojs/components'
import { useLoad, useCardTaro } from '@tarojs/taro'
import {
  extractOpenCardLoadData,
  resolveCardData,
  type CardData,
  type OpenCardLoadData,
} from '@/services/card-data'
import './index.css'

const FALLBACK = {
  kicker: '远方柴柴 · 治愈猫咪世界',
  title: '把你家小猫，放进治愈世界',
  subtitle: '上传一张照片，30 秒领它的治愈档案和专属海报',
  cta: '开始',
  note: '照片只在本次体验里用，不上传、不保存',
}

const RESIDENTS = [
  { name: '年糕', fur: '#f0b86e' },
  { name: '团子', fur: '#fdfaf4' },
  { name: '雾雾', fur: '#c9c7bd' },
  { name: '芝麻', fur: '#cbae7d' },
]

export default function CardFace() {
  const taroRef = useRef<openCardTaro>()
  const mountedRef = useRef(true)
  const bootstrappedRef = useRef(false)
  const loadDataRef = useRef<OpenCardLoadData>()
  const [cardData, setCardData] = useState<CardData | null>(null)
  const [pressed, setPressed] = useState(false)

  useEffect(() => {
    return () => {
      mountedRef.current = false
    }
  }, [])

  const bootstrapCardData = useCallback(async () => {
    const taro = taroRef.current
    if (!taro) return
    const data = await resolveCardData(taro, loadDataRef.current)
    if (!mountedRef.current) return
    setCardData(data ?? null)
  }, [])

  const tryBootstrapCardData = useCallback(() => {
    if (bootstrappedRef.current || !taroRef.current) return
    bootstrappedRef.current = true
    void bootstrapCardData()
  }, [bootstrapCardData])

  useLoad((...args: unknown[]) => {
    const [query, data] = args as [Record<string, unknown>?, OpenCardLoadData?]
    loadDataRef.current = extractOpenCardLoadData(query, data)
    tryBootstrapCardData()
  })

  useCardTaro((taro) => {
    taroRef.current = taro
    tryBootstrapCardData()
  })

  const initial = cardData?.views?.initial
  const title = initial?.title || FALLBACK.title
  const kicker = initial?.subtitle || FALLBACK.kicker
  const subtitle = initial?.highlight || FALLBACK.subtitle

  const onStart = useCallback(() => {
    setPressed(true)
  }, [])

  return (
    <View className="face-root">
      <Text className="face-kicker">{kicker}</Text>
      <Text className="face-title">{title}</Text>
      <Text className="face-sub">{subtitle}</Text>

      <View className="face-cats">
        {RESIDENTS.map((cat) => (
          <View className="face-cat" key={cat.name}>
            <View className="face-cat-ear face-cat-ear-l" style={{ backgroundColor: cat.fur }} />
            <View className="face-cat-ear face-cat-ear-r" style={{ backgroundColor: cat.fur }} />
            <View className="face-cat-head" style={{ backgroundColor: cat.fur }} />
            <View className="face-cat-eye face-cat-eye-l" />
            <View className="face-cat-eye face-cat-eye-r" />
            <Text className="face-cat-name">{cat.name}</Text>
          </View>
        ))}
      </View>

      <View className="face-cta" onClick={onStart}>
        <Text className="face-cta-text">{pressed ? '正在打开…' : FALLBACK.cta}</Text>
      </View>
      <Text className="face-note">{FALLBACK.note}</Text>
    </View>
  )
}
