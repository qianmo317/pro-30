# 数据资产管理平台

Data Asset Management Platform - 基于 Vue 3 + TypeScript 构建的企业级数据资产管理系统。

## 功能特性

### 核心功能模块

| 模块 | 功能说明 |
|------|----------|
| 🔐 登录认证 | 用户登录、权限校验、会话管理 |
| 📊 数据概览 | 资产统计、质量趋势、分层分布、热门标签 |
| 📋 数据表管理 | 数据表列表、详情、字段信息、样例数据、变更记录 |
| 📚 数据字典 | 字典类型管理、字典项维护、分类检索 |
| 🕸️ 数据血缘 | 血缘关系可视化、上下游分析、多层级追溯 |
| ✅ 数据质量 | 质量规则管理、检测执行、质量报告、趋势分析 |
| 🏷️ 标签管理 | 标签分类、标签维护、使用统计 |
| 🔍 元数据搜索 | 全局检索、多条件筛选、相关度排序 |

### 技术特性

- **Vue 3 Composition API** - 最新的 Vue 3 组合式 API 开发模式
- **TypeScript** - 完整的类型系统支持，代码更健壮
- **Vite** - 极速的开发构建工具
- **Element Plus** - 企业级 UI 组件库
- **Pinia** - Vue 官方状态管理
- **Vue Router** - 官方路由管理
- **ECharts + D3.js** - 强大的数据可视化能力
- **SCSS** - CSS 预处理器，模块化样式管理
- **响应式设计** - 适配不同屏幕尺寸

## 项目结构

```
data-asset-platform/
├── public/                    # 静态资源
│   └── favicon.svg
├── src/
│   ├── api/                   # API 服务层
│   │   └── index.ts
│   ├── layout/                # 全局布局组件
│   │   └── index.vue
│   ├── mock/                  # Mock 数据
│   │   └── index.ts
│   ├── router/                # 路由配置
│   │   └── index.ts
│   ├── stores/                # Pinia 状态管理
│   │   ├── app.ts
│   │   └── user.ts
│   ├── styles/                # 全局样式
│   │   ├── common.scss
│   │   ├── index.scss
│   │   ├── reset.scss
│   │   └── variables.scss
│   ├── types/                 # TypeScript 类型定义
│   │   └── index.ts
│   ├── utils/                 # 工具函数
│   │   └── request.ts
│   ├── views/                 # 页面视图
│   │   ├── dashboard/         # 数据概览
│   │   ├── dictionary/        # 数据字典
│   │   ├── error/             # 错误页面
│   │   ├── lineage/           # 数据血缘
│   │   ├── login/             # 登录页
│   │   ├── quality/           # 数据质量
│   │   ├── search/            # 元数据搜索
│   │   ├── tables/            # 数据表管理
│   │   └── tags/              # 标签管理
│   ├── App.vue
│   ├── main.ts
│   └── shims-vue.d.ts
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

## 快速开始

### 环境要求

- Node.js >= 16.0.0
- npm >= 7.0.0 或 yarn >= 1.22.0

### 安装依赖

```bash
npm install
# 或使用 yarn
yarn install
```

### 启动开发服务器

```bash
npm run dev
# 或
yarn dev
```

默认启动地址：http://localhost:3000

### 登录演示

```
用户名：admin
密码：任意密码（演示模式）
```

### 生产构建

```bash
npm run build
# 或
yarn build
```

构建产物将输出到 `dist/` 目录。

### 预览生产构建

```bash
npm run preview
# 或
yarn preview
```

## UI 设计风格

本平台采用专业的企业级数据系统设计风格：

- **主色调**：科技蓝 (#1890ff) - 体现数据、专业、可信赖
- **辅助色**：青绿 (#13c2c2)、紫色 (#722ed1)、橙色 (#faad14)
- **功能色**：成功绿 (#52c41a)、警告黄 (#faad14)、错误红 (#ff4d4f)
- **深色侧边栏**：提升专业感，突出内容区域
- **卡片式布局**：清晰的信息层级，优秀的可读性
- **数据可视化**：折线图、饼图、雷达图、D3 关系图等多种图表

## 数据血缘可视化

数据血缘模块使用 D3.js 实现交互式关系图：

- 支持水平/垂直布局切换
- 节点缩放、平移操作
- 多类型节点（数据表、视图、ETL任务、API）
- 上下游层级追溯
- 节点详情面板

## 数据质量检测

支持 5 大数据质量维度检测：

1. **完整性 (Completeness)** - 数据非空校验
2. **唯一性 (Uniqueness)** - 数据去重校验
3. **准确性 (Accuracy)** - 数据格式和范围校验
4. **一致性 (Consistency)** - 跨系统数据一致性校验
5. **时效性 (Timeliness)** - 数据更新时效检测

## 开发指南

### 新增页面

1. 在 `src/views/` 下创建页面组件
2. 在 `src/router/index.ts` 中注册路由
3. 路由配置中添加 `meta` 属性控制菜单显示

### 新增 API

1. 在 `src/api/index.ts` 中添加接口方法
2. 在 `src/mock/index.ts` 中添加对应的 Mock 数据（可选）

### 新增状态

1. 在 `src/stores/` 下创建 Pinia store
2. 使用 `defineStore` 定义状态和操作

## 浏览器支持

| 浏览器 | 版本 |
|--------|------|
| Chrome | >= 90 |
| Firefox | >= 88 |
| Safari | >= 14 |
| Edge | >= 90 |

## License

MIT
