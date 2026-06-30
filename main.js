const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// ──────────────────────────────────────
// 数据存储
// ──────────────────────────────────────

const userDataPath = app.getPath('userData');
const dataFilePath = path.join(userDataPath, 'plan-tracker-data.json');

function ensureDataFile() {
  if (!fs.existsSync(dataFilePath)) {
    const defaultData = {
      tasks: [],
      badges: {
        copper: { unlocked: false, unlockedAt: null },
        silver: { unlocked: false, unlockedAt: null },
        gold: { unlocked: false, unlockedAt: null }
      },
      settings: {
        firstDayOfWeek: 0
      }
    };
    fs.writeFileSync(dataFilePath, JSON.stringify(defaultData, null, 2), 'utf-8');
  }
}

function readData() {
  ensureDataFile();
  const raw = fs.readFileSync(dataFilePath, 'utf-8');
  return JSON.parse(raw);
}

function writeData(data) {
  fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2), 'utf-8');
}

// ──────────────────────────────────────
// 工具函数
// ──────────────────────────────────────

function generateId() {
  return 'task_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
}

// ──────────────────────────────────────
// 窗口管理
// ──────────────────────────────────────

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#E8F4FD',
    title: '计划追踪月历',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  // 开发环境打开 DevTools
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }
}

// ──────────────────────────────────────
// IPC 处理器
// ──────────────────────────────────────

// 获取某一天的任务
ipcMain.handle('get-tasks', (_event, { date }) => {
  const data = readData();
  const tasks = data.tasks.filter(t => t.date === date);
  return tasks;
});

// 获取一周的任务
ipcMain.handle('get-week-tasks', (_event, { startDate }) => {
  const data = readData();
  const result = {};
  const start = new Date(startDate);
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    result[dateStr] = data.tasks.filter(t => t.date === dateStr);
  }
  return result;
});

// 获取一个月的任务
ipcMain.handle('get-month-tasks', (_event, { year, month }) => {
  const data = readData();
  const result = {};
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    result[dateStr] = data.tasks.filter(t => t.date === dateStr);
  }
  return result;
});

// 添加任务
ipcMain.handle('add-task', (_event, { date, content, type }) => {
  const data = readData();
  const task = {
    id: generateId(),
    date,
    content,
    type,           // 'planned' | 'unplanned'
    completed: false,
    createdAt: new Date().toISOString()
  };
  data.tasks.push(task);
  writeData(data);
  return task;
});

// 切换任务完成状态
ipcMain.handle('toggle-task', (_event, { taskId }) => {
  const data = readData();
  const task = data.tasks.find(t => t.id === taskId);
  if (task) {
    task.completed = !task.completed;
    writeData(data);
  }
  return task || null;
});

// 删除任务
ipcMain.handle('delete-task', (_event, { taskId }) => {
  const data = readData();
  const index = data.tasks.findIndex(t => t.id === taskId);
  if (index !== -1) {
    data.tasks.splice(index, 1);
    writeData(data);
    return true;
  }
  return false;
});

// 获取所有数据（用于激励计算）
ipcMain.handle('get-all-data', () => {
  return readData();
});

// 解锁徽章
ipcMain.handle('unlock-badge', (_event, { badgeId }) => {
  const data = readData();
  if (data.badges[badgeId] && !data.badges[badgeId].unlocked) {
    data.badges[badgeId].unlocked = true;
    data.badges[badgeId].unlockedAt = new Date().toISOString();
    writeData(data);
    return true;
  }
  return false;
});

// 获取徽章状态
ipcMain.handle('get-badges', () => {
  const data = readData();
  return data.badges;
});

// ──────────────────────────────────────
// 应用生命周期
// ──────────────────────────────────────

app.whenReady().then(() => {
  ensureDataFile();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
