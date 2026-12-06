import { View } from '@tarojs/components'
import {
  type BedId,
  type CatId,
  type GiftId,
  type LightId,
} from '@/constants/night-house'
import { NightCatFigure, type NightCatPose } from '@/components/night-cat'
import './index.css'

interface NightRoomProps {
  catId: CatId
  bed?: BedId
  light?: LightId
  gift?: GiftId
  showGift?: boolean
  pose?: NightCatPose
  raining?: boolean
  compact?: boolean
}

export function NightRoom({
  catId,
  bed,
  light,
  gift,
  showGift = true,
  pose = 'curl',
  raining = true,
  compact = false,
}: NightRoomProps) {
  return (
    <View className={compact ? 'night-room night-room-compact' : 'night-room'}>
      <View className="night-room-night">
        <View className="night-room-moon" />
        {raining ? (
          <>
            <View className="night-room-rain night-room-rain-one" />
            <View className="night-room-rain night-room-rain-two" />
            <View className="night-room-rain night-room-rain-three" />
          </>
        ) : null}
      </View>

      <View className="night-room-wall">
        <View className="night-room-window">
          <View className="night-room-window-moon" />
          <View className="night-room-window-frame night-room-window-frame-v" />
          <View className="night-room-window-frame night-room-window-frame-h" />
        </View>

        <View className="night-room-shelf">
          <View className="night-room-book night-room-book-one" />
          <View className="night-room-book night-room-book-two" />
          <View className="night-room-book night-room-book-three" />
        </View>

        {light === 'lamp' ? (
          <View className="night-room-lamp">
            <View className="night-room-lamp-shade" />
            <View className="night-room-lamp-stem" />
          </View>
        ) : null}

        {light === 'fireplace' ? (
          <View className="night-room-fireplace">
            <View className="night-room-fire" />
            <View className="night-room-fire-core" />
          </View>
        ) : null}

        {light === 'moonlight' ? (
          <View className="night-room-moonlight" />
        ) : null}
      </View>

      <View className="night-room-floor">
        <View className="night-room-rug" />

        {bed === 'moonBox' ? (
          <View className="night-room-bed night-room-bed-box">
            <View className="night-room-box-moon" />
          </View>
        ) : null}

        {bed === 'cloudCushion' ? (
          <View className="night-room-bed night-room-bed-cushion" />
        ) : null}

        {bed === 'windowBlanket' ? (
          <View className="night-room-bed night-room-bed-blanket" />
        ) : null}

        <View className="night-room-cat">
          <NightCatFigure catId={catId} size="md" pose={pose} />
        </View>

        {showGift && gift === 'milk' ? (
          <View className="night-room-gift night-room-gift-milk">
            <View className="night-room-milk-bowl" />
          </View>
        ) : null}

        {showGift && gift === 'fish' ? (
          <View className="night-room-gift night-room-gift-fish">
            <View className="night-room-fish-body" />
            <View className="night-room-fish-tail" />
          </View>
        ) : null}

        {showGift && gift === 'hand' ? (
          <View className="night-room-gift night-room-gift-hand">
            <View className="night-room-hand-palm" />
            <View className="night-room-hand-finger" />
          </View>
        ) : null}
      </View>

      <View className="night-room-door">
        <View className="night-room-door-knob" />
      </View>
    </View>
  )
}

export default NightRoom
