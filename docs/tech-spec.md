# 技术规范

## 技术栈

| 层级 | 技术 | 版本要求 |
|------|------|---------|
| 桌面框架 | Electron | ^28.0.0 |
| 图表库 | Chart.js | ^4.4.0 |
| 运行时 | Node.js | ^18.0.0 |
| 打包工具 | electron-builder | ^24.0.0 |
| 包管理 | npm | 随 Node.js |

## 项目结构

```
计划追踪月历/
├── package.json              # 项目配置、依赖、脚本
├── main.js                   # Electron 主进程入口
├── preload.js                # 预加载脚本（安全 IPC 桥接）
├── renderer/                 # 渲染进程（前端）
│   ├── index.html            # 主页面
│   ├── style.css             # 全局样式
│   ├── app.js                # 主逻辑（月历渲染、交互）
│   ├── sidebar.js            # 侧边栏逻辑
│   ├── charts.js             # Chart.js 图表封装
│   ├── badges.js             # 徽章/激励逻辑
│   └── report.js             # 周报/月报弹窗逻辑
├── assets/                   # 静态资源
│   └── icon.ico              # 应用图标
├── docs/                     # 项目文档
├── dev-log/                  # 开发日志
├── data/                     # 运行时数据（gitignore）
│   └── plan-tracker-data.json
└── CLAUDE.md                 # AI 助手指引
```

## 主进程职责（main.js）

1. 创建 BrowserWindow（1200×800，淡蓝背景）
2. 注册 IPC 处理器（数据读写）
3. 管理 JSON 数据文件（路径：`app.getPath('userData')/plan-tracker-data.json`）
4. 定时检查（周报/月报触发条件）
5. 应用生命周期管理

## 渲染进程职责

1. 月历 UI 渲染与交互
2. 侧边栏管理
3. 图表绘制（Chart.js）
4. 激励系统展示
5. 弹窗管理

## IPC 通道定义

### 主进程 → 渲染进程（数据查询）

| 通道名 | 参数 | 返回值 |
|--------|------|--------|
| `get-tasks` | `{ date: string }` | `Task[]` |
| `get-week-tasks` | `{ startDate: string }` | `{ [date]: Task[] }` |
| `get-month-tasks` | `{ year: number, month: number }` | `{ [date]: Task[] }` |
| `get-all-data` | 无 | `{ tasks, badges, settings }` |

### 渲染进程 → 主进程（数据修改）

| 通道名 | 参数 | 返回值 |
|--------|------|--------|
| `add-task` | `{ date, content, type }` | `Task` |
| `toggle-task` | `{ taskId: string }` | `Task` |
| `delete-task` | `{ taskId: string }` | `void` |
| `unlock-badge` | `{ badgeId: string }` | `void` |

## 数据模型（plan-tracker-data.json）

```json
{
  "tasks": [
    {
      "id": "uuid-v4",
      "date": "2026-06-27",
      "content": "任务内容",
      "type": "planned",
      "completed": false,
      "createdAt": "2026-06-27T10:00:00.000Z"
    }
  ],
  "badges": {
    "copper": { "unlocked": false, "unlockedAt": null },
    "silver": { "unlocked": false, "unlockedAt": null },
    "gold": { "unlocked": false, "unlockedAt": null }
  },
  "settings": {
    "firstDayOfWeek": 0
  }
}
```

## 定时检查机制

- 使用 `setInterval`，每 30 秒检查一次
- 周报触发：周日 16:00 ~ 16:01
- 月报触发：月末最后一天 16:00 ~ 16:01
- 通过 IPC 通知渲染进程弹出对应弹窗
- 防重复：周报关闭后 1 小时内不弹，月报关闭后当天不弹

## 开发环境

- Windows 11 / 10
- Node.js 18+
- npm 9+
- Git Bash 或 PowerShell 终端

## 构建产物

- Windows .exe 安装包（NSIS 安装器）
- 输出目录：`dist/`
