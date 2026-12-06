import { test, expect } from '../sdk.mjs';

/**
 * 把你家小猫，放进治愈世界 — 兴趣卡 E2E
 *
 * 服务端按用户标识记忆场景偏好（内存态），跨用例持久。
 * 因此卡片切换用例先点击一个"基线场景"建立已知状态，再切换到目标场景，
 * 确保切换动作真实生效、两档截图分别对应不同场景。
 */

// 场景名 → 物语（用于断言切换后文案同步）
const TAGLINE = {
  '云朵牧场': '把烦恼交给云，把呼噜留给你',
  '奶油书房': '慢一点，它把整个下午都借给你',
  '星光夜航': '今夜星星值班，专治睡不着的你',
};

// 场景名 → 示例档案中的称号（用于断言示例档案同步切换）
const SAMPLE_ROLE = {
  '云朵牧场': '云朵打盹官',
  '奶油书房': '奶油伴读官',
  '星光夜航': '星夜守梦官',
};

test('兴趣卡小档初始态与场景切换（343×300）', { tags: ['smoke', 'card'] }, async ({ page }) => {
  await page.open('feed');
  await page.setCardFrame({ width: 343, height: 300 });
  await page.waitForText('云朵牧场');

  await page.assertCardLayout({
    width: 343,
    height: 300,
    contain: ['.healing-scene-name', '.healing-scene-tagline', '.healing-sample', '.healing-chips'],
    disjoint: ['.healing-scene-name', '.healing-scene-tagline', '.healing-sample', '.healing-chips'],
  });

  // 基线：先切到云朵牧场建立已知状态
  await page.getByText('云朵牧场').click();
  await expect(page).toContainText(TAGLINE['云朵牧场']);
  await page.screenshot({ path: 'small-initial.png' });

  // 真实切换：云朵牧场 → 星光夜航
  await page.getByText('星光夜航').click();
  await expect(page).toContainText(TAGLINE['星光夜航']);
  await expect(page).toContainText(SAMPLE_ROLE['星光夜航']);
  await page.screenshot({ path: 'small-switched.png' });
});

test('兴趣卡较高档初始态与场景切换（370×442）', { tags: ['smoke', 'card'] }, async ({ page }) => {
  await page.open('feed');
  await page.setCardFrame({ width: 370, height: 442 });
  await page.waitForText('云朵牧场');

  await page.assertCardLayout({
    width: 370,
    height: 442,
    contain: ['.healing-scene-name', '.healing-scene-tagline', '.healing-sample', '.healing-chips'],
    disjoint: ['.healing-scene-name', '.healing-scene-tagline', '.healing-sample', '.healing-chips'],
  });

  // 基线：先切到奶油书房建立已知状态
  await page.getByText('奶油书房').click();
  await expect(page).toContainText(TAGLINE['奶油书房']);
  await page.screenshot({ path: 'large-initial.png' });

  // 真实切换：奶油书房 → 星光夜航
  await page.getByText('星光夜航').click();
  await expect(page).toContainText(TAGLINE['星光夜航']);
  await expect(page).toContainText(SAMPLE_ROLE['星光夜航']);
  await page.screenshot({ path: 'large-switched.png' });
});

test('宿主入口进入落地页首屏', { tags: ['smoke', 'navigation'] }, async ({ page }) => {
  await page.open('feed');
  await page.waitForText('云朵牧场');
  await page.follow('去治愈世界');
  // 落地页首屏要素（场景偏好可能来自卡内选择，不硬编码具体场景）
  await expect(page).toContainText('上传我家小猫');
  await expect(page).toContainText('1 上传照片');
  await expect(page).toContainText('2 快问三连');
  await expect(page).toContainText('3 生成档案');
  await page.screenshot({ path: 'landing-first.png' });
});

test('卡片选定场景后落地页承接同一场景', { tags: ['smoke', 'navigation'] }, async ({ page }) => {
  await page.open('feed');
  await page.waitForText('云朵牧场');
  // 基线 + 真实选定星光夜航
  await page.getByText('云朵牧场').click();
  await page.getByText('星光夜航').click();
  await expect(page).toContainText(TAGLINE['星光夜航']);
  await page.follow('去治愈世界');
  // 卡上选定后落地页默认选中同一场景，物语同步承接
  await expect(page).toContainText(TAGLINE['星光夜航']);
  await page.screenshot({ path: 'landing-carryover.png' });
});

test('落地页场景切换与三步说明', { tags: ['smoke', 'landing'] }, async ({ page }) => {
  await page.open('landing', { readyText: '上传我家小猫' });
  await expect(page).toContainText('1 上传照片');
  await expect(page).toContainText('2 快问三连');
  await expect(page).toContainText('3 生成档案');

  // 场景切换即时反馈
  await page.getByText('奶油书房').click();
  await expect(page).toContainText(TAGLINE['奶油书房']);
  await page.screenshot({ path: 'landing-switched.png' });
});