import { View } from '@tarojs/components'
import { CAT_SKINS, type MoodId } from '@/constants/healing-cats'
import './index.css'

interface CatFigureProps {
  mood: MoodId
  size?: 'sm' | 'md' | 'lg'
  breathe?: boolean
}

export function CatFigure({ mood, size = 'md', breathe = false }: CatFigureProps) {
  const skin = CAT_SKINS[mood]
  const rootClass = ['cat', `cat-${size}`, breathe ? 'cat-breathe' : ''].join(' ').trim()

  return (
    <View className={rootClass}>
      <View className="cat-ear cat-ear-l" style={{ background: skin.fur }} />
      <View className="cat-ear cat-ear-r" style={{ background: skin.fur }} />
      <View className="cat-body" style={{ background: skin.fur }} />
      <View className="cat-tail" style={{ background: skin.fur }} />
      <View className="cat-head" style={{ background: skin.fur }}>
        {skin.stripes ? (
          <View className="cat-stripe cat-stripe-1" style={{ background: skin.stripe }} />
        ) : null}
        {skin.stripes ? (
          <View className="cat-stripe cat-stripe-2" style={{ background: skin.stripe }} />
        ) : null}
        <View className="cat-blush cat-blush-l" style={{ background: skin.blush }} />
        <View className="cat-blush cat-blush-r" style={{ background: skin.blush }} />
        <View className="cat-eye cat-eye-l" style={{ background: skin.ink }} />
        <View className="cat-eye cat-eye-r" style={{ background: skin.ink }} />
        <View className="cat-nose" style={{ background: skin.nose }} />
      </View>
    </View>
  )
}

export default CatFigure
