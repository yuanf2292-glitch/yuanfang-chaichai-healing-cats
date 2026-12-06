import { Canvas, Text, View } from '@tarojs/components'
import Taro, { useLoad } from '@tarojs/taro'
import { useCallback, useMemo, useState } from 'react'
import { NightCatFigure } from '@/components/night-cat'
import { NightRoom } from '@/components/night-room'
import { CustomNavSpace } from '@/components/custom-nav-space'
import {
  BED_OPTIONS,
  GIFT_OPTIONS,
  LIGHT_OPTIONS,
  NIGHT_CATS,
  buildGiftMemory,
  buildReaction,
  buildRoomSummary,
  getNightCat,
  type BedId,
  type GiftId,
  type LightId,
  type RoomChoices,
} from '@/constants/night-house'
import {
  commitTonight,
  createEmptyRecord,
  getCollectedCatIds,
  getFirstVisit,
  getGapMessage,
  planTonight,
  readNightHouse,
  type NightHouseRecord,
  type TonightPlan,
} from '@/utils/night-store'
import { saveNightPoster } from '@/utils/night-poster'
import './index.css'

type Stage =
  | 'door'
  | 'arrival'
  | 'bed'
  | 'light'
  | 'gift'
  | 'reaction'
  | 'result'
  | 'house'

const POSTER_CANVAS_ID = 'nightHousePoster'

function createInitialState(): {
  record: NightHouseRecord
  plan: TonightPlan
} {
  const record = createEmptyRecord()
  return {
    record,
    plan: planTonight(record),
  }
}

function showToast(
  title: string,
  icon: 'none' | 'success' = 'none',
) {
  const runtime = Taro as unknown as {
    showToast?: (options: {
      title: string
      icon: 'none' | 'success'
      duration: number
    }) => void
  }

  runtime.showToast?.({
    title,
    icon,
    duration: 1800,
  })
}

function ChoiceSteps({ active }: { active: number }) {
  return (
    <View className="night-house-step">
      {[1, 2, 3].map((step) => (
        <View
          key={step}
          className={[
            'night-house-step-dot',
            step <= active ? 'night-house-step-dot-active' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        />
      ))}
    </View>
  )
}

export default function NightHousePage() {
  const initial = useMemo(createInitialState, [])
  const [stage, setStage] = useState<Stage>('door')
  const [record, setRecord] = useState<NightHouseRecord>(initial.record)
  const [plan, setPlan] = useState<TonightPlan>(initial.plan)
  const [bed, setBed] = useState<BedId | null>(null)
  const [light, setLight] = useState<LightId | null>(null)
  const [gift, setGift] = useState<GiftId | null>(null)
  const [busy, setBusy] = useState(false)

  useLoad(() => {
    const savedRecord = readNightHouse()
    const tonightPlan = planTonight(savedRecord)
    const completed = tonightPlan.completedVisit

    setRecord(savedRecord)
    setPlan(tonightPlan)

    if (completed) {
      setBed(completed.bed)
      setLight(completed.light)
      setGift(completed.gift)
      setStage('reaction')
    }
  })

  const cat = useMemo(
    () => getNightCat(plan.catId),
    [plan.catId],
  )

  const choices = useMemo<RoomChoices | null>(() => {
    if (!bed || !light || !gift) {
      return null
    }
    return { bed, light, gift }
  }, [bed, light, gift])

  const reactionLines = useMemo(
    () => (choices ? buildReaction(choices) : []),
    [choices],
  )

  const roomSummary = useMemo(
    () => (choices ? buildRoomSummary(choices) : ''),
    [choices],
  )

  const firstVisit = getFirstVisit(record)
  const collectedCatIds = getCollectedCatIds(record)
  const gapMessage = getGapMessage(plan)

  const chooseBed = useCallback((value: BedId) => {
    setBed(value)
    setStage('light')
  }, [])

  const chooseLight = useCallback((value: LightId) => {
    setLight(value)
    setStage('gift')
  }, [])

  const chooseGift = useCallback((value: GiftId) => {
    setGift(value)
    setStage('reaction')
  }, [])

  const finishReaction = useCallback(() => {
    if (!choices) return

    const nextRecord = commitTonight(
      record,
      plan,
      choices,
      cat.keepsake,
    )
    const completedPlan = planTonight(nextRecord)

    setRecord(nextRecord)
    setPlan(completedPlan)
    setStage('result')
  }, [cat.keepsake, choices, plan, record])

  const savePoster = useCallback(async () => {
    if (!choices || busy) return

    setBusy(true)

    try {
      await saveNightPoster({
        canvasId: POSTER_CANVAS_ID,
        catId: cat.id,
        nightNo: plan.nightNo,
        choices,
        returning: plan.returning,
      })

      showToast('借宿证明已存到相册', 'success')
    } catch {
      showToast('没有保存成功，再试一次')
    } finally {
      setBusy(false)
    }
  }, [busy, cat.id, choices, plan.nightNo, plan.returning])

  const replayTonight = useCallback(() => {
    const completed =
      plan.completedVisit ||
      record.visits.find((visit) => visit.dateKey === plan.dateKey)

    if (!completed) {
      setStage('door')
      return
    }

    setBed(completed.bed)
    setLight(completed.light)
    setGift(completed.gift)
    setStage('reaction')
  }, [plan.completedVisit, plan.dateKey, record.visits])

  const leaveHouse = useCallback(() => {
    setStage(plan.completedVisit ? 'result' : 'door')
  }, [plan.completedVisit])

  return (
    <View className="night-house-page">
      <CustomNavSpace />
      {stage === 'door' ? (
        <View className="night-house-stage night-house-stage-center">
          <Text className="night-house-eyebrow">
            远方柴柴 · 今晚有猫敲门
          </Text>
          <Text className="night-house-title">
            今晚有猫敲门
          </Text>

          <View className="night-house-scene">
            <NightRoom
              catId={cat.id}
              pose="sit"
              raining
            />
          </View>

          <Text className="night-house-copy night-house-copy-center">
            {gapMessage}
          </Text>

          <View
            className="night-house-button night-house-button-primary"
            onClick={() => setStage('arrival')}
          >
            <Text className="night-house-button-text">
              {plan.completedVisit ? '看看今晚的它' : '开门'}
            </Text>
          </View>

          <View
            className="night-house-button night-house-button-ghost"
            onClick={() => setStage('house')}
          >
            <Text className="night-house-button-text">
              看看小屋里来过谁
            </Text>
          </View>
        </View>
      ) : null}

      {stage === 'arrival' ? (
        <View className="night-house-stage night-house-stage-center">
          <Text className="night-house-eyebrow">
            今晚的客人 · {cat.coat}
          </Text>
          <Text className="night-house-title">
            {cat.name}
          </Text>

          <View className="night-house-scene">
            <NightRoom
              catId={cat.id}
              pose="sit"
              raining={false}
            />
          </View>

          <Text className="night-house-copy night-house-copy-center">
            {cat.arrival}
          </Text>

          <View
            className="night-house-button night-house-button-primary"
            onClick={() => setStage('bed')}
          >
            <Text className="night-house-button-text">
              给它收拾一下今晚
            </Text>
          </View>
        </View>
      ) : null}

      {stage === 'bed' ? (
        <View className="night-house-stage">
          <ChoiceSteps active={1} />
          <Text className="night-house-question">
            给它铺一个今晚的睡处？
          </Text>

          <View className="night-house-scene">
            <NightRoom
              catId={cat.id}
              pose="curl"
              compact
              raining={false}
            />
          </View>

          <View className="night-house-options">
            {BED_OPTIONS.map((option, index) => (
              <View
                key={option.id}
                className="night-house-option"
                onClick={() => chooseBed(option.id)}
              >
                <View className="night-house-option-mark">
                  <Text>{index + 1}</Text>
                </View>
                <View className="night-house-option-body">
                  <Text className="night-house-option-title">
                    {option.label}
                  </Text>
                  <Text className="night-house-option-copy">
                    {option.description}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {stage === 'light' ? (
        <View className="night-house-stage">
          <ChoiceSteps active={2} />
          <Text className="night-house-question">
            留一盏什么灯？
          </Text>

          <View className="night-house-scene">
            <NightRoom
              catId={cat.id}
              bed={bed || undefined}
              pose="curl"
              compact
              raining={false}
            />
          </View>

          <View className="night-house-options">
            {LIGHT_OPTIONS.map((option, index) => (
              <View
                key={option.id}
                className="night-house-option"
                onClick={() => chooseLight(option.id)}
              >
                <View className="night-house-option-mark">
                  <Text>{index + 1}</Text>
                </View>
                <View className="night-house-option-body">
                  <Text className="night-house-option-title">
                    {option.label}
                  </Text>
                  <Text className="night-house-option-copy">
                    {option.description}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {stage === 'gift' ? (
        <View className="night-house-stage">
          <ChoiceSteps active={3} />
          <Text className="night-house-question">
            最后，递过去一点什么？
          </Text>

          <View className="night-house-scene">
            <NightRoom
              catId={cat.id}
              bed={bed || undefined}
              light={light || undefined}
              pose="curl"
              compact
              raining={false}
            />
          </View>

          <View className="night-house-options">
            {GIFT_OPTIONS.map((option, index) => (
              <View
                key={option.id}
                className="night-house-option"
                onClick={() => chooseGift(option.id)}
              >
                <View className="night-house-option-mark">
                  <Text>{index + 1}</Text>
                </View>
                <View className="night-house-option-body">
                  <Text className="night-house-option-title">
                    {option.label}
                  </Text>
                  <Text className="night-house-option-copy">
                    {option.description}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {stage === 'reaction' && choices ? (
        <View className="night-house-stage night-house-stage-center">
          <Text className="night-house-eyebrow">
            它记住了今晚
          </Text>

          <View className="night-house-scene">
            <NightRoom
              catId={cat.id}
              bed={choices.bed}
              light={choices.light}
              gift={choices.gift}
              pose="sleep"
              raining={false}
            />
          </View>

          <Text className="night-house-copy night-house-copy-center">
            {reactionLines[0]}
          </Text>
          <Text className="night-house-copy night-house-copy-center">
            {reactionLines[1]}
          </Text>
          {reactionLines[2] ? (
            <Text className="night-house-copy night-house-copy-center">
              {reactionLines[2]}
            </Text>
          ) : null}

          <View
            className="night-house-button night-house-button-primary"
            onClick={finishReaction}
          >
            <Text className="night-house-button-text">
              把今晚留下来
            </Text>
          </View>
        </View>
      ) : null}

      {stage === 'result' && choices ? (
        <View className="night-house-stage">
          <Text className="night-house-eyebrow">
            借宿证明 · 第 {plan.nightNo} 夜
          </Text>
          <Text className="night-house-title">
            今晚，它住在这里
          </Text>

          <View className="night-house-certificate">
            <View className="night-house-scene">
              <NightRoom
                catId={cat.id}
                bed={choices.bed}
                light={choices.light}
                gift={choices.gift}
                pose="sleep"
                raining={false}
              />
            </View>

            <Text className="night-house-copy night-house-copy-center">
              {roomSummary}
            </Text>
            <Text className="night-house-copy night-house-copy-center">
              {buildGiftMemory(choices.gift)}
            </Text>
            {plan.returning && firstVisit ? (
              <Text className="night-house-copy night-house-copy-center">
                {cat.name}还记得第一夜，{buildGiftMemory(firstVisit.gift)}
              </Text>
            ) : null}
            <Text className="night-house-copy night-house-copy-center">
              {cat.message}
            </Text>
            <View className="night-house-keepsake">
              <Text className="night-house-keepsake-text">
                它留下了{cat.keepsake}
              </Text>
            </View>
          </View>

          <View
            className="night-house-button night-house-button-primary"
            onClick={savePoster}
          >
            <Text className="night-house-button-text">
              {busy ? '正在保存…' : '保存借宿证明'}
            </Text>
          </View>

          <View
            className="night-house-button night-house-button-ghost"
            onClick={replayTonight}
          >
            <Text className="night-house-button-text">
              再看看今晚
            </Text>
          </View>

          <View
            className="night-house-button night-house-button-ghost"
            onClick={() => setStage('house')}
          >
            <Text className="night-house-button-text">
              看看小屋里来过谁
            </Text>
          </View>

          <View className="night-house-guides">
            <Text className="night-house-guide">
              收藏这扇门，明晚它还会敲。
            </Text>
            <Text className="night-house-guide">
              把今晚这只小猫，发给一个也该早点睡的人。
            </Text>
            <Text className="night-house-guide">
              它白天住在远方柴柴那儿，关注一下，明天先见到它。
            </Text>
          </View>
        </View>
      ) : null}

      {stage === 'house' ? (
        <View className="night-house-stage">
          <Text className="night-house-eyebrow">
            我的小屋
          </Text>
          <Text className="night-house-title">
            来过这里的猫
          </Text>

          {collectedCatIds.length ? (
            <View className="night-house-grid">
              {NIGHT_CATS.map((catItem) => (
                <View
                  className="night-house-grid-item"
                  key={catItem.id}
                >
                  <NightCatFigure
                    catId={catItem.id}
                    size="xs"
                  />
                  <Text className="night-house-grid-name">
                    {catItem.name}
                  </Text>
                  <Text className="night-house-grid-state">
                    {collectedCatIds.includes(catItem.id)
                      ? '已来过'
                      : '还没来'}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <View className="night-house-grid-empty">
              <Text className="night-house-grid-empty-mark">
                还没有猫来过
              </Text>
              <Text className="night-house-copy night-house-copy-center">
                今晚来的第一只猫，会在这里留下名字。
              </Text>
            </View>
          )}

          <View
            className="night-house-button night-house-button-primary"
            onClick={leaveHouse}
          >
            <Text className="night-house-button-text">
              回到门口
            </Text>
          </View>
        </View>
      ) : null}

      <Canvas
        id={POSTER_CANVAS_ID}
        canvasId={POSTER_CANVAS_ID}
        className="night-house-poster-canvas"
      />
    </View>
  )
}
