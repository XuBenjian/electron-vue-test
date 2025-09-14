# Electron Vue Test

一个结合 Electron 和 Vue 3 的桌面应用示例项目，包含三个核心功能模块，帮助开发者深入了解 Electron 开发。

## 🚀 功能特性

### 1. 文件管理模块
- 📁 浏览本地文件夹
- 📄 查看和编辑文本文件
- 🔍 支持多种文件类型
- 💾 实时保存文件内容

### 2. 系统信息模块
- 💻 显示系统硬件信息
- 📊 实时监控内存和CPU使用率
- 🔧 查看软件版本信息
- 📈 可视化系统状态

### 3. 数据管理模块
- 📝 本地数据存储和管理
- 🔍 数据搜索和筛选
- 📤 数据导入导出功能
- 🏷️ 分类管理
## 支持作者

请作者喝杯咖啡吧！(微信号：qq854662971)
## 🛠️ 技术栈

- **Electron** - 跨平台桌面应用框架
- **Vue 3** - 渐进式JavaScript框架
- **Ant Design Vue** - 企业级UI组件库
- **Vite** - 下一代前端构建工具
- **TypeScript** - JavaScript的超集

## 📦 安装依赖

```bash
npm install
```

## 🚀 开发运行

```bash
# 启动开发服务器
npm run dev
```

这将同时启动：
- Vite 开发服务器 (http://localhost:5173)
- Electron 应用

## 🏗️ 构建打包

```bash
# 构建应用
npm run build

# 打包分发版本
npm run dist
```

## 📁 项目结构

```
electron-vue-test/
├── src/
│   ├── main/                 # Electron 主进程
│   │   ├── main.js          # 主进程入口
│   │   └── preload.js       # 预加载脚本
│   ├── renderer/            # Vue 渲染进程
│   │   ├── components/      # Vue 组件
│   │   │   ├── FileManager.vue
│   │   │   ├── SystemInfo.vue
│   │   │   └── DataManager.vue
│   │   ├── App.vue          # 主应用组件
│   │   └── main.js          # 渲染进程入口
│   └── shared/              # 共享类型定义
│       └── types.ts
├── dist/                    # 构建输出目录
├── release/                 # 打包输出目录
├── package.json
├── vite.config.js
└── tsconfig.json
```

## 🔧 核心功能实现

### 主进程 (main.js)
- 创建和管理应用窗口
- 处理文件系统操作
- 提供系统信息API
- 管理本地数据存储

### 预加载脚本 (preload.js)
- 安全地暴露API给渲染进程
- 使用 contextBridge 确保安全性

### 渲染进程 (Vue 3)
- 现代化的用户界面
- 响应式数据管理
- 组件化开发

## 🎯 学习要点

这个项目展示了以下 Electron 核心概念：

1. **主进程与渲染进程通信**
   - 使用 ipcMain 和 ipcRenderer
   - 通过 preload 脚本安全通信

2. **文件系统操作**
   - 读取、写入、列出文件
   - 文件对话框使用

3. **系统信息获取**
   - 访问系统API
   - 硬件信息监控

4. **本地数据存储**
   - 使用用户数据目录
   - JSON 数据持久化

5. **跨平台兼容性**
   - 处理不同操作系统的差异
   - 路径处理

## 🚀 快速开始

1. 克隆项目
2. 安装依赖：`npm install`
3. 启动开发：`npm run dev`
4. 开始探索各个功能模块！

## 📝 开发说明

- 主进程代码在 `src/main/` 目录
- 渲染进程代码在 `src/renderer/` 目录
- 类型定义在 `src/shared/types.ts`
- 使用 Vite 作为构建工具
- 支持热重载开发

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License
