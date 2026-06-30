/* ═══════════════════════════════════════════
   sidebar.js — 侧边栏
   负责：任务管理面板的打开/关闭/增删改查
   ═══════════════════════════════════════════ */

// ── DOM 引用 ──
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebar-overlay');
const sidebarDate = document.getElementById('sidebar-date');
const btnCloseSidebar = document.getElementById('btn-close-sidebar');
const inputPlanned = document.getElementById('input-planned');
const btnAddPlanned = document.getElementById('btn-add-planned');
const listPlanned = document.getElementById('list-planned');
const inputUnplanned = document.getElementById('input-unplanned');
const btnAddUnplanned = document.getElementById('btn-add-unplanned');
const listUnplanned = document.getElementById('list-unplanned');

// ── 当前侧边栏日期 ──
let currentSidebarDate = null;

// ── 星期名称 ──
const weekNamesFull = ['日', '一', '二', '三', '四', '五', '六'];

function formatSidebarDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const w = weekNamesFull[d.getDay()];
  return `${m}月${day}日 星期${w}`;
}

// ── 打开侧边栏 ──
async function openSidebar(dateStr) {
  currentSidebarDate = dateStr;
  sidebarDate.textContent = formatSidebarDate(dateStr);
  sidebar.classList.remove('hidden');
  sidebarOverlay.classList.remove('hidden');
  inputPlanned.value = '';
  inputUnplanned.value = '';
  await refreshSidebarTasks();
  inputPlanned.focus();
}

// ── 关闭侧边栏 ──
function closeSidebar() {
  sidebar.classList.add('hidden');
  sidebarOverlay.classList.add('hidden');
  currentSidebarDate = null;
}

// ── 刷新侧边栏任务列表 ──
async function refreshSidebarTasks() {
  if (!currentSidebarDate || !window.api) return;

  const tasks = await window.api.getTasks(currentSidebarDate);
  const planned = tasks.filter(t => t.type === 'planned');
  const unplanned = tasks.filter(t => t.type === 'unplanned');

  renderTaskList(listPlanned, planned, 'planned');
  renderTaskList(listUnplanned, unplanned, 'unplanned');
}

// ── 渲染任务列表 ──
function renderTaskList(listEl, tasks, type) {
  listEl.innerHTML = '';

  if (tasks.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'task-item';
    empty.style.cssText = 'color:#ccc;font-size:12px;justify-content:center;';
    empty.textContent = type === 'planned' ? '暂无计划任务' : '暂无记录';
    listEl.appendChild(empty);
    return;
  }

  tasks.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item';
    if (task.completed) li.classList.add('done');

    // 勾选框（仅计划任务有）
    if (type === 'planned') {
      const checkbox = document.createElement('span');
      checkbox.className = 'task-checkbox';
      if (task.completed) {
        checkbox.classList.add('checked');
        checkbox.textContent = '✓';
      }
      checkbox.addEventListener('click', async (e) => {
        e.stopPropagation();
        await window.api.toggleTask(task.id);
        await refreshSidebarTasks();
        await refreshCalendarAfterChange();
      });
      li.appendChild(checkbox);
    } else {
      // 计划外任务前面加个小星星
      const star = document.createElement('span');
      star.style.cssText = 'font-size:12px;flex-shrink:0;';
      star.textContent = '⭐';
      li.appendChild(star);
    }

    // 任务内容
    const content = document.createElement('span');
    content.className = 'task-content';
    content.textContent = task.content;
    li.appendChild(content);

    // 删除按钮
    const delBtn = document.createElement('button');
    delBtn.className = 'task-delete';
    delBtn.textContent = '🗑';
    delBtn.title = '删除';
    delBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await window.api.deleteTask(task.id);
      await refreshSidebarTasks();
      await refreshCalendarAfterChange();
    });
    li.appendChild(delBtn);

    listEl.appendChild(li);
  });
}

// ── 添加任务 ──
async function addTask(type) {
  if (!currentSidebarDate || !window.api) return;

  const inputEl = type === 'planned' ? inputPlanned : inputUnplanned;
  const content = inputEl.value.trim();
  if (!content) return;

  await window.api.addTask(currentSidebarDate, content, type);
  inputEl.value = '';
  await refreshSidebarTasks();
  await refreshCalendarAfterChange();
}

// ── 操作后刷新日历 ──
async function refreshCalendarAfterChange() {
  if (typeof renderCalendar === 'function') {
    await renderCalendar();
  }
  if (typeof updateMotivation === 'function') {
    await updateMotivation();
  }
}

// ── 事件绑定 ──
btnCloseSidebar.addEventListener('click', closeSidebar);
sidebarOverlay.addEventListener('click', closeSidebar);

btnAddPlanned.addEventListener('click', () => addTask('planned'));
btnAddUnplanned.addEventListener('click', () => addTask('unplanned'));

inputPlanned.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask('planned');
});
inputUnplanned.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask('unplanned');
});

// Escape 关闭侧边栏
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !sidebar.classList.contains('hidden')) {
    closeSidebar();
  }
});

// 导出
window.openSidebar = openSidebar;
window.closeSidebar = closeSidebar;
