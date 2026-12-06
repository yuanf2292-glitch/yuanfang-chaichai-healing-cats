# tt.checkFollowAwemeState

提供从小程序查看抖音号是否关注的能力。仅抖音 \ 抖音 Lite \ 抖音火山版支持。
使用该功能前开发者需要去开发者后台为对应的抖音号申请 查看抖音号关注状态 能力，具体信息请参考 关注抖音号能力接入指南 。目前该接口仅对白名单小程序开放，如需使用，开发者需要至 控制台 -小程序页面 下，进入“ 能力-用户数据能力-抖音账号数据 ”，申请 检查用户粉丝关系 能力。

## 能力信息

- 调用入口：`tt.checkFollowAwemeState`
- 调用形式：异步
- 能力分类：`open-interface/follow`
- 最低基础库：`1.0.0`
- 是否需要用户授权：`false`
- 官网文档：https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/api/open-interface/follow/check-follow-aweme-state

## 参数

| 字段 | 类型 | 必填 | 默认值 | 字段最低基础库 | 说明 |
| --- | --- | --- | --- | --- | --- |
| `awemeId` | string | 是 | - | 2.92.0 | 查看关注状态的抖音号 |

## 返回值

无。

## 回调

### `success`

调用成功时的回调函数

| 字段 | 类型 | 必填 | 默认值 | 字段最低基础库 | 说明 |
| --- | --- | --- | --- | --- | --- |
| `res` | object | 未标注 | - | 1.67.0 | object 类型，属性如下： |
| `res.errMsg` | string | 未标注 | - | 1.67.0 | "checkFollowAwemeState:ok" |
| `res.hasFollowed` | boolean | 未标注 | - | 1.67.0 | 是否关注抖音号 |

### `fail`

调用失败时的回调函数

| 字段 | 类型 | 必填 | 默认值 | 字段最低基础库 | 说明 |
| --- | --- | --- | --- | --- | --- |
| `res` | object | 未标注 | - | 1.67.0 | object 类型，属性如下： |
| `res.errMsg` | string | 未标注 | - | 1.67.0 | "checkFollowAwemeState:fail" + 详细错误信息 |

## 错误码

| 错误码 | 错误信息 | 原因 | 处理建议 |
| --- | --- | --- | --- |
| 103701 | checkFollowAwemeState:fail aweme uid is null | - | - |
| 103702 | checkFollowAwemeState:fail ${errMsg} | - | - |
| 21103 | followAwemeUser:fail awemeId not exist | 抖音号不存在 | - |
| 21104 | followAwemeUser:fail awemeId not support | 抖音号没有在开发者后台申请 查看抖音号关注状态 能力。 | - |

## Taro 代码示例

来源：[抖音开放平台官网文档](https://developer.open-douyin.com/docs/playground?project_id=tma-demo&version=1.0.0.65&entry=pages/API/tt-check-follow-aweme-state&codes_select=js,ttml,ttss&sdk_version=1.0.0.49)

```ts
import Taro from '@tarojs/taro'

type CapabilityOptions = {
  awemeId: string
  success?: (result: unknown) => void
  fail?: (result: unknown) => void
  [key: string]: unknown
}

type DouyinTaroRuntime = typeof Taro & {
  checkFollowAwemeState: (options: CapabilityOptions) => unknown
}
const taroRuntime = Taro as DouyinTaroRuntime

export function callCheckFollowAwemeState(options: CapabilityOptions) {
  const result = taroRuntime.checkFollowAwemeState({
    ...options,
    success: (value) => {
      console.log('tt.checkFollowAwemeState success', value)
      options.success?.(value)
    },
    fail: (error) => {
      console.error('tt.checkFollowAwemeState fail', error)
      options.fail?.(error)
    },
  })
  console.log('tt.checkFollowAwemeState return', result)
  return result
}
```

## 验证

在真机执行能力调用：成功路径使用 `console.log` 输出返回结果，失败或异常路径使用 `console.error` 输出完整错误，并根据控制台输出确认调用结果。
