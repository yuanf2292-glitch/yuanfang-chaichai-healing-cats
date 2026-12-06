# tt.checkFollowState

查看用户是否已关注小程序绑定的头条号。

## 能力信息

- 调用入口：`tt.checkFollowState`
- 调用形式：异步
- 能力分类：`open-interface/follow`
- 最低基础库：`1.0.0`
- 是否需要用户授权：`false`
- 官网文档：https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/api/open-interface/follow/tt-check-follow-state

## 参数

无。

## 返回值

无。

## 回调

### `success`

调用成功时的回调函数

| 字段 | 类型 | 必填 | 默认值 | 字段最低基础库 | 说明 |
| --- | --- | --- | --- | --- | --- |
| `res` | object | 未标注 | - | 1.30.0 | object 类型，属性如下： |
| `res.result` | boolean | 未标注 | - | 1.30.0 | 是否已关注头条号 |
| `res.errMsg` | string | 未标注 | - | 1.30.0 | "checkFollowState:ok" |

### `fail`

调用失败时的回调函数

| 字段 | 类型 | 必填 | 默认值 | 字段最低基础库 | 说明 |
| --- | --- | --- | --- | --- | --- |
| `res` | object | 未标注 | - | 1.30.0 | object 类型，属性如下： |
| `res.errMsg` | string | 未标注 | - | 1.30.0 | "checkFollowState:fail" + 详细错误信息 |

## 错误码

| 错误码 | 错误信息 | 原因 | 处理建议 |
| --- | --- | --- | --- |
| 103892 | checkFollowState:fail native exception xxx | - | 小程序框架异常，请 创建工单 反馈，会有专人协助您解决问题 |
| 103801 | checkFollowState:fail unknown error | - | 小程序框架异常，请 创建工单 反馈，会有专人协助您解决问题 |
| 103801 | checkFollowState:fail Get failed, network error | 请求异常 | 小程序框架异常，请 创建工单 反馈，会有专人协助您解决问题 |
| 103801 | checkFollowState:fail Get failed, interface error | 请求异常 | 小程序框架异常，请 创建工单 反馈，会有专人协助您解决问题 |

## Taro 代码示例

来源：[抖音开放平台官网文档](https://developer.open-douyin.com/docs/playground?project_id=tma-demo&version=1.0.0.43&entry=pages/API/tt-follow-official-account&codes_select=js,ttml,ttss&origin=https%3A%2F%2Fdeveloper.open-douyin.com%2Fdocs%2Fresource%2Fzh-CN%2Fmini-app%2Fdevelop%2Fapi%2Fopen-interface%2Ffollow%2Ftt-check-follow-state)

```ts
import Taro from '@tarojs/taro'

type CapabilityOptions = {
  success?: (result: unknown) => void
  fail?: (result: unknown) => void
  [key: string]: unknown
}

type DouyinTaroRuntime = typeof Taro & {
  checkFollowState: (options: CapabilityOptions) => unknown
}
const taroRuntime = Taro as DouyinTaroRuntime

export function callCheckFollowState(options: CapabilityOptions) {
  const result = taroRuntime.checkFollowState({
    ...options,
    success: (value) => {
      console.log('tt.checkFollowState success', value)
      options.success?.(value)
    },
    fail: (error) => {
      console.error('tt.checkFollowState fail', error)
      options.fail?.(error)
    },
  })
  console.log('tt.checkFollowState return', result)
  return result
}
```

## 验证

在真机执行能力调用：成功路径使用 `console.log` 输出返回结果，失败或异常路径使用 `console.error` 输出完整错误，并根据控制台输出确认调用结果。
