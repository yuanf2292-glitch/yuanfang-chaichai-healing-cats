# tt.followOfficialAccount

关注小程序绑定的头条号，可以通过 checkFollowState 接口获取当前关注状态。

## 能力信息

- 调用入口：`tt.followOfficialAccount`
- 调用形式：异步
- 能力分类：`open-interface/follow`
- 最低基础库：`1.0.0`
- 是否需要用户授权：`false`
- 官网文档：https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/api/open-interface/follow/tt-follow-official-account

## 使用前检查

- 使用限制：只能在 bindtap 事件中使用该 api。
在头条小程序中使用该 api。

## 参数

无。

## 返回值

无。

## 回调

### `success`

调用成功时的回调函数

| 字段 | 类型 | 必填 | 默认值 | 字段最低基础库 | 说明 |
| --- | --- | --- | --- | --- | --- |
| `res` | object | 未标注 | - | 1.30.0 | res |
| `res.errMsg` | string | 未标注 | - | 1.30.0 | followOfficialAccount:ok |
| `res.errCode` | number | 未标注 | - | 1.30.0 | api 调用状态码，如果为 0 表示调用成功 |

### `fail`

调用失败时的回调函数

| 字段 | 类型 | 必填 | 默认值 | 字段最低基础库 | 说明 |
| --- | --- | --- | --- | --- | --- |
| `res` | object | 未标注 | - | 1.30.0 | res |
| `res.errMsg` | string | 未标注 | - | 1.30.0 | followOfficialAccount:fail + 错误信息 |

## 错误码

无元数据。

## Taro 代码示例

来源：[抖音开放平台官网文档](https://developer.open-douyin.com/docs/playground?project_id=tma-demo&version=1.0.0.43&entry=pages/API/tt-follow-official-account&codes_select=js,ttml,ttss)

```ts
import Taro from '@tarojs/taro'

type CapabilityOptions = {
  success?: (result: unknown) => void
  fail?: (result: unknown) => void
  [key: string]: unknown
}

type DouyinTaroRuntime = typeof Taro & {
  followOfficialAccount: (options: CapabilityOptions) => unknown
}
const taroRuntime = Taro as DouyinTaroRuntime

export function callFollowOfficialAccount(options: CapabilityOptions) {
  const result = taroRuntime.followOfficialAccount({
    ...options,
    success: (value) => {
      console.log('tt.followOfficialAccount success', value)
      options.success?.(value)
    },
    fail: (error) => {
      console.error('tt.followOfficialAccount fail', error)
      options.fail?.(error)
    },
  })
  console.log('tt.followOfficialAccount return', result)
  return result
}
```

## 验证

在真机执行能力调用：成功路径使用 `console.log` 输出返回结果，失败或异常路径使用 `console.error` 输出完整错误，并根据控制台输出确认调用结果。
