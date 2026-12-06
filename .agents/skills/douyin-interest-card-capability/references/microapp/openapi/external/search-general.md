# 抖音综合搜索能力（searchGeneral）

服务端通过 `@open-dy/ai_coding_sdk/openapi` 的 `searchGeneral` 调用该能力。

## 能力信息

- SDK：`@open-dy/ai_coding_sdk/openapi@1.0.27`
- 方法：`searchGeneral`
- 能力分类：搜索
- 授权类型：无需用户授权
- 服务域：开放域
- 能力 key：`dy.open.aweme.dy.search`
- scope：`aweme.dy.search`
- 凭证类型：`application_token`
- 底层接口：`GET /dy_open_api/v1/search/dy/`
- 支持清单：[OpenAPI 使用规范](../../../common/openapi/external/guide.md#当前支持的-openapi-清单)

## 使用前检查

- 调用 `custom_component`，参数 `component` 传入 `{"capacity":{"capacity_key":"dy.open.aweme.dy.search","interface_path":"/dy_open_api/v1/search/dy/","capacity_name":"抖音综合搜索能力"}}`。
- 确认应用已开通该能力 key 和 scope。
- 开发环境通过 `CallOptions.delegateToken` 传入有效的应用侧调用凭证；云调用环境使用平台注入链路。

## 调用签名

```ts
searchGeneral(params: GeneralSearchParams, options?: CallOptions): Promise<OpenAPIResponse<GeneralSearchResponse>>
```

## 入参

`keyword: string`, `cursor?: number`, `count?: number`, `search_id?: string`

## 返回值

`data: GeneralSearchItem[] { item_id: string, title: string, cover: string, item_type: number, author_name: string }`, `cursor: number`, `has_more: bool`

## 服务端调用示例

```ts
import {
  searchGeneral,
  type GeneralSearchParams,
  type CallOptions,
} from '@open-dy/ai_coding_sdk/openapi';

export async function callSearchGeneral(
  params: GeneralSearchParams,
  options?: CallOptions,
) {
  // 开发环境可通过 options.delegateToken 传入应用侧调用凭证。
  try {
    const result = await searchGeneral(
      params,
      options,
    );
    console.log('searchGeneral success', result);
    return result;
  } catch (error) {
    console.error('searchGeneral fail', error);
    throw error;
  }
}
```

## 验证

调用成功时使用 `console.log` 输出 SDK 返回结果；调用失败时使用 `console.error` 输出完整错误。根据实际返回数据确认业务字段，并保留错误处理。
