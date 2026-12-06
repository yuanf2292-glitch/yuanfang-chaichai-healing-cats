import Taro from '@tarojs/taro'
import {
  BRAND,
  buildGiftMemory,
  buildRoomSummary,
  getNightCat,
  type CatId,
  type RoomChoices,
} from '@/constants/night-house'

const POSTER_WIDTH = 1080
const POSTER_HEIGHT = 1920

type PosterContext = CanvasRenderingContext2D

interface PosterCanvasNode {
  width: number
  height: number
  getContext: (type: '2d') => PosterContext
}

interface SelectorResult {
  node?: PosterCanvasNode
}

interface SelectorQuery {
  select: (selector: string) => {
    fields: (
      fields: { node: boolean; size: boolean },
      callback: (result: SelectorResult) => void,
    ) => void
  }
  exec: (callback: (results: SelectorResult[]) => void) => void
}

interface CanvasRuntime {
  createSelectorQuery?: () => SelectorQuery
  canvasToTempFilePath?: (options: {
    canvas: PosterCanvasNode
    canvasId: string
    x: number
    y: number
    width: number
    height: number
    destWidth: number
    destHeight: number
    fileType: string
    success: (result: { tempFilePath: string }) => void
    fail: (error: unknown) => void
  }) => void
  saveImageToPhotosAlbum?: (options: {
    filePath: string
    success: (result: unknown) => void
    fail: (error: unknown) => void
  }) => void
}

interface NightPosterInput {
  canvasId: string
  catId: CatId
  choices: RoomChoices
  nightNo: number
  returning: boolean
}

function getRuntime(): CanvasRuntime {
  return Taro as unknown as CanvasRuntime
}

function roundedRectangle(
  context: PosterContext,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const safeRadius = Math.max(
    0,
    Math.min(radius, width / 2, height / 2),
  )

  context.beginPath()
  context.moveTo(x + safeRadius, y)
  context.lineTo(x + width - safeRadius, y)
  context.quadraticCurveTo(x + width, y, x + width, y + safeRadius)
  context.lineTo(x + width, y + height - safeRadius)
  context.quadraticCurveTo(
    x + width,
    y + height,
    x + width - safeRadius,
    y + height,
  )
  context.lineTo(x + safeRadius, y + height)
  context.quadraticCurveTo(x, y + height, x, y + height - safeRadius)
  context.lineTo(x, y + safeRadius)
  context.quadraticCurveTo(x, y, x + safeRadius, y)
  context.closePath()
}

function fillRoundedRectangle(
  context: PosterContext,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  color: string,
) {
  context.fillStyle = color
  roundedRectangle(context, x, y, width, height, radius)
  context.fill()
}

function drawPaperTexture(context: PosterContext) {
  context.save()
  context.globalAlpha = 0.5
  context.fillStyle = 'rgba(74, 59, 42, 0.05)'

  for (let index = 0; index < 90; index += 1) {
    const radius = 1 + Math.random() * 2

    context.beginPath()
    context.arc(
      Math.random() * POSTER_WIDTH,
      Math.random() * POSTER_HEIGHT,
      radius,
      0,
      Math.PI * 2,
    )
    context.fill()
  }
  context.restore()
}

function drawCrescentMoon(
  context: PosterContext,
  x: number,
  y: number,
  radius: number,
  cutoutColor: string,
) {
  context.fillStyle = '#f2d999'
  context.beginPath()
  context.arc(x, y, radius, 0, Math.PI * 2)
  context.fill()

  context.fillStyle = cutoutColor
  context.beginPath()
  context.arc(
    x + radius * 0.42,
    y - radius * 0.18,
    radius * 0.86,
    0,
    Math.PI * 2,
  )
  context.fill()
}

function drawNightHeader(
  context: PosterContext,
  input: NightPosterInput,
) {
  context.fillStyle = BRAND.night
  context.fillRect(0, 0, POSTER_WIDTH, 390)

  drawCrescentMoon(
    context,
    882,
    112,
    68,
    BRAND.night,
  )

  context.save()
  context.globalAlpha = 0.46
  context.fillStyle = '#b9c5ce'

  for (let index = 0; index < 9; index += 1) {
    context.save()
    context.translate(
      92 + index * 116,
      102 + (index % 3) * 70,
    )
    context.rotate(0.25)
    context.fillRect(0, 0, 4, 72)
    context.restore()
  }

  context.restore()

  context.textAlign = 'left'
  context.textBaseline = 'alphabetic'
  context.fillStyle = '#fff8e9'
  context.font = '38px sans-serif'
  context.fillText(`第 ${input.nightNo} 夜`, 86, 105)

  context.font = 'bold 70px sans-serif'
  context.fillText(
    input.returning ? '它第二次来了' : '借宿证明',
    86,
    190,
  )

  context.fillStyle = '#d9cdb9'
  context.font = '34px sans-serif'
  context.fillText(
    '远方小屋 · 今晚有猫敲门',
    86,
    254,
  )
}

function drawWindow(context: PosterContext) {
  const x = 108
  const y = 430
  const width = 374
  const height = 482
  const border = 24

  fillRoundedRectangle(
    context,
    x,
    y,
    width,
    height,
    18,
    '#765137',
  )

  context.fillStyle = '#293849'
  context.fillRect(
    x + border,
    y + border,
    width - border * 2,
    height - border * 2,
  )

  drawCrescentMoon(
    context,
    x + width - 94,
    y + 96,
    38,
    '#293849',
  )

  context.fillStyle = '#fff0bd'
  context.beginPath()
  context.arc(x + 92, y + 110, 5, 0, Math.PI * 2)
  context.fill()
  context.beginPath()
  context.arc(x + 236, y + 192, 4, 0, Math.PI * 2)
  context.fill()

  context.fillStyle = '#765137'
  context.fillRect(
    x + width / 2 - 9,
    y + 18,
    18,
    height - 36,
  )
  context.fillRect(
    x + 18,
    y + height / 2 - 9,
    width - 36,
    18,
  )

  context.fillStyle = '#d8a66c'
  context.beginPath()
  context.moveTo(x - 12, y - 10)
  context.lineTo(x + 88, y - 10)
  context.lineTo(x + 62, y + height + 28)
  context.lineTo(x - 12, y + height + 28)
  context.closePath()
  context.fill()

  context.beginPath()
  context.moveTo(x + width - 88, y - 10)
  context.lineTo(x + width + 12, y - 10)
  context.lineTo(x + width + 12, y + height + 28)
  context.lineTo(x + width - 62, y + height + 28)
  context.closePath()
  context.fill()
}

function drawShelf(context: PosterContext) {
  fillRoundedRectangle(
    context,
    738,
    602,
    224,
    18,
    9,
    '#8d6846',
  )

  context.fillStyle = '#9b6758'
  context.fillRect(774, 528, 30, 74)

  context.fillStyle = '#65745c'
  context.fillRect(812, 542, 30, 60)

  fillRoundedRectangle(
    context,
    888,
    554,
    42,
    48,
    14,
    '#c2845d',
  )
  context.strokeStyle = '#6f7955'
  context.lineWidth = 5
  context.beginPath()
  context.moveTo(910, 554)
  context.lineTo(910, 506)
  context.stroke()

  context.fillStyle = '#7b875e'
  context.beginPath()
  context.ellipse(
    928,
    520,
    24,
    11,
    -0.35,
    0,
    Math.PI * 2,
  )
  context.fill()
}

function drawNightLight(context: PosterContext) {
  context.save()

  context.fillStyle = 'rgba(245, 215, 154, 0.18)'
  context.beginPath()
  context.arc(844, 716, 190, 0, Math.PI * 2)
  context.fill()

  fillRoundedRectangle(
    context,
    780,
    564,
    128,
    96,
    34,
    '#e4b45d',
  )

  context.fillStyle = '#7f5b3b'
  context.fillRect(838, 638, 14, 128)

  fillRoundedRectangle(
    context,
    798,
    780,
    94,
    20,
    10,
    '#7f5b3b',
  )

  context.restore()
}

function drawFireplace(context: PosterContext) {
  fillRoundedRectangle(
    context,
    694,
    634,
    266,
    278,
    18,
    '#8b5e45',
  )

  fillRoundedRectangle(
    context,
    674,
    614,
    306,
    30,
    15,
    '#6f4935',
  )

  context.fillStyle = '#3f302a'
  context.beginPath()
  context.arc(
    827,
    812,
    82,
    Math.PI,
    Math.PI * 2,
  )
  context.lineTo(909, 893)
  context.lineTo(745, 893)
  context.closePath()
  context.fill()

  context.strokeStyle = '#6f4935'
  context.lineWidth = 14
  context.lineCap = 'round'
  context.beginPath()
  context.moveTo(770, 872)
  context.lineTo(884, 872)
  context.stroke()
  context.beginPath()
  context.moveTo(786, 846)
  context.lineTo(868, 846)
  context.stroke()

  context.fillStyle = '#e8a244'
  context.beginPath()
  context.moveTo(828, 760)
  context.quadraticCurveTo(776, 824, 800, 862)
  context.quadraticCurveTo(828, 888, 856, 862)
  context.quadraticCurveTo(880, 824, 828, 760)
  context.fill()

  context.fillStyle = '#f0c86a'
  context.beginPath()
  context.moveTo(828, 804)
  context.quadraticCurveTo(800, 840, 830, 800)
  context.quadraticCurveTo(858, 840, 828, 864)
  context.fill()
}

function drawMoonlight(context: PosterContext) {
  context.save()
  context.fillStyle = 'rgba(222, 228, 212, 0.2)'
  context.beginPath()
  context.moveTo(166, 760)
  context.lineTo(436, 760)
  context.lineTo(760, 1120)
  context.lineTo(310, 1120)
  context.closePath()
  context.fill()
  context.restore()
}

function drawRoomBackground(
  context: PosterContext,
  choices: RoomChoices,
) {
  const roomX = 58
  const roomY = 350
  const roomWidth = POSTER_WIDTH - 116
  const roomHeight = 910

  fillRoundedRectangle(
    context,
    roomX,
    roomY,
    roomWidth,
    roomHeight,
    54,
    choices.light === 'moonlight'
      ? '#eadfcd'
      : choices.light === 'fireplace'
        ? '#f3dfc0'
        : '#f6e6ca',
  )

  context.save()
  roundedRectangle(
    context,
    roomX,
    roomY,
    roomWidth,
    roomHeight,
    54,
  )
  context.clip()

  drawWindow(context)
  drawShelf(context)

  if (choices.light === 'lamp') {
    drawNightLight(context)
  }

  if (choices.light === 'fireplace') {
    drawFireplace(context)
  }

  if (choices.light === 'moonlight') {
    drawMoonlight(context)
  }

  context.fillStyle = '#bc8c5f'
  context.fillRect(
    roomX,
    906,
    roomWidth,
    roomY + roomHeight - 906,
  )

  context.strokeStyle = 'rgba(102, 69, 42, 0.18)'
  context.lineWidth = 4
  context.beginPath()
  context.moveTo(roomX, 1010)
  context.lineTo(roomX + roomWidth, 1010)
  context.stroke()
  context.beginPath()
  context.moveTo(roomX, 1142)
  context.lineTo(roomX + roomWidth, 1142)
  context.stroke()

  context.fillStyle = '#e8cfad'
  context.beginPath()
  context.ellipse(
    518,
    1120,
    390,
    120,
    0,
    0,
    Math.PI * 2,
  )
  context.fill()

  context.restore()
}

function drawBoxBed(context: PosterContext) {
  fillRoundedRectangle(
    context,
    214,
    976,
    480,
    230,
    24,
    '#b98652',
  )

  context.fillStyle = '#c99862'
  context.save()
  context.translate(230, 970)
  context.rotate(-0.08)
  fillRoundedRectangle(
    context,
    0,
    0,
    246,
    54,
    10,
    '#c99862',
  )
  context.restore()

  context.save()
  context.translate(456, 950)
  context.rotate(0.08)
  fillRoundedRectangle(
    context,
    0,
    0,
    246,
    54,
    10,
    '#c99862',
  )
  context.restore()

  context.fillStyle = '#efd79b'
  context.beginPath()
  context.arc(624, 1052, 34, 0, Math.PI * 2)
  context.fill()

  context.fillStyle = '#b98652'
  context.beginPath()
  context.arc(638, 1041, 32, 0, Math.PI * 2)
  context.fill()
}

function drawCushionBed(context: PosterContext) {
  context.fillStyle = '#f4e4c9'
  context.beginPath()
  context.ellipse(
    470,
    1104,
    284,
    126,
    0,
    0,
    Math.PI * 2,
  )
  context.fill()

  context.fillStyle = '#d7bd96'
  context.beginPath()
  context.arc(380, 1088, 13, 0, Math.PI * 2)
  context.fill()
  context.beginPath()
  context.arc(560, 1088, 13, 0, Math.PI * 2)
  context.fill()
}

function drawBlanketBed(context: PosterContext) {
  fillRoundedRectangle(
    context,
    186,
    1000,
    566,
    206,
    70,
    '#bf8b6d',
  )

  fillRoundedRectangle(
    context,
    618,
    1000,
    134,
    206,
    48,
    '#d8a68a',
  )

  context.strokeStyle = 'rgba(103, 62, 50, 0.18)'
  context.lineWidth = 5
  context.beginPath()
  context.moveTo(240, 1066)
  context.lineTo(548, 1066)
  context.stroke()
  context.beginPath()
  context.moveTo(240, 1134)
  context.lineTo(548, 1134)
  context.stroke()
}

function drawBed(
  context: PosterContext,
  bed: RoomChoices['bed'],
) {
  if (bed === 'moonBox') {
    drawBoxBed(context)
    return
  }

  if (bed === 'cloudCushion') {
    drawCushionBed(context)
    return
  }

  drawBlanketBed(context)
}

function drawMilk(context: PosterContext) {
  context.fillStyle = '#e3c8a0'
  context.beginPath()
  context.ellipse(
    828,
    1164,
    82,
    38,
    0,
    0,
    Math.PI * 2,
  )
  context.fill()

  context.fillStyle = '#fff9e8'
  context.beginPath()
  context.ellipse(
    828,
    1156,
    64,
    25,
    0,
    0,
    Math.PI * 2,
  )
  context.fill()

  context.strokeStyle = 'rgba(255, 250, 232, 0.72)'
  context.lineWidth = 5
  context.lineCap = 'round'
  context.beginPath()
  context.moveTo(804, 1116)
  context.quadraticCurveTo(790, 1084, 808, 1054)
  context.stroke()
  context.beginPath()
  context.moveTo(846, 1112)
  context.quadraticCurveTo(860, 1080, 844, 1048)
  context.stroke()
}

function drawFish(context: PosterContext) {
  context.fillStyle = '#c98958'
  context.beginPath()
  context.ellipse(
    822,
    1152,
    82,
    32,
    -0.12,
    0,
    Math.PI * 2,
  )
  context.fill()

  context.beginPath()
  context.moveTo(892, 1150)
  context.lineTo(952, 1114)
  context.lineTo(950, 1182)
  context.closePath()
  context.fill()

  context.fillStyle = BRAND.ink
  context.beginPath()
  context.arc(778, 1139, 6, 0, Math.PI * 2)
  context.fill()
}

function drawHand(context: PosterContext) {
  fillRoundedRectangle(
    context,
    746,
    1130,
    236,
    48,
    24,
    '#e4b39a',
  )

  fillRoundedRectangle(
    context,
    858,
    1112,
    124,
    86,
    30,
    '#e4b39a',
  )
}

function drawGift(
  context: PosterContext,
  gift: RoomChoices['gift'],
) {
  if (gift === 'milk') {
    drawMilk(context)
    return
  }

  if (gift === 'fish') {
    drawFish(context)
    return
  }

  drawHand(context)
}

function drawCatEars(
  context: PosterContext,
  radius: number,
  fur: string,
  blush: string,
) {
  context.fillStyle = fur

  context.beginPath()
  context.moveTo(-radius * 0.66, -radius * 0.34)
  context.lineTo(-radius * 0.35, -radius * 1.04)
  context.lineTo(-radius * 0.04, -radius * 0.42)
  context.closePath()
  context.fill()

  context.beginPath()
  context.moveTo(radius * 0.66, -radius * 0.34)
  context.lineTo(radius * 0.35, -radius * 1.04)
  context.lineTo(radius * 0.04, -radius * 0.42)
  context.closePath()
  context.fill()

  context.fillStyle = blush

  context.beginPath()
  context.moveTo(-radius * 0.54, -radius * 0.42)
  context.lineTo(-radius * 0.35, -radius * 0.84)
  context.lineTo(-radius * 0.16, -radius * 0.45)
  context.closePath()
  context.fill()

  context.beginPath()
  context.moveTo(radius * 0.54, -radius * 0.42)
  context.lineTo(radius * 0.35, -radius * 0.84)
  context.lineTo(radius * 0.16, -radius * 0.45)
  context.closePath()
  context.fill()
}

function drawCatPattern(
  context: PosterContext,
  catId: CatId,
  radius: number,
) {
  const { skin } = getNightCat(catId)

  if (skin.pattern === 'solid') return

  context.fillStyle = skin.furDark

  if (skin.pattern === 'tuxedo') {
    context.beginPath()
    context.ellipse(
      0,
      -radius * 0.28,
      radius * 0.8,
      radius * 0.48,
      0,
      Math.PI,
      Math.PI * 2,
    )
    context.lineTo(radius * 0.8, -radius * 0.02)
    context.lineTo(-radius * 0.8, -radius * 0.02)
    context.closePath()
    context.fill()
    return
  }

  if (skin.pattern === 'bicolor') {
    context.beginPath()
    context.ellipse(
      radius * 0.34,
      -radius * 0.38,
      radius * 0.35,
      radius * 0.3,
      0.18,
      0,
      Math.PI * 2,
    )
    context.fill()
    return
  }

  context.lineWidth = radius * 0.09
  context.lineCap = 'round'
  context.strokeStyle = skin.furDark

  context.beginPath()
  context.moveTo(-radius * 0.28, -radius * 0.66)
  context.lineTo(-radius * 0.2, -radius * 0.4)
  context.stroke()

  context.beginPath()
  context.moveTo(0, -radius * 0.72)
  context.lineTo(0, -radius * 0.4)
  context.stroke()

  context.beginPath()
  context.moveTo(radius * 0.28, -radius * 0.66)
  context.lineTo(radius * 0.2, -radius * 0.4)
  context.stroke()
}

function drawCat(
  context: PosterContext,
  catId: CatId,
  centerX: number,
  centerY: number,
  scale: number,
) {
  const { skin } = getNightCat(catId)
  const radius = 150 * scale

  context.save()
  context.translate(centerX, centerY)

  context.fillStyle = skin.furDark
  context.beginPath()
  context.ellipse(
    radius * 0.72,
    radius * 0.72,
    radius * 0.75,
    radius * 0.24,
    -0.2,
    0,
    Math.PI * 2,
  )
  context.fill()

  context.fillStyle = skin.tailTip
  context.beginPath()
  context.ellipse(
    radius * 1.2,
    radius * 0.58,
    radius * 0.25,
    radius * 0.21,
    -0.2,
    0,
    Math.PI * 2,
  )
  context.fill()

  context.fillStyle = skin.fur
  context.beginPath()
  context.ellipse(
    0,
    radius * 0.48,
    radius * 0.82,
    radius * 0.72,
    0,
    0,
    Math.PI * 2,
  )
  context.fill()

  drawCatEars(
    context,
    radius,
    skin.fur,
    skin.blush,
  )

  context.fillStyle = skin.fur
  context.beginPath()
  context.ellipse(
    0,
    -radius * 0.05,
    radius * 0.88,
    radius * 0.76,
    0,
    0,
    Math.PI * 2,
  )
  context.fill()

  drawCatPattern(context, catId, radius)

  context.fillStyle = skin.blush
  context.beginPath()
  context.ellipse(
    -radius * 0.14,
    radius * 0.14,
    radius * 0.2,
    radius * 0.14,
    0,
    0,
    Math.PI * 2,
  )
  context.fill()
  context.beginPath()
  context.ellipse(
    radius * 0.14,
    radius * 0.14,
    radius * 0.2,
    radius * 0.14,
    0,
    0,
    Math.PI * 2,
  )
  context.fill()

  context.fillStyle = skin.eye
  context.beginPath()
  context.ellipse(
    -radius * 0.31,
    -radius * 0.08,
    radius * 0.07,
    radius * 0.1,
    0,
    0,
    Math.PI * 2,
  )
  context.fill()
  context.beginPath()
  context.ellipse(
    radius * 0.31,
    -radius * 0.08,
    radius * 0.07,
    radius * 0.1,
    0,
    0,
    Math.PI * 2,
  )
  context.fill()

  context.fillStyle = skin.nose
  context.beginPath()
  context.ellipse(
    0,
    radius * 0.14,
    radius * 0.09,
    radius * 0.065,
    0,
    0,
    Math.PI * 2,
  )
  context.fill()

  context.strokeStyle = skin.eye
  context.lineWidth = Math.max(3, radius * 0.025)
  context.lineCap = 'round'
  context.beginPath()
  context.moveTo(0, radius * 0.2)
  context.quadraticCurveTo(
    -radius * 0.05,
    radius * 0.27,
    -radius * 0.12,
    radius * 0.24,
  )
  context.stroke()
  context.beginPath()
  context.moveTo(0, radius * 0.2)
  context.quadraticCurveTo(
    radius * 0.05,
    radius * 0.27,
    radius * 0.12,
    radius * 0.24,
  )
  context.stroke()

  context.restore()
}

function splitTextByWidth(
  context: PosterContext,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = []
  let currentLine = ''

  for (const character of text) {
    const candidate = currentLine ? `${currentLine}${character}` : character

    if (context.measureText(candidate).width > maxWidth && currentLine) {
      lines.push(currentLine)
      currentLine = character
    } else {
      currentLine = candidate
    }
  }

  if (currentLine) lines.push(currentLine)
  return lines
}

function drawResultText(
  context: PosterContext,
  input: NightPosterInput,
) {
  const cat = getNightCat(input.catId)

  context.textAlign = 'center'
  context.textBaseline = 'alphabetic'
  context.fillStyle = BRAND.ink
  context.font = 'bold 80px sans-serif'
  context.fillText(cat.name, POSTER_WIDTH / 2, 1384)

  const summary = buildRoomSummary(input.choices)
  context.font = '32px sans-serif'
  const summaryWidth = Math.min(
    POSTER_WIDTH - 160,
    context.measureText(summary).width + 76,
  )

  fillRoundedRectangle(
    context,
    (POSTER_WIDTH - summaryWidth) / 2,
    1432,
    summaryWidth,
    76,
    38,
    BRAND.cream,
  )

  context.fillStyle = BRAND.inkSoft
  context.fillText(summary, POSTER_WIDTH / 2, 1480)

  const message = buildGiftMemory(input.choices.gift)
  context.font = '34px sans-serif'
  const messageLines = splitTextByWidth(
    context,
    message,
    POSTER_WIDTH - 220,
  )

  messageLines.forEach((line, index) => {
    context.fillText(line, POSTER_WIDTH / 2, 1580 + index * 52)
  })

  context.fillStyle = BRAND.inkSoft
  context.font = '34px sans-serif'
  context.fillText(cat.message, POSTER_WIDTH / 2, 1680)

  context.fillStyle = BRAND.inkSoft
  context.font = '34px sans-serif'
  context.fillText(
    `它留下了${cat.keepsake}`,
    POSTER_WIDTH / 2,
    1730,
  )

  fillRoundedRectangle(
    context,
    POSTER_WIDTH / 2 - 62,
    1784,
    124,
    4,
    2,
    BRAND.gold,
  )

  context.fillStyle = BRAND.ink
  context.font = '36px sans-serif'
  context.fillText(
    BRAND.posterFooter,
    POSTER_WIDTH / 2,
    1858,
  )
}

function queryCanvasNode(
  canvasId: string,
): Promise<PosterCanvasNode> {
  return new Promise((resolve, reject) => {
    const runtime = getRuntime()

    if (typeof runtime.createSelectorQuery !== 'function') {
      reject(new Error('selector query is unavailable'))
      return
    }

    const query = runtime.createSelectorQuery()
    let callbackNode: PosterCanvasNode | undefined

    query
      .select(`#${canvasId}`)
      .fields(
        {
          node: true,
          size: true,
        },
        (result) => {
          callbackNode = result?.node
        },
      )

    query.exec((results) => {
      const node = callbackNode || results?.[0]?.node

      if (!node) {
        reject(new Error('poster canvas is not ready'))
        return
      }

      resolve(node)
    })
  })
}

function waitForPaint(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 80)
  })
}

function canvasToTemporaryFile(
  canvasId: string,
  canvas: PosterCanvasNode,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const runtime = getRuntime()

    if (typeof runtime.canvasToTempFilePath !== 'function') {
      reject(new Error('canvas export is unavailable'))
      return
    }

    runtime.canvasToTempFilePath({
      canvas,
      canvasId,
      x: 0,
      y: 0,
      width: POSTER_WIDTH,
      height: POSTER_HEIGHT,
      destWidth: POSTER_WIDTH,
      destHeight: POSTER_HEIGHT,
      fileType: 'png',
      success: (result) => resolve(result.tempFilePath),
      fail: reject,
    })
  })
}

function saveFileToAlbum(filePath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const runtime = getRuntime()

    if (!filePath) {
      reject(new Error('poster file path is empty'))
      return
    }

    if (typeof runtime.saveImageToPhotosAlbum !== 'function') {
      reject(new Error('album save is unavailable'))
      return
    }

    runtime.saveImageToPhotosAlbum({
      filePath,
      success: resolve,
      fail: reject,
    })
  })
}

export async function drawNightPoster(
  input: NightPosterInput,
): Promise<PosterCanvasNode> {
  const canvas = await queryCanvasNode(input.canvasId)

  canvas.width = POSTER_WIDTH
  canvas.height = POSTER_HEIGHT

  const context = canvas.getContext('2d')

  context.clearRect(
    0,
    0,
    POSTER_WIDTH,
    POSTER_HEIGHT,
  )

  context.fillStyle = BRAND.paper
  context.fillRect(
    0,
    0,
    POSTER_WIDTH,
    POSTER_HEIGHT,
  )

  drawPaperTexture(context)
  drawNightHeader(context, input)
  drawRoomBackground(context, input.choices)
  drawBed(context, input.choices.bed)
  drawCat(
    context,
    input.catId,
    472,
    952,
    1,
  )
  drawGift(context, input.choices.gift)
  drawResultText(context, input)

  await waitForPaint()

  return canvas
}

export async function saveNightPoster(
  input: NightPosterInput,
): Promise<string> {
  const canvas = await drawNightPoster(input)
  const temporaryPath = await canvasToTemporaryFile(
    input.canvasId,
    canvas,
  )

  await saveFileToAlbum(temporaryPath)

  return temporaryPath
}
