/**
 * 9:16 治愈档案海报（1080x1920），Canvas V2 本机绘制。
 * 用户照片只在本次绘制里读取，不上传、不外发。
 */
import Taro from '@tarojs/taro'
import { BRAND, CAT_SKINS, type HealingType, type MoodId } from '@/constants/healing-cats'

const W = 1080
const H = 1920

type Ctx = CanvasRenderingContext2D

type CanvasImage = {
  src: string
  width: number
  height: number
  onload: (() => void) | null
  onerror: ((err?: unknown) => void) | null
}

type CanvasNode = {
  width: number
  height: number
  getContext: (type: '2d') => Ctx
  createImage: () => CanvasImage
  toDataURL: (type?: string) => string
}

export interface PosterInput {
  canvasId: string
  catName: string
  type: HealingType
  photoPath?: string
  residentMood: MoodId
}

function getCanvasNode(canvasId: string): Promise<CanvasNode> {
  return new Promise((resolve, reject) => {
    const query = (Taro as unknown as { createSelectorQuery: () => any }).createSelectorQuery()
    query
      .select(`#${canvasId}`)
      .fields({ node: true, size: true })
      .exec((res: any[]) => {
        const node = res && res[0] && res[0].node
        if (!node) {
          reject(new Error('canvas node not ready'))
          return
        }
        resolve(node as CanvasNode)
      })
  })
}

function loadImage(node: CanvasNode, src: string): Promise<CanvasImage> {
  return new Promise((resolve, reject) => {
    const img = node.createImage()
    img.onload = () => resolve(img)
    img.onerror = (err) => reject(err || new Error('image decode failed'))
    img.src = src
  })
}

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function wrapText(ctx: Ctx, text: string, maxWidth: number): string[] {
  const lines: string[] = []
  let current = ''
  for (const char of text) {
    const next = current + char
    if (ctx.measureText(next).width > maxWidth && current) {
      lines.push(current)
      current = char
    } else {
      current = next
    }
  }
  if (current) lines.push(current)
  return lines
}

/** 暖纸底纹：固定种子，保证每次导出一致 */
function paperGrain(ctx: Ctx, seed: number) {
  let s = seed
  const rand = () => {
    s = (s * 1103515245 + 12345) % 2147483648
    return s / 2147483648
  }
  ctx.save()
  ctx.globalAlpha = 0.05
  ctx.fillStyle = BRAND.ink
  for (let i = 0; i < 380; i += 1) {
    const x = rand() * W
    const y = rand() * H
    const r = rand() * 2.6
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

/** 无照片时在海报上画原住民猫，和落地页同一套配色 */
function drawResidentCat(ctx: Ctx, mood: MoodId, cx: number, cy: number, r: number) {
  const skin = CAT_SKINS[mood]
  ctx.save()
  ctx.fillStyle = skin.fur
  ctx.beginPath()
  ctx.moveTo(cx - r * 0.62, cy - r * 0.52)
  ctx.lineTo(cx - r * 0.2, cy - r * 0.95)
  ctx.lineTo(cx - r * 0.1, cy - r * 0.42)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(cx + r * 0.62, cy - r * 0.52)
  ctx.lineTo(cx + r * 0.2, cy - r * 0.95)
  ctx.lineTo(cx + r * 0.1, cy - r * 0.42)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(cx, cy, r * 0.86, r * 0.76, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = skin.blush
  ctx.beginPath()
  ctx.ellipse(cx - r * 0.45, cy + r * 0.2, r * 0.17, r * 0.1, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(cx + r * 0.45, cy + r * 0.2, r * 0.17, r * 0.1, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = skin.ink
  ctx.beginPath()
  ctx.ellipse(cx - r * 0.3, cy - r * 0.02, r * 0.07, r * 0.1, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(cx + r * 0.3, cy - r * 0.02, r * 0.07, r * 0.1, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = skin.nose
  ctx.beginPath()
  ctx.ellipse(cx, cy + r * 0.2, r * 0.09, r * 0.065, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

export async function drawPoster(input: PosterInput): Promise<CanvasNode> {
  const node = await getCanvasNode(input.canvasId)
  node.width = W
  node.height = H
  const ctx = node.getContext('2d')
  const { palette } = input.type

  ctx.fillStyle = palette.base
  ctx.fillRect(0, 0, W, H)
  paperGrain(ctx, 20261206)

  ctx.fillStyle = palette.deep
  roundRect(ctx, 72, 120, W - 144, 300, 56)
  ctx.fill()

  ctx.fillStyle = palette.ink
  ctx.font = '38px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('治愈猫咪世界 · 今日档案', W / 2, 232)
  ctx.font = 'bold 64px sans-serif'
  ctx.fillText(input.type.scene, W / 2, 330)

  const frameX = 130
  const frameY = 470
  const frameW = W - 260
  const frameH = 820
  ctx.fillStyle = palette.soft
  roundRect(ctx, frameX, frameY, frameW, frameH, 64)
  ctx.fill()

  if (input.photoPath) {
    try {
      const img = await loadImage(node, input.photoPath)
      const pad = 28
      const boxX = frameX + pad
      const boxY = frameY + pad
      const boxW = frameW - pad * 2
      const boxH = frameH - pad * 2
      const scale = Math.max(boxW / img.width, boxH / img.height)
      const drawW = img.width * scale
      const drawH = img.height * scale
      ctx.save()
      roundRect(ctx, boxX, boxY, boxW, boxH, 48)
      ctx.clip()
      ctx.drawImage(img as unknown as CanvasImageSource, boxX + (boxW - drawW) / 2, boxY + (boxH - drawH) / 2, drawW, drawH)
      ctx.restore()
    } catch {
      drawResidentCat(ctx, input.residentMood, W / 2, frameY + frameH / 2, 260)
    }
  } else {
    drawResidentCat(ctx, input.residentMood, W / 2, frameY + frameH / 2, 260)
  }

  ctx.textAlign = 'center'
  ctx.fillStyle = palette.ink
  ctx.font = 'bold 78px sans-serif'
  ctx.fillText(input.catName, W / 2, 1420)

  const chipText = input.type.typeName
  ctx.font = '40px sans-serif'
  const chipW = ctx.measureText(chipText).width + 72
  ctx.fillStyle = palette.chip
  roundRect(ctx, (W - chipW) / 2, 1458, chipW, 76, 38)
  ctx.fill()
  ctx.fillStyle = palette.ink
  ctx.fillText(chipText, W / 2, 1508)

  ctx.font = '44px sans-serif'
  ctx.fillStyle = BRAND.inkSoft
  const lines = wrapText(ctx, input.type.line, W - 280)
  lines.forEach((line, index) => {
    ctx.fillText(line, W / 2, 1620 + index * 64)
  })

  ctx.fillStyle = palette.deep
  ctx.fillRect(W / 2 - 60, 1752, 120, 3)
  ctx.font = '38px sans-serif'
  ctx.fillStyle = BRAND.ink
  ctx.fillText(BRAND.posterFooter, W / 2, 1830)

  return node
}

export async function savePosterToAlbum(input: PosterInput): Promise<string> {
  const node = await drawPoster(input)
  const dataURL = node.toDataURL('image/png')
  const base64 = dataURL.slice(dataURL.indexOf(',') + 1)
  const runtime = Taro as unknown as {
    env?: { USER_DATA_PATH?: string }
    getFileSystemManager: () => any
    saveImageToPhotosAlbum: (opts: any) => void
  }
  const dir = (runtime.env && runtime.env.USER_DATA_PATH) || 'ttfile://user'
  const filePath = `${dir}/healing-cat-${Date.now()}.png`
  const fs = runtime.getFileSystemManager()
  await new Promise((resolve, reject) => {
    fs.writeFile({ filePath, data: base64, encoding: 'base64', success: resolve, fail: reject })
  })
  await new Promise((resolve, reject) => {
    runtime.saveImageToPhotosAlbum({ filePath, success: resolve, fail: reject })
  })
  return filePath
}
