# 云数据库规范

识别和说明数据库类型时读取下方映射；仅当环境变量 `DATABASE_TYPE=cloud_database` 且已确认存库需求或涉及已有云数据库操作时执行云数据库流程。`DATABASE_TYPE` 是 CodingAgent 选择存储实现的唯一依据；不要从 `MYSQL_*`、`DYC_CLOUD_DATABASE_URL`、已有目录或工具结果反推存储类型，也不要创建 `config/storage.json` 等第二判断源。

## 数据库类型映射与名称

`DATABASE_TYPE` 仅支持以下两个精确值，与平台持久化及初始化接口的 `db_type` 区分：

| `DATABASE_TYPE` | 存储实现 | `db_type` |
| --- | --- | --- |
| `mysql` | MySQL，按 `fullstack.md` 执行 | `rds_mysql` |
| `cloud_database` | 抖音云文档数据库，按本文件执行 | `dy_cloud` |

- MySQL 是关系型数据库，业务对象是 SQL 表、列和行，按 `fullstack.md` 使用 MySQL 连接、SQL 与迁移文件；即使由抖音云托管，也应向用户称为“抖音云 MySQL（关系型数据库）”。
- 本 Skill 中“云数据库”特指“抖音云云数据库（文档数据库）”，使用 collection（集合）和文档，通过云数据库 SDK 读写，DEV 用项目工具初始化、PROD 用 `cloud-database/` 声明部署。不能将其描述为 MySQL，也不能承诺执行 SQL 或 MySQL 迁库。
- `mysql` / `cloud_database` 是项目环境变量值，`rds_mysql` / `dy_cloud` 是平台接口类型值，不能混用。内外场、PPE 泳道与 DEV / PROD 表示访问或资源环境，不是数据库引擎。
- 两种数据库都支持持久化；不能声称只有 MySQL 能永久保存，或把文档数据库解释为本地 JSON、缓存、mock 或只能临时保存的数据。

## 初始化

- 首次开通的工具选择与参数统一见 [数据库工具调用](database-tools.md)。两种存储不能同时初始化，也不能在项目创建后切换。
- `DATABASE_TYPE` 缺失或不是 `mysql` / `cloud_database` 时立即停止数据库实现并报告配置错误，禁止默认回退 MySQL。
- `{{HasCalledDatabaseInitTool}}=true` 时不得重复开通；它只表示初始化工具是否调用过，不改变 `DATABASE_TYPE`。
- 云数据库不生成 SQL、MySQL repository、`server/sql/` 或 `init-mysql-db` 调用。初始化状态异常时按平台错误处理，不改启动脚本绕过。
- CLI 的 dev / verify 和生产启动可能统一进入 `server/scripts/init-mysql-db.js`；该入口先检查平台初始化错误，再按 `DATABASE_TYPE` 分流。`cloud_database` 跳过 MySQL 等待、依赖加载和 SQL 迁库，DEV 集合仍由下述工具初始化，PROD 仍由部署声明初始化。缺失类型但已调用初始化工具或已有 MySQL 配置、或类型为其他值时必须报配置错误，不能默认执行 MySQL。
- 续改存量云数据库工程时，启动前对照 `${SKILL_DIR}/templates/taro/server/scripts/init-mysql-db.js`，局部合并环境重载及类型分流逻辑，保留项目自定义迁移；确认实际入口包含 `DATABASE_TYPE` 后再重启开发服务。Skill 更新不会自动替换存量工程脚本，禁止通过删除错误检查、伪造 `MYSQL_*` 或重置初始化标记恢复预览。

## DEV 数据初始化

DEV 环境通过项目数据库工具完成真实初始化，禁止用本地 JSON 或 mock 代替工具结果：

1. 使用 `ListProjectDatabaseList` / `ListProjectDatabaseTables` 检查现状。
2. 使用 `CreateProjectDatabaseTable` 创建 collection，并使用 `UpdateProjectDatabaseTableRule` 设置客户端权限。
3. 为实际查询、排序、更新和删除条件调用 `AddProjectDatabaseTableIndex` 建索引。
4. 使用 `InsertProjectDatabaseRow` 插入初始化数据，再用 `QueryProjectDatabaseTableData` 回读核对。

统一参数：

- `EnvType` 固定为 `DEV`，`DbType` 固定为 `dy_cloud`。
- 云数据库的 `DatabaseName` 传空字符串；collection 名放在 `TableName`。
- 工具写操作只允许 DEV；PROD 工具用于列表、概览、schema、查询和权限读取。需要创建线上 collection 或写入、修改、删除线上数据时，主动走下述 PROD 声明流程，不因工具只读而结束任务。
- 首次生产部署前 PROD 环境尚未创建。读取 PROD 前必须先调用 `GetProjectDatabaseOverview`；`Status=NotExists` 表示生产环境或云数据库资源尚未创建，是正常生命周期状态，不是空库、初始化失败或可重试错误。
- 收到 PROD 的 `Status=NotExists` 后不得继续调用其他 PROD 读接口，不得回退读取 DEV 冒充 PROD，也不得尝试用工具创建 PROD；继续生成下述 `cloud-database/` 声明，由首次生产部署负责创建并初始化 PROD。
- collection 名不能为空或重复，不能有首尾空白，不能是 `.` / `..`，不能包含 `/`、`\`、`$`、空字符，不能以 `system.` 开头。
- 权限只能选择 `all_read_creator_write`、`only_creator_read_write`、`all_read`、`no_read_write`；权限按 collection 设置。
- 每个 collection 最多 20 个索引。索引名在同一 collection 内唯一，`keys` 非空，字段名非空且不重复，排序只允许 `1` 或 `-1`，复合索引保留字段声明顺序。
- 查询必须分页并设置小 `PageSize`；查询、排序、更新和删除尽量命中索引。Feed 分发接口仍遵守 `fullstack.md` 的轻量有界读取约束。

云数据库是文档数据库，不要为 `CreateProjectDatabaseTable` 虚构 MySQL 列定义；若当前工具 schema 仍要求 `Columns`，传空列表。业务文档结构由代码类型、初始化数据与回读结果共同约束；`GetProjectDatabaseTableSchema` 只根据第一条文档展示一级字段，不能替代业务类型定义。

## PROD 声明式建表与数据操作

线上结构与数据通过项目根目录 `cloud-database/manifest.json` 及配套 `collections/`、`indexes/`、`seeds/` 配置交付，由平台生产部署执行；Agent 不通过数据库工具或直连 SDK 写 PROD。首次生产部署负责创建 PROD 资源，后续发布也可执行新增集合、索引和数据变更；同名 collection、索引及已插入的同 ID seed 会跳过，不能靠修改已有声明覆盖线上结构或记录。

### 默认补齐代码依赖的 collection

已确认云数据库存库需求后，编写或修改数据库代码时，收集开放域、封闭域及共享 repository 实际依赖的全部 collection，默认同步到 PROD 声明，不等待用户另行要求“线上建表”。即使本轮只读 collection，也需确保生产环境有对应集合。

1. 用 DEV 的 `ListProjectDatabaseTables`、`GetProjectDatabaseTableSchema`、`GetProjectDatabaseTableRule` 核对集合、业务字段及权限；从表列表或结构的实际返回核对索引。工具未返回索引时，结合已成功执行的 `AddProjectDatabaseTableIndex` 参数和代码查询条件补齐，不假称已读到配置。
2. 将代码所需集合加入 `manifest.json.collections` 和 `collections/*.json`，将所需索引写入 `indexes/*.json`，保留原声明并按集合名、索引名去重。DEV 缺少集合时先按 DEV 初始化流程创建、配置并回读；不要复制与本项目代码无关的集合。
3. 权限按已核实的 DEV 规则与业务访问要求声明，索引保持字段顺序、排序方向和唯一性；已有 PROD 同名集合或索引配置不一致时说明差异，不能声称声明会修改它们。
4. 默认同步集合、权限和索引配置，不默认复制 DEV 用户数据；业务运行必需的初始化数据按已确认需求生成 seed。用户明确要求把指定 DEV 数据同步线上时，按下述数据操作流程执行。

### 识别并落实线上数据意图

结合当前请求及未撤销的历史需求，判断是否要求向线上新增、导入、同步、修改或删除数据，包括“把某用户 DEV 数据同步到线上”“让这些数据上线后可用”等表述。命中后主动准备声明文件，不只回复“工具不支持线上写入”，也不默认转交用户手动迁移。

1. 确定当前项目、目标 PROD、collection、操作、数据来源和精确记录范围。已明确的范围直接执行文件准备；仅在缺失信息会改变目标或数据范围时澄清，不将普通 DEV 调试自动视为全库同步。
2. DEV 同步时按用户指定字段和真实标识分页读取全部目标数据；核对 `has_more` 或分页总数，不用首条 schema、单页结果或 mock 代替数据。保留业务用户归属字段，不将 DEV `_id` 直接当作线上记录 ID。
3. 先读 PROD 概览；存在时查询目标记录，用真实线上 `_id` 区分新增、修改和删除，核对冲突。`NotExists` 时继续准备首次部署声明，不调用其余 PROD 读接口；不能把 DEV 记录冒充线上已有记录。
4. 将具体操作写入 `seeds/*.json`，同时补齐 manifest、collection 和所需索引引用。新增用 `insert`；修改用 `update`；删除用 `delete`。同步发现同一业务记录已存在时，按用户是否要求覆盖选择更新或跳过，不默认新增重复记录或扩大删除范围。
5. 校验 JSON、引用、目标 ID、记录数及字段变化，说明将在哪次生产发布生效。文件已生成只表示“待发布”，不能说线上数据已写入；发布仍走项目既有流程，用户已授权发布时继续执行，无发布授权时交付配置与待发布状态。
6. 发布后用 PROD 只读工具回读确认新增、修改或删除的实际结果；目标不存在会跳过，不能仅凭部署成功声称每条数据操作成功。

声明文件结构：

```text
cloud-database/
├── manifest.json
├── collections/
│   └── todos.json
├── indexes/
│   └── todos.json
└── seeds/
    └── todos.json
```

`manifest.json`：

```json
{
  "version": 1,
  "collections": ["todos"]
}
```

`collections/todos.json`：

```json
[
  {
    "collection": "todos",
    "rule": {
      "type": "all_read_creator_write"
    }
  }
]
```

`indexes/todos.json`：

```json
[
  {
    "collection": "todos",
    "name": "idx_user_status_created_at",
    "keys": {
      "userId": 1,
      "status": 1,
      "createdAt": -1
    },
    "unique": false
  }
]
```

`seeds/todos.json` 声明数据操作，以下为新增示例：

```json
[
  {
    "collection": "todos",
    "action_type": "insert",
    "_id": "1762819200000",
    "document": "{\"title\":\"示例待办\",\"status\":\"pending\"}"
  }
]
```

- `insert` 的外层 `_id` 必须是生成后固定在文件中的正数毫秒时间戳字符串，每条记录唯一；禁止空值、负数、零、小数、正号、前导零、`seed_id_` 前缀或超出 `int64`。平台实际落库 ID 为 `seed_id_<声明的 _id>`；续改同一新增声明保留 ID，重复发布会跳过，不通过换 ID 重复导入。
- `update`、`delete` 的外层 `_id` 使用 PROD 查询返回的完整真实 ID，不能套用新增时间戳规则、去掉 `seed_id_` 前缀或使用 DEV ID。两者目标不存在时跳过，不会自动新增。
- `insert`、`update` 的 `document` 必须是合法 JSON 对象的字符串形式；`delete` 无需 `document`。collection 必须已在本次 `manifest.json` 与 collection 配置中声明。
- `update` 只合并一级字段：未传字段保留，同名对象、数组或 `null` 整体覆盖，不做嵌套深合并。先读旧文档并生成符合用户意图的字段值，不用 `null` 伪装删除字段。
- `createdAt`、`updatedAt` 由系统写入，不生成占位符，不在 seed 中手工伪造。
- 新增集合与索引保持增量；数据操作按用户意图选择动作，不生成删除线上集合或索引的声明。更新、删除可能在后续发布再次执行，交付时检查历史 seed，避免旧变更覆盖后续业务数据；已核实执行完成且不应重放的变更从后续声明中移除，未发布或执行未确认的变更不得丢失。

已有线上记录的修改与删除示例（真实 ID 必须由 PROD 查询取得，不能直接复制示例）：

```json
[
  {
    "collection": "todos",
    "action_type": "update",
    "_id": "seed_id_1762819200000",
    "document": "{\"status\":\"done\"}"
  },
  {
    "collection": "todos",
    "action_type": "delete",
    "_id": "seed_id_1762819200001"
  }
]
```

## 服务端代码调用

按运行形态选择调用链，只有 `process.env.APP_ENV === 'DEV'` 表示 Sandbox；其他值（含缺失、空值和火山环境名称）均走抖音云调用链，不补默认值或归一化。云数据库的 DEV / PROD 是资源环境，与 Sandbox / 抖音云运行形态分开：

| 运行形态 | 判断 | 数据库调用 |
| --- | --- | --- |
| Sandbox | `APP_ENV === 'DEV'` | 从对应服务的环境变量读取 Context Ticket，传 `X-TT-CONTEXT-TICKET`；当前请求携带 PPE 路由 Header 时按白名单透传 |
| 抖音云 DEV / PROD | `APP_ENV !== 'DEV'` | 不传 Sandbox Ticket；无白名单 Header 时调用 `dySDK.database()`，有时仅透传这些 Header |

不要用 `CLOUD_ENV`、EnvID 或数据库工具的 `EnvType=DEV/PROD` 判断是否需要 Sandbox Ticket，也不要从前端请求获取 Context Ticket。

固定使用 `@open-dy/node-server-sdk@1.3.0-beta.1`，服务端 `package.json` 中该依赖必须写为 `"1.3.0-beta.1"`，不使用 `^`、`~` 或 `latest`；已有工程使用其他版本时按下列命令更新依赖及锁文件。该版本提供 `dySDK.database({ headers })`；禁止降级到不支持自定义 headers 的版本，也不要直接请求 `DYC_CLOUD_DATABASE_URL` 或手写云数据库 HTTP 协议。

```bash
pnpm add --save-exact @open-dy/node-server-sdk@1.3.0-beta.1 --registry=https://registry.npmjs.org
```

```ts
import { dySDK } from '@open-dy/node-server-sdk'

type IncomingHeaders = Record<string, string | string[] | undefined>

const DATABASE_FORWARD_HEADERS = new Set([
  'x-tt-logid',
  'x-use-ppe',
  'x-tt-env',
  'x-tt-stress',
])

function getDatabaseHeaders(incomingHeaders: IncomingHeaders) {
  const headers: Record<string, string> = {}
  for (const [name, rawValue] of Object.entries(incomingHeaders)) {
    const normalizedName = name.toLowerCase()
    if (!DATABASE_FORWARD_HEADERS.has(normalizedName)) continue
    const value = Array.isArray(rawValue) ? rawValue[0] : rawValue
    if (value?.trim()) headers[normalizedName] = value
  }
  return headers
}

function getDatabase(
  domain: 'open' | 'closed',
  incomingHeaders: IncomingHeaders,
) {
  const headers = getDatabaseHeaders(incomingHeaders)
  const appEnv = process.env.APP_ENV
  if (appEnv !== 'DEV') {
    return Object.keys(headers).length > 0
      ? dySDK.database({ headers })
      : dySDK.database()
  }

  const ticket = {
    open: process.env.DY_CLOUD_CENTER_RUNTIME_TICKET,
    closed: process.env.CLOSED_DOMAIN_DY_CLOUD_CENTER_RUNTIME_TICKET,
  }[domain]
  if (!ticket?.trim()) throw new Error('missing cloud database context ticket')
  headers['X-TT-CONTEXT-TICKET'] = ticket
  return dySDK.database({ headers })
}

// server/ 开放域业务操作。
// requestHeaders 必须来自当前 Controller 的 @Headers()。
const database = getDatabase('open', requestHeaders)

const todos = database.collection('todos')
await todos.add({ title, status: 'pending', userId })
const result = await todos
  .where({ userId, status: 'pending' })
  .orderBy('createdAt', 'desc')
  .limit(20)
  .get()
await todos.doc(todoId).update({ status: 'done' })
```

`closed-domain-server/` 的数据库调用使用同一示例中的 `getDatabase('closed', requestHeaders)`，只执行有界读取：

```ts
const database = getDatabase('closed', requestHeaders)
const result = await database
  .collection('todos')
  .where({ userId, status: 'pending' })
  .limit(20)
  .get()
```

- 每次调用云数据库 SDK 时，默认从当前前端入站请求读取并透传 `x-tt-logid`、`x-use-ppe`、`x-tt-env`、`x-tt-stress`；缺失的 Header 不补默认值，不在后台任务中伪造。Header 名按大小写无关匹配，传给 SDK 时使用上述小写名称。
- 只允许透传上述固定白名单，禁止把前端请求 Header 整包传给 SDK，避免 Cookie、Authorization、用户凭证或其他无关信息进入云数据库调用。
- Sandbox 的两个 ticket 均由 ChatServer 注入：开放域 `server/` 使用 `DY_CLOUD_CENTER_RUNTIME_TICKET`，封闭域 `closed-domain-server/` 使用 `CLOSED_DOMAIN_DY_CLOUD_CENTER_RUNTIME_TICKET`，均以 `X-TT-CONTEXT-TICKET` header 原样传入 SDK。
- `domain` 按调用所在服务固定为 `open` 或 `closed`，不从请求参数、请求头或用户输入选择。对应 ticket 缺失时停止调用并报告缺失项，不使用另一域的 ticket 兜底，不共享携带另一域 ticket 的 SDK 实例。
- 封闭域云数据库保持只读，禁止新增、更新、删除和初始化数据；通过 SDK 读取，不套用 MySQL 的 SQL helper 或代理协议。
- 每次业务操作创建 SDK 实例时读取当前环境变量；ticket 更新后需确保服务进程加载最新环境。ticket 不写业务源码或 Git、不返回前端、不记录日志。续改存量工程时同步更新 ticket 获取与 SDK 传递方式。
- 非 `DEV` 使用平台默认调用链，不读取或传入沙盒 ticket；入站请求实际携带白名单 Header 时使用 `dySDK.database({ headers })` 透传，否则使用 `dySDK.database()`。
- Sandbox 的 `DYC_CLOUD_DATABASE_URL` 由平台注入，抖音云 DEV / PROD 使用 SDK 默认域名。业务代码不得硬编码、拼接或覆盖该地址。
- SDK 只在服务端使用，前端通过项目 server 业务接口访问；Controller 负责参数校验，数据库调用放在独立 service / repository。
- 所有查询设置有界 `limit`，动态条件做类型、长度、枚举或范围校验；不要把用户输入直接用作 collection 名、字段名、排序字段或操作符。

## 验收

- 分别验证 Sandbox 双域 Ticket、抖音云 DEV / PROD 无 Ticket 调用及白名单 Header 透传；云 DEV 不得因缺少 Sandbox Ticket 被拒绝。
- DEV：回读 collection、权限、索引和初始化数据；再调用真实业务接口验证新增与查询结果。
- PROD：校验代码依赖的 collection 均已声明，并与 DEV 工具核实的权限、索引对齐；校验四类 JSON 的语法、引用、各 action 的 `_id` / `document`、目标范围和记录数，不通过工具直接写线上。
- 线上数据意图：指定 DEV 数据同步、线上新增、修改、删除均应产出对应声明；普通代码依赖只同步配置，不默认复制用户数据。发布后只读回验；未发布、目标不存在或未回验时明确实际状态。
- 交付说明必须包含实际 `DATABASE_TYPE`、初始化工具是否调用、DEV 工具结果、PROD 声明文件、数据操作范围、发布与回验状态和未验证项。
