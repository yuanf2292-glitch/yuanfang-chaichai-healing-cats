# tt.followAwemeUser

调用此 API 会弹出弹框，用户可以点击按钮关注绑定的抖音号。仅抖音 \ 抖音 Lite \ 抖音火山版支持。
使用该功能前开发者需要去开发者后台为对应的抖音号申请 关注抖音号接口 能力，具体信息请参考 关注抖音号能力接入指南 。

## 能力信息

- 调用入口：`tt.followAwemeUser`
- 调用形式：异步
- 能力分类：`open-interface/follow`
- 最低基础库：`1.0.0`
- 是否需要用户授权：`false`
- 官网文档：https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/api/open-interface/follow/tt-follow-aweme-user

## 参数

| 字段 | 类型 | 必填 | 默认值 | 字段最低基础库 | 说明 |
| --- | --- | --- | --- | --- | --- |
| `awemeId` | string | 否 | - | 2.92.0 | 引导关注的抖音号 |

## 返回值

无。

## 回调

### `success`

调用成功时的回调函数

| 字段 | 类型 | 必填 | 默认值 | 字段最低基础库 | 说明 |
| --- | --- | --- | --- | --- | --- |
| `res` | object | 未标注 | - | 2.19.0 | 无 |
| `res.followed` | boolean | 未标注 | - | 2.19.0 | 返回调用此 API 之前是否已关注抖音号 |
| `res.errMsg` | string | 未标注 | - | 2.19.0 | "followAwemeUser:ok" |

### `fail`

调用失败时的回调函数

| 字段 | 类型 | 必填 | 默认值 | 字段最低基础库 | 说明 |
| --- | --- | --- | --- | --- | --- |
| `res` | object | 未标注 | - | 2.19.0 | 无 |
| `res.errMsg` | string | 未标注 | - | 2.19.0 | "followAwemeUser:fail " + 详细错误信息 |

## 错误码

| 错误码 | 错误信息 | 原因 | 处理建议 |
| --- | --- | --- | --- |
| 106502 | followAwemeUser:fail previous API call not finished yet | 连续调用 | 当前已有关注弹窗，等待前序api返回 |
| 106502 | ${METHOD_NAME}:fail ${res?.data?.err_msg ?? 'server error'} | 服务端接口错误 | - |
| 106595 | followAwemeUser:fail cancel | 用户取消 | 用户取消，不需要特殊处理 |
| 106505 | followAwemeUser:fail awemeId not support | 抖音号未绑定bc | 检查抖音号bc关系 |
| 106501 | followAwemeUser:fail aweme uid is null | 未传入抖音号也未绑唯一普通抖音号 | 传入绑定bc关系的抖音号 |
| 106503 | followAwemeUser:fail following request failed | 关注失败 | 小程序框架异常，请 创建工单 反馈，会有专人协助您解决问题 |
| 106503 | ${METHOD_NAME}:fail awemeId not exist | awemeId不存在 | - |
| 106599 | followAwemeUser:fail params.xxx should be xxx, but got xxx | 错误入参 | 检查入参 |
| 106596 | followAwemeUser:fail not login | 开发者错误，开发者可以通过调用 tt.login 帮助用户登录 | 用户未登录，可通过调用 tt.login 帮助用户登录 |
| 106591 | followAwemeUser:fail Internal error: xxx | 框架错误 | 小程序框架异常，请 创建工单 反馈，会有专人协助您解决问题 |
| 106504 | followAwemeUser:fail awemeId not exist | 传入不存在的抖音号 | 检查抖音号 |
| 106585 | followAwemeUser:fail network unavailable | 用户错误 | 用户网络不佳，若此错误频繁出现建议加入超时重试逻辑 |
| 106506 | followAwemeUser:fail popup reaches limit | 当日弹出次数已超限 | 当日弹出次数达限，隔日再试 |

## Taro 代码示例

来源：[抖音开放平台官网文档](https://developer.open-douyin.com/docs/playground?project_id=tma-demo&version=1.0.0.115&entry=pages/API/tt-follow-aweme-user&codes_select=ttml,ttss,js&sdk_version=1.0.0.154)

```ts
import Taro from '@tarojs/taro'

type CapabilityOptions = {
  awemeId?: string
  success?: (result: unknown) => void
  fail?: (result: unknown) => void
  [key: string]: unknown
}

type DouyinTaroRuntime = typeof Taro & {
  followAwemeUser: (options: CapabilityOptions) => unknown
}
const taroRuntime = Taro as DouyinTaroRuntime

export function callFollowAwemeUser(options: CapabilityOptions) {
  const result = taroRuntime.followAwemeUser({
    ...options,
    success: (value) => {
      console.log('tt.followAwemeUser success', value)
      options.success?.(value)
    },
    fail: (error) => {
      console.error('tt.followAwemeUser fail', error)
      options.fail?.(error)
    },
  })
  console.log('tt.followAwemeUser return', result)
  return result
}
```

## 验证

在真机执行能力调用：成功路径使用 `console.log` 输出返回结果，失败或异常路径使用 `console.error` 输出完整错误，并根据控制台输出确认调用结果。
