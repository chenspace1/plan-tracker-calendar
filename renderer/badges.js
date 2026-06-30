/* ═══════════════════════════════════════════
   badges.js — 激励系统（轻量版）
   连续打卡检测 + 计划外计数
   ═══════════════════════════════════════════ */

// ── DOM 引用（可能为 null，做防御处理） ──
const streakCount = document.getElementById('streak-count');
const unplannedCount = document.getElementById('unplanned-count');

// ── 连续打卡检测 ──
async function checkStreak() {
  if (!window.api) return 0;

  const allData = await window.api.getAllData();
  const tasks = allData.tasks;
  const today = new Date();
  let streak = 0;

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - 1 - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayTasks = tasks.filter(t => t.date === dateStr && t.type === 'planned');
    if (dayTasks.length === 0) break;
    if (dayTasks.every(t => t.completed)) {
      streak++;
    } else {
      break;
    }
  }

  const todayStr = today.toISOString().split('T')[0];
  const todayTasks = tasks.filter(t => t.date === todayStr && t.type === 'planned');
  if (todayTasks.length > 0 && todayTasks.every(t => t.completed)) {
    streak++;
  }

  if (streakCount) streakCount.textContent = streak;

  // 徽章仅记录数据，不在界面上展示（简化设计）
  if (streak >= 3) await window.api.unlockBadge('copper');
  if (streak >= 7) await window.api.unlockBadge('silver');
  if (streak >= 30) await window.api.unlockBadge('gold');

  return streak;
}

// ── 计划外计数 ──
async function updateUnplannedCount() {
  if (!window.api) return;

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const monthTasks = await window.api.getMonthTasks(year, month);

  let count = 0;
  Object.values(monthTasks).forEach(dayTasks => {
    count += dayTasks.filter(t => t.type === 'unplanned').length;
  });

  if (unplannedCount) unplannedCount.textContent = count;
}

// ── 本周完成率（供周报使用） ──
async function getWeekCompletionRate() {
  if (!window.api) return 0;

  const today = new Date();
  const dayOfWeek = today.getDay();
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - dayOfWeek);
  const startDateStr = startDate.toISOString().split('T')[0];

  const weekData = await window.api.getWeekTasks(startDateStr);
  let totalPlanned = 0;
  let totalCompleted = 0;

  Object.values(weekData).forEach(dayTasks => {
    const planned = dayTasks.filter(t => t.type === 'planned');
    totalPlanned += planned.length;
    totalCompleted += planned.filter(t => t.completed).length;
  });

  if (totalPlanned === 0) return 0;
  return Math.round((totalCompleted / totalPlanned) * 100);
}

// ── 主更新 ──
async function updateMotivation() {
  await checkStreak();
  await updateUnplannedCount();
}

window.updateMotivation = updateMotivation;
window.checkStreak = checkStreak;
window.getWeekCompletionRate = getWeekCompletionRate;
