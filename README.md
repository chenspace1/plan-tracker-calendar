# 📅 计划追踪月历

一款极简的任务规划与追踪桌面应用，基于 Electron 构建。

## ✨ 功能

- **月历视图**：直观的月历网格，支持滚轮切换月份
- **任务管理**：计划任务 + 计划外完成记录
- **侧边栏交互**：点击日期即可编辑当日任务
- **激励系统**：连续打卡徽章（铜/银/金）、完成率圆环
- **数据报表**：周报/月报，含饼状图和柱状图
- **键盘快捷键**：方向键切换日期、回车添加任务

## 🖥️ 技术栈

- **框架**：Electron 28+
- **图表**：Chart.js 4
- **存储**：本地 JSON 文件
- **UI**：纯原生 HTML/CSS/JS

## 🚀 快速开始

### 前提条件

- [Node.js](https://nodejs.org/) 18+ 已安装

### 安装与运行

**方式一：一键脚本（Windows）**

双击 `安装依赖.bat` 即可自动安装依赖并启动程序。

**方式二：命令行**

```bash
npm install
npm start
```

### 打包为 exe

```bash
npm run build
```

## 📁 项目结构

```
计划追踪月历/
├── main.js              # Electron 主进程
├── preload.js           # IPC 安全桥接
├── package.json         # 项目配置
├── renderer/            # 渲染进程（前端）
│   ├── index.html       # UI 结构
│   ├── style.css        # 全局样式
│   ├── app.js           # 月历核心逻辑
│   ├── sidebar.js       # 侧边栏交互
│   ├── badges.js        # 激励系统
│   ├── charts.js        # 图表封装
│   ├── report.js        # 报表弹窗
│   └── store.js         # 数据层
├── docs/                # 项目文档
│   ├── requirements.md  # 需求规格
│   ├── tech-spec.md     # 技术规范
│   ├── design-spec.md   # 设计规范
│   ├── architecture.md  # 架构设计
│   └── execution-plan.md# 执行计划
├── dev-log/             # 开发日志
├── 安装依赖.bat          # 一键安装脚本
├── 启动程序.bat          # 快速启动脚本
└── CLAUDE.md            # AI 助手指引
```

## 📄 开源协议

MIT License
