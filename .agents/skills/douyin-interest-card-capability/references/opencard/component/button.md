# button

按钮，用于强调操作并引导用户去点击。

## 能力信息

- Taro 组件：`Button`
- 能力分类：`list`
- 最低基础库：`1.0.0`
- 官网文档：https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/component/list/button

## OpenCard 使用说明

- 从 `@tarojs/components` 导入 `Button`，在 TSX 中使用 Taro/React 属性名。
- 下方“OpenCard 可用属性”和“OpenCard 可用事件”是该组件在卡片场景的组件专属范围；公共的 `className`、`style`、`id`、`data-*` 属性继续按 Taro 组件类型使用。
- 普通点击使用 `onClick`；打开抖音视频页时使用 `openType="navigateToVideoView"`、`dataVideoId`、`dataVideoType="raw"` 和 `onNavigateToVideoView`。

- OpenCard 支持通过 `hideBorder` 隐藏按钮默认边框；`hoverStayTime` 不在当前属性范围。
- OpenCard 用法：当前属性范围不包含 `hoverStartTime`、`hoverStayTime`、`hoverStopPropagation`，点击态通过业务样式类实现。
- `searchVideo` 的 `item_id` 为空时，从同一条结果的 `link` 中提取 `/video/{item_id}`；无法提取时跳过该条，不构造视频 ID。
- `onNavigateToVideoView` 使用项目已有的 OpenCard Button 类型扩展，并基于 `@tarojs/components` 官方导出追加类型，确保官方导出保持完整。
- `onNavigateToVideoView` 输出 `errMsg`、`errNo` 和当前视频 ID，便于真机核对跳转结果。

## OpenCard 可用属性

| 字段 | 类型 | 必填 | 默认值 | 字段最低基础库 | 说明 |
| --- | --- | --- | --- | --- | --- |
| `openType` | string | 否 | - | 2.92.0 | 打开抖音视频页时设置为 `navigateToVideoView`；普通点击可不设置。 |
| `dataVideoId` | string | 条件必填 | - | 2.92.0 | `openType="navigateToVideoView"` 时传入未加密的抖音视频 id。 |
| `dataVideoType` | string | 否 | raw | - | 视频 id 类型，兴趣卡使用 raw。 |
| `hideBorder` | boolean | 否 | false | - | 是否隐藏按钮默认边框。 |

## OpenCard 可用事件

| 字段 | 类型 | 必填 | 默认值 | 字段最低基础库 | 说明 |
| --- | --- | --- | --- | --- | --- |
| `onClick` | function/event | 否 | - | - | 普通点击事件。 |
| `onNavigateToVideoView` | function/event | 否 | - | 2.92.0 | 打开视频页后的结果事件；通过 event.detail 读取 errMsg 和 errNo。 |

## 错误码

| 错误码 | 错误信息 | 原因 | 处理建议 |
| --- | --- | --- | --- |
| 147501 | im:fail service error : ${errMsg} | - | - |
| 147502 | launchApp:fail app json config error | - | - |

## Taro 代码示例

```tsx
import { Button } from '@tarojs/components';

type SearchVideoItem = {
  item_id?: string;
  link?: string;
};

function resolveVideoId(item: SearchVideoItem) {
  return item.item_id || item.link?.match(/\/video\/(\d+)/)?.[1] || '';
}

export default function ButtonDemo({ item }: { item: SearchVideoItem }) {
  const videoId = resolveVideoId(item);

  return (
    <>
      <Button
        className='primary-button'
        hideBorder
        onClick={(event) => console.log('button click', event.detail)}
      >
        查看详情
      </Button>
      {videoId ? (
        <Button
          openType='navigateToVideoView'
          dataVideoId={videoId}
          dataVideoType='raw'
          onNavigateToVideoView={(event) => {
            const detail = event.detail;
            if (detail?.errNo) {
              console.error('navigateToVideoView fail', { videoId, ...detail });
              return;
            }
            console.log('navigateToVideoView success', { videoId, ...detail });
          }}
        >
          打开抖音视频
        </Button>
      ) : null}
    </>
  );
}
```

## 使用与验证

按官网文档确认子节点、布局要求和 Taro 属性名后写入 TSX。在真机触发事件：使用 `console.log` 输出 `event.detail`，错误事件使用 `console.error` 输出完整事件对象，并根据页面表现和控制台输出确认功能及样式。
