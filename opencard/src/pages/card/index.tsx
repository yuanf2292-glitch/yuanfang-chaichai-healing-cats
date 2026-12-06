/**
 * 兴趣卡卡面：只展示标题和开始按钮。
 * 点击卡面后的落地行为由兴趣卡容器与 feed 配置接管；
 * 本页不自行跳转、不请求网络，CardData 缺失时使用内置文案兜底。
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Text, View } from '@tarojs/components'
import { useCardTaro, useLoad } from '@tarojs/taro'
import {
  extractOpenCardLoadData,
  resolveCardData,
  type CardData,
  type OpenCardLoadData,
} from '@/services/card-data'
import './index.css'

const FALLBACK = {
  title: '今晚有猫来敲门',
  cta: '开门看看',
} as const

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

    const data = await resolveCardData(
      taro,
      loadDataRef.current,
    )

    if (!mountedRef.current) return

    setCardData(data ?? null)
  }, [])

  const tryBootstrapCardData = useCallback(() => {
    if (bootstrappedRef.current || !taroRef.current) return

    bootstrappedRef.current = true
    void bootstrapCardData()
  }, [bootstrapCardData])

  useLoad((...args: unknown[]) => {
    const [query, data] = args as [
      Record<string, unknown>?,
      OpenCardLoadData?,
    ]

    loadDataRef.current = extractOpenCardLoadData(
      query,
      data,
    )

    tryBootstrapCardData()
  })

  useCardTaro((taro) => {
    taroRef.current = taro
    tryBootstrapCardData()
  })

  const initial = cardData?.views?.initial
  const title = initial?.title || FALLBACK.title

  const handleStart = useCallback(() => {
    setPressed(true)
  }, [])

  return (
    <View className="face-root">
      <View className="face-night">
        <View className="face-moon">
          <View className="face-moon-cutout" />
        </View>

        <View className="face-star face-star-one" />
        <View className="face-star face-star-two" />
        <View className="face-star face-star-three" />

        <View className="face-rain">
          <View className="face-rain-line face-rain-line-one" />
          <View className="face-rain-line face-rain-line-two" />
          <View className="face-rain-line face-rain-line-three" />
          <View className="face-rain-line face-rain-line-four" />
          <View className="face-rain-line face-rain-line-five" />
        </View>
      </View>

      <View className="face-house">
        <View className="face-roof" />
        <View className="face-wall">
          <View className="face-window">
            <View className="face-window-bar face-window-bar-v" />
            <View className="face-window-bar face-window-bar-h" />
          </View>

          <View className="face-door">
            <View className="face-door-glow" />
            <View className="face-door-knob" />
          </View>
        </View>
      </View>

      <View className="face-cat">
        <View className="face-cat-tail" />
        <View className="face-cat-body" />
        <View className="face-cat-ear face-cat-ear-left" />
        <View className="face-cat-ear face-cat-ear-right" />
        <View className="face-cat-head">
          <View className="face-cat-eye face-cat-eye-left" />
          <View className="face-cat-eye face-cat-eye-right" />
          <View className="face-cat-nose" />
        </View>
        <View className="face-cat-drop face-cat-drop-one" />
        <View className="face-cat-drop face-cat-drop-two" />
      </View>

      <View className="face-content">
        <Text className="face-title">{title}</Text>
      </View>

      <View
        className={[
          'face-cta',
          pressed ? 'face-cta-pressed' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        onClick={handleStart}
      >
        <Text className="face-cta-text">
          {pressed ? '门开了…' : FALLBACK.cta}
        </Text>
      </View>
    </View>
  )
}
