/**
 * 治愈猫咪世界 · 文案与配色单一事实源。
 * 类型由用户选择的心情决定，不做任何识图判断。
 */

export type MoodId = 'warm' | 'soft' | 'quiet' | 'lively'

export interface HealingPalette {
  base: string
  deep: string
  ink: string
  soft: string
  chip: string
}

export interface HealingType {
  id: MoodId
  mood: string
  typeName: string
  catName: string
  catKind: string
  scene: string
  sceneLine: string
  line: string
  palette: HealingPalette
}

export const BRAND = {
  account: '远方柴柴',
  awemeId: '30817243075',
  slogan: '每天一只治愈小猫，一处温柔风景',
  posterFooter: '远方柴柴 · 每天一只治愈小猫',
  followLine: '每天一只治愈小猫，关注远方柴柴，明天还有新的。',
  paper: '#fbf3e6',
  cream: '#fdf8f0',
  gold: '#d9a441',
  ink: '#4a3b2a',
  inkSoft: '#8c7a63',
}

export const HEALING_TYPES: HealingType[] = [
  {
    id: 'warm',
    mood: '累了，想找地方充电',
    typeName: '暖阳型',
    catName: '年糕',
    catKind: '小橘猫',
    scene: '暖阳草坡',
    sceneLine: '午后三点，草坡上只剩阳光和一只不想动的小橘猫。',
    line: '累了就靠一会儿，剩下的明天再说。',
    palette: { base: '#fbf1dd', deep: '#f0c98a', ink: '#5a4428', soft: '#fdf8ee', chip: '#f6e3c1' },
  },
  {
    id: 'soft',
    mood: '心里软软的，想被治愈',
    typeName: '软乎型',
    catName: '团子',
    catKind: '白猫',
    scene: '奶油云朵',
    sceneLine: '云很低，白猫窝成一团，像刚出炉的点心。',
    line: '今天的烦恼，先交给这团软乎乎。',
    palette: { base: '#fdf6ef', deep: '#f4d9cf', ink: '#5c4639', soft: '#fffaf5', chip: '#f8e6de' },
  },
  {
    id: 'quiet',
    mood: '想一个人静静',
    typeName: '安静型',
    catName: '雾雾',
    catKind: '灰猫',
    scene: '雾色窗边',
    sceneLine: '窗外有雾，灰猫坐在窗台，陪你一起不说话。',
    line: '不说话也行，我陪你坐一会儿。',
    palette: { base: '#f3f1ea', deep: '#cfcec4', ink: '#4b4a44', soft: '#faf9f5', chip: '#e4e3db' },
  },
  {
    id: 'lively',
    mood: '浑身有劲，想出去疯一下',
    typeName: '活力型',
    catName: '芝麻',
    catKind: '狸花猫',
    scene: '金色原野',
    sceneLine: '风把草吹成波浪，狸花猫已经冲出去三十米了。',
    line: '先伸个懒腰，再去追那只蝴蝶。',
    palette: { base: '#f8f0dc', deep: '#e3c07a', ink: '#50401f', soft: '#fdf9ee', chip: '#f1dfb6' },
  },
]

export interface CatSkin {
  fur: string
  stripe: string
  ink: string
  nose: string
  blush: string
  stripes: boolean
}

export const CAT_SKINS: Record<MoodId, CatSkin> = {
  warm: { fur: '#f0b86e', stripe: '#dfa055', ink: '#4a3b2a', nose: '#e8907f', blush: '#f6c3ac', stripes: true },
  soft: { fur: '#fdfaf4', stripe: '#f0e4d6', ink: '#5c4639', nose: '#efa28f', blush: '#f8d3c6', stripes: false },
  quiet: { fur: '#c9c7bd', stripe: '#b2b0a6', ink: '#4b4a44', nose: '#d99a8b', blush: '#e2cec6', stripes: false },
  lively: { fur: '#cbae7d', stripe: '#8d7449', ink: '#50401f', nose: '#e0917c', blush: '#edc9ad', stripes: true },
}

export function getHealingType(id: MoodId): HealingType {
  const found = HEALING_TYPES.find((item) => item.id === id)
  return found || HEALING_TYPES[0]
}

export function buildArchiveLine(catName: string, type: HealingType): string {
  return `今天陪你的，是${catName}（${type.typeName}）。${type.line}`
}
