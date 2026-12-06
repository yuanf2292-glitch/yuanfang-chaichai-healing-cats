/**
 * 「远方小屋：今晚有猫敲门」的静态内容。
 * 页面、房间插画和 Canvas 海报共用这里的数据。
 * 类型、文案和选项均为本地常量，不请求网络，不读取用户信息。
 */

export const BRAND = {
  account: '远方柴柴',
  slogan: '每天一只治愈小猫',
  posterFooter: '远方柴柴 · 每天一只治愈小猫',
  paper: '#fbf3e6',
  cream: '#fffaf2',
  night: '#243040',
  nightSoft: '#4a5666',
  gold: '#d9a441',
  glow: '#f5d79a',
  wood: '#8d6846',
  ink: '#4a3b2a',
  inkSoft: '#8c7a63',
} as const

export type CatId =
  | 'xiaoman'
  | 'lizi'
  | 'yueya'
  | 'songbing'
  | 'wuwu'
  | 'xiaodeng'
  | 'niangao'
  | 'tuanzi'
  | 'zhima'
  | 'tangshuang'
  | 'meiqiu'
  | 'yuntun'

export type CatPattern = 'solid' | 'tabby' | 'bicolor' | 'tuxedo'

export interface CatSkin {
  fur: string
  furDark: string
  chest: string
  tailTip: string
  eye: string
  nose: string
  blush: string
  pattern: CatPattern
}

export interface NightCat {
  id: CatId
  name: string
  coat: string
  opening: string
  arrival: string
  keepsake: string
  keepsakeShort: string
  message: string
  skin: CatSkin
}

export const NIGHT_CATS: NightCat[] = [
  {
    id: 'xiaoman',
    name: '小满',
    coat: '奶油白',
    opening: '它在屋檐下躲了半小时的雨，毛还是湿的。',
    arrival: '「能在你这儿待一晚吗？」',
    keepsake: '一粒会发光的米',
    keepsakeShort: '发光的米',
    message: '你今天也撑到现在了。',
    skin: {
      fur: '#f7ead2',
      furDark: '#e8d3ae',
      chest: '#fffaf0',
      tailTip: '#ffffff',
      eye: '#4a3b2a',
      nose: '#d99a8a',
      blush: '#f2c4b8',
      pattern: 'solid',
    },
  },
  {
    id: 'lizi',
    name: '栗子',
    coat: '栗棕',
    opening: '尾巴上沾着落叶，像刚从公园跑回来。',
    arrival: '「我跑了一路，鞋都跑丢了。」',
    keepsake: '一片干净的落叶',
    keepsakeShort: '落叶',
    message: '风大也没关系，你看我不是也到了。',
    skin: {
      fur: '#c98d5f',
      furDark: '#a96f43',
      chest: '#f3d9bd',
      tailTip: '#f7ead2',
      eye: '#4a3b2a',
      nose: '#c97e72',
      blush: '#e8b09b',
      pattern: 'tabby',
    },
  },
  {
    id: 'yueya',
    name: '月牙',
    coat: '灰白',
    opening: '进门前，它先回头看了一眼月亮。',
    arrival: '「月亮出来了，我就找到路了。」',
    keepsake: '一小片月光',
    keepsakeShort: '月光',
    message: '今晚的月亮缺一点，也还是月亮。',
    skin: {
      fur: '#d8d5cb',
      furDark: '#b8b3a6',
      chest: '#fbf8f1',
      tailTip: '#ffffff',
      eye: '#4a3b2a',
      nose: '#d99a8a',
      blush: '#eec7bc',
      pattern: 'bicolor',
    },
  },
  {
    id: 'songbing',
    name: '松饼',
    coat: '橘黄',
    opening: '身上有一点面包店的味道。',
    arrival: '「我路过面包店，忍不住跟了一路。」',
    keepsake: '半颗黄油糖',
    keepsakeShort: '黄油糖',
    message: '先吃点甜的，再想难的事。',
    skin: {
      fur: '#f0b86e',
      furDark: '#d99a4e',
      chest: '#ffe9c4',
      tailTip: '#fff3d9',
      eye: '#4a3b2a',
      nose: '#d97f73',
      blush: '#f2bfa8',
      pattern: 'tabby',
    },
  },
  {
    id: 'wuwu',
    name: '雾雾',
    coat: '浅灰',
    opening: '从雾里走出来，脚步很轻。',
    arrival: '「雾太大了，我能在这里坐一会儿吗？」',
    keepsake: '一缕没散开的雾',
    keepsakeShort: '一缕雾',
    message: '不想说话的话，我们就这样坐着。',
    skin: {
      fur: '#c9c7bd',
      furDark: '#aaa69a',
      chest: '#f4f1e8',
      tailTip: '#ffffff',
      eye: '#4a3b2a',
      nose: '#c9a094',
      blush: '#dfc2b8',
      pattern: 'solid',
    },
  },
  {
    id: 'xiaodeng',
    name: '小灯',
    coat: '橘白',
    opening: '它是顺着你窗户的光找过来的。',
    arrival: '「你亮着，我就找到这里了。」',
    keepsake: '一截暖黄的灯芯',
    keepsakeShort: '灯芯',
    message: '你亮着，就有人能找到路。',
    skin: {
      fur: '#f3c98b',
      furDark: '#dda964',
      chest: '#fffaf0',
      tailTip: '#ffffff',
      eye: '#4a3b2a',
      nose: '#d97f73',
      blush: '#f2bfa8',
      pattern: 'bicolor',
    },
  },
  {
    id: 'niangao',
    name: '年糕',
    coat: '浅橘',
    opening: '蹲在门口，把自己缩成一个团。',
    arrival: '「冷……让我靠着墙根待一晚。」',
    keepsake: '一小块软年糕',
    keepsakeShort: '软年糕',
    message: '软一点的东西，才扛得住冬天。',
    skin: {
      fur: '#f0c08a',
      furDark: '#d99e62',
      chest: '#ffe9c4',
      tailTip: '#fff3d9',
      eye: '#4a3b2a',
      nose: '#d97f73',
      blush: '#f2bfa8',
      pattern: 'solid',
    },
  },
  {
    id: 'tuanzi',
    name: '团子',
    coat: '纯白',
    opening: '打了两个喷嚏才肯进来。',
    arrival: '「阿嚏……我能进来暖和一下吗？」',
    keepsake: '一颗白绒绒的毛球',
    keepsakeShort: '白毛球',
    message: '今晚不用坚强了。',
    skin: {
      fur: '#fdfaf4',
      furDark: '#eadfd0',
      chest: '#ffffff',
      tailTip: '#ffffff',
      eye: '#4a3b2a',
      nose: '#e0a094',
      blush: '#f4ccc0',
      pattern: 'solid',
    },
  },
  {
    id: 'zhima',
    name: '芝麻',
    coat: '狸花',
    opening: '追一只蛾子，追到了你门口。',
    arrival: '「那只蛾子飞没影了，我就先借你这儿待着。」',
    keepsake: '一根翘起来的胡须',
    keepsakeShort: '翘起来的胡须',
    message: '明天还有想追的东西，就还不错。',
    skin: {
      fur: '#cbae7d',
      furDark: '#a98a5c',
      chest: '#f7ead2',
      tailTip: '#8a6f4d',
      eye: '#4a3b2a',
      nose: '#c97e72',
      blush: '#e0b49d',
      pattern: 'tabby',
    },
  },
  {
    id: 'tangshuang',
    name: '糖霜',
    coat: '银白',
    opening: '毛上落了一层很细的霜。',
    arrival: '「外面好冷，我的胡子都结霜了。」',
    keepsake: '一小撮没化的霜',
    keepsakeShort: '没化的霜',
    message: '冷过的人，更知道哪里暖。',
    skin: {
      fur: '#e9e6de',
      furDark: '#cfc9bb',
      chest: '#ffffff',
      tailTip: '#ffffff',
      eye: '#4a3b2a',
      nose: '#d99a8a',
      blush: '#eec7bc',
      pattern: 'solid',
    },
  },
  {
    id: 'meiqiu',
    name: '煤球',
    coat: '全黑',
    opening: '黑得只看得见两只眼睛。',
    arrival: '「看不见我没关系，我在呢。」',
    keepsake: '一颗小小的黑曜石',
    keepsakeShort: '黑曜石',
    message: '黑一点也没关系，我一直在这儿。',
    skin: {
      fur: '#3b3630',
      furDark: '#2c2723',
      chest: '#57504a',
      tailTip: '#57504a',
      eye: '#f5d79a',
      nose: '#8a6f66',
      blush: '#6b5f58',
      pattern: 'solid',
    },
  },
  {
    id: 'yuntun',
    name: '云吞',
    coat: '奶牛猫',
    opening: '它说它迷路了，其实只是想进来。',
    arrival: '「我好像迷路了……这里有空位吗？」',
    keepsake: '一张折坏的小纸船',
    keepsakeShort: '小纸船',
    message: '迷路也算一种到达。',
    skin: {
      fur: '#fbf6ec',
      furDark: '#4a3b2a',
      chest: '#ffffff',
      tailTip: '#4a3b2a',
      eye: '#4a3b2a',
      nose: '#e0a094',
      blush: '#f4ccc0',
      pattern: 'bicolor',
    },
  },
]

export type BedId = 'moonBox' | 'cloudCushion' | 'windowBlanket'
export type LightId = 'lamp' | 'fireplace' | 'moonlight'
export type GiftId = 'milk' | 'fish' | 'hand'

export interface RoomOption<T extends string> {
  id: T
  label: string
  shortLabel: string
  description: string
  reaction: string
}

export const BED_OPTIONS: RoomOption<BedId>[] = [
  {
    id: 'moonBox',
    label: '月亮纸箱',
    shortLabel: '月亮纸箱',
    description: '一个铺着软布的纸箱，边上画了一弯月亮。',
    reaction: '它钻进纸箱，转了两圈才躺下，只露出两只耳朵。',
  },
  {
    id: 'cloudCushion',
    label: '云朵软垫',
    shortLabel: '云朵软垫',
    description: '一块厚厚的软垫，踩上去会陷下去一点。',
    reaction: '它在软垫上转了两圈才躺下，爪子先陷了进去。',
  },
  {
    id: 'windowBlanket',
    label: '窗边的旧毛毯',
    shortLabel: '窗边旧毛毯',
    description: '一条洗得很软的旧毛毯，就铺在窗边。',
    reaction: '它趴在毛毯上，望着窗外，尾巴轻轻搭在毯子边。',
  },
]

export const LIGHT_OPTIONS: RoomOption<LightId>[] = [
  {
    id: 'lamp',
    label: '一盏小夜灯',
    shortLabel: '小夜灯',
    description: '暖黄的光落在墙上，屋子一下子安静下来。',
    reaction: '灯亮起来的那一刻，它眯起眼睛，耳朵松了下来。',
  },
  {
    id: 'fireplace',
    label: '壁炉的余光',
    shortLabel: '壁炉光',
    description: '壁炉里只剩一点余烬，火光轻轻晃着。',
    reaction: '它凑近壁炉蹲下，毛尖被火光染成了一点金色。',
  },
  {
    id: 'moonlight',
    label: '不开灯，只留月光',
    shortLabel: '只留月光',
    description: '不留灯，只有窗外的月亮照进来。',
    reaction: '月光把它的影子拉得很长，它安静地看着窗外。',
  },
]

export const GIFT_OPTIONS: RoomOption<GiftId>[] = [
  {
    id: 'milk',
    label: '温牛奶',
    shortLabel: '温牛奶',
    description: '一小碗温牛奶，放在它面前。',
    reaction: '它低头舔了两口，又抬头看你，胡子沾了一圈奶。',
  },
  {
    id: 'fish',
    label: '一条小鱼干',
    shortLabel: '小鱼干',
    description: '一条香香的小鱼干，递到它嘴边。',
    reaction: '它一口咬住，嚼得很慢，像在认真记住这个味道。',
  },
  {
    id: 'hand',
    label: '什么都不给，只伸出手',
    shortLabel: '一个拥抱',
    description: '不给吃的，只把手慢慢伸过去。',
    reaction: '它走过来，把额头轻轻抵在你手背上。',
  },
]

export interface RoomChoices {
  bed: BedId
  light: LightId
  gift: GiftId
}

export function getNightCat(id: CatId): NightCat {
  return NIGHT_CATS.find((cat) => cat.id === id) ?? NIGHT_CATS[0]
}

export function getBed(option: BedId): RoomOption<BedId> {
  return BED_OPTIONS.find((item) => item.id === option) ?? BED_OPTIONS[0]
}

export function getLight(option: LightId): RoomOption<LightId> {
  return LIGHT_OPTIONS.find((item) => item.id === option) ?? LIGHT_OPTIONS[0]
}

export function getGift(option: GiftId): RoomOption<GiftId> {
  return GIFT_OPTIONS.find((item) => item.id === option) ?? GIFT_OPTIONS[0]
}

export function buildRoomSummary(choices: RoomChoices): string {
  return [
    getBed(choices.bed).shortLabel,
    getLight(choices.light).shortLabel,
    getGift(choices.gift).shortLabel,
  ].join(' · ')
}

export function buildReaction(choices: RoomChoices): string {
  return [
    getBed(choices.bed).reaction,
    getLight(choices.light).reaction,
    getGift(choices.gift).reaction,
  ].join(' ')
}

export function buildGiftMemory(gift: GiftId): string {
  if (gift === 'milk') {
    return '上次你给我的那碗温牛奶，我一直记着。'
  }

  if (gift === 'fish') {
    return '上次你给我的那条小鱼干，我记着呢。'
  }

  return '上次你把手伸过来，它就靠在那儿了。'
}
