# Lynx Canvas 接入

适用范围：Lynx 小程序主应用使用 Canvas V2。Feed Widget 按 OpenCard 的组件、配置与交互规则实现。

## 配置与初始化

- 页面配置 `renderOptions: { lynx: { enableCanvas: true } }`，通过 id 与 SelectorQuery 获取 Canvas V2 节点。
- 节点已挂载且具有非零可见尺寸后查询，节点查询成功后获取 context 并启动绘制。初始化与页面显示、隐藏、卸载时机保持一致。
- 不使用基于 `canvas-id`、`Taro.createCanvasContext` 及依赖 `ctx.draw()` 提交绘制的 Canvas V1 调用链。
- Canvas V2 的 context 类型和绘图方法按采用的能力差异实现；`Canvas.createPath2D`、`Canvas.requestAnimationFrame`、`Canvas.cancelAnimationFrame` 的限制见 `upstream/references/api_diff.md`。
- 公共 canvas-2d 中的绘制、坐标和生命周期规则按 Lynx 支持范围复用；DOM 与 pointer-events 分支仅供其支持的目标使用。
- 节点或 context 初始化失败时有限重试，重试结束后显示错误状态并提供重试入口。页面隐藏、卸载时暂停绘制并清理异步回调。

## 验证

检查页面配置、节点挂载与尺寸、context 初始化、实际绘制和交互，以及隐藏、恢复和卸载后的资源释放。节点或 context 初始化失败时，核对错误提示和重试结果。工程检查、PC 预览与真机结果分别记录实际覆盖范围。
