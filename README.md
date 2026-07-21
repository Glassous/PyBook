# PyBooks

Python 手册前端工程，采用 Vue 3 + Vite + TypeScript 构建的纯静态站点。其 Markdown 内容置于 `public/docs/` 目录中，便于后续整体无缝迁移至云存储（例如腾讯云 COS）。

## 💡 特性

- **轻量高效**：基于 Vue 3 和 Vite，打包产物极小，加载速度快。
- **动态目录渲染**：侧边栏菜单由 `manifest.json` 配置文件递归渲染生成，支持无限级目录以及灵活的折叠/展开交互。
- **无状态按需加载**：点击叶子节点时，根据当前路由动态请求对应的 Markdown 文件，并使用 `markdown-it` 在前端进行实时解析与渲染。
- **云原生就绪**：目录结构设计合理，可一键将文档资源包 `public/docs/` 上传至对象存储（COS），只需更改 API 基地址即可实现动静分离。

## 📂 项目结构

```text
pybooks/
├── public/
│   └── docs/                  # Markdown 手册内容与配置
│       ├── manifest.json      # 目录树元数据（驱动左侧菜单栏）
│       ├── python-language/   # Python 语言参考手册
│       │   ├── basic-syntax/
│       │   │   └── overview.md
│       │   └── syntax-analysis/
│       ├── fastapi/           # FastAPI 教程
│       └── langchain/         # Langchain 教程
├── src/                       # 前端源码
└── package.json
```

- **目录树配置**：左侧导航栏由 `public/docs/manifest.json` 驱动。
- **文档渲染**：路由匹配后加载对应的 `.md` 源文件，使用 `markdown-it` 解析。
- **COS 迁移指南**：若要将文档托管至 COS，只需将 `public/docs/` 整个目录上传至您的 COS Bucket，并将 `src/` 中数据拉取的 Base URL 指向您的 COS 域名。

## 🛠️ 本地开发

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 项目构建

```bash
npm run build
```

## 📄 开源协议

本项目采用 **[Apache License 2.0](LICENSE)** 协议开源。

