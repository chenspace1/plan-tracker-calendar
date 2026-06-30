/* ═══════════════════════════════════════════
   report.js — 报表弹窗
   负责：周报和月报的弹窗展示
   ═══════════════════════════════════════════ */

// ── DOM 引用 ──
const reportOverlay = document.getElementById('report-overlay');
const reportModal = document.getElementById('report-modal');
const reportTitle = document.getElementById('report-title');
const btnCloseReport = document.getElementById('btn-close-report');
const reportSummary = document.getElementById('report-summary');
const btnWeeklyReport = document.getElementById('btn-weekly-report');
const btnMonthlyReport = document.getElementById('btn-monthly-report');

// ── 防重复 ──
let weeklyClosedAt = null;   // 周报关闭时间
let monthlyClosedToday = false; // 月报今天是否已关闭

// ── 打开弹窗 ──
function openReport() {
  reportModal.classList.remove('hidden');
  reportOverlay.classList.remove('hidden');
}

// ── 关闭弹窗 ──
function closeReport() {
  reportModal.classList.add('hidden');
  reportOverlay.classList.add('hidden');
}

// ── 周报 ──
async function showWeeklyReport() {
  reportTitle.textContent = '📊 周报';

  if (!window.api) {
    reportSummary.textContent = '数据加载中...';
    openReport();
    return;
  }

  const today = new Date();
  const dayOfWeek = today.getDay();
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - dayOfWeek);
  const startDateStr = startDate.toISOString().split('T')[0];

  const weekData = await window.api.getWeekTasks(startDateStr);
  const weekNames = ['日', '一', '二', '三', '四', '五', '六'];

  let totalPlanned = 0;
  let totalCompleted = 0;
  const dailyCompleted = [];
  const dailyLabels = [];

  const sortedDates = Object.keys(weekData).sort();
  sortedDates.forEach(dateStr => {
    const tasks = weekData[dateStr];
    const planned = tasks.filter(t => t.type === 'planned');
    const completed = planned.filter(t => t.completed);
    totalPlanned += planned.length;
    totalCompleted += completed.length;

    const d = new Date(dateStr + 'T00:00:00');
    dailyLabels.push(weekNames[d.getDay()]);
    dailyCompleted.push(completed.length);
  });

  // 饼状图
  const rate = totalPlanned > 0 ? Math.round((totalCompleted / totalPlanned) * 100) : 0;
  drawPieChart('chart-pie', {
    labels: ['已完成', '未完成'],
    values: [totalCompleted, Math.max(0, totalPlanned - totalCompleted)],
    colors: ['#4CAF50', '#BDBDBD']
  });

  // 柱状图
  drawBarChart('chart-bar', {
    labels: dailyLabels,
    datasets: [{
      label: '完成数',
      data: dailyCompleted,
      backgroundColor: '#8BC34A',
      borderRadius: 6
    }]
  });

  // 总结
  const unplannedTotal = Object.values(weekData)
    .flat()
    .filter(t => t.type === 'unplanned').length;
  reportSummary.textContent =
    `本周你完成了 ${totalCompleted} / ${totalPlanned} 件计划任务（完成率 ${rate}%），` +
    `额外完成了 ${unplannedTotal} 件事。继续加油！`;

  openReport();
}

// ── 月报 ──
async function showMonthlyReport() {
  reportTitle.textContent = '📈 月报';

  if (!window.api) {
    reportSummary.textContent = '数据加载中...';
    openReport();
    return;
  }

  const now = new Date();
  const thisYear = now.getFullYear();
  const thisMonth = now.getMonth();

  const thisMonthData = await window.api.getMonthTasks(thisYear, thisMonth);

  // 上月
  let lastYear = thisYear;
  let lastMonth = thisMonth - 1;
  if (lastMonth < 0) { lastMonth = 11; lastYear--; }
  const lastMonthData = await window.api.getMonthTasks(lastYear, lastMonth);

  let thisPlanned = 0, thisCompleted = 0;
  Object.values(thisMonthData).forEach(tasks => {
    const p = tasks.filter(t => t.type === 'planned');
    thisPlanned += p.length;
    thisCompleted += p.filter(t => t.completed).length;
  });

  let lastPlanned = 0, lastCompleted = 0;
  Object.values(lastMonthData).forEach(tasks => {
    const p = tasks.filter(t => t.type === 'planned');
    lastPlanned += p.length;
    lastCompleted += p.filter(t => t.completed).length;
  });

  const thisRate = thisPlanned > 0 ? Math.round((thisCompleted / thisPlanned) * 100) : 0;
  const lastRate = lastPlanned > 0 ? Math.round((lastCompleted / lastPlanned) * 100) : 0;

  // 饼状图：本月完成率
  drawPieChart('chart-pie', {
    labels: ['已完成', '未完成'],
    values: [thisCompleted, Math.max(0, thisPlanned - thisCompleted)],
    colors: ['#4CAF50', '#BDBDBD']
  });

  // 柱状图：本月 vs 上月每日完成
  const maxDays = 31;
  const thisDaily = [];
  const lastDaily = [];
  const labels = [];
  for (let d = 1; d <= maxDays; d++) {
    const ds = `${thisYear}-${String(thisMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const lds = `${lastYear}-${String(lastMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    labels.push(d + '日');
    const tDay = thisMonthData[ds] || [];
    const lDay = lastMonthData[lds] || [];
    thisDaily.push(tDay.filter(t => t.type === 'planned' && t.completed).length);
    lastDaily.push(lDay.filter(t => t.type === 'planned' && t.completed).length);
  }

  drawCompareBarChart('chart-bar',
    { labels, values: thisDaily },
    { labels, values: lastDaily }
  );

  // 总结
  const diff = thisRate - lastRate;
  let compareText;
  if (diff > 0) {
    compareText = `比上月提升了 ${diff}%，表现更好！`;
  } else if (diff < 0) {
    compareText = `比上月下降了 ${Math.abs(diff)}%，下个月加油！`;
  } else {
    compareText = `与上月持平。`;
  }

  const thisUnplanned = Object.values(thisMonthData).flat().filter(t => t.type === 'unplanned').length;
  reportSummary.textContent =
    `本月完成率 ${thisRate}%（上月 ${lastRate}%），${compareText}` +
    `本月完成 ${thisCompleted} 件计划任务，额外完成 ${thisUnplanned} 件事。`;

  openReport();
}

// ── 事件绑定 ──
btnCloseReport.addEventListener('click', () => {
  closeReport();
  // 记录关闭时间用于防重复
  if (reportTitle.textContent.includes('周报')) {
    weeklyClosedAt = new Date();
  } else {
    monthlyClosedToday = true;
  }
});

reportOverlay.addEventListener('click', () => {
  closeReport();
  if (reportTitle.textContent.includes('周报')) {
    weeklyClosedAt = new Date();
  } else {
    monthlyClosedToday = true;
  }
});

btnWeeklyReport.addEventListener('click', showWeeklyReport);
btnMonthlyReport.addEventListener('click', showMonthlyReport);

// ── 监听主进程的定时触发 ──
if (window.api && window.api.onReportTrigger) {
  window.api.onReportTrigger((data) => {
    if (data.type === 'weekly') {
      // 检查是否需要防重复
      if (weeklyClosedAt) {
        const elapsed = (new Date() - weeklyClosedAt) / 1000 / 60; // 分钟
        if (elapsed < 60) return; // 1小时内不弹
      }
      showWeeklyReport();
    } else if (data.type === 'monthly') {
      if (monthlyClosedToday) return;
      showMonthlyReport();
    }
  });
}

// 导出
window.showWeeklyReport = showWeeklyReport;
window.showMonthlyReport = showMonthlyReport;
window.openReport = openReport;
window.closeReport = closeReport;
