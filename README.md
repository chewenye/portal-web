<h1 align="center">Portal Web - Vue 3 Micro-Frontend Monorepo</h1>

<p align="center">
  <strong>企业级 Vue3 微前端 Monorepo 脚手架 — 开箱即用的 Module Federation 最佳实践</strong><br>
  <em>Production-grade Vue 3 Micro-Frontend Monorepo — Module Federation Best Practices, Ready to Ship</em>
</p>

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-blue.svg" />
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-%3E%3D20-339933.svg" />
  <img alt="pnpm" src="https://img.shields.io/badge/pnpm-9.x-F69220.svg" />
  <img alt="Vue" src="https://img.shields.io/badge/Vue-3.4+-4FC08D.svg" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.3+-3178C6.svg" />
  <img alt="Webpack" src="https://img.shields.io/badge/Webpack-5-8DD6F9.svg" />
  <img alt="Tests" src="https://img.shields.io/badge/Tests-passing-6DA13F.svg" />
</p>

<p align="center">
  <img src="docs/images/screenshot-dashboard-light.png" alt="Portal Web Dashboard - Vue 3 micro-frontend admin panel with ECharts data visualization and Ant Design Vue" width="800" />
</p>

---

## 目录

- [项目简介](#项目简介)
- [适用场景](#适用场景)
- [核心特性](#核心特性)
- [快速开始](#快速开始)
- [架构概览](#架构概览)
- [技术栈](#技术栈)
- [项目结构](#项目结构)
- [子应用一览](#子应用一览)
- [开发规范亮点](#开发规范亮点)
- [贡献指南](#贡献指南)
- [文档](#文档)
- [相关资源](#相关资源)
- [License](#license)

---

## 项目简介

Portal Web 是一个面向中大型企业的 **Vue3 微前端 Monorepo 脚手架**（admin template / boilerplate）。基于 **Webpack 5 Module Federation** 构建，采用 **pnpm workspace** 管理 Monorepo，将主应用（基座）与多个业务子应用拆分为独立可部署的模块。每个子应用拥有独立的开发服务器、构建流程和部署周期，团队可以并行迭代而互不阻塞。

现代企业前端项目面临一个核心矛盾：业务模块持续膨胀，但单体应用的构建时间、协作成本和部署风险也在同步增长。Portal Web 通过 Module Federation 在运行时组合子应用，将构建时耦合降为运行时集成 — 主应用作为基座负责 Layout、权限、路由分发；子应用各自暴露组件，由基座动态加载。**新增一个业务模块只需在 `apps.data.json` 添加一条配置，无需改动基座代码。**

区别于 qiankun、single-spa 等框架级方案，本项目选择 Webpack 5 原生 Module Federation 作为微前端基础设施，不引入额外运行时容器。这意味着更少的中间层、更可控的共享依赖策略（Vue、Ant Design Vue 强制 `singleton: true` 避免多实例），以及更贴近标准 Webpack 生态的调试体验。

---

## 适用场景

**面向谁**：企业前端团队负责人、评估微前端架构的开发者、独立开发者构建管理系统、需要标准化 CRUD 开发模式的项目。

- 团队正在构建**多模块企业级管理系统**（admin dashboard / admin template），各业务线需要独立迭代部署
- 开发者正在评估 **Webpack 5 Module Federation** 作为微前端方案，需要可参考的 production-grade 实践（boilerplate / starter kit）
- 项目有大量 **CRUD 表单页面**，希望通过 composable 降低重复代码
- 组织需要 **JWT + RBAC 权限体系**，从路由守卫到按钮级权限的完整链路

<details>
<summary><strong>与替代方案的对比</strong></summary>

|            | Portal Web (Module Federation) | qiankun              | single-spa       |
| ---------- | ------------------------------ | -------------------- | ---------------- |
| 额外运行时 | 无                             | 沙箱容器 (~50KB)     | 框架层 (~30KB)   |
| 共享依赖   | Webpack 原生 singleton         | 手动配置             | Import Maps      |
| 构建工具   | 标准 Webpack 5 生态            | 框架无关             | 框架无关         |
| 样式隔离   | CSS Modules + scoped           | Shadow DOM / scoped  | 自行实现         |
| 子应用接入 | JSON 配置，零改动基座          | 注册 lifecycle hooks | 注册 application |
| 适用场景   | 同技术栈 (Vue3) 微前端         | 异构技术栈微前端     | 异构技术栈微前端 |

</details>

---

## 核心特性

### 架构特性

| 特性                         | 说明                                                         |
| ---------------------------- | ------------------------------------------------------------ |
| Module Federation 运行时集成 | 子应用独立构建、独立部署，主应用动态加载远程组件             |
| 独立开发服务器               | 每个子应用拥有独立 port，支持 `dev:all` 并行启动全部服务     |
| 共享依赖管理                 | Vue、Ant Design Vue 等核心依赖强制 singleton，避免多实例冲突 |
| 单一数据源配置               | 所有子应用的端口、路由、exposes 统一在 `apps.data.json` 管理 |
| 渐进式子应用接入             | 新增子应用仅需修改 JSON 配置，零改动基座代码                 |

### 开发特性

| 特性                            | 说明                                                                      |
| ------------------------------- | ------------------------------------------------------------------------- |
| CRUD Composable 三件套          | `useTable` + `useFormModal` + `useDelete`，列表页数十行搞定               |
| 共享模块 (`@portal-web/shared`) | 类型、工具、hooks、组件、配置、枚举一站导出                               |
| Express Mock 服务               | 独立 Mock 进程，基于 MSW handler 定义，API 路径与响应格式与客户端严格一致 |
| 统一 HTTP 客户端                | Axios 封装含拦截器、Token 刷新、错误码标准化                              |
| pnpm Catalog                    | 统一依赖版本管理，杜绝版本漂移                                            |

### 生产特性

| 特性                             | 说明                                                      |
| -------------------------------- | --------------------------------------------------------- |
| JWT + RBAC 权限体系              | Token 管理、路由守卫、菜单权限、按钮级权限指令            |
| 三模式主题切换                   | auto / light / dark，支持 OS 跟随，WCAG 2.1 AA 无障碍标准 |
| 国际化 (i18n)                    | vue-i18n 集成，主应用与子应用 locale 联动                 |
| 样式隔离                         | CSS Modules + scoped + BEM 命名空间三重隔离               |
| Vitest 单元测试 + Playwright E2E | 测试金字塔完整覆盖                                        |
| Husky + lint-staged + Commitizen | 提交前自动检查，规范化提交信息                            |

---

## 快速开始

### 前置要求

| 工具    | 最低版本 | 推荐版本 |
| ------- | -------- | -------- |
| Node.js | 20.0.0   | 20 LTS   |
| pnpm    | 9.0.0    | 9.15+    |

### 安装

```bash
git clone <repository-url> portal-web
cd portal-web
pnpm install
```

### 开发

```bash
# 启动主应用 (含 Mock 服务)
pnpm dev

# 启动单个子应用 (按需)
pnpm dev:user        # 用户中心 :8901
pnpm dev:order       # 订单系统 :8902
pnpm dev:dashboard   # 数据看板 :8903

# 并行启动全部服务 (Mock + 主应用 + 所有子应用)
pnpm dev:all
```

启动后访问 http://localhost:8900 进入主应用。子应用通过 Module Federation 自动加载，无需单独访问。

<details>
<summary><strong>Mock 服务默认账号</strong></summary>

| 用户名 | 密码   | 角色     |
| ------ | ------ | -------- |
| admin  | 123456 | 管理员   |
| user   | 123456 | 普通用户 |

</details>

### 构建

```bash
pnpm build              # 构建全部 (shared -> subs -> main)
pnpm build:uat          # UAT 环境
pnpm build:prod         # 生产环境
pnpm build:analyze      # Bundle Analyzer 分析
```

### 测试

```bash
pnpm test               # 单元测试
pnpm test:watch         # 监听模式
pnpm test:coverage      # 覆盖率报告
pnpm test:e2e           # Playwright E2E 测试
pnpm test:e2e:ui        # Playwright UI 模式
```

### 代码质量

```bash
pnpm lint               # ESLint 检查
pnpm lint:fix           # 自动修复
pnpm format             # Prettier 格式化
pnpm type-check         # TypeScript 类型检查
pnpm commit             # Commitizen 交互式提交
```

---

## 架构概览

<details>
<summary><strong>查看整体架构图</strong></summary>

```
┌────────────────────────────────────────────────────────────────┐
│                     Portal-Web Monorepo                        │
│                     (pnpm workspace)                           │
│                                                                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                  Module Federation Layer                  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                │
│  ┌──────────────────────┐   ┌─────────────────────────────┐   │
│  │  Main App  (Host)    │   │     Sub-Apps (Remotes)      │   │
│  │  Port 8900           │   │                             │   │
│  │  - Layout / Header   │   │  sub-user :8901             │   │
│  │  - Router / Guard    │◄──│  sub-order :8902            │   │
│  │  - Theme / Settings  │   │  sub-dashboard :8903        │   │
│  └──────────┬───────────┘   └──────────────┬──────────────┘   │
│             │                               │                   │
│             ▼                               ▼                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │            @portal-web/shared  (Shared Module)            │  │
│  │  config │ hooks │ components │ utils │ auth │ store       │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
```

**数据流说明：**

1. **Host -> Remote**：main-app 通过 Module Federation 的 `remotes` 配置在运行时加载子应用的 Vue 组件。子应用通过 `exposes` 声明对外暴露的模块。
2. **Remote -> Shared**：所有子应用依赖 `@portal-web/shared`（通过 `workspace:*`），从中获取类型定义、hooks、工具函数、枚举和配置。
3. **配置数据流**：`apps.data.json` 作为单一数据源，被 `apps.config.ts`（ESM）和 `apps.config.cjs`（CJS）分别导出，供 vue.config.cjs、路由生成器、Module Federation 插件等各层消费。

</details>

<details>
<summary><strong>查看请求链路</strong></summary>

```
 Browser Request
      |
      v
 Main App Router (Vue Router 4)
   1. Navigation Guard
      |-- No token?      --> Redirect to /login
      |-- Token expired? --> Refresh / Logout
      |-- Token valid?   --> Continue
   2. Menu Loading
      GET /api/menus --> Build route tree
   3. Dynamic Route Registration
      router.addRoute() --> Map to MF remote
      |
      v
 Module Federation Remote Loader
   defineAsyncComponent(() =>
     import('sub_user/UserList')  <-- remoteEntry.js :8901
   )
   + Error Boundary (loading / error / timeout)
      |
      v
 Sub-App View (UserList / OrderList / Dashboard)
      |
      v
 Shared API Layer (@portal-web/shared)
   http.get('/api/users') --> Axios Instance
   + Request Interceptor (JWT)
   + Response Interceptor (code:0)
   + Error Handler (401 --> logout)
      |
      v
 Backend API (via devServer proxy)
```

</details>

---

## 技术栈

| 类别      | 技术                          | 版本             | 用途                         |
| --------- | ----------------------------- | ---------------- | ---------------------------- |
| 框架      | Vue                           | 3.4+             | 响应式 UI 框架               |
| 语言      | TypeScript                    | 5.3+             | 类型安全                     |
| 构建      | Webpack 5                     | 5.89+            | 模块打包与 Module Federation |
| 微前端    | Module Federation             | -                | 运行时子应用集成             |
| Monorepo  | pnpm workspace                | 9.x              | 多包管理与依赖共享           |
| UI        | Ant Design Vue                | 4.0+             | 企业级 UI 组件库             |
| 状态管理  | Pinia                         | 2.1+             | 轻量级 Store                 |
| 路由      | Vue Router                    | 4.2+             | SPA 路由管理                 |
| HTTP      | Axios                         | 1.6+             | API 请求与拦截器             |
| 国际化    | vue-i18n                      | 9.9+             | 多语言支持                   |
| 图表      | ECharts + vue-echarts         | 5.4+ / 6.6+      | 数据可视化                   |
| 单元测试  | Vitest                        | 1.2+             | 组件与工具函数测试           |
| E2E 测试  | Playwright                    | 1.40+            | 关键用户流程端到端测试       |
| Mock 服务 | MSW + Express                 | 2.0+             | API Mock 拦截                |
| 代码质量  | ESLint + Prettier + Stylelint | 8.x / 3.x / 15.x | 代码风格统一                 |
| Git 钩子  | Husky + lint-staged           | 8.x / 15.x       | 提交前自动检查               |
| 提交规范  | Commitizen (cz-git)           | 1.7+             | 规范化 commit message        |

---

## 项目结构

<details>
<summary><strong>查看完整目录结构</strong></summary>

```
portal-web/
├── packages/
│   ├── main-app/                 # 主应用 (基座) - Port 8900
│   │   ├── src/
│   │   │   ├── layout/           # 布局组件 (Header/Sidebar/Footer)
│   │   │   ├── router/           # 路由配置与动态路由生成
│   │   │   ├── store/            # 全局状态 (用户/权限/主题/设置)
│   │   │   ├── views/            # 主应用页面 (Login/403/404)
│   │   │   └── locales/          # 主应用语言包
│   │   └── vue.config.cjs        # Webpack + Module Federation (Host)
│   │
│   ├── sub-user/                 # 子应用：用户中心 - Port 8901
│   │   ├── src/
│   │   │   ├── views/
│   │   │   │   ├── user/         # 用户管理 (CRUD)
│   │   │   │   ├── role/         # 角色管理 (CRUD)
│   │   │   │   └── system/       # 系统管理 (菜单管理)
│   │   │   ├── api/              # 子应用 API 函数
│   │   │   └── locales/          # 子应用语言包
│   │   └── vue.config.cjs        # Webpack + Module Federation (Remote)
│   │
│   ├── sub-order/                # 子应用：订单系统 - Port 8902
│   │   ├── src/
│   │   │   └── views/
│   │   │       ├── OrderList/    # 订单列表
│   │   │       └── OrderDetail/  # 订单详情
│   │   └── vue.config.cjs
│   │
│   ├── sub-dashboard/            # 子应用：数据看板 - Port 8903
│   │   ├── src/
│   │   │   └── views/
│   │   │       └── Dashboard/    # 数据看板 (ECharts)
│   │   └── vue.config.cjs
│   │
│   └── shared/                   # 共享模块 (@portal-web/shared)
│       └── src/
│           ├── config/           # apps.data.json + CJS/ESM 配置
│           ├── hooks/            # useTable / useFormModal / useDelete
│           ├── types/            # 全局类型定义
│           ├── utils/            # 工具函数 (http, auth, i18n)
│           ├── components/       # 共享组件 (SvgIcon, Theme, Notify)
│           ├── auth/             # JWT + RBAC 认证与权限
│           ├── store/            # 共享 Pinia Store
│           ├── enums/            # 业务枚举
│           ├── i18n/             # i18n 初始化与同步
│           ├── locales/          # 共享语言包
│           ├── api/              # HTTP 客户端封装
│           └── styles/           # 全局样式变量
│
├── mock/                         # Express Mock 服务 (@portal-web/mock)
│   └── src/
│       ├── server.ts             # Express 服务入口
│       └── handlers/             # API Handler (按模块组织)
│
├── e2e/                          # Playwright E2E 测试
├── pnpm-workspace.yaml           # Workspace 配置 + Catalog 版本锁
└── package.json                  # 根 package.json (全局脚本)
```

</details>

---

## 子应用一览

| 子应用            | 端口 | 说明     | 关键功能                               |
| ----------------- | ---- | -------- | -------------------------------------- |
| **sub-user**      | 8901 | 用户中心 | 用户管理 CRUD、角色管理 CRUD、菜单管理 |
| **sub-order**     | 8902 | 订单系统 | 订单列表（分页/搜索）、订单详情        |
| **sub-dashboard** | 8903 | 数据看板 | ECharts 可视化仪表盘                   |

**新增子应用只需 4 步：**

1. 在 `packages/` 下创建新目录，参照 `sub-user` 结构
2. 在 `apps.data.json` 的 `subs` 数组中添加一条配置
3. 在根 `package.json` 添加 `dev:xxx` 脚本
4. 完成 -- 路由注册、Module Federation 配置、共享依赖全部自动生成

---

## 开发规范亮点

### CRUD 三件套

一个完整的增删改查列表页，核心逻辑仅需以下代码：

```typescript
// views/user/UserList/index.vue
import { useTable, useDelete } from '@portal-web/shared/hooks'

const {
  dataSource,
  loading,
  pagination,
  query,
  handleSearch,
  handleReset,
  handleTableChange,
  refresh,
} = useTable<UserListParams, UserItem>({
  fetchApi: getUserList,
  defaultQuery: { username: '', status: undefined } as any,
})

const { handleDelete } = useDelete<UserItem>({
  deleteApi: deleteUser,
  getId: (item) => item.id,
  onSuccess: refresh,
})
```

```typescript
// views/user/UserList/UserForm.vue
import { useFormModal } from '@portal-web/shared/hooks'

const { visible, loading, formData, isEdit, formRef, open, openEdit, handleOk, handleCancel } =
  useFormModal<UserItem, UserFormData>(
    {
      defaultForm: DEFAULT_USER_FORM,
      createFn: createUser,
      updateFn: updateUser,
      toFormData: userToFormData,
    },
    emit,
  )

defineExpose({ open, openEdit })
```

**推荐的文件组织：**

```
views/entity/EntityList/
  index.vue           # 列表页 (useTable + useDelete)
  EntityForm.vue      # 表单弹窗 (useFormModal)
  types.ts            # FormData + DEFAULT_FORM + toFormData()
api/entity.ts         # getXxxList / create / update / delete
```

### Module Federation 配置

主应用和子应用的 MF 配置均从共享模块自动生成，零硬编码：

```javascript
// 主应用 (Host) - vue.config.cjs
const { generateRemotesConfig } = require('@portal-web/shared/config/apps.config.cjs')
const { getMainAppSharedConfig } = require('@portal-web/shared/config/shared-dependencies.cjs')

new ModuleFederationPlugin({
  name: 'main_app',
  remotes: generateRemotesConfig(), // 自动生成子应用远程配置
  shared: getMainAppSharedConfig(),
})

// 子应用 (Remote) - vue.config.cjs
const { getSubAppByName } = require('@portal-web/shared/config/apps.config.cjs')
const { getSubAppSharedConfig } = require('@portal-web/shared/config/shared-dependencies.cjs')

const appConfig = getSubAppByName('sub_user')

new ModuleFederationPlugin({
  name: appConfig.name,
  filename: 'remoteEntry.js',
  exposes: appConfig.exposes, // 从配置读取
  shared: getSubAppSharedConfig(),
})
```

### Import 顺序约定

```typescript
// 1. Vue 生态
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
// 2. 第三方库
import { message } from 'ant-design-vue'
// 3. 项目内部 (@portal-web / @/)
import { http } from '@portal-web/shared'
// 4. 相对路径
import UserCard from './UserCard.vue'
```

同类按字母排序，绝对路径优先。由 ESLint `import/order` 规则自动强制执行。

### 样式隔离

```vue
<template>
  <div class="sub-user__container">
    <div :class="$style.userList">...</div>
  </div>
</template>

<!-- CSS Modules: 编译时哈希，绝对隔离 -->
<style module lang="scss">
.userList {
}
</style>

<!-- Scoped + BEM 命名空间: 双重保险 -->
<style scoped lang="scss">
.sub-user__container {
}
</style>
```

---

## 贡献指南

我们欢迎各类贡献，包括但不限于 Bug 报告、功能建议、文档完善和代码提交。

**贡献流程：**

1. Fork 本仓库并创建功能分支（`feat/xxx` 或 `fix/xxx`）
2. 确保通过本地检查：`pnpm type-check && pnpm lint && pnpm test`
3. 使用规范化提交信息（执行 `pnpm commit` 进入交互式引导）
4. 提交 Pull Request，描述变更内容与动机

**Commit 规范（Conventional Commits）：**

```
<type>: <description>

类型: feat | fix | refactor | docs | test | chore | perf | ci
```

所有 PR 会经过 lint-staged 自动检查和人工 Code Review。

---

## 文档

完整技术文档位于 [`docs/`](docs/index.md)，按以下结构组织：

| 分类       | 覆盖内容                                   |
| ---------- | ------------------------------------------ |
| 项目基础   | 概述、架构设计、技术栈、目录结构           |
| 开发规范   | 代码规范、Git 工作流、环境管理             |
| 微前端架构 | Module Federation 配置、核心模块、高级话题 |
| 核心功能   | HTTP 客户端、权限系统、状态管理、CRUD 规范 |
| API 与数据 | API 规范、国际化、Mock 数据方案            |
| 质量保障   | 测试策略、CI/CD 流水线                     |
| 部署与运维 | 部署方案、性能优化、监控告警、安全规范     |

---

## 相关资源

- [Webpack Module Federation](https://webpack.js.org/concepts/module-federation/)
- [pnpm Workspace](https://pnpm.io/workspaces)
- [Ant Design Vue](https://antdv.com/)
- [Vben Admin](https://github.com/vbenjs/vue-vben-admin) - 项目灵感来源

---

## License

[MIT](./LICENSE)
