/**
 * 远方小屋的本机记录。
 *
 * 只保存完成日期、猫、布置选择和信物。数据不上传、不跨设备同步。
 * 一天以本地时间凌晨 4 点为换日边界，避免午夜前后出现两只猫。
 */

import Taro from '@tarojs/taro'
import {
  NIGHT_CATS,
  type BedId,
  type CatId,
  type GiftId,
  type LightId,
  type RoomChoices,
} from '@/constants/night-house'

const STORAGE_KEY = 'yf_night_house_v1'
const RECORD_VERSION = 1
const MAX_VISITS = 60
const FOUR_HOURS = 4 * 60 * 60 * 1000
const ONE_DAY = 24 * 60 * 60 * 1000

interface StorageRuntime {
  getStorageSync?: (key: string) => unknown
  setStorageSync?: (key: string, value: unknown) => void
  removeStorageSync?: (key: string) => void
}

export interface NightVisit {
  dateKey: string
  nightNo: number
  catId: CatId
  bed: BedId
  light: LightId
  gift: GiftId
  keepsake: string
  completedAt: number
  returning: boolean
}

export interface NightHouseRecord {
  version: number
  createdAt: number
  visits: NightVisit[]
}

export interface TonightPlan {
  dateKey: string
  nightNo: number
  catId: CatId
  returning: boolean
  completedVisit?: NightVisit
  gapDays: number
}

export function createEmptyRecord(now = Date.now()): NightHouseRecord {
  return {
    version: RECORD_VERSION,
    createdAt: now,
    visits: [],
  }
}

function getStorageRuntime(): StorageRuntime {
  return Taro as unknown as StorageRuntime
}

function isCatId(value: unknown): value is CatId {
  return NIGHT_CATS.some((cat) => cat.id === value)
}

function isBedId(value: unknown): value is BedId {
  return value === 'moonBox' || value === 'cloudCushion' || value === 'windowBlanket'
}

function isLightId(value: unknown): value is LightId {
  return value === 'lamp' || value === 'fireplace' || value === 'moonlight'
}

function isGiftId(value: unknown): value is GiftId {
  return value === 'milk' || value === 'fish' || value === 'hand'
}

function normalizeVisit(raw: unknown): NightVisit | null {
  if (!raw || typeof raw !== 'object') return null

  const item = raw as Record<string, unknown>

  if (
    typeof item.dateKey !== 'string'
    || typeof item.nightNo !== 'number'
    || !isCatId(item.catId)
    || !isBedId(item.bed)
    || !isLightId(item.light)
    || !isGiftId(item.gift)
  ) {
    return null
  }

  return {
    dateKey: item.dateKey,
    nightNo: Math.max(1, Math.floor(item.nightNo)),
    catId: item.catId,
    bed: item.bed,
    light: item.light,
    gift: item.gift,
    keepsake: typeof item.keepsake === 'string' ? item.keepsake : '',
    completedAt: typeof item.completedAt === 'number' ? item.completedAt : 0,
    returning: item.returning === true,
  }
}

function normalizeRecord(raw: unknown): NightHouseRecord {
  if (!raw || typeof raw !== 'object') return createEmptyRecord()

  const item = raw as Record<string, unknown>
  const source = Array.isArray(item.visits) ? item.visits : []
  const visits = source
    .map(normalizeVisit)
    .filter((visit): visit is NightVisit => visit !== null)
    .sort((left, right) => left.completedAt - right.completedAt)
    .slice(-MAX_VISITS)

  return {
    version: RECORD_VERSION,
    createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
    visits,
  }
}

export function readNightHouse(): NightHouseRecord {
  try {
    const runtime = getStorageRuntime()
    if (typeof runtime.getStorageSync !== 'function') return createEmptyRecord()

    const raw = runtime.getStorageSync(STORAGE_KEY)
    if (!raw) return createEmptyRecord()

    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
    return normalizeRecord(parsed)
  } catch {
    return createEmptyRecord()
  }
}

export function writeNightHouse(record: NightHouseRecord): NightHouseRecord {
  const normalized = normalizeRecord(record)

  try {
    const runtime = getStorageRuntime()
    if (typeof runtime.setStorageSync === 'function') {
      runtime.setStorageSync(STORAGE_KEY, JSON.stringify(normalized))
    }
  } catch {
    // 本机存储不可用时静默降级，主流程仍然可以完成。
  }

  return normalized
}

export function clearNightHouse(): NightHouseRecord {
  try {
    const runtime = getStorageRuntime()
    if (typeof runtime.removeStorageSync === 'function') {
      runtime.removeStorageSync(STORAGE_KEY)
    }
  } catch {
    // 清除失败不影响继续体验。
  }

  return createEmptyRecord()
}

export function getNightDateKey(now = new Date()): string {
  const shifted = new Date(now.getTime() - FOUR_HOURS)
  const year = shifted.getFullYear()
  const month = String(shifted.getMonth() + 1).padStart(2, '0')
  const day = String(shifted.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function dateKeyToTime(dateKey: string): number {
  const parts = dateKey.split('-').map((part) => Number(part))

  if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) {
    return 0
  }

  return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0).getTime()
}

function dayDistance(fromKey: string, toKey: string): number {
  const from = dateKeyToTime(fromKey)
  const to = dateKeyToTime(toKey)

  if (!from || !to) return 0

  return Math.max(0, Math.round((to - from) / ONE_DAY))
}

function hashDateKey(value: string): number {
  let hash = 2166136261

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }

  return hash >>> 0
}

function chooseNewCat(record: NightHouseRecord, dateKey: string): CatId {
  if (record.visits.length === 0) return 'xiaoman'

  const collected = new Set(record.visits.map((visit) => visit.catId))
  const unvisited = NIGHT_CATS.filter((cat) => !collected.has(cat.id))
  const pool = unvisited.length > 0 ? unvisited : NIGHT_CATS

  return pool[hashDateKey(dateKey) % pool.length].id
}

export function planTonight(record: NightHouseRecord, now = new Date()): TonightPlan {
  const dateKey = getNightDateKey(now)
  const completedVisit = record.visits.find((visit) => visit.dateKey === dateKey)

  if (completedVisit) {
    const earlierVisits = record.visits.filter((visit) => visit.dateKey !== dateKey)
    const previous = earlierVisits[earlierVisits.length - 1]

    return {
      dateKey,
      nightNo: completedVisit.nightNo,
      catId: completedVisit.catId,
      returning: completedVisit.returning,
      completedVisit,
      gapDays: previous ? Math.max(0, dayDistance(previous.dateKey, dateKey) - 1) : 0,
    }
  }

  const previous = record.visits[record.visits.length - 1]
  const nightNo = record.visits.length + 1
  const firstVisit = record.visits[0]
  const returning = nightNo === 7 && Boolean(firstVisit)
  const catId = returning && firstVisit ? firstVisit.catId : chooseNewCat(record, dateKey)

  return {
    dateKey,
    nightNo,
    catId,
    returning,
    gapDays: previous ? Math.max(0, dayDistance(previous.dateKey, dateKey) - 1) : 0,
  }
}

export function commitTonight(
  record: NightHouseRecord,
  plan: TonightPlan,
  choices: RoomChoices,
  keepsake: string,
): NightHouseRecord {
  const existing = record.visits.find((visit) => visit.dateKey === plan.dateKey)
  if (existing) return record

  const visit: NightVisit = {
    dateKey: plan.dateKey,
    nightNo: plan.nightNo,
    catId: plan.catId,
    bed: choices.bed,
    light: choices.light,
    gift: choices.gift,
    keepsake,
    completedAt: Date.now(),
    returning: plan.returning,
  }

  return writeNightHouse({
    version: RECORD_VERSION,
    createdAt: record.createdAt,
    visits: [...record.visits, visit].slice(-MAX_VISITS),
  })
}

export function getFirstVisit(record: NightHouseRecord): NightVisit | undefined {
  return record.visits[0]
}

export function getCollectedCatIds(record: NightHouseRecord): CatId[] {
  const collected = new Set<CatId>()

  record.visits.forEach((visit) => {
    collected.add(visit.catId)
  })

  return NIGHT_CATS.map((cat) => cat.id).filter((id) => collected.has(id))
}

export function getLatestVisit(record: NightHouseRecord): NightVisit | undefined {
  return record.visits[record.visits.length - 1]
}

export function hasFullHouse(record: NightHouseRecord): boolean {
  return getCollectedCatIds(record).length >= NIGHT_CATS.length
}

export function getGapMessage(plan: TonightPlan): string {
  if (plan.gapDays <= 0) return ''

  if (plan.gapDays === 1) {
    return '昨晚灯没有亮，但它还是找到了这里。'
  }

  return `它们等了你${plan.gapDays}天，窗边那盏灯一直留着。`
}
