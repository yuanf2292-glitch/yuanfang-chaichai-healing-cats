import { View } from '@tarojs/components'
import { getNightCat, type CatId } from '@/constants/night-house'
import './index.css'

export type NightCatPose = 'sit' | 'curl' | 'reach' | 'sleep'

interface NightCatFigureProps {
  catId: CatId
  size?: 'xs' | 'sm' | 'md' | 'lg'
  pose?: NightCatPose
  breathe?: boolean
  wet?: boolean
}

export function NightCatFigure({
  catId,
  size = 'md',
  pose = 'sit',
  breathe = false,
  wet = false,
}: NightCatFigureProps) {
  const { skin } = getNightCat(catId)
  const rootClass = [
    'night-cat',
    `night-cat-${size}`,
    `night-cat-${pose}`,
    breathe ? 'night-cat-breathe' : '',
    wet ? 'night-cat-wet' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const hasStripes = skin.pattern === 'tabby'
  const hasMask = catId === 'yuntun' || skin.pattern === 'bicolor'
  const maskClassName =
    catId === 'yuntun' ? 'night-cat-mask night-cat-mask-cow' : 'night-cat-mask'

  return (
    <View className={rootClass}>
      <View className="night-cat-art">
        <View
          className="night-cat-tail"
          style={{ backgroundColor: skin.furDark }}
        >
          <View
            className="night-cat-tail-tip"
            style={{ backgroundColor: skin.tailTip }}
          />
        </View>

        <View
          className="night-cat-body"
          style={{ backgroundColor: skin.fur }}
        >
          <View
            className="night-cat-chest"
            style={{ backgroundColor: skin.chest }}
          />
        </View>

        <View
          className="night-cat-paw night-cat-paw-left"
          style={{ backgroundColor: skin.fur }}
        />
        <View
          className="night-cat-paw night-cat-paw-right"
          style={{ backgroundColor: skin.fur }}
        />

        <View
          className="night-cat-ear night-cat-ear-left"
          style={{ backgroundColor: skin.fur }}
        >
          <View
            className="night-cat-ear-inner"
            style={{ backgroundColor: skin.blush }}
          />
        </View>

        <View
          className="night-cat-ear night-cat-ear-right"
          style={{ backgroundColor: skin.fur }}
        >
          <View
            className="night-cat-ear-inner"
            style={{ backgroundColor: skin.blush }}
          />
        </View>

        <View
          className="night-cat-head"
          style={{ backgroundColor: skin.fur }}
        >
          {hasMask ? (
            <View
              className={maskClassName}
              style={{ backgroundColor: skin.furDark }}
            />
          ) : null}

          {hasStripes ? (
            <View className="night-cat-stripes">
              <View
                className="night-cat-stripe night-cat-stripe-one"
                style={{ backgroundColor: skin.furDark }}
              />
              <View
                className="night-cat-stripe night-cat-stripe-two"
                style={{ backgroundColor: skin.furDark }}
              />
              <View
                className="night-cat-stripe night-cat-stripe-three"
                style={{ backgroundColor: skin.furDark }}
              />
            </View>
          ) : null}

          <View
            className="night-cat-eye night-cat-eye-left"
            style={{ backgroundColor: skin.eye }}
          />
          <View
            className="night-cat-eye night-cat-eye-right"
            style={{ backgroundColor: skin.eye }}
          />

          <View
            className="night-cat-blush night-cat-blush-left"
            style={{ backgroundColor: skin.blush }}
          />
          <View
            className="night-cat-blush night-cat-blush-right"
            style={{ backgroundColor: skin.blush }}
          />

          <View
            className="night-cat-muzzle night-cat-muzzle-left"
            style={{ backgroundColor: skin.chest }}
          />
          <View
            className="night-cat-muzzle night-cat-muzzle-right"
            style={{ backgroundColor: skin.chest }}
          />

          <View
            className="night-cat-nose"
            style={{ backgroundColor: skin.nose }}
          />
          <View
            className="night-cat-mouth"
            style={{ borderColor: skin.eye }}
          />
        </View>

        {wet ? (
          <View className="night-cat-drops">
            <View className="night-cat-drop night-cat-drop-one" />
            <View className="night-cat-drop night-cat-drop-two" />
            <View className="night-cat-drop night-cat-drop-three" />
          </View>
        ) : null}
      </View>
    </View>
  )
}

export default NightCatFigure
