/* ═══════════════════════════════════════════
   app.js — 月历核心
   负责：月历渲染、月份切换、日期选择
   ═══════════════════════════════════════════ */

// ── 状态 ──
const state = {
  today: new Date(),
  currentYear: new Date().getFullYear(),
  currentMonth: new Date().getMonth(),  // 0-based
  selectedDate: null
};

// ── DOM 引用 ──
const calendarGrid = document.getElementById('calendar-grid');
const monthTitle = document.getElementById('month-title');
const btnPrev = document.getElementById('btn-prev-month');
const btnNext = document.getElementById('btn-next-month');
const btnToday = document.getElementById('btn-today');

// ── 工具函数 ──
function formatDate(year, month, day) {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function getTodayStr() {
  const t = state.today;
  return formatDate(t.getFullYear(), t.getMonth(), t.getDate());
}

function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function firstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay(); // 0=Sun
}

function isToday(year, month, day) {
  return getTodayStr() === formatDate(year, month, day);
}

// ── 渲染月历 ──
async function renderCalendar() {
  const { currentYear, currentMonth } = state;
  const todayStr = getTodayStr();

  // 更新标题
  monthTitle.textContent = `${currentYear}年 ${currentMonth + 1}月`;

  // 显示/隐藏"今天"按钮
  const isCurrentMonth = currentYear === state.today.getFullYear() && currentMonth === state.today.getMonth();
  if (isCurrentMonth) {
    btnToday.classList.add('hidden');
  } else {
    btnToday.classList.remove('hidden');
  }

  // 获取当月任务数据
  let monthTasks = {};
  if (window.api) {
    monthTasks = await window.api.getMonthTasks(currentYear, currentMonth);
  }

  // 计算网格数据
  const totalDays = daysInMonth(currentYear, currentMonth);
  const startDay = firstDayOfMonth(currentYear, currentMonth);
  const prevMonthDays = daysInMonth(currentYear, currentMonth - 1 < 0 ? 11 : currentMonth - 1);

  // 构建格子数据
  const cells = [];

  // 上月尾巴
  for (let i = startDay - 1; i >= 0; i--) {
    const day = prevMonthDays - i;
    const m = currentMonth - 1 < 0 ? 11 : currentMonth - 1;
    const y = currentMonth - 1 < 0 ? currentYear - 1 : currentYear;
    cells.push({ day, month: m, year: y, isOtherMonth: true, dateStr: formatDate(y, m, day) });
  }

  // 当月
  for (let d = 1; d <= totalDays; d++) {
    cells.push({
      day: d,
      month: currentMonth,
      year: currentYear,
      isOtherMonth: false,
      dateStr: formatDate(currentYear, currentMonth, d)
    });
  }

  // 下月头（凑满6行42格）
  const remaining = 42 - cells.length;
  const nextMonth = currentMonth + 1 > 11 ? 0 : currentMonth + 1;
  const nextYear = currentMonth + 1 > 11 ? currentYear + 1 : currentYear;
  for (let d = 1; d <= remaining; d++) {
    cells.push({ day: d, month: nextMonth, year: nextYear, isOtherMonth: true, dateStr: formatDate(nextYear, nextMonth, d) });
  }

  // 渲染 HTML
  calendarGrid.innerHTML = '';

  cells.forEach(cell => {
    const cellEl = document.createElement('div');
    cellEl.className = 'calendar-cell';
    if (isToday(cell.year, cell.month, cell.day) && !cell.isOtherMonth) {
      cellEl.classList.add('today');
    }
    if (cell.isOtherMonth) {
      cellEl.classList.add('other-month');
    }
    cellEl.dataset.date = cell.dateStr;

    // 日期数字
    const dateDiv = document.createElement('div');
    dateDiv.className = 'cell-date';
    // 显示农历日期的简化版：只显示公历日期
    const dayOfWeek = new Date(cell.year, cell.month, cell.day).getDay();
    const weekNames = ['日', '一', '二', '三', '四', '五', '六'];
    dateDiv.textContent = `${cell.day} `;
    const weekSpan = document.createElement('span');
    weekSpan.style.cssText = 'font-size:9px;color:#bbb;';
    weekSpan.textContent = weekNames[dayOfWeek];
    if (!cell.isOtherMonth) {
      dateDiv.appendChild(weekSpan);
    }
    cellEl.appendChild(dateDiv);

    // 上半区：计划外完成
    const unplannedDiv = document.createElement('div');
    unplannedDiv.className = 'cell-unplanned';
    const dateTasks = monthTasks[cell.dateStr] || [];
    const unplannedTasks = dateTasks.filter(t => t.type === 'unplanned');
    unplannedTasks.forEach(t => {
      const span = document.createElement('div');
      span.className = 'mini-task';
      span.textContent = t.content;
      unplannedDiv.appendChild(span);
    });
    if (unplannedTasks.length === 0) {
      // 留空，保持区域可见
    }
    cellEl.appendChild(unplannedDiv);

    // 下半区：计划任务
    const plannedDiv = document.createElement('div');
    plannedDiv.className = 'cell-planned';
    const plannedTasks = dateTasks.filter(t => t.type === 'planned');
    plannedTasks.forEach(t => {
      const span = document.createElement('div');
      span.className = 'mini-task';
      if (t.completed) span.classList.add('done');
      span.textContent = (t.completed ? '✓ ' : '') + t.content;
      plannedDiv.appendChild(span);
    });
    cellEl.appendChild(plannedDiv);

    // 点击事件
    cellEl.addEventListener('click', () => {
      if (!cell.isOtherMonth) {
        selectDate(cell.dateStr);
      }
    });

    calendarGrid.appendChild(cellEl);
  });
}

// ── 日期选择 ──
function selectDate(dateStr) {
  state.selectedDate = dateStr;
  // 侧边栏由 sidebar.js 处理
  if (typeof openSidebar === 'function') {
    openSidebar(dateStr);
  }
}

// ── 月份切换 ──
function goToPrevMonth() {
  if (state.currentMonth === 0) {
    state.currentMonth = 11;
    state.currentYear--;
  } else {
    state.currentMonth--;
  }
  renderCalendar().then(() => {
    if (typeof updateMotivation === 'function') updateMotivation();
  });
}

function goToNextMonth() {
  if (state.currentMonth === 11) {
    state.currentMonth = 0;
    state.currentYear++;
  } else {
    state.currentMonth++;
  }
  renderCalendar().then(() => {
    if (typeof updateMotivation === 'function') updateMotivation();
  });
}

function goToToday() {
  state.currentYear = state.today.getFullYear();
  state.currentMonth = state.today.getMonth();
  renderCalendar().then(() => {
    if (typeof updateMotivation === 'function') updateMotivation();
  });
}

// ── 事件绑定 ──
btnPrev.addEventListener('click', goToPrevMonth);
btnNext.addEventListener('click', goToNextMonth);
btnToday.addEventListener('click', goToToday);

// ── 键盘快捷键 ──
document.addEventListener('keydown', (e) => {
  if (e.target.closest('input') || e.target.closest('textarea')) return;

  if (e.key === 'ArrowLeft')  { e.preventDefault(); goToPrevMonth(); }
  if (e.key === 'ArrowRight') { e.preventDefault(); goToNextMonth(); }
  if (e.key === 't' || e.key === 'T') { goToToday(); }
});

// ── 更多菜单 ──
const btnMore = document.getElementById('btn-more');
const moreMenu = document.getElementById('more-menu');

btnMore.addEventListener('click', (e) => {
  e.stopPropagation();
  moreMenu.classList.toggle('hidden');
});

// 点击其他地方关闭菜单
document.addEventListener('click', (e) => {
  if (!moreMenu.classList.contains('hidden') && !moreMenu.contains(e.target) && e.target !== btnMore) {
    moreMenu.classList.add('hidden');
  }
});

// ── 启动 ──
document.addEventListener('DOMContentLoaded', () => {
  renderCalendar().then(() => {
    if (typeof updateMotivation === 'function') updateMotivation();
  });
});

// 导出给其他模块使用
window.calendarState = state;
window.renderCalendar = renderCalendar;
window.selectDate = selectDate;
window.formatDate = formatDate;
