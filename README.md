# Emergemerge

**不依赖身份，信誉从 0 生长。**

Emergemerge 是一个面向供需双方的信息发布与撮合平台。供给方可以发布产品或服务，需求方可以发布采购或合作需求；双方通过市场检索、信息详情和站内消息发现彼此、沟通条件。

平台的定位是连接交易双方，而不是包办整笔交易。资金托管、交易结算和争议裁决由独立体系承担，平台本身不经手交易资金，也不充当判官。

> 当前项目处于持续开发阶段。README 中会区分已经实现的功能与规划中的能力；尚未完成的外部系统集成不会被描述成现有功能。

---

## 1. 产品定位与协作边界

Emergemerge 由三个职责不同、可以协作但不应混为一体的部分构成：

| 部分 | 核心职责 | 当前状态 |
| --- | --- | --- |
| **Emergemerge** | 供需信息发布、搜索发现、信息管理、收藏，以及交易前的站内沟通 | 当前仓库正在实现的核心产品 |
| **Eravon** | 独立处理交易订单、合约资金托管与结算 | 独立项目；尚未与本仓库完成实时接口集成 |
| **Galeed** | 在发生争议时，依据约定规则组织证据并进行第三方裁决 | 独立项目；尚未与本仓库完成实时接口集成 |

### 预期协作流程

1. 供需双方在 Emergemerge 发布或查找信息。
2. 双方通过信息详情和站内消息沟通需求、规格、数量、价格及交付条件。
3. 双方确认交易条件后，按约定转入 Eravon 创建独立交易订单，并依其协议完成资金托管与结算。
4. 如果履约过程中出现争议，再按事先约定的规则提交 Galeed 处理。

**重要边界：**

- Emergemerge 不托管资金、不代收付款、不执行链上结算，也不负责争议裁决。
- Eravon 和 Galeed 是独立系统。当前版本尚未实现从 Emergemerge 自动创建 Eravon 订单、同步链上交易状态或读取 Galeed 裁决结果。
- 验收期限届满不等于合约会自动完成结算；具体操作以 Eravon 协议规则为准。
- 用户名只用于平台内识别和联系，不代表身份背书，也不能单独作为信誉证明。
- 长期信誉应建立在可核验的交易履约、历史行为和争议处理结果之上，而不是自我申报或单纯的账号身份。

相关项目文档：
- [Eravon 文档](https://kaptonia.github.io/docs/wiki/eravon.html)
- [Galeed 文档](https://kaptonia.github.io/docs/wiki/galeed.html)
- [开发文档](https://kaptonia.github.io/docs/dev/index.html)

---

## 2. 当前已实现功能

### 供需市场

- 浏览供给信息与需求信息。
- 按供需类型、关键词和分类筛选信息。
- 查看信息列表、详情及发布者信息。
- 通过分页浏览市场信息。
- 对感兴趣的信息进行收藏。

### 信息发布与管理

- 用户注册或登录后发布供给或需求。
- 编辑、关闭、重新开放和删除自己发布的信息。
- 设置标题、描述、分类、地点、数量、单位和价格条件等信息。
- 需求信息可填写外部产品参考链接，便于双方理解需求背景。

外部产品链接目前只是经校验的 HTTP(S) 链接，不会自动抓取或保证第三方网站上的价格、库存和规格信息。

### 站内消息

- 从供需信息发起与发布者的私信对话。
- 查看会话列表和历史消息。
- 显示未读消息数量，并支持标记已读。
- 搜索会话、筛选未读消息。
- 消息中心会定时刷新，以便查看新消息。

站内消息用于交易前的需求澄清和条件沟通，不等同于正式报价单、交易订单或资金支付流程。

### 账号与个人功能

- 用户名和密码注册、登录。
- 查看个人中心。
- 管理自己发布的信息。
- 查看收藏内容。
- 访问站内消息。

目前新用户注册不要求填写可收信邮箱。由于认证底层仍保留邮箱字段，系统会为这类账号生成不可投递的内部地址；它不是用户的联系邮箱。因此，这类账号暂不能依靠邮件找回密码，请妥善保存登录密码。

### 历史记录（功能占位）

导航中已增加“历史记录”页面，列出后续计划建设的三类能力：

- 链上交易记录查询
- 裁决记录查询
- 数据统计

目前这三项均为**待实现**。页面没有接入 Eravon 或 Galeed 的实时数据，也不会展示未经核验的模拟记录。

---

## 3. 技术栈

| 层次 | 技术 |
| --- | --- |
| Web 框架 | Next.js 16、React 19、TypeScript |
| UI | Tailwind CSS、组件化 UI、Lucide Icons |
| 身份认证 | Better Auth |
| 数据库 | Cloudflare D1（SQLite） |
| ORM / Schema | Drizzle ORM、Drizzle Kit |
| Cloudflare 运行环境 | Cloudflare Workers、OpenNext for Cloudflare、Wrangler |
| 数据校验 | Zod |
| 测试 | Vitest、Playwright |
| 包管理 | pnpm |

应用采用 Next.js App Router。页面和 API 在 Next.js 中组织，数据通过 Drizzle 访问 D1；部署到 Cloudflare 时由 OpenNext 将应用构建为 Worker。

---

## 4. 本地开发

### 环境要求

- Node.js 22（版本见 `.nvmrc`）
- pnpm 9（项目指定版本为 9.15.0）
- Git

### 获取代码并安装依赖

```bash
git clone https://github.com/Kevin-Ning/emergemerge.git
cd emergemerge

corepack enable
pnpm install
```

### 配置本地环境变量

复制环境变量模板：

**Windows CMD：**

```cmd
copy .env.example .env.local
```

**PowerShell：**

```powershell
Copy-Item .env.example .env.local
```

**Git Bash / macOS / Linux：**

```bash
cp .env.example .env.local
```

编辑 `.env.local`，本地开发至少确认以下配置：

```dotenv
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME="Emergemerge"
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_RP_ID=localhost
BETTER_AUTH_SECRET=替换为随机生成的32位以上密钥
```

可以使用 Node.js 生成随机密钥：

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

请勿将真实密钥提交到 Git 仓库。Google OAuth 等可选服务未配置时，不影响基础用户名注册和登录流程。

### 初始化本地数据库

首次启动，或本地 D1 尚未执行项目迁移时，运行：

```bash
pnpm db:migrate:local
```

迁移文件位于 `db/migrations/`。当前迁移依次包含基础表、站内消息、用户名及市场功能、需求信息的产品参考链接字段。

已经执行过的迁移不需要手动重复执行；后续数据库结构变更应同步更新 Drizzle schema 和迁移文件。

### 启动开发服务器

```bash
pnpm dev
```

浏览器访问：

[http://localhost:3000](http://localhost:3000)

停止开发服务器后，修改环境变量或数据库配置时，重新启动开发服务器使配置生效。

---

## 5. 常用命令

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动本地开发服务器 |
| `pnpm lint` | ESLint 检查 |
| `pnpm typecheck` | TypeScript 类型检查 |
| `pnpm test` | 运行 Vitest 单元测试 |
| `pnpm test:watch` | 以监听模式运行单元测试 |
| `pnpm test:e2e` | 运行 Playwright 端到端测试 |
| `pnpm db:generate` | 根据 Drizzle schema 生成数据库迁移 |
| `pnpm db:migrate:local` | 将迁移应用到本地 D1 |
| `pnpm db:migrate:preview` | 将迁移应用到 Preview D1 |
| `pnpm db:migrate:prod` | 将迁移应用到 Production D1 |
| `pnpm build` | 构建 Next.js 应用 |
| `pnpm build:worker` | 构建 Cloudflare Worker 产物 |
| `pnpm preview` | 本地预览 Worker 构建结果 |

提交代码前建议至少执行：

```bash
pnpm lint
pnpm typecheck
pnpm test
```

---

## 6. 代码结构

```text
app/
  (marketing)/          # 首页、供需市场、信息详情、历史记录占位页
  (auth)/               # 注册、登录和密码重置页面
  (app)/                # 需要登录的页面
    dashboard/          # 个人中心
    publish/            # 发布供给或需求
    my-listings/        # 我的发布
    favorites/          # 我的收藏
    messages/           # 站内消息
  api/                  # 认证、市场信息、消息等 API

components/             # 共享组件和 UI 组件
db/
  schema/               # Drizzle 数据模型
  migrations/           # D1 数据库迁移
lib/                    # 认证、数据库、环境变量及业务公共逻辑
public/                 # SVG 等静态资源
tests/                  # 自动化测试
docs/                   # 项目补充文档
```

---

## 7. 后续建设方向

以下是后续产品建设方向，不代表当前版本已经具备这些能力：

- **报价与交易意向：** 在站内沟通之外，形成结构化报价、还价和交易条件确认流程。
- **Eravon 交易衔接：** 在双方明确授权后，将已确认的交易条件交接给 Eravon；后续再考虑订单状态和链上记录同步。
- **Galeed 裁决信息：** 在发生争议时，提供裁决流程与结果的可核验查询入口。
- **信誉体系：** 基于可验证的交易履约和争议结果沉淀信誉，而不是依据注册资料或未经核验的评价。
- **安全与社区治理：** 完善消息附件、用户屏蔽、举报和内容治理等能力。
- **数据统计：** 在数据来源和统计口径可靠后，建设交易、履约和裁决相关统计。

建设这些能力时，应继续保持信息撮合、资金托管和争议裁决之间的职责边界。

---

## 8. 开发与部署注意事项

- 本地开发使用 Wrangler 配置的本地 Cloudflare bindings。涉及 D1 表结构变更时，先检查并执行对应迁移。
- 首版 Cloudflare 部署使用 Workers、D1 和 `workers.dev` 域名；当前不依赖 R2、KV 或 Queues。生产 D1 ID 和 Worker 域名以 `wrangler.toml` 中的生产环境配置为准。
- 生产环境还需要配置对应的环境变量和 Cloudflare Secrets。不要把生产密钥写入代码或提交到仓库。
- 不要将 Emergemerge 描述为 Eravon 或 Galeed 的前端控制台；在实际接口、授权和数据同步完成前，三个系统应按独立系统理解。
- 不要在没有真实链上证据或裁决数据的情况下生成交易记录、裁决记录或公开信誉。

---

## License

本项目许可证信息以仓库中的 [LICENSE](LICENSE) 文件为准。
