# VitePress 文档模板

一个基于 VitePress 的文档站点模板，支持：
- 📝 Markdown 编写
- 🔍 本地全文搜索
- 🎨 简洁设计
- 📱 响应式布局
- 🌐 双语支持（中文/英文）
- ⚡ PWA 支持

## 使用模板

### 使用 gtpl 渲染

1. 复制模板到新目录
2. 运行渲染（gtpl 会提示输入变量）：

```bash
gtpl apply
```

## 开发

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 构建生产版本
pnpm build

# 预览生产构建
pnpm preview
```

## 项目结构

```
├── .vitepress/              # VitePress 配置
│   ├── config.mts           # 主配置文件
│   ├── pwa.config.ts        # PWA 配置
│   └── theme/               # 自定义主题（含 PwaUpdatePrompt.vue）
├── src/                     # 文档源目录
│   ├── components/          # 组件文档
│   ├── utils/               # 工具函数文档
│   ├── standard/            # 规范文档
│   ├── incidents/           # 事故文档
│   ├── index.md             # 中文首页
│   └── en/                  # 英文文档（同结构）
├── public/                  # 静态资源
├── .env                     # 环境变量（VITE_ 开头）
├── package.json
└── .gtpl.yaml               # 模板配置
```

## 添加内容

在 `src/` 或 `src/en/` 目录下创建 `.md` 文件，侧边栏会自动生成。左侧菜单由顶部导航驱动，修改导航项后侧边栏会同步变化。

## 配置

编辑 `.vitepress/config.mts` 可自定义：
- 站点标题和描述
- 导航菜单（同时决定左侧菜单分组）
- 主题设置
- 社交链接

### PWA 更新提示

模板已内置 `PwaUpdatePrompt`（`.vitepress/theme/PwaUpdatePrompt.vue`），采用微云风格卡片，发现新版本时弹出中英文更新提示。PWA 采用 `registerType: 'prompt'` + `injectRegister: null`，注册与更新由组件内的 `useRegisterSW` 接管。组件已挂在 `.vitepress/theme/index.ts` 的 `layout-bottom` 插槽，无需额外配置。

编辑 `.env` 配置部署路径：
```
VITE_BASE_URL=/your-project-name/
```

**注意：** 环境变量必须以 `VITE_` 开头才能被 VitePress 的 `loadEnv` 读取。

## 部署到 GitHub Pages

1. 在 GitHub 仓库设置中，将 Pages Source 设为 `main` 分支的 `/docs` 目录
2. 修改 `.github/workflows/deploy.yml` 中的配置
3. 推送代码后，工作流会构建站点并自动提交到 `main/docs`（含 `.nojekyll`），GitHub Pages 随后发布该目录
