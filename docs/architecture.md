# 架构设计

## 总览

```
┌─────────────────────────────────────────────────┐
│              Electron 主进程 (main.js)            │
│                                                  │
│  ┌──────────────┐  ┌──────────────────────────┐  │
│  │  窗口管理     │  │  数据层 (DataStore)       │  │
│  │  - 创建窗口   │  │  - JSON 文件读写          │  │
│  │  - 窗口大小   │  │  - CRUD 操作             │  │
│  │  - 背景色     │  │  - 数据校验              │  │
│  └──────────────┘  └──────────┬───────────────┘  │
│                               │                   │
│  ┌──────────────────────────────┐                 │
│  │  IPC 桥接 (ipcMain.handle)   │                 │
│  │  - get-tasks                 │                 │
│  │  - add-task / toggle / delete│                 │
│  │  - unlock-badge              │                 │
│  └──────────────┬───────────────┘                 │
│                 │                                 │
│  ┌──────────────┴───────────────┐                 │
│  │  定时检查器 (Scheduler)      │                 │
│  │  - setInterval 30s           │                 │
│  │  - 周报/月报触发判断         │                 │
│  └──────────────────────────────┘                 │
└─────────────────────┬───────────────────────────┘
                      │ IPC (contextBridge)
┌─────────────────────▼───────────────────────────┐
│            渲染进程 (renderer/)                    │
│                                                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────┐ │
│  │ app.js   │ │sidebar.js│ │ charts.js        │ │
│  │ 月历渲染  │ │ 任务管理  │ │ Chart.js 封装    │ │
│  │ 滚轮切月  │ │ 滑入滑出  │ │ 饼图/柱图        │ │
│  │ 日期点击  │ │ 增删改查  │ │                  │ │
│  └────┬─────┘ └────┬─────┘ └────────┬─────────┘ │
│       │            │               │            │
│  ┌────┴────────────┴───────────────┴──────────┐ │
│  │           IPC 客户端 (window.api)           │ │
│  │  - 调用主进程方法                           │ │
│  │  - 接收主进程推送                           │ │
│  └────────────────────────────────────────────┘ │
│                                                  │
│  ┌──────────────┐ ┌────────────────────────────┐ │
│  │ badges.js    │ │ report.js                  │ │
│  │ 连续打卡检测  │ │ 周报/月报弹窗               │ │
│  │ 徽章展示     │ │ 数据汇总                   │ │
│  │ 完成率圆环   │ │ 图表渲染                   │ │
│  └──────────────┘ └────────────────────────────┘ │
└──────────────────────────────────────────────────┘
```

## 模块职责

### 主进程

#### main.js
- 入口文件
- 创建 BrowserWindow，设置尺寸和背景色
- 加载 index.html
- 注册所有 IPC handler
- 启动定时检查器

#### data-store.js（内嵌在 main.js 中或独立模块）
- 数据文件路径：`app.getPath('userData') + '/plan-tracker-data.json'`
- 初始化：文件不存在则创建空数据结构
- 提供同步/异步读写方法
- 数据校验（防止文件损坏导致崩溃）

### 预加载脚本

#### preload.js
- 使用 `contextBridge.exposeInMainWorld` 暴露安全 API
- 暴露的方法：
  - `window.api.getTasks(date)`
  - `window.api.addTask(date, content, type)`
  - `window.api.toggleTask(taskId)`
  - `window.api.deleteTask(taskId)`
  - `window.api.getWeekTasks(startDate)`
  - `window.api.getMonthTasks(year, month)`
  - `window.api.getBadges()`
  - `window.api.unlockBadge(badgeId)`
  - `window.api.onReportTrigger(callback)` — 监听定时触发

### 渲染进程

#### app.js — 月历核心
- 状态：`{ currentYear, currentMonth, selectedDate, tasks }`
- `renderCalendar(year, month)` — 生成月历 HTML
- `refreshTasks()` — 从主进程加载当月任务数据
- 滚轮事件处理
- 日期点击事件委托
- 窗口加载完成后默认滚动到本周

#### sidebar.js — 侧边栏
- `openSidebar(date)` — 滑入
- `closeSidebar()` — 滑出
- `renderPlannedTasks(date)` — 渲染计划任务列表
- `renderUnplannedTasks(date)` — 渲染计划外任务列表
- 添加/勾选/删除事件绑定

#### charts.js — 图表
- `drawWeeklyPie(weekData)` — 周报饼状图
- `drawWeeklyBar(weekData)` — 周报柱状图
- `drawMonthlyComparePie(thisMonth, lastMonth)` — 月报饼状图
- `drawMonthlyCompareBar(thisMonth, lastMonth)` — 月报柱状图

#### badges.js — 激励
- `checkStreak(tasks)` — 检测连续打卡天数
- `updateRing(completionRate)` — 更新完成率圆环
- `showBadge(badgeType)` — 展示徽章解锁
- `updateUnplannedCount(monthTasks)` — 更新计划外计数

#### report.js — 报表
- `showWeeklyReport()` — 显示周报弹窗
- `showMonthlyReport()` — 显示月报弹窗
- `closeReport()` — 关闭弹窗
- 防重复弹出逻辑

## 数据流

```
用户操作 → 渲染进程 JS → window.api.xxx()
  → preload.js (ipcRenderer.invoke)
    → 主进程 ipcMain.handle
      → DataStore 读写 JSON
    ← 返回结果
  ← 返回结果
← 更新 UI
```

## 状态同步

- 侧边栏操作 → 即时调用 IPC → 即时刷新对应日期格子
- 月份切换 → 批量加载新月数据 → 重新渲染网格
- 定时触发 → 主进程发 IPC → 渲染进程弹窗

## 关键设计决策

1. **数据在渲染进程不缓存**：每次操作后从主进程重新拉取，保证一致性
2. **格子使用 CSS Grid**：7 列固定，适配不同月份天数
3. **Chart.js 使用 Canvas**：轻量，不需要额外依赖
4. **不引入前端框架**：纯原生 JS，减少打包体积和学习成本
5. **JSON 文件存储**：简单可靠，用户可手动备份
