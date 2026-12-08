# GitHub Pages 部署工作流解析

对应文件：`.github/workflows/deploy.yml`

这个工作流采用 GitHub 官方推荐的 **Artifact 部署模式**：CI 构建静态站点 → 上传为 Pages artifact → 由 Pages 服务直接发布。它不依赖 `gh-pages` 分支，也不会把构建产物写回 `main` 仓库。

## 总体流程

```text
push main / 手动触发
        │
        ▼
┌──────────────────────────────┐
│ build job                    │
│  checkout → pnpm → build     │
│  → configure-pages           │
│  → upload-pages-artifact     │
└──────────────────────────────┘
        │  artifact: github-pages
        ▼
┌──────────────────────────────┐
│ deploy job                   │
│  actions/deploy-pages@v4     │
│  → 发布到 Pages 环境          │
└──────────────────────────────┘
```

## 触发条件

```yaml
on:
  push:
    branches: [main]
  workflow_dispatch:
```

- 只有 `main` 分支的 push 会触发；其他分支不会部署。
- `workflow_dispatch` 允许在 Actions 页面手动点击运行，便于验证或紧急重发。

## 权限设计

```yaml
permissions:
  contents: read
  pages: write
  id-token: write
```

这是最小权限组合，和旧的「推分支」方案完全不同：

| 权限 | 作用 | 为什么需要 |
| --- | --- | --- |
| `contents: read` | 读取源码 | checkout 拉代码即可，不需要写仓库 |
| `pages: write` | 操作 Pages 站点 | `configure-pages` 和 `deploy-pages` 需要 |
| `id-token: write` | 获取 OIDC 身份令牌 | `deploy-pages` 用它向 Pages 服务证明身份，无需 PAT |

关键点：没有 `contents: write`，所以工作流**没有能力**往 `main` 或 `gh-pages` 分支写任何东西。源码天然不会被污染。

## 并发控制

```yaml
concurrency:
  group: pages
  cancel-in-progress: true
```

- 所有运行共享同一个 `group: pages`。
- 如果连续 push 两次，旧的运行会被取消，只保留最新一次。
- 避免两个部署任务乱序完成，导致线上版本回退到旧内容。

## build job 逐段说明

### 1. 拉取代码

```yaml
- uses: actions/checkout@v4
```

使用默认 shallow clone；这个工作流不需要 git 历史，所以比 `fetch-depth: 0` 更快。

### 2. 安装 pnpm

```yaml
- uses: pnpm/action-setup@v4
  with:
    version: 9
```

因为仓库的 `package.json` 没有 `packageManager` 字段，所以必须显式指定版本。`9` 与 `pnpm-lock.yaml` 的 `lockfileVersion: '9.0'` 匹配。

### 3. 安装 Node 并启用 pnpm 缓存

```yaml
- uses: actions/setup-node@v4
  with:
    node-version: 22
    cache: pnpm
```

- Node 22 满足 `vite-plugin-pwa@2` 的 `>=20.19` 要求。
- `cache: pnpm` 会自动按 `pnpm-lock.yaml` 缓存 pnpm store，后续构建更快。

### 4. 安装依赖

```yaml
- run: pnpm install --frozen-lockfile
```

`--frozen-lockfile` 表示严格按锁文件安装：

- 不允许隐式更新依赖版本；
- 如果 `package.json` 和 `pnpm-lock.yaml` 不一致，直接失败。

这保证了 CI 和本地构建使用完全一致的依赖树。

### 5. 构建站点

```yaml
- run: pnpm build
  env:
    VITE_BASE_URL: /vitepress-docs-demo/
```

- `pnpm build` 实际执行 `vitepress build .`，输出到 `dist/`。
- `VITE_BASE_URL` 覆盖 `.env` 中的同名变量，让 VitePress 以 `/vitepress-docs-demo/` 作为 `base`。

这一步非常关键。项目页地址是 `https://<user>.github.io/<repo>/`，如果 `base` 写成 `/`，构建出的 CSS/JS 路径会从域名根目录找，页面会白屏或 404。

### 6. 配置 Pages

```yaml
- uses: actions/configure-pages@v5
```

这个动作会：

- 确认仓库已开启 GitHub Pages；
- 读取 Pages 相关元数据（如 `base_path`）；
- 为后续 artifact 部署做好准备。

### 7. 上传构建产物

```yaml
- uses: actions/upload-pages-artifact@v3
  with:
    path: dist
```

把 `dist/` 目录打包成一个名为 `github-pages` 的 Actions artifact。

这一步是「构建」和「部署」两个 job 之间的交接点：产物不再存在于 git 仓库里，而是存在 Actions 的 artifact 存储中。因此不需要 `docs/` 目录，也不需要 `gh-pages` 分支。

## deploy job 逐段说明

```yaml
deploy:
  needs: build
  runs-on: ubuntu-latest
  environment:
    name: github-pages
    url: ${{ steps.deployment.outputs.page_url }}
  steps:
    - id: deployment
      uses: actions/deploy-pages@v4
```

- `needs: build`：必须等构建成功才部署。
- `environment: github-pages`：
  - 在仓库的 Environments 里留下部署记录；
  - `url` 取自 `deploy-pages` 的输出，所以每次运行都能直接点开部署地址；
  - 未来如果需要审批或限制分支，可以在这个 environment 上配置保护规则。
- `actions/deploy-pages@v4`：
  - 下载上一步上传的 artifact；
  - 用 OIDC token（`id-token: write`）认证；
  - 调用 Pages API 发布站点。

由于 Pages 在这里直接发布静态 artifact，**不会经过 Jekyll 转换**，所以也不需要 `.nojekyll` 文件；以前 `main/docs` 方案里那个 `assets/css/style.scss` 的 Jekyll 报错从机制上就消失了。

## 和之前几种方案的区别

| 方案 | 产物放哪 | 是否改源码分支 | 是否需要额外分支 | 风险 |
| --- | --- | --- | --- | --- |
| `main/docs` + Jekyll | `main/docs` | 是 | 否 | 产物进 git，Jekyll 会处理文件，易冲突 |
| `peaceiris` 推分支 | `gh-pages` | 否 | 是 | 多一个分支，需要 Pages 源指向它 |
| **当前 Artifact 方案** | Actions artifact | 否 | 否 | 依赖 Actions 与 Pages 集成，权限需正确 |

当前方案的好处：

1. 源码分支永远干净，只有源码；
2. 不产生额外提交，因此不存在「部署提交再次触发部署」的循环；
3. 权限最小化，工作流没有写仓库的能力；
4. 构建和部署分离，失败时能明确看到是哪一步出问题。

## 常见排错点

- **403 / Resource not accessible by integration**：`permissions` 少了 `pages: write` 或 `id-token: write`。
- **部署成功但页面资源 404**：`VITE_BASE_URL` 没有带仓库名前缀。
- **deploy job 报找不到 artifact**：`build` job 失败，或 `upload-pages-artifact` 的 `path` 写错。
- **一直部署旧内容**：`concurrency` 被其他运行占用，或手动触发了更早的 workflow_dispatch。
- **本地能 build，CI 不能 build**：通常是 `pnpm install --frozen-lockfile` 发现 lockfile 与 package.json 不一致。

## 一句话总结

`build` job 把 VitePress 的 `dist/` 打包成 artifact，`deploy` job 通过 OIDC 把它发布到 GitHub Pages；整个过程不碰 git 分支，所以既不需要 `docs/` 目录，也不需要 `gh-pages` 分支。
