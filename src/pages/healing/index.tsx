/**
 * 兴趣卡落地页：把你家小猫，放进治愈世界
 * 流程：世界入口 → 照片 → 取名 → 心情 → （无照片时选原住民）→ 治愈档案 → 海报 / 猫咪墙
 * 隐私：照片只在本次体验里读取，不上传、不收集；猫咪墙只在用户点保存时写本机存储。
 */
import { View, Text, Image, Canvas } from '@tarojs/components'
import Taro, { useLoad } from '@tarojs/taro'
import { Input } from '@open-dy/vibecoding-sdk-taro/ui/input'
import { useCallback, useMemo, useState } from 'react'
import { CatFigure } from '@/components/cat-figure'
import { CustomNavSpace } from '@/components/custom-nav-space'
import {
  BRAND,
  HEALING_TYPES,
  buildArchiveLine,
  getHealingType,
  type MoodId,
} from '@/constants/healing-cats'
import { appendToWall, readWall, WALL_MAX, type WallCat } from '@/utils/cat-wall'
import { savePosterToAlbum } from '@/utils/poster'
import './index.css'

type Stage = 'gate' | 'photo' | 'name' | 'mood' | 'resident' | 'result' | 'wall'

const POSTER_CANVAS_ID = 'healingPoster'

function toast(title: string, icon: 'none' | 'success' = 'none') {
  const runtime = Taro as unknown as { showToast?: (opts: any) => void }
  if (runtime.showToast) {
    runtime.showToast({ title, icon, duration: 1800 })
  }
}

export default function Healing() {
  const [stage, setStage] = useState<Stage>('gate')
  const [photoPath, setPhotoPath] = useState('')
  const [rawName, setRawName] = useState('')
  const [moodId, setMoodId] = useState<MoodId | null>(null)
  const [residentMood, setResidentMood] = useState<MoodId | null>(null)
  const [noPhotoMode, setNoPhotoMode] = useState(false)
  const [busy, setBusy] = useState(false)
  const [wall, setWall] = useState<WallCat[]>([])
  const [savedToWall, setSavedToWall] = useState(false)

  useLoad(() => {
    setWall(readWall())
  })

  const catName = rawName.trim() || '小猫'
  const type = useMemo(() => (moodId ? getHealingType(moodId) : null), [moodId])
  const companion: MoodId = residentMood || moodId || 'warm'

  const pickPhoto = useCallback(() => {
    const runtime = Taro as unknown as { chooseImage?: (opts: any) => void }
    if (!runtime.chooseImage) {
      setNoPhotoMode(true)
      setStage('name')
      return
    }
    runtime.chooseImage({
      count: 1,
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: (res: any) => {
        const path = res && res.tempFilePaths && res.tempFilePaths[0]
        if (!path) {
          setNoPhotoMode(true)
          setStage('name')
          return
        }
        setPhotoPath(path)
        setNoPhotoMode(false)
      },
      fail: () => {
        setNoPhotoMode(true)
        setStage('name')
      },
    })
  }, [])

  const resetAll = useCallback(() => {
    setPhotoPath('')
    setRawName('')
    setMoodId(null)
    setResidentMood(null)
    setNoPhotoMode(false)
    setSavedToWall(false)
    setStage('gate')
  }, [])

  const onPickMood = useCallback((id: MoodId) => {
    setMoodId(id)
    setSavedToWall(false)
    setStage(photoPath ? 'result' : 'resident')
  }, [photoPath])

  const onSavePoster = useCallback(async () => {
    if (!type || busy) return
    setBusy(true)
    try {
      await savePosterToAlbum({
        canvasId: POSTER_CANVAS_ID,
        catName,
        type,
        photoPath: photoPath || undefined,
        residentMood: companion,
      })
      toast('海报已存到相册', 'success')
    } catch {
      toast('海报没存成功，再试一次')
    } finally {
      setBusy(false)
    }
  }, [busy, catName, companion, photoPath, type])

  const onSaveToWall = useCallback(() => {
    if (!moodId || savedToWall) return
    const next = appendToWall({ name: catName, mood: moodId, photoPath })
    setWall(next)
    setSavedToWall(true)
    toast('已放进你的猫咪墙', 'success')
  }, [catName, moodId, photoPath, savedToWall])

  const palette = type ? type.palette : { base: '#fbf3e6', deep: '#f0c98a', ink: BRAND.ink, soft: '#fdf8ee', chip: '#f6e3c1' }

  return (
    <View className="healing-page healing-paper flex flex-col px-6 pb-10">
      <CustomNavSpace />
      {stage === 'gate' ? (
        <View className="healing-enter flex flex-1 flex-col items-center justify-center text-center">
          <CatFigure mood="warm" size="lg" breathe />
          <Text className="mt-10 text-2xl font-bold" style={{ color: BRAND.ink }}>
            把你家小猫，放进治愈世界
          </Text>
          <Text className="mt-3 text-sm" style={{ color: BRAND.inkSoft }}>
            这里住着四只小猫。带上你家那只，30 秒就能领到它的治愈档案。
          </Text>
          <View
            className="healing-tap healing-card mt-10 flex w-full items-center justify-center rounded-full px-6"
            style={{ background: BRAND.gold }}
            onClick={() => setStage('photo')}
          >
            <Text className="text-base font-semibold" style={{ color: '#fffdf8' }}>带我家小猫进去</Text>
          </View>
          <View
            className="healing-tap mt-4 flex w-full items-center justify-center rounded-full px-6"
            style={{ background: '#fdf8f0' }}
            onClick={() => { setNoPhotoMode(true); setStage('name') }}
          >
            <Text className="text-sm" style={{ color: BRAND.inkSoft }}>今天不传照片，先逛逛</Text>
          </View>
          <Text className="mt-6 text-xs" style={{ color: BRAND.inkSoft }}>
            照片只在这次体验里用，不上传、不保存
          </Text>
        </View>
      ) : null}

      {stage === 'photo' ? (
        <View className="healing-enter flex flex-1 flex-col items-center justify-center text-center">
          <Text className="text-xl font-bold" style={{ color: BRAND.ink }}>先让它露个脸</Text>
          <Text className="mt-2 text-sm" style={{ color: BRAND.inkSoft }}>从相册里选一张小猫照片</Text>
          <View className="healing-card mt-8 h-64 w-64 overflow-hidden rounded-3xl" style={{ background: '#fdf8f0' }}>
            {photoPath ? (
              <Image className="healing-photo" src={photoPath} mode="aspectFill" />
            ) : (
              <View className="flex h-full w-full items-center justify-center">
                <CatFigure mood="soft" size="md" />
              </View>
            )}
          </View>
          {photoPath ? (
            <View className="mt-8 w-full">
              <View
                className="healing-tap flex w-full items-center justify-center rounded-full"
                style={{ background: BRAND.gold }}
                onClick={() => setStage('name')}
              >
                <Text className="text-base font-semibold" style={{ color: '#fffdf8' }}>就是它</Text>
              </View>
              <View className="healing-tap mt-3 flex w-full items-center justify-center" onClick={pickPhoto}>
                <Text className="text-sm" style={{ color: BRAND.inkSoft }}>这张好像不是小猫，换一张试试</Text>
              </View>
            </View>
          ) : (
            <View className="mt-8 w-full">
              <View
                className="healing-tap flex w-full items-center justify-center rounded-full"
                style={{ background: BRAND.gold }}
                onClick={pickPhoto}
              >
                <Text className="text-base font-semibold" style={{ color: '#fffdf8' }}>从相册选一张</Text>
              </View>
              <View
                className="healing-tap mt-3 flex w-full items-center justify-center"
                onClick={() => { setNoPhotoMode(true); setStage('name') }}
              >
                <Text className="text-sm" style={{ color: BRAND.inkSoft }}>先不传照片</Text>
              </View>
            </View>
          )}
        </View>
      ) : null}

      {stage === 'name' ? (
        <View className="healing-enter flex flex-1 flex-col items-center justify-center text-center">
          <Text className="text-xl font-bold" style={{ color: BRAND.ink }}>它叫什么名字</Text>
          <Text className="mt-2 text-sm" style={{ color: BRAND.inkSoft }}>不填也行，我们就叫它小猫</Text>
          <View className="healing-card mt-8 w-full rounded-3xl px-6 py-4" style={{ background: '#fdf8f0' }}>
            <Input
              className="w-full text-center text-base"
              value={rawName}
              maxlength={12}
              placeholder="输入小猫的名字"
              onInput={(e: { detail?: { value?: string } }) => setRawName(String(e?.detail?.value ?? ''))}
            />
          </View>
          <View
            className="healing-tap mt-8 flex w-full items-center justify-center rounded-full"
            style={{ background: BRAND.gold }}
            onClick={() => setStage('mood')}
          >
            <Text className="text-base font-semibold" style={{ color: '#fffdf8' }}>下一步</Text>
          </View>
        </View>
      ) : null}

      {stage === 'mood' ? (
        <View className="healing-enter flex flex-1 flex-col justify-center">
          <Text className="text-center text-xl font-bold" style={{ color: BRAND.ink }}>今天的你，更像哪一种</Text>
          <Text className="mt-2 text-center text-sm" style={{ color: BRAND.inkSoft }}>选一个，世界会带你去对应的那片地方</Text>
          <View className="mt-8">
            {HEALING_TYPES.map((item) => (
              <View
                key={item.id}
                className="healing-tap healing-card mb-4 flex w-full items-center rounded-3xl px-5"
                style={{ background: item.palette.soft }}
                onClick={() => onPickMood(item.id)}
              >
                <CatFigure mood={item.id} size="sm" />
                <View className="ml-3 flex flex-1 flex-col py-4">
                  <Text className="text-base font-semibold" style={{ color: item.palette.ink }}>{item.mood}</Text>
                  <Text className="mt-1 text-xs" style={{ color: BRAND.inkSoft }}>{item.scene}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {stage === 'resident' ? (
        <View className="healing-enter flex flex-1 flex-col justify-center">
          <Text className="text-center text-xl font-bold" style={{ color: BRAND.ink }}>
            没有照片也没关系，{catName}今天由谁来演
          </Text>
          <Text className="mt-2 text-center text-sm" style={{ color: BRAND.inkSoft }}>选一只原住民小猫，档案照样给你</Text>
          <View className="mt-8 flex flex-row flex-wrap justify-between">
            {HEALING_TYPES.map((item) => (
              <View
                key={item.id}
                className="healing-tap healing-card mb-4 flex w-[47%] flex-col items-center rounded-3xl py-5"
                style={{ background: item.palette.soft }}
                onClick={() => { setResidentMood(item.id); setStage('result') }}
              >
                <CatFigure mood={item.id} size="sm" />
                <Text className="mt-3 text-sm font-semibold" style={{ color: item.palette.ink }}>{item.catName}</Text>
                <Text className="mt-1 text-xs" style={{ color: BRAND.inkSoft }}>{item.catKind}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {stage === 'result' && type ? (
        <View className="healing-enter flex flex-1 flex-col">
          <View className="healing-card rounded-3xl px-5 py-6" style={{ background: type.palette.soft }}>
            <Text className="text-center text-xs" style={{ color: BRAND.inkSoft }}>{type.scene}</Text>
            <View className="mt-4 flex flex-row items-center justify-center">
              <View className="h-28 w-28 overflow-hidden rounded-3xl" style={{ background: type.palette.chip }}>
                {photoPath ? (
                  <Image className="healing-photo" src={photoPath} mode="aspectFill" />
                ) : (
                  <View className="flex h-full w-full items-center justify-center">
                    <CatFigure mood={companion} size="sm" />
                  </View>
                )}
              </View>
              <View className="ml-3">
                <CatFigure mood={companion} size="sm" breathe />
              </View>
            </View>
            <Text className="mt-5 block text-center text-xl font-bold" style={{ color: type.palette.ink }}>{catName}</Text>
            <View className="mt-2 flex items-center justify-center">
              <View className="rounded-full px-4 py-1" style={{ background: type.palette.chip }}>
                <Text className="text-xs" style={{ color: type.palette.ink }}>{type.typeName} · 陪你的是{type.catName}</Text>
              </View>
            </View>
            <Text className="mt-4 block text-center text-sm" style={{ color: BRAND.inkSoft }}>{type.sceneLine}</Text>
            <Text className="mt-3 block text-center text-base" style={{ color: type.palette.ink }}>
              {buildArchiveLine(catName, type)}
            </Text>
          </View>

          <View
            className="healing-tap mt-5 flex w-full items-center justify-center rounded-full"
            style={{ background: BRAND.gold }}
            onClick={onSavePoster}
          >
            <Text className="text-base font-semibold" style={{ color: '#fffdf8' }}>
              {busy ? '正在生成海报…' : '生成专属海报'}
            </Text>
          </View>
          <View
            className="healing-tap mt-3 flex w-full items-center justify-center rounded-full"
            style={{ background: '#fdf8f0' }}
            onClick={onSaveToWall}
          >
            <Text className="text-sm" style={{ color: BRAND.inkSoft }}>
              {savedToWall ? '已经在你的猫咪墙里了' : '保存到我的猫咪墙'}
            </Text>
          </View>
          <View className="mt-4 flex flex-row justify-between">
            <View className="healing-tap flex flex-1 items-center justify-center" onClick={() => setStage('mood')}>
              <Text className="text-sm" style={{ color: BRAND.inkSoft }}>再选一次心情</Text>
            </View>
            <View className="healing-tap flex flex-1 items-center justify-center" onClick={resetAll}>
              <Text className="text-sm" style={{ color: BRAND.inkSoft }}>换一只猫</Text>
            </View>
            <View className="healing-tap flex flex-1 items-center justify-center" onClick={() => setStage('wall')}>
              <Text className="text-sm" style={{ color: BRAND.inkSoft }}>看猫咪墙</Text>
            </View>
          </View>
          <Text className="mt-6 block text-center text-xs" style={{ color: BRAND.inkSoft }}>{BRAND.followLine}</Text>
        </View>
      ) : null}

      {stage === 'wall' ? (
        <View className="healing-enter flex flex-1 flex-col">
          <Text className="text-center text-xl font-bold" style={{ color: BRAND.ink }}>我的猫咪墙</Text>
          <Text className="mt-2 text-center text-xs" style={{ color: BRAND.inkSoft }}>
            只存在这台手机上，最多 {WALL_MAX} 只
          </Text>
          <View className="mt-6 flex flex-row flex-wrap justify-between">
            {wall.length === 0 ? (
              <Text className="mt-10 w-full text-center text-sm" style={{ color: BRAND.inkSoft }}>
                还没有小猫住进来，先去领一张档案吧
              </Text>
            ) : null}
            {wall.map((item) => (
              <View key={item.id} className="healing-card mb-4 flex w-[30%] flex-col items-center rounded-2xl py-3" style={{ background: '#fdf8f0' }}>
                <View className="h-16 w-16 overflow-hidden rounded-2xl">
                  {item.photoPath ? (
                    <Image className="healing-photo" src={item.photoPath} mode="aspectFill" />
                  ) : (
                    <View className="flex h-full w-full items-center justify-center">
                      <CatFigure mood={item.mood} size="sm" />
                    </View>
                  )}
                </View>
                <Text className="mt-2 text-xs" style={{ color: BRAND.ink }}>{item.name}</Text>
                <Text className="text-xs" style={{ color: BRAND.inkSoft }}>{getHealingType(item.mood).typeName}</Text>
              </View>
            ))}
          </View>
          <View className="healing-tap mt-4 flex w-full items-center justify-center rounded-full" style={{ background: BRAND.gold }} onClick={resetAll}>
            <Text className="text-base font-semibold" style={{ color: '#fffdf8' }}>再放一只小猫进来</Text>
          </View>
        </View>
      ) : null}

      <Canvas className="healing-offscreen" type="2d" id={POSTER_CANVAS_ID} canvas-id={POSTER_CANVAS_ID} />
    </View>
  )
}
