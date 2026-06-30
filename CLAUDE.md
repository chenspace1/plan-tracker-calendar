# CLAUDE.md — 计划追踪月历项目指引

## 项目概述

这是一个 Windows 桌面月历软件，帮助用户进行每日任务规划和追踪。基于 Electron 构建。

**用户画像**：不懂代码的普通用户，所有交流使用中文。

## 工作流程

每次开始工作时，按以下顺序：

1. **读取最新开发日志**：查看 `dev-log/` 文件夹中最新的日志文件，了解当前进度和待办事项
2. **对照规范文档**：根据当前步骤，查阅 `docs/` 下的对应规范
3. **执行开发任务**：按照 `docs/execution-plan.md` 中的步骤执行
4. **更新开发日志**：在 `dev-log/` 中记录今日完成事项和待办事项
5. **更新执行计划状态**：在 `docs/execution-plan.md` 中更新步骤状态

## 标准文件路径

| 文件 | 路径 | 用途 |
|------|------|------|
| 需求规格 | `docs/requirements.md` | 软件要做什么 |
| 技术规范 | `docs/tech-spec.md` | 技术栈、IPC 通道、项目结构 |
| 设计规范 | `docs/design-spec.md` | 颜色、字体、间距、动画、布局 |
| 架构设计 | `docs/architecture.md` | 主进程/渲染进程、数据流、模块职责 |
| 执行步骤 | `docs/execution-plan.md` | 分步清单、验收标准、里程碑 |
| 开发日志 | `dev-log/YYYY-MM-DD.md` | 每日完成、待办、问题 |
| 实施计划 | `C:\Users\cmabo\.claude\plans\windows-1-2-1-2-breezy-wirth.md` | 总体计划（只读参考） |

## 技术要点

- **框架**：Electron 28+
- **图表**：Chart.js 4
- **存储**：本地 JSON（路径：`app.getPath('userData')/plan-tracker-data.json`）
- **打包**：electron-builder
- **UI**：纯原生 HTML/CSS/JS，不使用前端框架

## 开发原则

1. **小步快跑**：每次只做一个步骤，验证通过再做下一步
2. **文档驱动**：先读规范再写代码
3. **稳扎稳打**：不求快，求稳，每步有验收标准
4. **中文交流**：与用户的所有沟通使用中文
5. **每日记录**：每次开发结束必须更新 dev-log

## 当前状态

查看 `docs/execution-plan.md` 中的状态标记。
