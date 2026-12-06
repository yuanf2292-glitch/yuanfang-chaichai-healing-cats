/**
 * 我的猫咪墙：只存在本机，只有用户点「保存到猫咪墙」才写入。
 * 不收集、不上传、不同步到任何服务器。上限 12 只，超出丢最早的一只。
 */
import Taro from '@tarojs/taro'
import type { MoodId } from '@/constants/healing-cats'

const WALL_KEY = 'yf_healing_cat_wall_v1'
const WALL_LIMIT = 12

export interface WallCat {
  id: string
  name: string
  mood: MoodId
  photoPath: string
  createdAt: number
}

type SyncStorage = {
  getStorageSync: (key: string) => unknown
  setStorageSync: (key: string, value: unknown) => void
  removeStorageSync: (key: string) => void
}

const storage = Taro as unknown as SyncStorage

export function readWall(): WallCat[] {
  try {
    const raw = storage.getStorageSync(WALL_KEY)
    if (!raw) return []
    const list = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (!Array.isArray(list)) return []
    return list.filter((item) => item && typeof item.id === 'string') as WallCat[]
  } catch {
    return []
  }
}

export function appendToWall(cat: Omit<WallCat, 'id' | 'createdAt'>): WallCat[] {
  const next = readWall()
  next.push({
    ...cat,
    id: `cat_${Date.now()}_${next.length}`,
    createdAt: Date.now(),
  })
  const trimmed = next.slice(Math.max(0, next.length - WALL_LIMIT))
  try {
    storage.setStorageSync(WALL_KEY, JSON.stringify(trimmed))
  } catch {
    // 本机存储不可用时静默降级，不影响主流程
  }
  return trimmed
}

export function clearWall(): WallCat[] {
  try {
    storage.removeStorageSync(WALL_KEY)
  } catch {
    // 忽略
  }
  return []
}

export const WALL_MAX = WALL_LIMIT
