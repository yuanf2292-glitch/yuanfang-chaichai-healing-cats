# System

颜色、字号、间距、圆角、字体样式、icon、落地页视觉。禁止未定义值，禁止扩展 token 名。组件里的具体映射优先于「常见约定」。

OpenCard widget 根色见 `widget.md`，不要用落地页浅色规则套 widget。

---

## 通用质量原则

- 同一状态内，相同语义只展示一次；跨状态或卡页重复时，只保留理解当前任务和承接前序结果所必需的内容。不要自行增加用户未要求且不参与体验闭环的功能、信息或装饰。
- 页面可以承载多个功能，但须用位置、字号、颜色和留白区分核心内容、主要操作与辅助信息，避免多个区域同时争夺注意力。
- 按玩法组织进入、操作、反馈、完成或下一状态；不要求所有信息在同一状态同时出现，也不得以控制信息密度为由删除用户要求的功能。
- 风格表达不得降低文字可读性、操作辨识度或布局稳定性。发生冲突时，依次保证玩法成立、交互清晰、内容可读，再补充风格表达。

## Color

强度：950 最高强调 → 400 以下用于边框/背景。优先 Semantic，不要直接拿 Primitive 当组件色。

| Name | Value |
| --- | --- |
| neutral.950 | `rgba(255,255,255,1.00)` |
| neutral.900 | `rgba(255,255,255,0.75)` |
| neutral.800 | `rgba(255,255,255,0.60)` |
| neutral.700 | `rgba(255,255,255,0.50)` |
| neutral.600 | `rgba(255,255,255,0.45)` |
| neutral.500 | `rgba(255,255,255,0.34)` |
| neutral.450 | `rgba(255,255,255,0.20)` |
| neutral.400 | `rgba(255,255,255,0.15)` |
| neutral.300 | `rgba(255,255,255,0.12)` |
| neutral.200 | `rgba(255,255,255,0.08)` |
| neutral.100 | `rgba(255,255,255,0.06)` |
| neutral.050 | `rgba(255,255,255,0.03)` |
| red.950 / 800 / 300 | `rgba(254,44,85, 1.00 / 0.60 / 0.12)` |
| yellow.950 / 300 | `rgba(250,206,21, 1.00 / 0.12)` |
| blue.950 / 300 | `rgba(0,135,255, 1.00 / 0.12)` |
| green.950 / 300 | `rgba(19,193,90, 1.00 / 0.12)` |
| dark.950 / 900 / 800 / 500 | `rgba(22,24,35, 1.00 / 0.75 / 0.60 / 0.34)` |

| Semantic | Value | 用法 |
| --- | --- | --- |
| TextPrimary | neutral.950 | 标题、强调、按钮文字 |
| TextSecondary | neutral.900 | 正文 |
| TextTertiary | neutral.800 | 次要正文 |
| TextTertiary2 / 3 | neutral.700 / 600 | 预留 |
| TextQuaternary | neutral.500 | 装饰、未选中 |
| TextDisabled | neutral.450 | 置灰 |
| TextInversePrimary | dark.950 | 浅底上的文字 |
| TextInverseDisabled | dark.500 | 浅底上的置灰 |
| LinePrimary / Default / Subtle | neutral.500 / 300 / 200 | 强调 / 默认 / 弱边框 |
| BgPrimary / Default / Subtle | neutral.400 / 200 / 100 | 内部强背景 / 默认容器 / 弱背景 |
| StatusWarning / Success / Info / Error | yellow.950 / green.950 / blue.950 / red.950 | 状态 |

落地页浅色文字用 Inverse / `dark.*`。

## Type

禁止 WebFont。正文 `font.system`（iOS PingFang SC / Android 厂商默认），数字 `font.numeric`（DIN Alternate），强调标题 `font.brand`（DouYin Sans）。

| Name | Size / LH | 常见 |
| --- | --- | --- |
| text.2xs … xs | `0.625rem`/`0.875rem`，`0.6875rem`/`0.9375rem` | |
| text.sm / md / lg / xl | `0.75rem`/`1.0625rem`，`0.8125rem`/`1.125rem`，`0.875rem`/`1.25rem`，`0.9375rem`/`1.3125rem` | 辅助 / 正文 |
| text.2xl / 3xl | `1rem`/`1.375rem`，`1.0625rem`/`1.5rem` | 标题 |
| text.4xl / 5xl | `1.25rem`/`1.75rem`，`1.5rem`/`2.125rem` | Hero |
| text.6xl / 7xl | `2rem`/`2.8125rem`，`2.5rem`/`3.5rem` | |

字重：`font.regular` 400 正文；`medium` 500 标题；`semibold` 600 Hero；`bold` 700 预留。

自由文本（组件内部文字以组件为准）。OpenCard 写 CSS 时用下表 rem；组件已写死字号时以组件为准：

| Name | Size | rem / LH | Weight | Family | Color |
| --- | --- | --- | --- | --- | --- |
| title | text.3xl | `1.0625rem`/`1.5rem` | medium | system | TextPrimary |
| subtitle | text.md | `0.8125rem`/`1.125rem` | regular | system | TextTertiary |
| body-primary | text.lg | `0.875rem`/`1.25rem` | regular | system | TextSecondary |
| body-secondary | text.md | `0.8125rem`/`1.125rem` | regular | system | TextTertiary |
| body-tertiary | text.sm | `0.75rem`/`1.0625rem` | regular | system | TextTertiary |
| caption | text.sm | `0.75rem`/`1.0625rem` | regular | system | TextQuaternary |
| hero-title | text.4xl | `1.25rem`/`1.75rem` | semibold | brand | TextPrimary |
| metric-value | — | `2.5rem`/`2.25rem` | bold | numeric | TextPrimary |
| status-message | — | `1rem`/`1.5rem` | medium | system | TextSecondary |

标题默认 `title`，不要默认升 `hero-title`。仅用户明确要求更强主视觉文案时才用 `hero-title`。`emphasis`：subtitle/body 局部词，字号字族不变，字重 medium、色 TextPrimary。主操作与分页按钮用 `text.2xl`（`1rem`/`1.375rem` medium）。

兴趣卡设计需协调 `feed-card.json` 外壳与 `opencard/` 卡内首屏：主题、文案和视觉层级保持一致，避免重复标题或信息冲突。例如外壳已经展示标题时，卡内不要再写一次相同标题。

### OpenCard 字体应用

布局、单位见 `widget.md`。内容和选项用 `body-primary`；核心数值用 `metric-value`。禁止再整体抬一档。

- Loading / Empty / Error 主文案用 `status-message`，不是 caption。Error 原因才用 `caption`；重试按钮用主操作。
- 连续内容：分类/上下文 `caption` → 内容主标题 `hero-title`（仅这一处可升）→ 正文 `body-primary`。集合标题、作者、日期、页码仍按基准字阶；作者用 `subtitle`。
- 分页：上一页/下一页 `text.2xl medium`；页码/圆点 `caption`。不要叠多组进度。

落地页仍按上表默认值。

## Space / Radius

标题～正文 `spacing.lg`；组件间距 `spacing.2xl`（OpenCard 组件级纵向空隙的 CSS 见 `widget.md`）。Card `radius.lg`；Button `radius.xl`；Avatar `radius.full`。

| spacing | none 0 / xs `0.125rem` / sm `0.25rem` / md `0.375rem` / lg `0.5rem` / xl `0.75rem` / 2xl `1rem` / 3xl `1.25rem` / 4xl `1.5rem` |
| radius | none 0 / xs `0.125rem` / sm `0.25rem` / md `0.375rem` / lg `0.5rem` / xl `0.75rem` / 2xl `1rem` / full `999px` |

`radius.full` 不缩放。`.widget-root` 圆角用字面量 `12px`，不引用 `radius.xl`。落地页间距/圆角用 `rem`；OpenCard 槽内间距与控件高用 `vh`/`vw`（见 `widget.md`），字号仍 `rem`。

## Icon

从 `${DESIGN_SKILL_DIR}/assets/icon` 选已有 SVG。未单独规定时跟随所在位置文字色。尺寸：`0.75rem` 辅助 / **`1rem` 默认** / `1.25rem` / `1.5rem`。不要无故自绘。

## OpenCard CSS 变量

值只来自本文件。写入 `opencard/src/app.css`（工程侧：只有这个文件允许 `:root`）。落地页不要套这组半透明白。单位见 `widget.md`。

```css
page,
view,
text,
button,
image {
  box-sizing: border-box;
}

:root {
  font-size: 16px !important;
  --text-primary: rgba(255,255,255,1);
  --text-secondary: rgba(255,255,255,0.75);
  --text-tertiary: rgba(255,255,255,0.6);
  --text-quaternary: rgba(255,255,255,0.34);
  --text-disabled: rgba(255,255,255,0.2);
  --text-inverse: rgba(22,24,35,1);
  --line-primary: rgba(255,255,255,0.34);
  --line-default: rgba(255,255,255,0.12);
  --line-subtle: rgba(255,255,255,0.08);
  --bg-primary: rgba(255,255,255,0.15);
  --bg-default: rgba(255,255,255,0.08);
  --bg-subtle: rgba(255,255,255,0.06);
  --status-warning: rgba(250,206,21,1);
  --status-success: rgba(19,193,90,1);
  --status-info: rgba(0,135,255,1);
  --status-error: rgba(254,44,85,1);
  --widget-bg: var(--bg-default);
  --widget-border: var(--line-subtle);
  --space-sm: 0.25rem;
  --space-lg: 0.5rem;
  --space-xl: 0.75rem;
  --space-2xl: 1rem;
  --radius-lg: 0.5rem;
  --radius-xl: 0.75rem;  /* 非底板；.widget-root 用 12px */
  --radius-full: 999px;
}
```

---

## 落地页视觉

用户**没有明确指定视觉风格**时使用。明确指定 = 直接要求极简/复古/赛博/杂志/玻璃拟态/插画，或指定参考对象。题材、氛围词只影响文案与插图。

默认：现代产品 UI，浅色主题，背景 `#FFFFFF`，文字 `TextInversePrimary` / `dark.950`，单一强调色。层级：字阶 → 留白 → 对齐 → 分割线 → 底色 → **最后才** Card。

落地页是**页面**，不是卡片集合。不要套用 widget 的根色、槽内 `vh`/`vw`、禁止纵向滚动。只写本次真实区块，不预设 AI Analysis / CTA。主内容左对齐。列表可扫描，不要每条一张强对比卡。

适合 Card：独立可点对象、操作边界、要从底衬出来的信息组、空态/表单。不要 Card：页标题、说明、可裸排数字、搜索/筛选、section 标题。禁止卡片套卡片、每块一张卡、每块一层底色。同页主容器最多 1～2 种样式。

若用卡片容器：宽 `screen-16×2`，左右页边 16，圆角 `radius.xl`，无描边，同级间距 12。不用于弹窗/浮层。

禁止：大面积蓝紫渐变、每块阴影、玻璃拟态、多强调色、营销 Landing Hero。默认无阴影。圆角同层级一致。

导航栏中间区给官方关注组件，不要放标题。默认把导航避让区、标题区和首屏核心内容作为连续视觉面，不要仅为承载标题创建高对比整宽头部；代码分区不构成更换页面背景的理由，内容 Card 仍可用局部底色建立层级。只有用户明确要求独立封面或首屏主视觉，或内容结构确有独立头部语义时才分区，并用留白、渐变、圆角衔接或内容跨区关系形成有意的过渡，避免生硬色块切割。首屏背景可以是浅色、深色、图片或渐变，导航前景色按避让区背后的实际明暗选择。设计时按一屏内容区估，不要把容器当 `100vh`。
