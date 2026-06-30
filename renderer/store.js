/* ═══════════════════════════════════════════
   store.js — 本地数据层（替代 Electron IPC）
   数据存储在浏览器 localStorage 中
   ═══════════════════════════════════════════ */

const Store = (() => {
  const STORAGE_KEY = 'plan-tracker-data';

  // ── 初始化 ──
  function getDefaultData() {
    return {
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
  }

  function readAll() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaultData();
      const data = JSON.parse(raw);
      // 兼容旧数据
      if (!data.badges) data.badges = getDefaultData().badges;
      if (!data.settings) data.settings = getDefaultData().settings;
      return data;
    } catch (e) {
      console.error('读取数据失败:', e);
      return getDefaultData();
    }
  }

  function writeAll(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data, null, 2));
    } catch (e) {
      console.error('保存数据失败:', e);
      alert('数据保存失败！可能是存储空间不足，请清理浏览器数据。');
    }
  }

  function generateId() {
    return 'task_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
  }

  // ── 对外接口（与 Electron IPC 完全一致的调用方式） ──
  return {
    getTasks(date) {
      const data = readAll();
      return data.tasks.filter(t => t.date === date);
    },

    getWeekTasks(startDate) {
      const data = readAll();
      const result = {};
      const start = new Date(startDate + 'T00:00:00');
      for (let i = 0; i < 7; i++) {
        const d = new Date(start);
        d.setDate(d.getDate() + i);
        const dateStr = d.toISOString().split('T')[0];
        result[dateStr] = data.tasks.filter(t => t.date === dateStr);
      }
      return result;
    },

    getMonthTasks(year, month) {
      const data = readAll();
      const result = {};
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        result[dateStr] = data.tasks.filter(t => t.date === dateStr);
      }
      return result;
    },

    addTask(date, content, type) {
      const data = readAll();
      const task = {
        id: generateId(),
        date,
        content,
        type,
        completed: false,
        createdAt: new Date().toISOString()
      };
      data.tasks.push(task);
      writeAll(data);
      return task;
    },

    toggleTask(taskId) {
      const data = readAll();
      const task = data.tasks.find(t => t.id === taskId);
      if (task) {
        task.completed = !task.completed;
        writeAll(data);
      }
      return task || null;
    },

    deleteTask(taskId) {
      const data = readAll();
      const index = data.tasks.findIndex(t => t.id === taskId);
      if (index !== -1) {
        data.tasks.splice(index, 1);
        writeAll(data);
        return true;
      }
      return false;
    },

    getAllData() {
      return readAll();
    },

    getBadges() {
      const data = readAll();
      return data.badges;
    },

    unlockBadge(badgeId) {
      const data = readAll();
      if (data.badges[badgeId] && !data.badges[badgeId].unlocked) {
        data.badges[badgeId].unlocked = true;
        data.badges[badgeId].unlockedAt = new Date().toISOString();
        writeAll(data);
        return true;
      }
      return false;
    }
  };
})();
