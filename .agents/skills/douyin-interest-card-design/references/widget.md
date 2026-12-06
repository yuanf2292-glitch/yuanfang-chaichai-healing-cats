# Widget

## 宿主边界

OpenCard 只负责宿主 Feed 卡中的 Widget 区域，不设计或实现外层标题、头像、原生操作区和 Feed 元信息。
宿主展示业务标题，并依据 `feed/feed-card.json` 的 `Button`、`ContentInfoList[0].PageIndex` 与 `ContentInfoList[0].PageURL` 提供进入落地页的入口。Widget 不控制这些宿主元素，不重复业务标题或同语义入口。只有用户明确要求，或已确认玩法需要特定卡内状态的落地页入口时，才在 Widget 内实现到实际存在页面的真实跳转。

```text
Host Feed Card
+--------------------------------------------------+
| Native header / avatar / title / feed chrome     |
|--------------------------------------------------|
|                                                  |
|  OpenCard Widget Area                            |
|  +--------------------------------------------+  |
|  | opencard renders only inside this area     |  |
|  | width: provided by host, content uses 100% |  |
|  | common validation heights: 300 / 436       |  |
|  | no vertical scroll; no host chrome inside  |  |
|  +--------------------------------------------+  |
|                                                  |
|--------------------------------------------------|
| Native footer / actions / feed metadata          |
+--------------------------------------------------+
```

Widget 宽高由宿主提供，300 / 436 是常用验收档位，不是固定边界。先保证较小槽高的核心内容可读，再考虑较大槽高下的内容密度和视觉丰富度；内容较少时允许自然留白。Lynx 能力以实现 skill 的 `rendering.md` 为准。

## 一个骨架，按内容扩展

```text
widget-root                 承接宿主宽高，唯一底板
  widget-header             可选：题号、玩法说明等外壳没有展示的一行辅助信息
  widget-body               root 中唯一接收余高的区域，FMP 属性直接挂这里
  widget-footer             可选：提交、重试、查看结果、题目翻页等真实动作
```

Header / Body / Footer 直属 root、互为同级。Header 默认省略；外壳已有标题时不再重复。Footer 没有真实动作时省略，选择本身无需再加确认按钮。可选区域省略时，其间距也随之消失，由 Body 承接剩余空间。

- Header 只放确实需要独立呈现、且宿主与 Body 未表达的进度、时间、阶段、状态或必要说明；不能为了套 Layout 或把业务标题改写一遍而创建。
- Header 内 Tag 也默认省略；仅在它提供相邻说明、题目或宿主标题无法替代的状态/操作限定时使用，不为标识玩法类型、装饰或填空而添加。
- Footer 先判断动作归属：提交、重试、翻页等卡内真实动作可以放这里；进入落地页默认由宿主入口负责，仅上述明确例外可放卡内，并在设计中写清目标和反馈。

模板已经提供壳层 CSS，来源见 [widget-shell.css](../assets/shared/widget-shell.css)。设计阶段无需复制壳层；实现保留它，用局部编辑追加/修改业务配方，不能把读取片段当完整文件覆盖。不要新增 FMP wrapper 或 layout.css。

只选择下面一种内容组织方式：

| 内容 | Body 的写法 | 扩展方式 |
| --- | --- | --- |
| 简单文字、状态、一个结果 | Body 直接放内容；居中时同一节点加 `widget-adaptive` | 增加真实内容节点，不再套“撑高”容器 |
| 主内容 + 一组选择/操作 | Body 内主内容区和操作区同级；确需伸缩的主内容可接收余高，否则内容与操作保持连续，操作自然高度；置底选择也可放 Footer | Test 的选项在 Body，Vote 的投票区在 Footer |
| 列表、指标、对比等复合内容 | Body 内按语义分组，普通文字自然排列 | 使用 `layout.md` 和 `component.md`，不用再造壳层 |

`adaptive` 是本层兄弟间的空间分配职责，不是要求所有后代都 `flex: 1`。只有要分配兄弟尺寸、横向排列或居中时才使用 Flex。业务 class 可以和 `widget-body` 放同一个节点。每个 wrapper 都应有内容分组或布局作用，不能只是传递高度。

## 状态信息组织

完整玩法按进入、操作、反馈、完成或下一状态逐步呈现，不要求同时铺满所有信息。每个状态先明确当前任务；同时出现的信息应帮助完成任务或理解反馈，其余延后到后续状态、分页或落地页，不因此删掉功能。以字号、位置和留白区分主次；即使没有溢出，多个区域同时争夺注意力也需要收敛。连续玩法可直接进入下一内容，不强制设置终局结算。

布局按当前状态实际渲染的内容重新组织。默认不建议为已省略的区域预留高度，也不建议用无明确用途的空容器、固定高面板或多层伸缩把相关内容拉散；留白可以存在于内容组外围，不必靠新增文案或组件填满。用户明确要求留白、占位或特定视觉节奏时，按其设计意图处理，并在预览中检查内容与操作是否仍清晰衔接。

## 高度预算

在最小槽高（验收用 300）核算：根上下 padding + Header + Footer + 操作区 + 间距 + 核心正文行高 ≤ 槽高。再看 436 档是否合理。

- 正文保持自然高度和可读字号；内容较少时的自然留白正常，不为填高编造内容。
- 图片/图表放在有高度来源的区域，随可用空间收缩。图片覆盖用 cover，主体不能裁时用 contain。
- Header / Footer 和核心正文不收缩；余高接收区用 `min-height: 0`。这只允许收缩，不能证明里面的内容装得下。
- 装不下：删可选说明 → 减少条数/非核心内容 → 分页。不能用缩核心字号、负 margin、绝对定位或裁切来掩盖溢出。
- 根只裁四角；Body 不增加裁切。按钮、选项、Footer 不得覆盖正文；禁止纵向滚动和 `@media` 兜底。

横向双列使用 `flex: 1 1 0`、`min-width: 0` 和 `box-sizing: border-box`，计入 gap / padding / border，不能切掉右边圆角。

## 底板与单位

底板盖在 9:16 背景图上，两者都必须有；Loading / Empty / Error 也保留底板。

| 项目 | 约定 |
| --- | --- |
| root 宽高 | `100%`，不加 `100vh`、安全区或页面级 margin |
| root padding | `3.2vh 4.3vw` |
| 背景 / 描边 | `--widget-bg` / `--widget-border`，均为白色 8%；1px 边 |
| 四角 | 固定 `12px`，不能直角、透明底或去边 |
| 上下间距 / 控件高度 | `vh`，相对 widget 槽；主 CTA 约 `10vh` |
| 左右间距 / 横向 gap | `vw` |
| 字号 / 行高 / icon / 非底板圆角 | 设计使用 `rem`，根字号 16px；实现按 rendering.md 转换 |
| 图片 | 响应式容器；优先比例，空间不足时按内容预算收缩 |

内部默认透明，不再套一块几乎铺满的二级大卡。固定高控件由外层 View 用 Flex 居中；字号/行高写在内部 Text，不用 line-height 等于高度或位移补偿。纵向 margin 不折叠，只设置单边。

## 配方与交互

- 模板 `app.css`：共享 token；模板 `index.css`：壳层。二者不重复写进 DESIGN.md。
- Layout / Component 示例只提供信息层级、空间关系和交互反馈参考。实现时按业务内容重新命名和组织组件 CSS；不要为了沿用示例 props 或 class 树保留无用 wrapper、状态和样式。再次修改时编辑已有规则，避免反复追加覆盖。
- 首屏至少一个有明确动作和可见反馈的交互区；装饰性点击不算。DESIGN.md 写“交互区 | 动作 | 反馈”。
- 翻页默认放 Footer：上一页 / 页码或圆点 / 下一页。首项禁用上一页但保留宽度；末项可改完成。Test 的题目选择器同样放 Footer，不要塞进 Body。未选题时禁用下一题，使用 `is-disabled`（TextDisabled），保留占位，不隐藏。
- 操作颜色按当前背景和动作层级确定。解析内的「下一题」是推进流程的主操作，应使用当前主题的主操作色并保证文字对比度；不要沿用示例里的固定薄荷绿、红色或其他主题色。

## 状态与验收

Loading / Empty / Error 使用同一个 Body，在内容内部切换，保留唯一 FMP 属性。状态用 `widget-body widget-adaptive`，文案用 `widget-state-message`，不增加状态卡、spinner、占位插图或进度百分比。Error 可加一行原因和真实重试；Empty 无下一步就不加 CTA。

在 300 / 436 槽高查看默认、长内容和状态切换：题干、选项、操作完整可读，无重叠、无裁边，Body 与核心内容高度非零。编译和接口成功不能代替视觉检查。

---

## 背景图 `CardBackgroundUrl`

和底板是两层：本流程产出的是 Feed 卡 **整张 9:16 底图**；底板是 widget 盖在它上面的面板。

- URL / 算色 **不写** `DESIGN.md`，只写 `feed-card.json` → `CardBackgroundUrl` + `PrimaryColor`。
- 图片/视频 URL 保持完整 query，禁止本地路径。
- 中间文件全在 `/workspace/tmp/images`。`{语义}` = 小写英文+连字符（如 `fishing-spot`），禁止 `background.png`。

四步，顺序不可改：

① **16:9 生图** `2560×1440`、`ignore_watermark: true`。Prompt 不要写 top/bottom 分区。画面铺满、四角直角，不要设备外框/样机/留白/黑边。

```
16:9 horizontal landscape image. Cinematic commercial poster.
[主题] scene. [主体]. [主色] palette, atmospheric lighting, particles, depth of field.
NO text, NO logos, NO watermarks, NO UI elements.
Style: film grain, high quality, vivid composition across full frame.
```

落盘：`/workspace/tmp/images/{语义}-hero-16x9.png`

② **取色** 对 ① 调 `get_image_main_color`（不要自己采样）。`BaseResp.StatusCode` 必须为 0。`MainColor` 必传给 ③。

③ **拼接 9:16**

```bash
mkdir -p /workspace/tmp/images
pip install Pillow
python3 "${DESIGN_SKILL_DIR}/scripts/convert-card-background-to-9x16.py" \
  /workspace/tmp/images/fishing-spot-hero-16x9.png \
  /workspace/tmp/images/fishing-spot.png '#051328'
```

④ **`transfer_file` 上传** ③ 的 png；与 CDN URL **一并**写入 `feed-card.json`：
- `CardBackgroundUrl` ← 上传返回的 https URL
- `PrimaryColor` ← 脚本输出的 `baseColor.hex`
