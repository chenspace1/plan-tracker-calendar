const { contextBridge, ipcRenderer } = require('electron');

// 通过 contextBridge 安全地暴露 API 给渲染进程
contextBridge.exposeInMainWorld('api', {
  // 获取某天任务
  getTasks: (date) => ipcRenderer.invoke('get-tasks', { date }),

  // 获取一周任务
  getWeekTasks: (startDate) => ipcRenderer.invoke('get-week-tasks', { startDate }),

  // 获取一月任务
  getMonthTasks: (year, month) => ipcRenderer.invoke('get-month-tasks', { year, month }),

  // 添加任务
  addTask: (date, content, type) => ipcRenderer.invoke('add-task', { date, content, type }),

  // 切换任务完成状态
  toggleTask: (taskId) => ipcRenderer.invoke('toggle-task', { taskId }),

  // 删除任务
  deleteTask: (taskId) => ipcRenderer.invoke('delete-task', { taskId }),

  // 获取全部数据
  getAllData: () => ipcRenderer.invoke('get-all-data'),

  // 解锁徽章
  unlockBadge: (badgeId) => ipcRenderer.invoke('unlock-badge', { badgeId }),

  // 获取徽章状态
  getBadges: () => ipcRenderer.invoke('get-badges'),

  // 监听主进程的报表触发事件
  onReportTrigger: (callback) => {
    ipcRenderer.on('trigger-report', (_event, data) => callback(data));
  }
});
